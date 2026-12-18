# Mister Clothing: AWS setup, step by step (beginner version)

This guide is for someone setting up a backend for the very first time.
Go slowly, one step at a time, and tick each box `[ ]` as you finish it.
It takes about 1.5–2 hours. You can stop and come back later, because AWS keeps what you made.

> **Tip:** In VS Code, press `Cmd + Shift + V` to see this file nicely formatted.

---

## ⭐ DEMO VERSION (Free plan): read this first

You're making a **working model to show your boss**, on the AWS **Free plan** (no upgrade).
So you'll **skip the "advanced" extras** that the Free plan may block. The app works the same in the demo.

**What changes in each part:**

| Part | Do this in the demo |
|---|---|
| 0 | Do everything. In 0.3b, just read it. **Don't upgrade.** |
| 1 (tables) | Make all **6** tables **exactly as written** (Customize settings, Provisioned, Auto scaling **Off**, the small numbers). ⚠️ Don't pick "Default settings": it turns on auto scaling and goes over the free amount. ❌ **Skip** everything after "Extra settings" (backups, deletion protection, TTL). |
| 2 (bucket) | ✅ 2.1 create the bucket, **but leave Bucket Versioning on Disable**. ❌ **Skip** 2.2 (bucket policy). ✅ **Do** 2.3 (CORS). ❌ **Skip** 2.4 (cleaning rules). ✅ **Do** 2.5 (the `health/ready` file). |
| 3 (to-do lists) | Only needed to show **PDF catalogues**. Want that in the demo? Do it. Not needed? Skip Part 3. |
| 4 (budget) | ❌ **Skip.** |
| 5.1 (image robot) | ✅ **Do it.** Photos need it. |
| 5.2 (PDF robot) | Only if you did Part 3. |
| 5.3 (budget robot) | ❌ **Skip.** |
| 6 (key card) | ⏸️ **Wait until Vercel is connected.** Then do all of it. The website can't reach AWS without it. |
| 7 (Vercel settings) | ⏸️ After Vercel is connected. Then do it, but **leave out** `G2W_BUDGET_FUNCTION`. Leave out `G2W_EXPORT_QUEUE_URL` too if you skipped Part 3. |
| 8 (testing) | ⏸️ After Vercel is connected. Then do it, but **skip the budget test**, and the PDF test if you skipped Part 3. |

**You can do Parts 0–5 today.** Parts 6–8 need Vercel, so they wait until Vercel is connected.

### 💰 What this costs from your $100 credits

| Thing | Free amount | Demo cost |
|---|---|---|
| DynamoDB (6 tables, 24 + 24 units) | 25 + 25 units, always free | $0 |
| S3 (photos, PDFs) | a few GB | a few cents a month at most |
| Lambda (robots) | 1 million runs a month, always free | $0 |
| SQS (to-do lists) | 1 million messages a month, always free | $0 |
| IAM, Budgets (first 2) | free | $0 |

**Total: under $1 a month.** Your $100 will easily last the full 6 months.
❌ To keep it that way, **don't** create anything this guide doesn't mention (no EC2 servers, no RDS databases, no NAT gateways). Those are what eat credits.

**In front of your boss, don't demo:** changing the budget in Settings (it's turned off in the demo).
Everything else works: login, users and roles, stock, photos, tags, collections (and PDFs if you did Part 3).

**If a step still says "upgrade" / "not available on the Free plan":** stop. Write down the step number and the exact message, and tell Claude.

**Later, to turn the demo into the real shop:** upgrade the plan, then go back and do the skipped steps (backups, deletion protection, TTL, versioning, bucket policy, cleaning rules, budget). Nothing needs to be rebuilt.

> ⏳ The Free plan account closes after 6 months (or when the credits run out). That's fine for a demo, but don't put real shop data in it.

---

## What are we building? (the simple picture)

Your website runs on **Vercel**. It needs places on **AWS** to keep its data:

| AWS thing | What it is, in kid words | How many |
|---|---|---|
| **DynamoDB table** | A big notebook where the app writes users, stock, catalogues | 6 |
| **S3 bucket** | A locked cupboard for photos and PDF files | 1 |
| **SQS queue** | A "to-do list" where the website drops "please make a PDF" notes | 2 |
| **Lambda function** | A small robot that wakes up and does one job | 3 |
| **Budget** | A money alarm so AWS never costs more than you expect | 1 |
| **IAM role** | A special key card that lets *only your website* open the cupboard and notebooks | 1 |

---

