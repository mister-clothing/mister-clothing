import { LambdaClient } from "@aws-sdk/client-lambda";
import { S3Client } from "@aws-sdk/client-s3";
import { SQSClient } from "@aws-sdk/client-sqs";
import { awsCredentialsProvider } from "@vercel/oidc-aws-credentials-provider";
import { parseEnv } from "@/config/env";

type Credentials = ReturnType<typeof awsCredentialsProvider>;
let credentials: Credentials | undefined;

/**
 * Shared AWS SDK client settings.
 *
 * On Vercel, set AWS_ROLE_ARN: each function exchanges its Vercel OIDC token for
 * short-lived credentials on that role, so no long-lived AWS keys are stored.
 * Without AWS_ROLE_ARN the SDK's default chain is used (local AWS profile or keys).
 */
export function awsClientConfig() {
  const env = parseEnv();
  if (!env.AWS_ROLE_ARN) return { region: env.AWS_REGION };
  credentials ??= awsCredentialsProvider({ roleArn: env.AWS_ROLE_ARN, roleSessionName: "mister-clothing-vercel" });
  return { region: env.AWS_REGION, credentials };
}

let s3Client: S3Client | undefined, sqsClient: SQSClient | undefined, lambdaClient: LambdaClient | undefined;
export const s3 = () => (s3Client ??= new S3Client(awsClientConfig()));
export const sqs = () => (sqsClient ??= new SQSClient(awsClientConfig()));
export const lambda = () => (lambdaClient ??= new LambdaClient(awsClientConfig()));
