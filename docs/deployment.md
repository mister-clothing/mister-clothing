# MisterClothing deployment runbook

Never put credentials in Git. Use a dedicated AWS deployment identity for CDK. The Vercel app needs no AWS keys: the stack creates a least-privilege IAM role that only the production deployment of the `mister-clothing` Vercel project can assume, through Vercel OIDC (`oidc.vercel.com/<team slug>`).

## AWS deployment

1. Sign in to the intended AWS account and select Mumbai (`ap-south-1`).
2. Review: `npm run cdk:synth -- -c environment=production`.
3. Bootstrap once: `npx cdk bootstrap aws://ACCOUNT_ID/ap-south-1`.
4. Deploy: `npx cdk deploy MisterClothing-production -c environment=production`.
   The Vercel team slug and project name default to `sachinsujalv2004-8352s-projects` and `mister-clothing`. Override with `-c vercelTeamSlug=... -c vercelProject=...` if either changes.
5. Copy the stack outputs into Vercel's Production environment, using `.env.example` as the checklist. `AWS_ROLE_ARN` is the `VercelRoleArn` output. Do not set `AWS_ACCESS_KEY_ID` or `AWS_SECRET_ACCESS_KEY` on Vercel.
6. Generate `SESSION_SECRET` (`openssl rand -base64 48`) and `OWNER_RECOVERY_KEY` (`openssl rand -hex 16`, exactly 32 characters). Store both as sensitive Vercel variables.
7. Redeploy production on Vercel so the new variables apply.

The runtime role allows only what the app calls: item reads and writes on the six tables, uploads to `quarantine/`, reads of `workspaces/`, `exports/` and `health/`, photo deletion under `workspaces/*/items/*/images/*`, sending export jobs, and invoking the budget-control function.

## First access

Open `/bootstrap`, enter the recovery key, and choose a strong owner password. The protected identity is Dikshit Surana / `dikshit`. Bootstrap closes after success.

## Production checks

- Confirm DynamoDB and S3 show Connected in owner Settings.
- Confirm the budget defaults to USD 20 and exercise an authenticated update.
- Upload JPEG, PNG and WebP; reject SVG and files over 8 MB.
- Create a catalogue PDF export and confirm it becomes ready.
- Delete a test photo as an owner or manager and confirm its active S3 objects and stock entry are removed.
- Confirm managers cannot target Dikshit Surana and salespeople cannot mutate stock.
- Confirm PITR, S3 Block Public Access, versioning and lifecycle rules in AWS.
- Perform a DynamoDB restore rehearsal before customer onboarding.

The Vercel application can be deployed before AWS variables exist. Public pages render, but authentication and portal data operations require AWS resources and environment variables.
