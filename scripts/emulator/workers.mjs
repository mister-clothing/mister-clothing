// Local stand-in for the two Lambda functions while testing against AWS Emulator (docs/docker-local-backend.md).
// On real AWS, S3 starts the photo checker and SQS starts the PDF maker. Here this script polls and runs
// the same handler code from infra/lambda/:
//   npm run emulator:workers
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import path from "node:path";
import { buildSync } from "esbuild";
import { ListObjectsV2Command, S3Client } from "@aws-sdk/client-s3";
import { DeleteMessageCommand, ReceiveMessageCommand, SQSClient } from "@aws-sdk/client-sqs";
import { localGuard, names } from "../local-aws/names.mjs";

if (localGuard() !== "emulator") { console.error("These are not the AWS Emulator settings."); process.exit(1); }
const region = "ap-south-1";
process.env.BUCKET = names.bucket;
process.env.INVENTORY_TABLE = names.tables.inventory;
process.env.WORKSPACES_TABLE = names.tables.workspaces;
process.env.CATALOGUES_TABLE = names.tables.catalogues;

const require = createRequire(import.meta.url);
const imageProcessor = require("../../infra/lambda/image-processor.cjs");
const exportBundle = path.join(tmpdir(), "mister-clothing-export-processor.cjs");
buildSync({ entryPoints: ["infra/lambda/export-processor.ts"], bundle: true, platform: "node", format: "cjs", outfile: exportBundle, logLevel: "error" });
const exportProcessor = require(exportBundle);

const s3 = new S3Client({ region, forcePathStyle: true }), sqs = new SQSClient({ region });
const queueUrl = `${process.env.AWS_ENDPOINT_URL.replace(/\/$/, "")}/000000000000/${names.queue}`;
const failed = new Set();
const time = () => new Date().toLocaleTimeString();

async function photos() {
  const listed = await s3.send(new ListObjectsV2Command({ Bucket: names.bucket, Prefix: "quarantine/" }));
  for (const object of listed.Contents ?? []) {
    if (failed.has(object.Key)) continue;
    try {
      await imageProcessor.handler({ Records: [{ s3: { bucket: { name: names.bucket }, object: { key: object.Key, size: object.Size, eTag: object.ETag } } }] });
      console.log(`${time()} photo ready     ${object.Key.split("/").slice(0, 7).join("/")}`);
    } catch (error) { failed.add(object.Key); console.error(`${time()} photo rejected  ${error.message}`); }
  }
}

async function exports() {
  const received = await sqs.send(new ReceiveMessageCommand({ QueueUrl: queueUrl, MaxNumberOfMessages: 1, WaitTimeSeconds: 1 }));
  for (const message of received.Messages ?? []) {
    try {
      await exportProcessor.handler({ Records: [{ body: message.Body, messageId: message.MessageId }] });
      await sqs.send(new DeleteMessageCommand({ QueueUrl: queueUrl, ReceiptHandle: message.ReceiptHandle }));
      console.log(`${time()} PDF ready       ${message.Body}`);
    } catch (error) { console.error(`${time()} PDF failed      ${error.message} (retried after 3 minutes; dead-letter queue after 3 tries)`); }
  }
}

console.log("Watching for new photos and PDF jobs. Press Ctrl+C to stop.");
for (;;) {
  await photos().catch(error => console.error(`${time()} photo check error: ${error.message}`));
  await exports().catch(error => console.error(`${time()} PDF check error: ${error.message}`));
  await new Promise(resolve => setTimeout(resolve, 2000));
}
