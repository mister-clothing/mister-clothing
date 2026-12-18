# Run the Mister Clothing backend on Docker (local testing)

> **Recommended instead: Floci** ([floci-local-backend.md](floci-local-backend.md)). It runs the real
> Lambda functions, needs no certificate in the browser and keeps data across restarts.
> This AWS Emulator guide still works as an alternative.

This guide runs a pretend copy of AWS on your Mac, inside Docker, and points the app at it.
Nothing here touches your real AWS account, and nothing costs money.

The pretend AWS is **AWS Emulator**, made by AWS. It pretends to be DynamoDB (database),
S3 (photo storage), SQS (job queue) and more, at the address `https://127.0.0.1:9297`.

```
Browser ──► the app (npm run dev, http://localhost:3000)
                │
                ▼
     Docker container "aws-emulator" (https://127.0.0.1:9297)
       ├─ DynamoDB: 6 tables
       ├─ S3: 1 photo bucket
       └─ SQS: 2 queues (PDF jobs)
```

**Read this first:**

- **Everything disappears when the container stops.** The emulator keeps data only in memory.
  After every restart you redo Parts 4 to 6. Part 12 shows the short restart routine.
- **Testing only.** It uses a fake account `000000000000`. Never put real customer data in it.
- **Two background helpers are run by hand.** In real AWS, a "photo checker" and a "PDF maker"
  (Lambda functions) run on their own. Here you run them yourself with one command each (Part 10).
- **Budget control doesn't work here.** Changing the budget in Settings shows "not configured".
  That's expected.
- You type every command in the **Terminal** app (Applications → Utilities → Terminal).
  Copy each grey box **whole** and press Enter.

## Quick start: shortcuts (after Parts 1–5 have been done once)

The project has three shortcuts. They load the emulator settings from `~/.aws/emulator/9297.env` themselves:

| Command | Does | Replaces |
|---|---|---|
| `npm run emulator:setup` | Creates the tables, bucket and queues, and tells you if `.env.local` needs changes. Run it after every emulator start. | Part 6 and Part 7.2 |
| `npm run dev:emulator` | Starts the app connected to the emulator. | Part 10 |
| `npm run emulator:workers` | Keeps running and processes new photos and PDF jobs on its own. | Part 11 |

Every restart, in three Terminal windows inside the project folder:
1. Start the emulator (Part 4.2 and 4.3), then `npm run emulator:setup`.
2. `npm run dev:emulator`
3. `npm run emulator:workers`
4. Trust the new certificate (Part 9), then open http://localhost:3000/bootstrap.

The scripts refuse to run unless they're pointed at the emulator on your Mac, so they can never touch real AWS.

---

## Part 1: Check Docker Desktop

1. Open **Docker Desktop** from Applications.
2. If it asks you to sign in, you can click **Skip**. An account isn't needed.
3. Wait until the bottom-left corner says **Engine running** (green).
4. Open a **new** Terminal window and type:
   ```bash
   docker --version
   docker info --format '{{.ServerVersion}}'
   ```
   - **Both print a version number:** good, go to Part 2.
   - **`command not found: docker`:** your Terminal can't find Docker yet. Fix it once:
     ```bash
     echo 'export PATH="$HOME/.docker/bin:$PATH"' >> ~/.zshrc
     ```
     Close the Terminal window, open a new one, and try again.
   - **"Cannot connect to the Docker daemon":** Docker Desktop isn't running yet.
     Open it and wait for **Engine running**.

**Options in Docker Desktop:** the default settings are fine. You don't need to change memory,
CPU or anything else.

## Part 2: Install the AWS command-line tool

You use the AWS command-line tool (`aws`) to create the tables, bucket and queues inside the emulator.

1. Download: https://awscli.amazonaws.com/AWSCLIV2.pkg
2. Double-click it. Click **Continue** through the steps.
   When asked, choose **Install for all users of this computer**, then **Install**,
   and enter your Mac password.
3. In a **new** Terminal window:
   ```bash
   aws --version
   ```
   You should see something like `aws-cli/2.x.x`.