## Part 0: Get ready (10 min)

### 0.1 Install the project tools (one time)
- [ ] Open VS Code with this project.
- [ ] Open the terminal: menu **Terminal → New Terminal**.
- [ ] Copy-paste this and press Enter:
  ```bash
  cd ~/Documents/GitHub/mister-clothing && npm ci
  ```
  Wait until it finishes (it says `added ... packages`).

### 0.2 Make the 3 files you will upload later
- [ ] Copy-paste this whole block into the terminal and press Enter:
  ```bash
  cd ~/Documents/GitHub/mister-clothing
  mkdir -p ~/Desktop/mister-aws/export-processor
  (cd infra/lambda && zip ~/Desktop/mister-aws/image-processor.zip image-processor.cjs)
  npx esbuild infra/lambda/export-processor.ts --bundle --platform=node --target=node22 --format=cjs --minify --outfile=$HOME/Desktop/mister-aws/export-processor/index.js
  (cd ~/Desktop/mister-aws/export-processor && zip ../export-processor.zip index.js)
  printf ok > ~/Desktop/mister-aws/ready
  open ~/Desktop/mister-aws
  ```
- [ ] A folder called **mister-aws** opens on your Desktop. Check that it contains:
  - `image-processor.zip`
  - `export-processor.zip`
  - `ready` (a tiny file that just says `ok`)

### 0.3 Sign in to AWS (with your root account)
This guide is written for the **root account**: the email address and password you used to create AWS. That's fine, because root is allowed to do every step here.

- [ ] Go to **https://console.aws.amazon.com** → choose **Root user** → type your email → **Next** → password → **Sign in**.
- [ ] **Turn on MFA now. Don't skip this.** Root is the master key to everything, including your money. If someone steals the password, MFA (a 6-digit code from your phone) still stops them.
  1. Click your account name at the top right → **Security credentials**.
  2. In the **Multi-factor authentication (MFA)** box, click **Assign MFA device**.
  3. Device name: `my-phone`. Choose **Authenticator app** → **Next**.
  4. On your phone, install **Google Authenticator** or **Microsoft Authenticator**, tap **+**, and scan the QR code shown on the screen.
  5. Type two codes in a row from the app → **Add MFA**.
- [ ] On that same **Security credentials** page, look at **Access keys**. There should be **none**.
  ❌ **Never create access keys for root.** This guide doesn't need any.

