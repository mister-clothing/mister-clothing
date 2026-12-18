# Mister Clothing: manual AWS backend setup (production)

This builds, by hand in the AWS console, exactly what `infra/stack.ts` would create with CDK.
Do every step in region **Asia Pacific (Mumbai) `ap-south-1`**, except the Budget (Budgets is global).

Write down every value marked **[record]**; step 10 needs them.

## Folders involved

| Folder / file | What it is | Used in step |
|---|---|---|
| `infra/stack.ts` | The source of truth for every resource below | all |
| `infra/lambda/image-processor.cjs` | Image check Lambda (plain JS, no build) | 4 |
| `infra/lambda/export-processor.ts` | Catalogue PDF Lambda (TypeScript, must be bundled) | 6 |
| `src/config/env.ts` | Every environment variable the app reads | 10 |
| `src/aws/`, `src/repositories/`, `src/services/health.ts` | App code that calls DynamoDB, S3, SQS, Lambda | 9 (permissions) |
| `src/app/api/` | API routes that run on Vercel and use the above | 11 |
| `.env.example` | Checklist of Vercel variables | 10 |

---

## 1. DynamoDB: 6 tables

DynamoDB → Tables → **Create table**, six times. Same settings for all:

- Partition key: `pk` (String). Sort key: `sk` (String)
- Table settings: **Customize** → Capacity mode **Provisioned**, auto scaling **off**
- No secondary indexes

| Table name | Read | Write | TTL attribute |
|---|---|---|---|
| `mister-clothing-identities-production` | 4 | 4 | `ttl` |
| `mister-clothing-workspaces-production` | 4 | 4 | none |
| `mister-clothing-inventory-production` | 8 | 8 | none |
| `mister-clothing-catalogues-production` | 3 | 3 | none |
| `mister-clothing-audit-production` | 2 | 2 | `ttl` |
| `mister-clothing-rateLimits-production` | 3 | 3 | `ttl` |

After each table is Active:
- **Backups** tab → Point-in-time recovery → Edit → On, recovery period **35 days**
- **Additional settings** → Deletion protection → On
- For the three TTL tables: **Additional settings** → Time to Live → Turn on, attribute name `ttl`

Mind the capital `R` in `rateLimits`.

## 2. S3: image bucket

S3 → **Create bucket**
- Name: e.g. `mister-clothing-images-production-<random>` **[record: BUCKET_NAME]**
- Region: ap-south-1
- Object Ownership: ACLs disabled
- **Block all public access: on** (all 4 boxes)
- Bucket Versioning: **Enable**
- Default encryption: SSE-S3

After it is created:

**Permissions → Bucket policy** (forces HTTPS):
```json
{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Deny",
    "Principal": { "AWS": "*" },
    "Action": "s3:*",
    "Resource": ["arn:aws:s3:::BUCKET_NAME", "arn:aws:s3:::BUCKET_NAME/*"],
    "Condition": { "Bool": { "aws:SecureTransport": "false" } }
  }]
}
```

**Permissions → CORS** (browser uploads go straight to S3):
```json
[{
  "AllowedMethods": ["POST", "GET", "HEAD"],
  "AllowedOrigins": ["https://mister-clothing.vercel.app"],
  "AllowedHeaders": ["content-type"],
  "MaxAgeSeconds": 300
}]
```
If you use a custom domain, add it to `AllowedOrigins`.

**Management → Lifecycle rules**: create three:
1. `quarantine`: prefix `quarantine/` → Expire current versions after **1 day**
2. `exports`: prefix `exports/` → Expire current versions after **7 days**
3. `old-versions`: whole bucket → Permanently delete noncurrent versions after **7 days**

**Health object**: upload a file with key `health/ready` whose content is `ok`.
The app's health check reads it (`src/services/health.ts`). Without it, Settings shows S3 "Not connected".

## 3. SQS: export queues

SQS → **Create queue** (Standard), twice:

1. `mister-clothing-export-dlq-production`
   - Message retention: **14 days**. Encryption: **SSE-SQS**
