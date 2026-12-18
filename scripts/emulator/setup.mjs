// Creates the Mister Clothing backend inside the local AWS Emulator (docs/docker-local-backend.md).
// The emulator keeps everything in memory, so run this after every emulator start:
//   npm run emulator:setup
// It refuses to run unless AWS_ENDPOINT_URL points at the local emulator, so it can never touch real AWS.
import { readFileSync } from "node:fs";
import { createCore } from "../local-aws/core.mjs";
import { localGuard, names, region } from "../local-aws/names.mjs";

if (localGuard() !== "emulator") { console.error("These are not the AWS Emulator settings."); process.exit(1); }
const { queueUrl } = await createCore();

const envLocal = (() => { try { return readFileSync(".env.local", "utf8"); } catch { return ""; } })();
const wanted = {
  AWS_REGION: region,
  G2W_IDENTITIES_TABLE: names.tables.identities, G2W_WORKSPACES_TABLE: names.tables.workspaces,
  G2W_INVENTORY_TABLE: names.tables.inventory, G2W_CATALOGUES_TABLE: names.tables.catalogues,
  G2W_AUDIT_TABLE: names.tables.audit, G2W_RATE_LIMITS_TABLE: names.tables.rateLimits,
  G2W_BUCKET: names.bucket, G2W_EXPORT_QUEUE_URL: queueUrl
};
const missing = Object.entries(wanted).filter(([key, value]) => !envLocal.includes(`${key}=${value}`));
console.log(missing.length ? `\nAdd or fix these lines in .env.local:\n${missing.map(([k, v]) => `${k}=${v}`).join("\n")}` : "\n.env.local already matches. Backend ready.");