> **"But I'm not using IAM!"** In Part 6 you'll still visit the **IAM** page once, to make a *role*.
> A role isn't a login or a user account. It's a key card your **website** uses (you'll never log in with it).
> IAM is free and works on the Free plan.

### 0.2b Make sure you're in the RIGHT account (2 min, very important)
- [ ] After you sign in (0.3), type **Billing** in the top search bar → open **Billing and Cost Management**.
- [ ] On its home page you should see **Free plan** and your **credits** (about $100).
  ✅ You see them → this is the right account. Carry on.
  ❌ You don't see them, or the page says the account belongs to an **organization** → **stop.** Organization accounts don't get Free plan credits, and the organization's rules can block DynamoDB, Lambda, SQS and S3. Sign out and sign in with your **own** Free plan account instead.
- [ ] Quick test: top search bar → **DynamoDB** → **Tables**. If you see a red "not authorized … service control policy" message, you're in a blocked account. Switch accounts.

### 0.3b Know your Free plan rules (read once)
- **It's free.** New accounts get USD $100 in credits (you can earn up to $100 more), and nothing is charged while you're on the Free plan.
- ⚠️ **The Free plan ends after 6 months, or when your credits run out, whichever comes first.** Then AWS **closes the account**: your website stops logging in, saving stock and showing photos. After 90 days AWS **deletes everything** (all the tables and photos).
- ✅ **Before real customers use the shop, or at least before month 6**, upgrade: Billing and Cost Management → home page → **Upgrade plan**. Your leftover credits are kept and used to pay future bills.
- To see how much credit and time you have left: top search bar → **Billing and Cost Management** → home page.
- Everything in this guide uses basic services (DynamoDB, S3, Lambda, SQS, IAM, Budgets) that work on the Free plan. If a button is ever greyed out with a message like "requires a Paid plan", stop and tell me which step it was.

### 0.4 Choose the right region (VERY important)
- [ ] At the top right, next to your name, there is a region name (like "N. Virginia").
  Click it and choose **Asia Pacific (Mumbai) ap-south-1**.
- [ ] Check it says **Mumbai** before every step below. If it ever changes, change it back.
  (Only the Budget in Part 4 doesn't care about the region.)

### 0.5 Find your Account ID and personalise this guide
- [ ] Click your account name at the top right. You'll see **Account ID** with 12 numbers, like `1234-5678-9012`.
  Copy it **without the dashes**, like `123456789012`.
- [ ] In VS Code, make a personal copy of this guide: right-click `docs/aws-setup-for-beginners.md` in the file list → **Copy**, then right-click the `docs` folder → **Paste**.
  Open the copy.
- [ ] In the copy, press `Cmd + Option + F` (Find & Replace).
  - Find: `YOUR_ACCOUNT_ID`
  - Replace: your 12 numbers
  - Click **Replace All** (the button with two arrows).

  Now every name and code box below has your real numbers in it. Use the copy from now on.
  (Don't commit the copy to Git. You can delete it when you're done.)

### 0.6 Your cheat sheet (names you will use)
You don't need to invent anything. These are all the names:

| Thing | Name |
|---|---|
| Bucket | `mister-clothing-images-YOUR_ACCOUNT_ID` |
| Queue (main) | `mister-clothing-export-production` |
| Queue (backup / "dead letters") | `mister-clothing-export-dlq-production` |
| Robot 1 | `mister-clothing-image-processor-production` |
| Robot 2 | `mister-clothing-export-processor-production` |
| Robot 3 | `mister-clothing-budget-control-production` |
| Budget | `MisterClothing-production` |
| Key card (role) | `mister-clothing-vercel-production` |

---

## Part 1: DynamoDB, the 6 notebooks (25 min)

- [ ] In the search bar at the very top of AWS, type **DynamoDB** and click it.
- [ ] On the left, click **Tables**, then the orange **Create table** button.

Now fill in the form. Do this **6 times**, once for each row of this table:

| # | Table name (copy exactly) | Read | Write | Needs TTL? |
|---|---|---|---|---|
| 1 | `mister-clothing-identities-production` | 4 | 4 | ✅ yes |
| 2 | `mister-clothing-workspaces-production` | 4 | 4 | no |
| 3 | `mister-clothing-inventory-production` | 8 | 8 | no |
| 4 | `mister-clothing-catalogues-production` | 3 | 3 | no |
| 5 | `mister-clothing-audit-production` | 2 | 2 | ✅ yes |
| 6 | `mister-clothing-rateLimits-production` | 3 | 3 | ✅ yes |

⚠️ Table 6 has a **capital R** in `rateLimits`. Copy-paste the names so you don't make typos.

**For each table:**
1. **Table name**: paste the name.
2. **Partition key**: type `pk` and leave the dropdown on **String**.
3. **Sort key - optional**: type `sk` and leave it on **String**.
4. **Table settings**: choose **Customize settings**.
5. **Table class**: leave **DynamoDB Standard**.
6. **Read/write capacity settings**: choose **Provisioned**.
   - **Read capacity**: set Auto scaling to **Off**, and Provisioned capacity units to the **Read** number.
   - **Write capacity**: set Auto scaling to **Off**, and Provisioned capacity units to the **Write** number.
7. **Secondary indexes**: don't add any.
8. **Encryption at rest**: leave the default (**Owned by Amazon DynamoDB**).
9. **Deletion protection**: if you see this box, tick it.
10. Click **Create table** at the bottom.

- [ ] Table 1 created  - [ ] 2  - [ ] 3  - [ ] 4  - [ ] 5  - [ ] 6

Wait until each table's **Status** says **Active** (refresh the page if needed).

**Extra settings: do these for EVERY table.** Click the table name to open it.
- [ ] **Backups** tab → **Point-in-time recovery (PITR)** → **Edit** → tick **Turn on point-in-time recovery** → set the recovery period to **35** days → **Save changes**.
- [ ] **Additional settings** tab → **Deletion protection** → **Turn on** (skip it if it's already on).
- [ ] **Only for tables 1, 5 and 6** (the ✅ ones): **Additional settings** tab → **Time to Live (TTL)** → **Turn on** → in **TTL attribute name** type `ttl` (small letters) → **Turn on TTL**.

> 💰 Together these 6 tables use 24 read + 24 write units, which fits inside AWS's always-free amount (25 + 25).

---

## Part 2: S3, the photo cupboard (15 min)

### 2.1 Create the bucket
- [ ] In the top search bar, type **S3** and click it → **Create bucket**.
- [ ] **Bucket type**: General purpose.
- [ ] **Bucket name**: `mister-clothing-images-YOUR_ACCOUNT_ID`
- [ ] **Object Ownership**: **ACLs disabled (recommended)**.
- [ ] **Block Public Access**: make sure **Block all public access** is ✅ ticked. This keeps strangers out.
- [ ] **Bucket Versioning**: **Enable**.
- [ ] **Default encryption**: **SSE-S3**, and Bucket Key **Enable**.
- [ ] Click **Create bucket**.

### 2.2 Only allow safe (https) connections
- [ ] Click your bucket name → **Permissions** tab → scroll to **Bucket policy** → **Edit**.
- [ ] Delete anything in the box and paste:
```json
{
  "Version": "2012-10-17",
  "Statement": [{
    "Sid": "HttpsOnly",
    "Effect": "Deny",
    "Principal": { "AWS": "*" },
    "Action": "s3:*",
    "Resource": [
      "arn:aws:s3:::mister-clothing-images-YOUR_ACCOUNT_ID",
      "arn:aws:s3:::mister-clothing-images-YOUR_ACCOUNT_ID/*"
    ],
    "Condition": { "Bool": { "aws:SecureTransport": "false" } }
  }]
}
```
- [ ] Click **Save changes**.

### 2.3 Let your website upload photos (CORS)
- [ ] Still on the **Permissions** tab, scroll down to **Cross-origin resource sharing (CORS)** → **Edit**.
- [ ] Paste:
```json
[
  {
    "AllowedMethods": ["POST", "GET", "HEAD"],
    "AllowedOrigins": ["https://mister-clothing.vercel.app"],
    "AllowedHeaders": ["content-type"],
    "MaxAgeSeconds": 300
  }
]
```
- [ ] Click **Save changes**.
  (If your website has a different address, such as your own domain, put that address inside the `AllowedOrigins` brackets too, for example `["https://mister-clothing.vercel.app", "https://www.yourshop.com"]`.)

### 2.4 Automatic cleaning rules
Go to the **Management** tab → **Create lifecycle rule**. Make **3 rules**:

**Rule 1**
- [ ] Name: `quarantine`
- [ ] Choose **Limit the scope of this rule using one or more filters** → Prefix: `quarantine/`
- [ ] Under **Lifecycle rule actions**, tick **Expire current versions of objects**.
- [ ] **Days after object creation**: `1`
- [ ] Click **Create rule**.

**Rule 2**
- [ ] Name: `exports`, Prefix: `exports/`
- [ ] Tick **Expire current versions of objects**, Days: `7`
- [ ] Click **Create rule**.

**Rule 3**
- [ ] Name: `old-versions`
- [ ] Choose **Apply to all objects in the bucket**, then tick the box that says "I acknowledge…".
- [ ] Tick **Permanently delete noncurrent versions of objects**.
- [ ] **Days after objects become noncurrent**: `7`
- [ ] Click **Create rule**.

### 2.5 The "I'm alive" file
The app checks this file to know the cupboard works.
- [ ] Go to the **Objects** tab → **Create folder** → name `health` → **Create folder**.
- [ ] Click the new **health/** folder to open it → **Upload** → **Add files** → choose the file `ready` from `Desktop/mister-aws` → **Upload**.
- [ ] Check that the file now lives at `health/ready`.

---

## Part 3: SQS, the to-do lists (5 min)

Make the **backup list first**, because the main list points to it.

### 3.1 Backup list
- [ ] Top search bar → **SQS** → **Create queue**.
- [ ] Type: **Standard**.
- [ ] Name: `mister-clothing-export-dlq-production`
- [ ] Under **Configuration**, set **Message retention period** to **14 Days**.
- [ ] Under **Encryption**, Server-side encryption **Enabled**, key type **Amazon SQS key (SSE-SQS)**.
- [ ] Click **Create queue** at the bottom.

### 3.2 Main list
- [ ] Go back to **Queues** → **Create queue** → **Standard**.
- [ ] Name: `mister-clothing-export-production`
- [ ] **Visibility timeout**: **3 Minutes**.
- [ ] **Encryption**: Enabled, **SSE-SQS**.
- [ ] Scroll to **Dead-letter queue** → **Enabled** → choose `mister-clothing-export-dlq-production` → **Maximum receives**: `3`
- [ ] Click **Create queue**.

---

## Part 4: Budget, the money alarm (5 min)

> On the Free plan you can't be charged, so this alarm mostly matters **after you upgrade**.
> Make it anyway: the app's Settings page uses it, and robot 3 (Part 5.3) needs it to exist.

- [ ] Top search bar → **Budgets** → click it (it's inside "Billing and Cost Management") → **Create budget**.
- [ ] Choose **Customize (advanced)** → **Cost budget** → **Next**.
- [ ] **Budget name**: `MisterClothing-production` (exactly like this; the app looks for this name).
- [ ] **Period**: Monthly. **Renewal**: Recurring. **Budgeting method**: Fixed.
- [ ] **Enter your budgeted amount**: `20`
- [ ] **Next**. If you want an email warning, click **Add an alert threshold** → e.g. `80` % of budgeted amount → type your email address.
- [ ] Keep clicking **Next**, then **Create budget**.

---

## Part 5: Lambda, the 3 robots (30 min)

### How to do the common steps (you'll repeat these)
- **Create a robot:** top search bar → **Lambda** → **Create function** → **Author from scratch**.
  - Function name: (given below)
  - Runtime: **Node.js 22.x**
  - Architecture: **x86_64**
  - Permissions: leave **Create a new role with basic Lambda permissions**.
  - Click **Create function**.
- **Upload a zip:** **Code** tab → **Upload from** button (right side) → **.zip file** → **Upload** → pick the file → **Save**.
- **Change the handler:** **Code** tab → scroll down to **Runtime settings** → **Edit** → **Handler** → **Save**.
- **Memory and timeout:** **Configuration** tab → **General configuration** (left) → **Edit** → set **Memory** and **Timeout** → **Save**.
- **Environment variables:** **Configuration** tab → **Environment variables** (left) → **Edit** → **Add environment variable** for each one → **Save**.
- **Give the robot permission (an inline policy):** **Configuration** tab → **Permissions** (left) → click the blue **Role name** link (it opens IAM in a new tab) → **Add permissions** → **Create inline policy** → click **JSON** → delete what's there → paste the policy → **Next** → **Policy name**: (given below) → **Create policy**.

### 5.1 Robot 1: Image checker
Its job: when someone uploads a photo, it checks that it's really a photo, then moves it to the right place.

- [ ] Create a function named `mister-clothing-image-processor-production`
- [ ] Upload the zip `image-processor.zip`
- [ ] Handler: `image-processor.handler`
- [ ] Memory `1024` MB, Timeout `0` min `30` sec
- [ ] Environment variables:

  | Key | Value |
  |---|---|
  | `BUCKET` | `mister-clothing-images-YOUR_ACCOUNT_ID` |
  | `INVENTORY_TABLE` | `mister-clothing-inventory-production` |
  | `WORKSPACES_TABLE` | `mister-clothing-workspaces-production` |

- [ ] Inline policy, name `image-processor-access`:
```json
{
  "Version": "2012-10-17",
  "Statement": [
    { "Effect": "Allow",
      "Action": ["s3:GetObject", "s3:PutObject", "s3:DeleteObject", "s3:ListBucket"],
      "Resource": ["arn:aws:s3:::mister-clothing-images-YOUR_ACCOUNT_ID",
                   "arn:aws:s3:::mister-clothing-images-YOUR_ACCOUNT_ID/*"] },
    { "Effect": "Allow",
      "Action": ["dynamodb:PutItem", "dynamodb:UpdateItem", "dynamodb:DeleteItem", "dynamodb:BatchWriteItem"],
      "Resource": ["arn:aws:dynamodb:ap-south-1:YOUR_ACCOUNT_ID:table/mister-clothing-inventory-production",
                   "arn:aws:dynamodb:ap-south-1:YOUR_ACCOUNT_ID:table/mister-clothing-workspaces-production"] }
  ]
}
```
- [ ] **Wake it up when a photo arrives.** Go to **S3** → your bucket → **Properties** tab → scroll to **Event notifications** → **Create event notification**:
  - Event name: `new-upload`
  - Prefix: `quarantine/`
  - Event types: tick **All object create events**
  - Destination: **Lambda function** → choose `mister-clothing-image-processor-production`
  - Click **Save changes**.

### 5.2 Robot 2: PDF maker
Its job: reads "make a PDF" notes from the to-do list and makes catalogue PDFs.

- [ ] Create a function named `mister-clothing-export-processor-production`
- [ ] Upload the zip `export-processor.zip`
- [ ] Handler: leave `index.handler` (that's already right)
- [ ] Memory `1024` MB, Timeout `2` min `0` sec
- [ ] Environment variables:

  | Key | Value |
  |---|---|
  | `BUCKET` | `mister-clothing-images-YOUR_ACCOUNT_ID` |
  | `CATALOGUES_TABLE` | `mister-clothing-catalogues-production` |

- [ ] Let it read the to-do list: open the role (Configuration → Permissions → Role name) → **Add permissions** → **Attach policies** → search `AWSLambdaSQSQueueExecutionRole` → tick it → **Add permissions**.
- [ ] Inline policy on the same role, name `export-processor-access`:
```json
{
  "Version": "2012-10-17",
  "Statement": [
    { "Effect": "Allow",
      "Action": ["s3:GetObject", "s3:PutObject", "s3:DeleteObject", "s3:ListBucket"],
      "Resource": ["arn:aws:s3:::mister-clothing-images-YOUR_ACCOUNT_ID",
                   "arn:aws:s3:::mister-clothing-images-YOUR_ACCOUNT_ID/*"] },
    { "Effect": "Allow",
      "Action": ["dynamodb:GetItem", "dynamodb:Query", "dynamodb:PutItem", "dynamodb:UpdateItem", "dynamodb:DeleteItem"],
      "Resource": "arn:aws:dynamodb:ap-south-1:YOUR_ACCOUNT_ID:table/mister-clothing-catalogues-production" }
  ]
}
```
- [ ] **Connect it to the to-do list.** Back on the Lambda page, at the top (**Function overview**) → **Add trigger** → choose **SQS** → SQS queue: `mister-clothing-export-production` → **Batch size**: `1` → **Add**.
  (If it shows a permissions error, wait 1 minute and try again. New permissions take a moment to work.)

### 5.3 Robot 3: Budget changer
Its job: lets the shop owner change the money alarm from the app's Settings page.

- [ ] Create a function named `mister-clothing-budget-control-production`
- [ ] On the **Code** tab, in the file list on the left you'll see **index.mjs**. Right-click it → **Rename** → change it to `index.js` (no "m").
- [ ] Click `index.js`, delete everything inside, and paste:
```js
const {BudgetsClient,DescribeBudgetCommand,UpdateBudgetCommand}=require('@aws-sdk/client-budgets');
const c=new BudgetsClient({region:'us-east-1'});
exports.handler=async(e)=>{const n=Number(e.budgetUsd);if(!Number.isInteger(n)||n<5||n>500)throw new Error('Invalid budget');
const a=(await c.send(new DescribeBudgetCommand({AccountId:process.env.AWS_ACCOUNT_ID,BudgetName:process.env.BUDGET_NAME}))).Budget;
a.BudgetLimit={Amount:String(n),Unit:'USD'};
await c.send(new UpdateBudgetCommand({AccountId:process.env.AWS_ACCOUNT_ID,NewBudget:a}));return{budgetUsd:n};};
```
- [ ] Click the **Deploy** button (on the left of the code editor). Wait for "Successfully updated".
- [ ] Memory `256` MB, Timeout `0` min `10` sec
- [ ] Environment variables:

  | Key | Value |
  |---|---|
  | `AWS_ACCOUNT_ID` | `YOUR_ACCOUNT_ID` |
  | `BUDGET_NAME` | `MisterClothing-production` |

- [ ] Inline policy, name `budget-access`:
```json
{
  "Version": "2012-10-17",
  "Statement": [
    { "Effect": "Allow", "Action": ["budgets:ViewBudget", "budgets:ModifyBudget"], "Resource": "*" }
  ]
}
```
- [ ] **Test it:** **Test** tab → **Create new event** → Event name `test` → in the box, paste `{"budgetUsd":20}` → click **Test**.
  ✅ A green box saying **succeeded** means it works. ❌ Red? See "If something goes wrong" at the bottom.

---

## Part 6: The key card, so your website can use AWS (15 min)

Your website on Vercel shows AWS a special ID badge (called **OIDC**). AWS checks the badge and gives the website a key card that works for 1 hour. This way there are **no passwords or secret keys** to steal.

### 6.1 Check your Vercel team name
- [ ] Go to **https://vercel.com** and log in. Look at the web address in your browser: `vercel.com/SOMETHING`.
  That SOMETHING is your **team slug**. This guide uses `sachinsujalv2004-8352s-projects`.
  If yours is different, use Find & Replace in your copy to swap it everywhere.
- [ ] Your project should be called `mister-clothing`.

### 6.2 Turn on the badge in Vercel
- [ ] Vercel → open the **mister-clothing** project → **Settings** → **Security** (or type "OIDC" into the settings search).
- [ ] Find **Secure Backend Access with OIDC Federation** → **Enabled** → Issuer Mode: **Team** → **Save**.
  ⚠️ It must say **Team**. Anything else and AWS won't recognise the badge.

### 6.3 Tell AWS to trust Vercel badges
- [ ] AWS top search bar → **IAM** → left menu **Identity providers** → **Add provider**.
- [ ] Provider type: **OpenID Connect**
- [ ] Provider URL: `https://oidc.vercel.com/sachinsujalv2004-8352s-projects`
- [ ] Audience: `https://vercel.com/sachinsujalv2004-8352s-projects`
- [ ] Click **Add provider**.

### 6.4 Make the key card (role)
- [ ] IAM → left menu **Roles** → **Create role**.
- [ ] Trusted entity type: **Custom trust policy**. Delete what's in the box and paste:
```json
{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Principal": { "Federated": "arn:aws:iam::YOUR_ACCOUNT_ID:oidc-provider/oidc.vercel.com/sachinsujalv2004-8352s-projects" },
    "Action": "sts:AssumeRoleWithWebIdentity",
    "Condition": { "StringEquals": {
      "oidc.vercel.com/sachinsujalv2004-8352s-projects:aud": "https://vercel.com/sachinsujalv2004-8352s-projects",
      "oidc.vercel.com/sachinsujalv2004-8352s-projects:sub": "owner:sachinsujalv2004-8352s-projects:project:mister-clothing:environment:production"
    } }
  }]
}
```
- [ ] **Next** → on the "Add permissions" page don't tick anything → **Next**.
- [ ] Role name: `mister-clothing-vercel-production` → **Create role**.
- [ ] Click the new role → **Add permissions** → **Create inline policy** → **JSON** → paste the policy below → **Next** → name `website-access` → **Create policy**.
```json
{
  "Version": "2012-10-17",
  "Statement": [
    { "Sid": "Tables", "Effect": "Allow",
      "Action": ["dynamodb:GetItem", "dynamodb:PutItem", "dynamodb:UpdateItem", "dynamodb:DeleteItem",
                 "dynamodb:Query", "dynamodb:ConditionCheckItem"],
      "Resource": "arn:aws:dynamodb:ap-south-1:YOUR_ACCOUNT_ID:table/mister-clothing-*-production" },
    { "Sid": "BucketCheck", "Effect": "Allow", "Action": "s3:ListBucket",
      "Resource": "arn:aws:s3:::mister-clothing-images-YOUR_ACCOUNT_ID" },
    { "Sid": "Uploads", "Effect": "Allow", "Action": "s3:PutObject",
      "Resource": "arn:aws:s3:::mister-clothing-images-YOUR_ACCOUNT_ID/quarantine/*" },
    { "Sid": "Reads", "Effect": "Allow", "Action": "s3:GetObject",
      "Resource": ["arn:aws:s3:::mister-clothing-images-YOUR_ACCOUNT_ID/workspaces/*",
                   "arn:aws:s3:::mister-clothing-images-YOUR_ACCOUNT_ID/exports/*",
                   "arn:aws:s3:::mister-clothing-images-YOUR_ACCOUNT_ID/health/*"] },
    { "Sid": "PhotoDelete", "Effect": "Allow", "Action": "s3:DeleteObject",
      "Resource": "arn:aws:s3:::mister-clothing-images-YOUR_ACCOUNT_ID/workspaces/*/items/*/images/*" },
    { "Sid": "Exports", "Effect": "Allow", "Action": "sqs:SendMessage",
      "Resource": "arn:aws:sqs:ap-south-1:YOUR_ACCOUNT_ID:mister-clothing-export-production" },
    { "Sid": "Budget", "Effect": "Allow", "Action": "lambda:InvokeFunction",
      "Resource": "arn:aws:lambda:ap-south-1:YOUR_ACCOUNT_ID:function:mister-clothing-budget-control-production" }
  ]
}
```

---

## Part 7: Tell your website where everything is (10 min)

### 7.1 Make two secret passwords
- [ ] In the VS Code terminal, run:
  ```bash
  openssl rand -base64 48
  ```
  Copy the output. That's your **SESSION_SECRET**.
- [ ] Run:
  ```bash
  openssl rand -hex 16
  ```
  Copy the output. That's your **OWNER_RECOVERY_KEY** (it's exactly 32 characters).
  📝 **Also save it in your password manager.** You need it to log in the first time.

### 7.2 Add them in Vercel
- [ ] Vercel → **mister-clothing** project → **Settings** → **Environment Variables**.
- [ ] Add each row below. For every one:
  - Put the **Key** and **Value** in.
  - Under **Environments**, keep only **Production** ticked (untick Preview and Development).
  - For `SESSION_SECRET` and `OWNER_RECOVERY_KEY`, also turn on **Sensitive**.
  - Click **Save**.

| Key | Value |
|---|---|
| `AWS_REGION` | `ap-south-1` |
| `AWS_ROLE_ARN` | `arn:aws:iam::YOUR_ACCOUNT_ID:role/mister-clothing-vercel-production` |
| `G2W_IDENTITIES_TABLE` | `mister-clothing-identities-production` |
| `G2W_WORKSPACES_TABLE` | `mister-clothing-workspaces-production` |
| `G2W_INVENTORY_TABLE` | `mister-clothing-inventory-production` |
| `G2W_CATALOGUES_TABLE` | `mister-clothing-catalogues-production` |
| `G2W_AUDIT_TABLE` | `mister-clothing-audit-production` |
| `G2W_RATE_LIMITS_TABLE` | `mister-clothing-rateLimits-production` |
| `G2W_BUCKET` | `mister-clothing-images-YOUR_ACCOUNT_ID` |
| `G2W_BUDGET_FUNCTION` | `mister-clothing-budget-control-production` |
| `G2W_EXPORT_QUEUE_URL` | `https://sqs.ap-south-1.amazonaws.com/YOUR_ACCOUNT_ID/mister-clothing-export-production` |
| `SESSION_SECRET` | (from 7.1) |
| `OWNER_RECOVERY_KEY` | (from 7.1) |

❌ **Never** add `AWS_ACCESS_KEY_ID` or `AWS_SECRET_ACCESS_KEY`. The key card in Part 6 replaces them.

### 7.3 Restart the website so it reads the new settings
- [ ] Vercel → **Deployments** tab → the top one marked **Production** → click **⋯** → **Redeploy** → **Redeploy**.
- [ ] Wait until it says **Ready**.

---

## Part 8: Test that everything works (10 min)

- [ ] Open `https://mister-clothing.vercel.app/bootstrap`. Paste your **OWNER_RECOVERY_KEY**, then choose a strong password for the owner (`dikshit`). This page only works once.
- [ ] Log in. Go to **Settings → System**. You should see **DynamoDB: Connected** and **S3: Connected**. 🎉
- [ ] Add a photo (JPEG, PNG or WebP) to a stock item. It should appear within a few seconds.
- [ ] Make a catalogue PDF. It should change to **ready**.
- [ ] Change the budget in Settings. Then check AWS **Budgets** to see that the number changed.

**You're done! You built your first backend.** ✅

---

## If something goes wrong

| What you see | What to check |
|---|---|
| Settings shows **Not configured** | A Vercel variable is missing or misspelled (Part 7.2). Then redeploy again (7.3). |
| Settings shows **Not connected** for both | The badge/key card setup: Vercel OIDC must be **Team** mode (6.2), the provider URL must match (6.3), and `AWS_ROLE_ARN` must be correct. Did you redeploy? |
| Only **S3 Not connected** | Is the `health/ready` file there (2.5)? Is the bucket name the same in Vercel and AWS? |
| Photo never appears | Lambda → image processor → **Monitor** tab → **View CloudWatch logs** → open the newest entry and read the red error. Also check the S3 event notification (end of 5.1). |
| PDF stays "processing" | Lambda → export processor → **Monitor** → **View CloudWatch logs**. Failed notes end up in `mister-clothing-export-dlq-production`. |
| Budget test is red | Is the budget named exactly `MisterClothing-production`? Is `AWS_ACCOUNT_ID` correct (12 numbers, no dashes)? Is the file named `index.js` (not `.mjs`)? |
| "AccessDenied" anywhere | A policy still has `YOUR_ACCOUNT_ID` in it, or a name has a typo. Open the policy and compare it with this guide. |
| Things you made have vanished | Check the region at the top right is **Mumbai**. |
| You can't log in to AWS / everything stopped after a few months | The Free plan ended (6 months or credits used up). Sign in and **upgrade to a Paid plan** within 90 days, or everything is deleted. |
| Lost your phone (MFA) | On the AWS sign-in page, choose **Troubleshoot MFA** and follow the email and phone checks. |

Only the **Production** website can use the key card. Preview deployments will show "Not connected", and that's normal.
