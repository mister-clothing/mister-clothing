import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient } from "@aws-sdk/lib-dynamodb";
import { awsClientConfig } from "@/aws/config";

let cached: DynamoDBDocumentClient | undefined;
export function dynamo() {
  if (!cached) cached = DynamoDBDocumentClient.from(new DynamoDBClient(awsClientConfig()), { marshallOptions:{ removeUndefinedValues:true } });
  return cached;
}