2. `mister-clothing-export-production`
   - Visibility timeout: **3 minutes**. Encryption: **SSE-SQS**
   - Dead-letter queue: on → the DLQ above, Maximum receives **3**
   - **[record: queue URL → G2W_EXPORT_QUEUE_URL]**

## 4. Lambda: ImageProcessor

Package it (no build needed):
```bash
cd infra/lambda && zip ../../image-processor.zip image-processor.cjs && cd ../..
```

Lambda → **Create function** → Author from scratch
- Name `mister-clothing-image-processor-production`, Runtime **Node.js 22.x**, arch x86_64
- Upload `image-processor.zip`
- Runtime settings → Handler: `image-processor.handler`
- Configuration → General: Memory **1024 MB**, Timeout **30 s**
- Environment variables:
  - `BUCKET` = BUCKET_NAME
  - `INVENTORY_TABLE` = `mister-clothing-inventory-production`
  - `WORKSPACES_TABLE` = `mister-clothing-workspaces-production`
- Execution role: add this inline policy (replace `ACCOUNT_ID` and `BUCKET_NAME`):
```json
{
  "Version": "2012-10-17",
  "Statement": [
    { "Effect": "Allow", "Action": ["s3:GetObject", "s3:PutObject", "s3:DeleteObject", "s3:ListBucket"],
      "Resource": ["arn:aws:s3:::BUCKET_NAME", "arn:aws:s3:::BUCKET_NAME/*"] },
    { "Effect": "Allow", "Action": ["dynamodb:PutItem", "dynamodb:UpdateItem", "dynamodb:DeleteItem", "dynamodb:BatchWriteItem"],
      "Resource": [
        "arn:aws:dynamodb:ap-south-1:ACCOUNT_ID:table/mister-clothing-inventory-production",
        "arn:aws:dynamodb:ap-south-1:ACCOUNT_ID:table/mister-clothing-workspaces-production"] }
  ]
}
```

**Trigger**: S3 bucket → Properties → Event notifications → Create
- Prefix `quarantine/`, Event types: **All object create events**, Destination: this Lambda.

## 5. Budget

Billing → Budgets → **Create budget** → Customize → **Cost budget**
- Name exactly `MisterClothing-production`, period Monthly, fixed amount **20 USD**
- Add an email alert if you want one.

## 6. Lambda: ExportProcessor (makes catalogue PDFs)

This file is TypeScript and imports `pdf-lib`, so bundle it first (from the repo root):
```bash
npx esbuild infra/lambda/export-processor.ts --bundle --platform=node --target=node22 \
  --format=cjs --minify --outfile=build/export-processor/index.js
cd build/export-processor && zip ../../export-processor.zip index.js && cd ../..
```

Lambda → **Create function**
- Name `mister-clothing-export-processor-production`, Runtime **Node.js 22.x**
- Upload `export-processor.zip`, Handler `index.handler`
- Memory **1024 MB**, Timeout **2 min**
- Environment variables:
  - `BUCKET` = BUCKET_NAME
  - `CATALOGUES_TABLE` = `mister-clothing-catalogues-production`
- Execution role: attach managed policy **AWSLambdaSQSQueueExecutionRole**, plus inline:
```json
{
  "Version": "2012-10-17",
  "Statement": [
    { "Effect": "Allow", "Action": ["s3:GetObject", "s3:PutObject", "s3:DeleteObject", "s3:ListBucket"],
      "Resource": ["arn:aws:s3:::BUCKET_NAME", "arn:aws:s3:::BUCKET_NAME/*"] },
    { "Effect": "Allow", "Action": ["dynamodb:GetItem", "dynamodb:Query", "dynamodb:PutItem", "dynamodb:UpdateItem", "dynamodb:DeleteItem"],
      "Resource": "arn:aws:dynamodb:ap-south-1:ACCOUNT_ID:table/mister-clothing-catalogues-production" }
  ]
}
```
- **Add trigger** → SQS → `mister-clothing-export-production`, Batch size **1**.

## 7. Lambda: BudgetControl (lets the owner change the budget from Settings)

