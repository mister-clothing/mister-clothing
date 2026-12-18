# Run the Mister Clothing backend locally with Floci (recommended)

[Floci](https://github.com/floci-io/floci) is a free, open-source copy of AWS that runs in Docker on your Mac.
The app talks to it exactly as it would talk to real AWS. Nothing touches your AWS account and nothing costs money.

```
Browser ──► the app (npm run dev:floci, http://localhost:3000)
                │
                ▼
     Docker: Floci (http://127.0.0.1:4566)
       ├─ DynamoDB: 6 tables
       ├─ S3: photo bucket ── new upload ──► Lambda "photo checker"
       ├─ SQS: PDF job queue ── new job ───► Lambda "PDF maker"
       ├─ Lambda "budget control" + Budgets ($20/month)
       └─ Each Lambda runs in its own Docker container, started by Floci
```

Compared with AWS Emulator ([docker-local-backend.md](docker-local-backend.md)), Floci:
- runs the **real** background helpers (Lambda) automatically, with no extra script;
- uses plain `http`, so **no certificate** has to be trusted in the browser;
- **keeps your data** when it restarts;
- supports **Budgets**, so the budget setting works.

## What's in the project

| File | What it is |
|---|---|
| `floci/compose.yaml` | How Docker runs Floci: port `127.0.0.1:4566` (this Mac only), data saved in a Docker volume, access to Docker so it can run Lambda containers. |
| `scripts/floci/floci.env` | Settings that point the app at Floci. Not secret: `test` is Floci's placeholder key. |
| `scripts/floci/setup.mjs` | Builds everything from `infra/stack.ts` inside Floci. It refuses to run against anything except Floci on this Mac. |
| `scripts/local-aws/` | Names and table/bucket/queue creation shared with the AWS Emulator setup. |

## First time (about 2 minutes)

Docker Desktop must be open (**Engine running**). In the project folder:

```bash
npm run floci:up       # 1. Start Floci in Docker (downloads it the first time)
npm run floci:setup    # 2. Create tables, bucket, queues, the 3 Lambdas, their triggers and the budget
npm run dev:floci      # 3. Start the app connected to Floci
```

`.env.local` must contain the table and bucket names, `SESSION_SECRET` and a 32-character
`OWNER_RECOVERY_KEY` (already done on this Mac). The queue address and budget function come from
`scripts/floci/floci.env`.

Then:
1. Open **http://localhost:3000/bootstrap**, paste `OWNER_RECOVERY_KEY` from `.env.local`, and choose Dikshit's password.
2. Log in at **http://localhost:3000/login** as `dikshit`.

The first photo upload and the first PDF take up to a minute, because Floci downloads the AWS
Node.js 22 Lambda image once. After that they take a few seconds.

**Always start the app with `npm run dev:floci`**, not `npm run dev`. Plain `npm run dev` doesn't
load the Floci settings, so the backend shows "Not connected".

## Every day

| Command | Does |
|---|---|
| `npm run floci:up` | Start Floci. Your data is still there. |
| `npm run dev:floci` | Start the app. Stop it with `Ctrl + C`. |
| `npm run floci:down` | Stop Floci. Data is kept. |
| `npm run floci:logs` | Watch what Floci is doing (`Ctrl + C` to stop watching). |
| `npm run floci:setup` | Run again after changing code in `infra/lambda/`, to redeploy the Lambdas. Existing data is kept. |
| `npm run floci:reset` | **Delete all local data** (tables, photos, the owner account). Afterwards run `floci:up` and `floci:setup` again. |

Web console for looking at tables, files and queues: **http://localhost:4566/_floci/ui**.
The first visit downloads and starts it, so give it a moment.

## Test checklist

| Test | Expected |
|---|---|
| Settings → System | DynamoDB and S3: **Connected** |
| Add, edit, archive stock | Saves and stays after a refresh |
| Upload a photo | Appears within seconds (the first one can take up to a minute) |
| Make a catalogue PDF | Becomes ready |
| Change the budget in Settings | "Budget updated" |
| Add a manager and a salesperson; log in as them | Each sees only what their role allows |

## Good to know

- **Local only.** Floci listens on `127.0.0.1`, so other devices on your Wi-Fi can't reach it.
  Don't use real customer data in it.
- **Floci controls Docker.** To run Lambda functions it can start and stop Docker containers on
  this Mac. That's why `compose.yaml` shares the Docker socket and runs Floci as root.
- **Permissions aren't checked.** Floci doesn't enforce IAM policies, so it can't show permission
  mistakes. Those show up only on real AWS.
- **Production is unaffected.** The only app change is a development-only security rule
  (`next.config.ts`) that lets the browser upload photos to `http://127.0.0.1:4566`.

## When something goes wrong

| What you see | What to do |
|---|---|
| `Cannot connect to the Docker daemon` | Open Docker Desktop and wait for **Engine running**. |
| `port is already allocated` on `floci:up` | Something else uses port 4566. `docker ps` shows what. Stop it, or run `npm run floci:down` first. |
| Settings shows "Not connected" | Floci is stopped (`npm run floci:up`), or the app was started with `npm run dev` instead of `npm run dev:floci`. |
| Settings shows "Not configured" | `.env.local` is missing a table or bucket name. |
| Photo never appears | Wait a minute the first time. Then check `npm run floci:logs` for errors from `image-processor`. |
| PDF stays "preparing" | Same: check `npm run floci:logs`. After 3 failed tries the job moves to the `mister-clothing-export-dlq-local` queue. |
| `ResourceNotFoundException` after `floci:reset` | Run `npm run floci:setup` again. |
| `Refusing to run` from a script | It wasn't pointed at Floci. Use the `npm run floci:…` commands. |

Floci documentation: https://floci.io/floci/
