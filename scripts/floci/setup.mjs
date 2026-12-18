// Creates the whole Mister Clothing backend from infra/stack.ts inside Floci (docs/floci-local-backend.md):
// tables, photo bucket, job queues, the three Lambda functions with their S3 and SQS triggers, and the budget.
//   npm run floci:setup
// Safe to run again: it keeps existing data and redeploys the Lambda code from infra/lambda/.
// It refuses to run unless AWS_ENDPOINT_URL points at Floci on this machine, so it can never touch real AWS.
import { execFileSync } from "node:child_process";
import { createHash, createHmac } from "node:crypto";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { buildSync } from "esbuild";
import { SignatureV4 } from "@smithy/signature-v4";
import {
  AddPermissionCommand, CreateEventSourceMappingCommand, CreateFunctionCommand, LambdaClient, ListEventSourceMappingsCommand,
  UpdateFunctionCodeCommand, UpdateFunctionConfigurationCommand, waitUntilFunctionActiveV2, waitUntilFunctionUpdatedV2
} from "@aws-sdk/client-lambda";
import { PutBucketNotificationConfigurationCommand, S3Client } from "@aws-sdk/client-s3";
import { createCore, idempotent } from "../local-aws/core.mjs";
import { localGuard, names, region } from "../local-aws/names.mjs";

if (localGuard() !== "floci") { console.error("These are not the Floci settings."); process.exit(1); }
const account = "000000000000", lambda = new LambdaClient({ region }), s3 = new S3Client({ region, forcePathStyle: true });

const { queueArn } = await createCore();

/** Zip one file as index.js and return the bytes. */
function zip(source) {
  const dir = mkdtempSync(path.join(tmpdir(), "mister-clothing-lambda-"));
  writeFileSync(path.join(dir, "index.js"), source);
  execFileSync("zip", ["-q", "-X", "lambda.zip", "index.js"], { cwd: dir });
  return readFileSync(path.join(dir, "lambda.zip"));
}
/** Bundle a handler and everything it imports into one file, so it doesn't depend on the runtime's SDK copy. */
const bundle = entry => buildSync({ entryPoints: [entry], bundle: true, platform: "node", target: "node22", format: "cjs", write: false, logLevel: "error" }).outputFiles[0].text;

async function deploy({ name, code, timeout, memory, environment }) {
  const settings = { Runtime: "nodejs22.x", Handler: "index.handler", Role: names.lambdaRole, Timeout: timeout, MemorySize: memory, Environment: { Variables: environment } };
  try {
    await lambda.send(new CreateFunctionCommand({ FunctionName: name, Code: { ZipFile: code }, ...settings }));
    console.log(`created  function ${name}`);
  } catch (error) {
    if (error?.name !== "ResourceConflictException") throw error;
    await lambda.send(new UpdateFunctionCodeCommand({ FunctionName: name, ZipFile: code }));
    await waitUntilFunctionUpdatedV2({ client: lambda, maxWaitTime: 120 }, { FunctionName: name });
    await lambda.send(new UpdateFunctionConfigurationCommand({ FunctionName: name, ...settings }));
    console.log(`updated  function ${name}`);
  }
  await waitUntilFunctionActiveV2({ client: lambda, maxWaitTime: 120 }, { FunctionName: name });
  await waitUntilFunctionUpdatedV2({ client: lambda, maxWaitTime: 120 }, { FunctionName: name });
  return `arn:aws:lambda:${region}:${account}:function:${name}`;
}

// 1. Photo checker: S3 starts it for every upload under quarantine/.
const imageArn = await deploy({ name: names.imageFunction, code: zip(bundle("infra/lambda/image-processor.cjs")), timeout: 30, memory: 1024,
  environment: { BUCKET: names.bucket, INVENTORY_TABLE: names.tables.inventory, WORKSPACES_TABLE: names.tables.workspaces } });
await idempotent("permission S3 → photo checker", () => lambda.send(new AddPermissionCommand({
  FunctionName: names.imageFunction, StatementId: "s3-quarantine-uploads", Action: "lambda:InvokeFunction",
  Principal: "s3.amazonaws.com", SourceArn: `arn:aws:s3:::${names.bucket}`, SourceAccount: account
})));
await s3.send(new PutBucketNotificationConfigurationCommand({ Bucket: names.bucket, NotificationConfiguration: { LambdaFunctionConfigurations: [{
  Id: "quarantine-uploads", LambdaFunctionArn: imageArn, Events: ["s3:ObjectCreated:*"], Filter: { Key: { FilterRules: [{ Name: "prefix", Value: "quarantine/" }] } }
}] } }));
console.log("ready    trigger S3 quarantine/ → photo checker");

// 2. PDF maker: the export queue starts it, one job at a time.
await deploy({ name: names.exportFunction, code: zip(bundle("infra/lambda/export-processor.ts")), timeout: 120, memory: 1024,
  environment: { BUCKET: names.bucket, CATALOGUES_TABLE: names.tables.catalogues } });
const mappings = await lambda.send(new ListEventSourceMappingsCommand({ FunctionName: names.exportFunction }));
if (!mappings.EventSourceMappings?.some(mapping => mapping.EventSourceArn === queueArn))
  await lambda.send(new CreateEventSourceMappingCommand({ FunctionName: names.exportFunction, EventSourceArn: queueArn, BatchSize: 1, Enabled: true }));
console.log("ready    trigger export queue → PDF maker");

// 3. Budget control: same code as infra/stack.ts; the owner changes the budget from Settings.
const budgetCode = readFileSync("infra/stack.ts", "utf8").match(/Code\.fromInline\(`([^`]+)`\)/)?.[1];
if (!budgetCode) throw new Error("Budget control code not found in infra/stack.ts");
await deploy({ name: names.budgetFunction, code: zip(budgetCode), timeout: 10, memory: 256, environment: { AWS_ACCOUNT_ID: account, BUDGET_NAME: names.budget } });

// 4. The monthly budget itself ($20, like production). No Budgets SDK client is installed, so call the API directly.
class Sha256 {
  constructor(secret) { this.hash = secret ? createHmac("sha256", secret) : createHash("sha256"); }
  update(data) { this.hash.update(typeof data === "string" ? Buffer.from(data) : data); }
  async digest() { return new Uint8Array(this.hash.digest()); }
}
const endpoint = new URL(process.env.AWS_ENDPOINT_URL);
const body = JSON.stringify({ AccountId: account, Budget: { BudgetName: names.budget, BudgetType: "COST", TimeUnit: "MONTHLY", BudgetLimit: { Amount: "20", Unit: "USD" } } });
const signed = await new SignatureV4({ service: "budgets", region: "us-east-1", sha256: Sha256, credentials: { accessKeyId: "test", secretAccessKey: "test" } }).sign({
  method: "POST", protocol: endpoint.protocol, hostname: endpoint.hostname, port: Number(endpoint.port), path: "/", body,
  headers: { host: endpoint.host, "content-type": "application/x-amz-json-1.1", "x-amz-target": "AWSBudgetServiceGateway.CreateBudget" }
});
const response = await fetch(endpoint.origin + "/", { method: "POST", headers: signed.headers, body });
const reply = await response.text();
if (response.ok) console.log(`created  budget ${names.budget} ($20/month)`);
else if (/DuplicateRecord/.test(reply)) console.log(`exists   budget ${names.budget}`);
else throw new Error(`Budget creation failed: ${response.status} ${reply.slice(0, 200)}`);

console.log("\nFloci backend ready. Start the app with: npm run dev:floci");