Lambda → **Create function**
- Name `mister-clothing-budget-control-production` **[record → G2W_BUDGET_FUNCTION]**
- Runtime **Node.js 22.x**, Memory **256 MB**, Timeout **10 s**, Handler `index.handler`
- Code: paste this into `index.js` (same code as in `infra/stack.ts`):
```js
const {BudgetsClient,DescribeBudgetCommand,UpdateBudgetCommand}=require('@aws-sdk/client-budgets');
const c=new BudgetsClient({region:'us-east-1'});
exports.handler=async(e)=>{const n=Number(e.budgetUsd);if(!Number.isInteger(n)||n<5||n>500)throw new Error('Invalid budget');
const a=(await c.send(new DescribeBudgetCommand({AccountId:process.env.AWS_ACCOUNT_ID,BudgetName:process.env.BUDGET_NAME}))).Budget;
a.BudgetLimit={Amount:String(n),Unit:'USD'};
await c.send(new UpdateBudgetCommand({AccountId:process.env.AWS_ACCOUNT_ID,NewBudget:a}));return{budgetUsd:n};};
```
- Environment variables: `AWS_ACCOUNT_ID` = your 12-digit account ID, `BUDGET_NAME` = `MisterClothing-production`
- Execution role inline policy: `budgets:ViewBudget`, `budgets:ModifyBudget` on `*`.

## 8. Lambda function settings to double-check

- Lambdas need no VPC.
- When creating each function, keep **"Create a new role with basic Lambda permissions"** so it can write CloudWatch logs, then add the inline policies above to that role (Configuration → Permissions → role name → Add permissions → Create inline policy).
- After saving, use each function's **Test** tab only for BudgetControl (`{"budgetUsd":20}`). The other two are driven by S3/SQS.

## 9. IAM: runtime role for Vercel (no access keys)

Vercel signs each function with a short-lived OIDC token. AWS trusts that token and hands out
1-hour credentials for one role, so no AWS keys are stored in Vercel.

**9-pre. Turn on Team OIDC in Vercel first.** Vercel → Project `mister-clothing` → Settings → Security →
**Secure backend access with OIDC federation** → Enabled, Issuer mode **Team**, Save. The trust policy below
expects the team issuer `oidc.vercel.com/<team slug>`. In Global mode the issuer is plain `oidc.vercel.com`,
so every AssumeRole fails and Settings shows "Not connected".

**9a. Identity provider.** IAM → Identity providers → Add provider → **OpenID Connect**
- Provider URL: `https://oidc.vercel.com/sachinsujalv2004-8352s-projects`
- Audience: `https://vercel.com/sachinsujalv2004-8352s-projects`

**9b. Role.** IAM → Roles → Create role → **Custom trust policy**, name `mister-clothing-vercel-production`,
max session duration 1 hour **[record: role ARN → AWS_ROLE_ARN]**. Trust policy (replace `ACCOUNT_ID`):
```json
{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Principal": { "Federated": "arn:aws:iam::ACCOUNT_ID:oidc-provider/oidc.vercel.com/sachinsujalv2004-8352s-projects" },
    "Action": "sts:AssumeRoleWithWebIdentity",
    "Condition": { "StringEquals": {
      "oidc.vercel.com/sachinsujalv2004-8352s-projects:aud": "https://vercel.com/sachinsujalv2004-8352s-projects",
      "oidc.vercel.com/sachinsujalv2004-8352s-projects:sub": "owner:sachinsujalv2004-8352s-projects:project:mister-clothing:environment:production"
    } }
  }]
}
```
Only the **production** deployment of the `mister-clothing` project can use this role.