Don't run `aws configure` or `aws login`. The emulator brings its own test keys (Part 4).

## Part 3: Build the emulator image (once)

An "image" is a ready-to-run box. AWS doesn't publish one, so you build it from a recipe called
a **Dockerfile**.

**3.1** Make a folder for it and go into it:
```bash
mkdir -p ~/aws-emulator-image
cd ~/aws-emulator-image
```

**3.2** Write the recipe. Copy this whole box, from `cat` to the final `EOF`:
```bash
cat > Dockerfile <<'EOF'
FROM public.ecr.aws/amazonlinux/amazonlinux:2023-minimal
ARG TARGETARCH
RUN case "$TARGETARCH" in arm64) a=aarch64 ;; amd64) a=x86_64 ;; *) exit 1 ;; esac \
    && curl -fsSLo /tmp/aws-emulator.rpm \
       "https://downloads.aws.com/aws-emulator/packages/aws-emulator/LTS/latest/aws-emulator-$a.rpm" \
    && rpm -i /tmp/aws-emulator.rpm && rm /tmp/aws-emulator.rpm \
    && mkdir -p /home/emulator && chown 1000 /home/emulator
USER 1000
ENV HOME=/home/emulator
ENV PATH=/opt/aws-emulator/bin:$PATH
EXPOSE 9297
ENTRYPOINT ["aws-emulator", "-b", "0.0.0.0"]
EOF
```

What each line does:

| Line | Meaning |
|---|---|
| `FROM …amazonlinux:2023-minimal` | Start from a small Amazon Linux system. |
| `ARG TARGETARCH` | Docker fills in your chip type: `arm64` for Apple chips, `amd64` for Intel. |
| `RUN case … curl … rpm -i …` | Download the **latest** emulator for your chip and install it. |
| `USER 1000` | Run as a normal user, not as the all-powerful "root" user. |
| `ENV HOME / PATH` | Tell the system where the emulator's home folder and program are. |
| `EXPOSE 9297` | The emulator listens on port 9297. |
| `ENTRYPOINT … -b 0.0.0.0` | Start the emulator when the box starts. `-b 0.0.0.0` lets Docker pass the port through to your Mac. |

**3.3** Build it (takes 1–3 minutes the first time):
```bash
docker build -t aws-emulator .
```
- `-t aws-emulator` gives the image the name `aws-emulator`.
- `.` means "use the Dockerfile in this folder".

It should end with something like `naming to docker.io/library/aws-emulator`.

**Updating later.** To get a newer emulator, rebuild without the saved copy:
`docker build --pull --no-cache -t aws-emulator .`

## Part 4: Start the emulator

