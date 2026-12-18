// Creates the tables, photo bucket and job queues from infra/stack.ts on a local AWS backend.
// Safe to run again: anything that already exists is kept.
import { CreateTableCommand, DynamoDBClient, UpdateTimeToLiveCommand, waitUntilTableExists } from "@aws-sdk/client-dynamodb";
import { CreateBucketCommand, PutBucketCorsCommand, PutBucketVersioningCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { CreateQueueCommand, GetQueueAttributesCommand, SQSClient } from "@aws-sdk/client-sqs";
import { names, region } from "./names.mjs";

const exists = error => ["ResourceInUseException", "ResourceConflictException", "BucketAlreadyOwnedByYou", "BucketAlreadyExists", "QueueAlreadyExists"].includes(error?.name);
export async function idempotent(label, run) {
  try { const result = await run(); console.log(`created  ${label}`); return result; }
  catch (error) { if (!exists(error)) throw error; console.log(`exists   ${label}`); }
}

export async function createCore() {
  const dynamo = new DynamoDBClient({ region }), s3 = new S3Client({ region, forcePathStyle: true }), sqs = new SQSClient({ region, useQueueUrlAsEndpoint: false });
  for (const [key, table] of Object.entries(names.tables)) {
    await idempotent(`table ${table}`, () => dynamo.send(new CreateTableCommand({
      TableName: table,
      AttributeDefinitions: [{ AttributeName: "pk", AttributeType: "S" }, { AttributeName: "sk", AttributeType: "S" }],
      KeySchema: [{ AttributeName: "pk", KeyType: "HASH" }, { AttributeName: "sk", KeyType: "RANGE" }],
      BillingMode: "PAY_PER_REQUEST"
    })));
    await waitUntilTableExists({ client: dynamo, maxWaitTime: 60 }, { TableName: table });
    if (["identities", "audit", "rateLimits"].includes(key))
      await dynamo.send(new UpdateTimeToLiveCommand({ TableName: table, TimeToLiveSpecification: { Enabled: true, AttributeName: "ttl" } })).catch(error => {
        if (!/already enabled/i.test(String(error?.message))) throw error;
      });
  }

  const Bucket = names.bucket;
  await idempotent(`bucket ${Bucket}`, () => s3.send(new CreateBucketCommand({ Bucket, CreateBucketConfiguration: { LocationConstraint: region } })));
  await s3.send(new PutBucketVersioningCommand({ Bucket, VersioningConfiguration: { Status: "Enabled" } }));
  await s3.send(new PutBucketCorsCommand({ Bucket, CORSConfiguration: { CORSRules: [{
    AllowedMethods: ["POST", "GET", "HEAD"], AllowedOrigins: ["http://localhost:3000"], AllowedHeaders: ["content-type"], MaxAgeSeconds: 300
  }] } }));
  await s3.send(new PutObjectCommand({ Bucket, Key: "health/ready", Body: "ok", ContentType: "text/plain" }));
  console.log("ready    health/ready object");

  const dlq = await sqs.send(new CreateQueueCommand({ QueueName: names.deadLetterQueue, Attributes: { MessageRetentionPeriod: "1209600" } }));
  const dlqArn = (await sqs.send(new GetQueueAttributesCommand({ QueueUrl: dlq.QueueUrl, AttributeNames: ["QueueArn"] }))).Attributes.QueueArn;
  const queue = await sqs.send(new CreateQueueCommand({ QueueName: names.queue, Attributes: {
    VisibilityTimeout: "180", RedrivePolicy: JSON.stringify({ deadLetterTargetArn: dlqArn, maxReceiveCount: "3" })
  } }));
  const queueArn = (await sqs.send(new GetQueueAttributesCommand({ QueueUrl: queue.QueueUrl, AttributeNames: ["QueueArn"] }))).Attributes.QueueArn;
  console.log(`ready    queues (account ${queueArn.split(":")[4]})`);
  return { queueUrl: queue.QueueUrl, queueArn };
}