**9c. Permissions.** Add this inline policy to the role (replace `ACCOUNT_ID`, `BUCKET_NAME`, `QUEUE_NAME` = `mister-clothing-export-production`):
```json
{
  "Version": "2012-10-17",
  "Statement": [
    { "Sid": "Tables", "Effect": "Allow",
      "Action": ["dynamodb:GetItem", "dynamodb:PutItem", "dynamodb:UpdateItem", "dynamodb:DeleteItem",
                 "dynamodb:Query", "dynamodb:ConditionCheckItem"],
      "Resource": "arn:aws:dynamodb:ap-south-1:ACCOUNT_ID:table/mister-clothing-*-production" },
    { "Sid": "BucketHead", "Effect": "Allow", "Action": "s3:ListBucket", "Resource": "arn:aws:s3:::BUCKET_NAME" },
    { "Sid": "Uploads", "Effect": "Allow", "Action": "s3:PutObject", "Resource": "arn:aws:s3:::BUCKET_NAME/quarantine/*" },
    { "Sid": "Reads", "Effect": "Allow", "Action": "s3:GetObject",
      "Resource": ["arn:aws:s3:::BUCKET_NAME/workspaces/*", "arn:aws:s3:::BUCKET_NAME/exports/*", "arn:aws:s3:::BUCKET_NAME/health/*"] },
    { "Sid": "PhotoDelete", "Effect": "Allow", "Action": "s3:DeleteObject",
      "Resource": "arn:aws:s3:::BUCKET_NAME/workspaces/*/items/*/images/*" },
    { "Sid": "Exports", "Effect": "Allow", "Action": "sqs:SendMessage",
      "Resource": "arn:aws:sqs:ap-south-1:ACCOUNT_ID:QUEUE_NAME" },
    { "Sid": "Budget", "Effect": "Allow", "Action": "lambda:InvokeFunction",
      "Resource": "arn:aws:lambda:ap-south-1:ACCOUNT_ID:function:mister-clothing-budget-control-production" }
  ]
}
```

## 10. Vercel environment variables (Production)

Vercel → Project `mister-clothing` → Settings → Environment Variables, scope **Production**:

| Variable | Value |
|---|---|
| `AWS_REGION` | `ap-south-1` |
| `AWS_ROLE_ARN` | role ARN from step 9b (do **not** set AWS access keys) |
| `G2W_IDENTITIES_TABLE` | `mister-clothing-identities-production` |
| `G2W_WORKSPACES_TABLE` | `mister-clothing-workspaces-production` |
| `G2W_INVENTORY_TABLE` | `mister-clothing-inventory-production` |
| `G2W_CATALOGUES_TABLE` | `mister-clothing-catalogues-production` |
| `G2W_AUDIT_TABLE` | `mister-clothing-audit-production` |
| `G2W_RATE_LIMITS_TABLE` | `mister-clothing-rateLimits-production` |
| `G2W_BUCKET` | BUCKET_NAME |
| `G2W_BUDGET_FUNCTION` | `mister-clothing-budget-control-production` |
| `G2W_EXPORT_QUEUE_URL` | queue URL from step 3 |
| `SESSION_SECRET` | output of `openssl rand -base64 48` (min 32 chars) |
| `OWNER_RECOVERY_KEY` | output of `openssl rand -hex 16` (**exactly 32 chars**, keep it safe) |

Then **Redeploy** production (env changes only apply to new deployments).

## 11. First login and checks

1. Open `https://mister-clothing.vercel.app/bootstrap`, enter `OWNER_RECOVERY_KEY`, set the owner (`dikshit`) password. Bootstrap closes after this.
2. Settings → System: DynamoDB and S3 both show **Connected**.
3. Upload a JPEG/PNG/WebP photo to a stock item. It should appear within a few seconds (S3 → Lambda → DynamoDB). Check the ImageProcessor's CloudWatch logs if it doesn't.
4. Create a catalogue PDF export. It should become ready (SQS → ExportProcessor). Failed jobs land in the DLQ.
5. Change the budget in Settings and confirm it changes in AWS Budgets.
6. Confirm a manager can't edit Dikshit and a salesperson can't change stock.

## Alternative: one command instead of steps 1–9

With AWS credentials on your machine, CDK creates steps 1–9 (including the Vercel OIDC role) from `infra/stack.ts`:
```bash
npx cdk bootstrap aws://ACCOUNT_ID/ap-south-1   # once per account
npx cdk deploy MisterClothing-production -c environment=production
```
CDK picks its own names for the bucket, queue and Lambdas. Use its printed outputs in step 10 (`VercelRoleArn` → `AWS_ROLE_ARN`). Steps 10–11 are still manual.