**4.1** Make the folder where the emulator writes its test keys and certificate, then a private
Docker network. Do this **before** the first start, or Docker creates the folder owned by root and
nothing can read it.
```bash
mkdir -p ~/.aws/emulator/9297
docker network create aws-emulator
```
(If the second line says the network "already exists", that's fine.)

**4.2** Start it:
```bash
docker run -d --rm --name aws-emulator \
  --network aws-emulator \
  --cap-drop ALL --security-opt no-new-privileges --read-only \
  -p 127.0.0.1:9297:9297 \
  -v "$HOME/.aws/emulator/9297:/home/emulator/.aws/emulator/9297" \
  -e EMULATOR_TELEMETRY=off \
  aws-emulator
```

Every option explained:

| Option | Meaning |
|---|---|
| `-d` | Run in the background, so the Terminal stays free. |
| `--rm` | Delete the container when it stops. The image stays. |
| `--name aws-emulator` | Give the running container a name, so you can stop it by name. |
| `--network aws-emulator` | Put it on its own private Docker network, away from other containers. |
| `--cap-drop ALL` | Remove extra system powers it doesn't need. |
| `--security-opt no-new-privileges` | It can never gain more powers later. |
| `--read-only` | Its system files can't be changed. |
| `-p 127.0.0.1:9297:9297` | Make port 9297 reachable **only from your Mac**. Never write `-p 9297:9297`: that opens it to everyone on your Wi-Fi. |
| `-v "$HOME/.aws/emulator/9297:…"` | Share the folder from 4.1, so your Mac can read the emulator's test keys (`emulator_credentials`), settings (`config`) and certificate (`ca.pem`). |
| `-e EMULATOR_TELEMETRY=off` | Don't send anonymous usage data to AWS. **Telemetry is on by default**; remove this line if you're happy to share it. |
| `aws-emulator` (last) | The image name from Part 3. |

Other options you can add **after** the final `aws-emulator`:
- `--idle-timeout 900` stops it after 15 minutes of no use.
- `-p 9300` uses a different port. If you do this, change **9297 to 9300 everywhere** in this
  guide, including the `-p` and `-v` lines above.

**4.3** Wait until it's ready (a few seconds):
```bash
for i in $(seq 30); do
  curl -sf --cacert ~/.aws/emulator/9297/ca.pem https://127.0.0.1:9297/__admin/health && break
  sleep 1
done
```
It should print `ok`.

**Useful checks:**
- `docker ps` lists running containers. You should see `aws-emulator`.
- `docker logs aws-emulator` shows the emulator's messages.
  A warning that telemetry state can't be stored is normal.
- In Docker Desktop, the **Containers** tab shows it too.

## Part 5: Point your Terminal at the emulator

**5.1** Write the settings file (once):
```bash
cat > ~/.aws/emulator/9297.env <<'EOF'
export AWS_ENDPOINT_URL=https://127.0.0.1:9297
export AWS_SHARED_CREDENTIALS_FILE=$HOME/.aws/emulator/9297/emulator_credentials
export AWS_CONFIG_FILE=$HOME/.aws/emulator/9297/config
export AWS_CA_BUNDLE=$HOME/.aws/emulator/9297/ca.pem
export NODE_EXTRA_CA_CERTS=$HOME/.aws/emulator/9297/ca.pem
export AWS_EC2_METADATA_DISABLED=true
export AWS_REGION=ap-south-1
export AWS_DEFAULT_REGION=ap-south-1
export AWS_PAGER=""
unset AWS_ACCESS_KEY_ID AWS_SECRET_ACCESS_KEY AWS_SESSION_TOKEN AWS_PROFILE AWS_DEFAULT_PROFILE \
  AWS_WEB_IDENTITY_TOKEN_FILE AWS_ROLE_ARN AWS_ROLE_SESSION_NAME AWS_CONTAINER_CREDENTIALS_RELATIVE_URI \
  AWS_CONTAINER_CREDENTIALS_FULL_URI AWS_CONTAINER_AUTHORIZATION_TOKEN
EOF
```

| Line | Meaning |
|---|---|
| `AWS_ENDPOINT_URL` | Send **every** AWS call to the emulator instead of real AWS. |
| `AWS_SHARED_CREDENTIALS_FILE` | Use the emulator's test keys. They are new on every start. |
| `AWS_CONFIG_FILE` | Use the emulator's settings file. |
| `AWS_CA_BUNDLE` | Trust the emulator's own HTTPS certificate (for the `aws` tool). |
| `NODE_EXTRA_CA_CERTS` | Same, for the app (Node.js). |
| `AWS_EC2_METADATA_DISABLED` | Never go looking for real AWS keys anywhere else. |
| `AWS_REGION=ap-south-1` | Mumbai. The app only accepts this region, so everything uses it. |
| `AWS_PAGER=""` | Print results directly instead of in a scrolling viewer. |
| `unset …` | Remove any real AWS keys from this window, so they can never be sent. |

**5.2** Load it. Use **one Terminal window** for everything from here on.
I'll call it the **emulator window**.
```bash
source ~/.aws/emulator/9297.env
```
This only affects this one window. Closing the window undoes it.

**5.3** Safety check: which account am I talking to?
```bash
aws sts get-caller-identity
```
You **must** see `"Account": "000000000000"`. **Any other number means you're talking to real
AWS. Stop and don't run anything else**; re-check 5.1 and 5.2.

## Part 6: Create the backend inside the emulator

Stay in the emulator window. These names end in `-local` so they never mix with production names.

### 6.1 DynamoDB: 6 tables

One table, with every option:
```bash
aws dynamodb create-table \
  --table-name mister-clothing-identities-local \
  --attribute-definitions AttributeName=pk,AttributeType=S AttributeName=sk,AttributeType=S \
  --key-schema AttributeName=pk,KeyType=HASH AttributeName=sk,KeyType=RANGE \
  --billing-mode PAY_PER_REQUEST
```

| Option | Meaning |
|---|---|
| `--table-name` | The table's name. The app reads these names from `.env.local` (Part 7). |
| `--attribute-definitions … AttributeType=S` | The two key columns `pk` and `sk` hold text (`S` = string). |
| `--key-schema pk HASH, sk RANGE` | `pk` is the main key (partition key); `sk` sorts rows inside it (sort key). |
| `--billing-mode PAY_PER_REQUEST` | No capacity to set. Real AWS uses `PROVISIONED` with fixed read/write numbers; locally it doesn't matter. |

Now the other five (one loop):
```bash
for t in workspaces inventory catalogues audit rateLimits; do
  aws dynamodb create-table \
    --table-name mister-clothing-$t-local \
    --attribute-definitions AttributeName=pk,AttributeType=S AttributeName=sk,AttributeType=S \
    --key-schema AttributeName=pk,KeyType=HASH AttributeName=sk,KeyType=RANGE \
    --billing-mode PAY_PER_REQUEST > /dev/null && echo "created $t"
done
```
Mind the capital **R** in `rateLimits`.

Wait until all six are ready:
```bash
for t in identities workspaces inventory catalogues audit rateLimits; do
  aws dynamodb wait table-exists --table-name mister-clothing-$t-local && echo "ready $t"
done
```

Turn on auto-delete of expired rows (TTL) for three tables. The app writes the expiry time into a
column called `ttl`:
```bash
for t in identities audit rateLimits; do
  aws dynamodb update-time-to-live --table-name mister-clothing-$t-local \
    --time-to-live-specification "Enabled=true,AttributeName=ttl" > /dev/null && echo "ttl on $t"
done
```

Check:
```bash
aws dynamodb list-tables
```

**Skipped on purpose:** backups (point-in-time recovery) and deletion protection protect real data.
Here everything is wiped on restart anyway.

### 6.2 S3: the photo bucket

Create it:
```bash
aws s3api create-bucket --bucket mister-clothing-images-local \
  --create-bucket-configuration LocationConstraint=ap-south-1
```
- `--bucket` is the bucket name.
- `LocationConstraint=ap-south-1` puts it in Mumbai. Outside `us-east-1`, S3 needs this option.

Keep old versions of files, like production:
```bash
aws s3api put-bucket-versioning --bucket mister-clothing-images-local \
  --versioning-configuration Status=Enabled
```

Let the browser upload straight to the bucket from the app (CORS):
```bash
cat > ~/aws-emulator-image/cors.json <<'EOF'
{"CORSRules":[{"AllowedMethods":["POST","GET","HEAD"],"AllowedOrigins":["http://localhost:3000"],"AllowedHeaders":["content-type"],"MaxAgeSeconds":300}]}
EOF
aws s3api put-bucket-cors --bucket mister-clothing-images-local \
  --cors-configuration file://$HOME/aws-emulator-image/cors.json
```

| CORS field | Meaning |
|---|---|
| `AllowedMethods` | The browser may upload (`POST`) and read (`GET`, `HEAD`). |
| `AllowedOrigins` | Only pages from `http://localhost:3000`, your local app. |
| `AllowedHeaders` | The browser may send a `content-type` header. |
| `MaxAgeSeconds` | The browser remembers this permission for 5 minutes. |

Add the "health" file the Settings page checks for:
```bash
printf ok > ~/aws-emulator-image/ready.txt
aws s3api put-object --bucket mister-clothing-images-local --key health/ready \
  --body ~/aws-emulator-image/ready.txt --content-type text/plain
```

**Skipped on purpose:**
- Lifecycle rules (auto-delete after 1 or 7 days): nothing lives that long here.
- The HTTPS-only bucket policy: the emulator doesn't enforce policies, and it's always HTTPS anyway.

### 6.3 SQS: the PDF job queues

First, the "dead letter" queue, where jobs that failed 3 times end up:
```bash
DLQ_URL=$(aws sqs create-queue --queue-name mister-clothing-export-dlq-local \
  --attributes MessageRetentionPeriod=1209600 --query QueueUrl --output text)
DLQ_ARN=$(aws sqs get-queue-attributes --queue-url "$DLQ_URL" \
  --attribute-names QueueArn --query Attributes.QueueArn --output text)
echo "$DLQ_ARN"
```
- `MessageRetentionPeriod=1209600` keeps failed jobs for 14 days, in seconds.
- `--query … --output text` prints just the value, which is saved into `DLQ_URL` / `DLQ_ARN`.

Then the main queue:
```bash
cat > ~/aws-emulator-image/queue.json <<EOF
{"VisibilityTimeout":"180","RedrivePolicy":"{\"deadLetterTargetArn\":\"$DLQ_ARN\",\"maxReceiveCount\":\"3\"}"}
EOF
QUEUE_URL=$(aws sqs create-queue --queue-name mister-clothing-export-local \
  --attributes file://$HOME/aws-emulator-image/queue.json --query QueueUrl --output text)
echo "$QUEUE_URL"
```

| Attribute | Meaning |
|---|---|
| `VisibilityTimeout 180` | While a job is being worked on, it's hidden from others for 3 minutes. |
| `RedrivePolicy` | After `maxReceiveCount` = 3 failed tries, move the job to the dead letter queue. |

**Write down the printed queue URL.** Part 7 needs it.

**Skipped on purpose:** queue encryption (SSE-SQS), which protects real data at rest.

## Part 7: Tell the app where everything is

**7.1** Make two secrets (in any Terminal window):
```bash
openssl rand -base64 48     # → SESSION_SECRET (signs login cookies)
openssl rand -hex 16        # → OWNER_RECOVERY_KEY (exactly 32 characters)
```
If `.env.local` already has an `OWNER_RECOVERY_KEY`, keep that one and skip the second line.

**7.2** Open the project folder in VS Code and open **`.env.local`**. Create it if it doesn't
exist: it's in the top folder, next to `package.json`. Add these lines:
```bash
AWS_REGION=ap-south-1
G2W_IDENTITIES_TABLE=mister-clothing-identities-local
G2W_WORKSPACES_TABLE=mister-clothing-workspaces-local
G2W_INVENTORY_TABLE=mister-clothing-inventory-local
G2W_CATALOGUES_TABLE=mister-clothing-catalogues-local
G2W_AUDIT_TABLE=mister-clothing-audit-local
G2W_RATE_LIMITS_TABLE=mister-clothing-rateLimits-local
G2W_BUCKET=mister-clothing-images-local
G2W_EXPORT_QUEUE_URL=paste-the-queue-URL-from-6.3
SESSION_SECRET=paste-the-first-secret
OWNER_RECOVERY_KEY=paste-the-second-secret
```

**Don't add** these locally:
- `AWS_ROLE_ARN` is for Vercel only. Locally it would make the app try to log in to real AWS.
- `G2W_BUDGET_FUNCTION`: budgets aren't emulated.
- Any `AWS_ACCESS_KEY_ID` or `AWS_SECRET_ACCESS_KEY`.

`.env.local` is never uploaded to GitHub (`.gitignore` blocks it).

The emulator gives the queue the same URL after every restart **if** you create it the same way.
If 6.3 ever prints a different URL, update `G2W_EXPORT_QUEUE_URL`.

**Using the new `mister-clothing-app` folder instead?** It has no `.env.local` and no
`node_modules`. Create `.env.local` as above, then run `npm install` in that folder once.

## Part 8: Allow the browser to upload photos to the emulator (dev only)

The site has a security rule (Content-Security-Policy) that only lets the browser upload to
`*.amazonaws.com`. Locally, uploads go to `https://127.0.0.1:9297`, so allow that **in development only**.

In VS Code, open **`next.config.ts`**. Under the existing `scriptSrc` lines, add:
```ts
// Local AWS Emulator (docs/docker-local-backend.md): browser photo uploads go to it in development only.
const uploadSrc = process.env.NODE_ENV === "development"
  ? "https://*.amazonaws.com https://127.0.0.1:9297"
  : "https://*.amazonaws.com";
```
Then in the long `Content-Security-Policy` line, change
```
connect-src 'self' https://*.amazonaws.com;
```
to
```
connect-src 'self' ${uploadSrc};
```
Save. Production is unchanged.

## Part 9: Make your browser trust the emulator's certificate

The emulator uses its own HTTPS certificate. Your browser doesn't know it, so photo uploads would
fail with a security error. (The app's server already trusts it through `NODE_EXTRA_CA_CERTS`.)

1. In any Terminal window:
   ```bash
   open ~/.aws/emulator/9297/ca.pem
   ```
   **Keychain Access** opens and asks where to add it. Choose **login**, then **Add**.
2. In Keychain Access, click **login** on the left and **Certificates** at the top. Find the
   certificate you just added: it's the newest one, and its name mentions the emulator.
3. Double-click it → open **Trust** → set **When using this certificate** to **Always Trust**.
   Close the window and enter your Mac password.
4. Quit and reopen your browser. Chrome and Safari use this. Firefox doesn't: use Chrome or Safari.

**Every emulator restart makes a new certificate.** Repeat this, and delete the old one
(right-click → Delete) so they don't pile up. Remove them all when you're done testing.

## Part 10: Start the app

In the **emulator window** (Part 5.2 loaded):
```bash
cd ~/Documents/GitHub/mister-clothing      # or mister-clothing-app
npm run dev
```
It must run from this window. That's how the app gets the emulator settings.

Open **http://localhost:3000/bootstrap** in Chrome or Safari:
1. Enter the `OWNER_RECOVERY_KEY` from `.env.local`.
2. Choose Dikshit's password (owner username `dikshit`).
3. Log in at **http://localhost:3000/login**.

Bootstrap works once per emulator start, because the owner account is wiped on restart.

## Part 11: Run the two helpers by hand

Open a **second** Terminal window, run `source ~/.aws/emulator/9297.env`, and `cd` into the
project folder. (The first window is busy running the app.)

### 11.1 After uploading a photo: the photo checker

In real AWS this runs automatically. Here: list the photos waiting to be checked:
```bash
aws s3api list-objects-v2 --bucket mister-clothing-images-local --prefix quarantine/ \
  --query 'Contents[].Key' --output text
```
For each key printed (it looks like `quarantine/workspaces/…/source`), run:
```bash
BUCKET=mister-clothing-images-local \
INVENTORY_TABLE=mister-clothing-inventory-local \
WORKSPACES_TABLE=mister-clothing-workspaces-local \
node -e 'require("./infra/lambda/image-processor.cjs").handler({Records:[{s3:{bucket:{name:process.env.BUCKET},object:{key:process.argv[1]}}}]}).then(()=>console.log("done"))' \
  "PASTE-THE-KEY-HERE"
```
It runs the same code as the real photo checker: it checks the file is really a JPEG, PNG or WebP,
moves it to its final place, and marks it ready. Refresh the stock page: the photo shows.

### 11.2 After asking for a catalogue PDF: the PDF maker

Build the PDF maker once per session (it's TypeScript):
```bash
npx esbuild infra/lambda/export-processor.ts --bundle --platform=node --format=cjs \
  --outfile="$TMPDIR/export-processor.cjs"
```
Take the waiting job from the queue and run it:
```bash
read BODY RECEIPT <<< "$(aws sqs receive-message --queue-url "$QUEUE_URL" \
  --query 'Messages[0].[Body,ReceiptHandle]' --output text)"
BUCKET=mister-clothing-images-local CATALOGUES_TABLE=mister-clothing-catalogues-local \
node -e 'require(process.env.TMPDIR+"/export-processor.cjs").handler({Records:[{body:process.argv[1]}]}).then(()=>console.log("done"))' \
  "$BODY"
aws sqs delete-message --queue-url "$QUEUE_URL" --receipt-handle "$RECEIPT"
```
- `$QUEUE_URL` only exists in the window where you ran 6.3. In a new window, set it first:
  `QUEUE_URL=paste-the-queue-URL`.
- If `BODY` is `None`, there was no job waiting.
- The last line removes the finished job. If you skip it, the job reappears after 3 minutes.

## Part 12: Test checklist

| Test | Expected |
|---|---|
| Settings → System | DynamoDB and S3: **Connected** |
| Add, edit, archive stock | Saves and stays after a refresh |
| Upload a photo, then run 11.1 | The photo appears |
| Make a catalogue PDF, then run 11.2 | The PDF becomes ready |
| Add a manager and a salesperson; log in as them | Each sees only what their role allows |
| Change the budget | Shows "not configured" (expected) |

## Part 13: Stop, and start again next time

**Stop** (wipes everything):
```bash
docker stop aws-emulator
```
Press `Ctrl + C` in the window running `npm run dev`.

**Start again** (Part 3 is done once and never repeated):
1. Docker Desktop open → Part 4.2 and 4.3 (start, wait for `ok`).
2. New Terminal window → `source ~/.aws/emulator/9297.env` → Part 5.3 check (`000000000000`).
3. Part 6 (all of it: tables, bucket, queues).
4. Part 9 (trust the new certificate, delete the old one).
5. Part 10 (`npm run dev`, bootstrap, log in).

**Remove everything** when you no longer need it:
```bash
docker stop aws-emulator
docker image rm aws-emulator
docker network rm aws-emulator
rm -rf ~/.aws/emulator ~/aws-emulator-image
```
Then delete the emulator certificates in Keychain Access, and take the `-local` lines out of
`.env.local`.

## Part 14: When something goes wrong

| What you see | What it means / what to do |
|---|---|
| `command not found: docker` | Part 1, step 4 fix. |
| `port is already allocated` on `docker run` | The emulator is already running (`docker ps`), or something else uses 9297. Run `docker stop aws-emulator` and start again. |
| `Conflict. The container name "/aws-emulator" is already in use` | Run `docker stop aws-emulator`, wait 5 seconds, start again. |
| `get-caller-identity` shows another account | You're talking to **real AWS**. Stop. Close the window, open a new one, `source` the file again. |
| `AccessDenied` / `SignatureDoesNotMatch` | The emulator restarted and made new keys. `source` the file again in that window, and restart `npm run dev`. |
| `ResourceNotFoundException` / `NoSuchBucket` | The emulator restarted and everything was wiped. Redo Part 6. |
| Certificate or `SSL` errors in the Terminal | The emulator restarted. `source` the file again. |
| `NotImplemented` (error 501) | This emulator version doesn't support that action yet. It's not your mistake. Rebuild with the latest version (Part 3 "Updating later"). If it persists, the feature can't be tested locally. |
| Settings shows "Not configured" | `.env.local` is missing a name from Part 7. Fix it and restart `npm run dev`. |
| Settings shows "Not connected" | The app wasn't started from the emulator window, or the emulator stopped. |
| Photo upload says "failed" / network error | Part 8 (the security rule) or Part 9 (certificate) is missing. Check the browser console (right-click → Inspect → Console) for "Content Security Policy" or "certificate" errors. |
| The app starts on port **3001** | Something else uses 3000. Stop it, or uploads fail because CORS only allows 3000. |

More help: the AWS Emulator user guide, https://docs.aws.amazon.com/emulator/latest/userguide/
