// Resource names and safety checks shared by the local AWS backends:
// AWS Emulator (docs/docker-local-backend.md) and Floci (docs/floci-local-backend.md).
export const region = "ap-south-1";
export const names = {
  tables: Object.fromEntries(["identities", "workspaces", "inventory", "catalogues", "audit", "rateLimits"].map(name => [name, `mister-clothing-${name}-local`])),
  bucket: "mister-clothing-images-local",
  queue: "mister-clothing-export-local",
  deadLetterQueue: "mister-clothing-export-dlq-local",
  imageFunction: "mister-clothing-image-processor-local",
  exportFunction: "mister-clothing-export-processor-local",
  budgetFunction: "mister-clothing-budget-control-local",
  budget: "MisterClothing-local",
  lambdaRole: "arn:aws:iam::000000000000:role/mister-clothing-lambda-local"
};

/**
 * Stop unless every AWS call goes to a local backend on this machine, never to real AWS:
 * AWS Emulator (HTTPS, its own per-run keys) or Floci (HTTP on port 4566, placeholder key "test").
 */
export function localGuard() {
  const endpoint = process.env.AWS_ENDPOINT_URL ?? "", key = process.env.AWS_ACCESS_KEY_ID;
  const emulator = /^https:\/\/(127\.0\.0\.1|localhost):\d+\/?$/.test(endpoint) && !key;
  const floci = /^http:\/\/(127\.0\.0\.1|localhost):4566\/?$/.test(endpoint) && key === "test";
  if ((!emulator && !floci) || process.env.AWS_ROLE_ARN) {
    console.error("Refusing to run: load local backend settings first (npm run floci:setup / npm run emulator:setup).");
    process.exit(1);
  }
  return floci ? "floci" : "emulator";
}
