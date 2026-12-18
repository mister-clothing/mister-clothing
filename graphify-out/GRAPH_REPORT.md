# Graph Report - mister-clothing  (2026-12-10)

## Corpus Check
- 206 files · ~56,389 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 18 file(s) not represented in the graph (top: .xml 8, .properties 2, .csv 2)

## Summary
- 1164 nodes · 2979 edges · 65 communities (48 shown, 17 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 121 edges (avg confidence: 0.86)
- Token cost: 240,454 input · 0 output

## Community Hubs (Navigation)
- API Routes & Rate Limiting
- Android MainActivity & Photo Transfer
- Portal Pages & Catalogue Library
- Inventory, Collections & Tags
- Share Modal & Media Prep
- Image Upload Pipeline
- Package Dev Dependencies
- Catalogue & Collection Editors
- Auth, Sessions & Identity
- Play Store Release & Data Safety
- Android Portal Session Backup
- Production Implementation Plan
- Android Bridge Policy Tests
- Frontend Test Tooling
- Stock Editor & Photo Manager
- Catalogue PDF Export API
- Stock Detail & Image Carousel
- Demo-Parity Catalogue Plan
- Health, Env & Budget Settings
- Role Manager UI
- AWS SDK Dependencies
- Roles API
- TypeScript Config
- Android Unit Tests
- WhatsApp Stock Share Service
- React Modal Parity Plan
- Portal Navigation & Logout
- Android Contact Picker
- Original Portal Design Spec
- Android Assisted Share Flow
- Android App Docs
- Manual AWS Setup Guide
- CDK Infrastructure Stack
- Android Release Build Script
- Design QA: Sharing & Uploads
- Export Processor Lambda
- Login, Bootstrap & Recovery Pages
- Android Share JS Tests
- Deployment Runbook
- NPM Scripts
- Tag Input Component
- Brand & Design Principles
- Logout Tests
- Design QA: Visual System
- Android Native Share Script
- Owner Roles & First Access
- Root Layout & Fonts
- Upload Reservation Repository
- Vercel Config
- Play Store Feature Graphic
- ESLint Config
- Stock Library Component
- Play Store App Icon
- Android Release Signing
- Catalogue Modal Props
- Stock Form
- WhatsApp Icon

## God Nodes (most connected - your core abstractions)
1. `requireSession()` - 87 edges
2. `dynamo()` - 58 edges
3. `vitest` - 50 edges
4. `parseEnv()` - 48 edges
5. `next` - 47 edges
6. `requireSameOrigin()` - 47 edges
7. `workspacePartition()` - 35 edges
8. `writeAudit()` - 33 edges
9. `consumeRateLimit()` - 31 edges
10. `MainActivity` - 29 edges

## Surprising Connections (you probably didn't know these)
- `Preserved visual system (sage nav, paper palette, rust accent)` --semantically_similar_to--> `Warm paper / deep green / rust accent aesthetic`  [INFERRED] [semantically similar]
  docs/design-qa.md → .impeccable.md
- `Six DynamoDB tables (identities, workspaces, inventory, catalogues, audit, rateLimits)` --references--> `DynamoDB Standard (ap-south-1, PITR, deletion protection)`  [INFERRED]
  docs/aws-manual-setup.md → README.md
- `Share stock to WhatsApp one stock at a time` --semantically_similar_to--> `Per-stock share groups with own description`  [INFERRED] [semantically similar]
  artifacts/android/play-store/store-listing.txt → android/README.md
- `Google Play release pack: Mister Clothing 1.0 (docs copy)` --semantically_similar_to--> `Google Play release pack: Mister Clothing 1.0`  [INFERRED] [semantically similar]
  docs/play-store-release.md → artifacts/android/play-store/release-pack.md
- `S3 image bucket with lifecycle rules` --references--> `Private versioned S3 with signed 5-minute URLs and quarantine`  [INFERRED]
  docs/aws-manual-setup.md → README.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **AWS backend processing pipeline (S3 -> Lambda -> DynamoDB / SQS -> Export)** — docs_aws_manual_setup_image_bucket, docs_aws_manual_setup_image_processor_lambda, docs_aws_manual_setup_dynamodb_tables, docs_aws_manual_setup_export_queues, docs_aws_manual_setup_export_processor_lambda [EXTRACTED 1.00]
- **Android native share flow** — android_readme_native_share_js, android_readme_chunked_file_transfer, android_readme_native_share_validation, android_readme_fileprovider_private_cache, android_readme_per_stock_share_groups [EXTRACTED 1.00]
- **Play Store compliance declarations** — artifacts_android_play_store_release_pack_privacy_policy, artifacts_android_play_store_release_pack_data_safety, artifacts_android_play_store_release_pack_accessibility_service, artifacts_android_play_store_release_pack_contacts_on_device, artifacts_android_play_store_release_pack_delete_account_url [INFERRED 0.85]
- **Stock-to-Share Workflow (selection, catalogue, share export)** — docs_superpowers_specs_2026_11_06_demo_parity_catalogues_sharing_design_session_selection_state, docs_superpowers_specs_2026_11_06_demo_parity_catalogues_sharing_design_saved_catalogues, docs_superpowers_specs_2026_11_06_demo_parity_catalogues_sharing_design_share_preparation_dialog, docs_superpowers_specs_2026_11_06_demo_parity_catalogues_sharing_design_export_snapshot_pipeline, docs_superpowers_specs_2026_11_06_demo_parity_catalogues_sharing_design_server_side_field_allowlist [EXTRACTED 1.00]
- **Modal-First Stock UI Components** — docs_superpowers_plans_2026_11_07_g2w_react_modal_parity_modal_primitive, docs_superpowers_plans_2026_11_07_g2w_react_modal_parity_stock_library_client, docs_superpowers_plans_2026_11_07_g2w_react_modal_parity_stock_modal_photo_manager, docs_superpowers_plans_2026_11_07_g2w_react_modal_parity_catalogue_collection_modals, docs_superpowers_plans_2026_11_07_g2w_react_modal_parity_share_modal [EXTRACTED 1.00]
- **G2W Spec-to-Plan Evolution** — docs_superpowers_specs_2026_10_28_g2w_portal_design_doc, docs_superpowers_specs_2026_11_06_g2w_production_dynamodb_design_doc, docs_superpowers_specs_2026_11_06_demo_parity_catalogues_sharing_design_doc, docs_superpowers_specs_2026_11_07_g2w_react_modal_parity_design_doc, docs_superpowers_plans_2026_11_06_mister_clothing_production_doc, docs_superpowers_plans_2026_11_06_demo_parity_catalogues_sharing_doc, docs_superpowers_plans_2026_11_07_g2w_react_modal_parity_doc [INFERRED 0.85]
- **Stock-to-WhatsApp selling workflow** — artifacts_android_play_store_feature_graphic_1024x500_stock_style_picking, artifacts_android_play_store_feature_graphic_1024x500_size_selection, artifacts_android_play_store_feature_graphic_1024x500_whatsapp_sharing [INFERRED 0.75]

## Communities (65 total, 17 thin omitted)

### Community 0 - "API Routes & Rate Limiting"
Cohesion: 0.07
Nodes (62): nextConfig, next, POST(), POST(), POST(), Context, DELETE(), GET() (+54 more)

### Community 1 - "Android MainActivity & Photo Transfer"
Cohesion: 0.07
Nodes (6): MainActivity, WebChromeClient, WebViewClient, PhotoTransfer, ShareGroup, PhotoTransferTest

### Community 2 - "Portal Pages & Catalogue Library"
Cohesion: 0.08
Nodes (35): Page(), CataloguesPage(), loadSelection(), Params, StockPage(), {getStock,signImageRead,listStock,listStockByTag,getCatalogue,resolveCollectionItems}, signImageRead(), CatalogueDetail() (+27 more)

### Community 3 - "Inventory, Collections & Tags"
Cohesion: 0.09
Nodes (45): zod@^4.1.12, zod, DELETE(), GET(), PATCH(), GET(), OrganizePage(), OrganizeManager() (+37 more)

### Community 4 - "Share Modal & Media Prep"
Cohesion: 0.11
Nodes (37): ShareSession(), copy(), descriptionFor(), download(), print(), share(), AndroidShareBridge, androidShareBridge() (+29 more)

### Community 5 - "Image Upload Pipeline"
Cohesion: 0.10
Nodes (28): allowed, ddb, { DynamoDBClient }, { DynamoDBDocumentClient, TransactWriteCommand }, handler(), s3, { S3Client, GetObjectCommand, CopyObjectCommand, DeleteObjectCommand }, validMagic() (+20 more)

### Community 6 - "Package Dev Dependencies"
Cohesion: 0.08
Nodes (33): allowScripts, esbuild@0.28.2, devDependencies, aws-cdk@2.1148.0, aws-cdk-lib@2.275.0, esbuild@^0.28.2, @eslint/js@^9.39.1, @testing-library/jest-dom@^6.9.1 (+25 more)

### Community 7 - "Catalogue & Collection Editors"
Cohesion: 0.12
Nodes (19): react, CatalogueEditor(), Choice, Entry, stockChoices(), CollectionModal(), Modal(), Collection (+11 more)

### Community 8 - "Auth, Sessions & Identity"
Cohesion: 0.15
Nodes (26): developmentPasswordMatches(), hashPassword(), newSessionToken(), sessionDigest(), sessionIsValid(), verifyPassword(), assertTeamUserAccess(), TeamUserError (+18 more)

### Community 9 - "Play Store Release & Data Safety"
Cohesion: 0.09
Nodes (24): Mister stock sharing Accessibility service, Phone contacts read on-device only, Content rating (Everyone / IARC 3+), Play Data safety declaration, /delete-account data deletion page, Managed Google Play private publishing, Google Play release pack: Mister Clothing 1.0, Privacy policy (/privacy) (+16 more)

### Community 11 - "Production Implementation Plan"
Cohesion: 0.13
Nodes (24): Application Foundation and Domain Contracts, Authentication and Protected Routing (requireSession), AWS Infrastructure and Operations (CDK), MisterClothing Production Implementation Plan, DynamoDB Repositories and Access Patterns, End-to-End Verification and Legacy Removal, GitHub and Vercel Publication (MisterClothing, bom1), Stock, Team, Catalogue and Settings Experiences (+16 more)

### Community 13 - "Frontend Test Tooling"
Cohesion: 0.15
Nodes (14): @testing-library/jest-dom, @testing-library/react, vitest, catalogue, first, second, images, { refresh } (+6 more)

### Community 14 - "Stock Editor & Photo Manager"
Cohesion: 0.16
Nodes (17): ALLOWED, PhotoManager(), upload(), validatePhotoFiles(), empty, fields(), StockModal(), deletePhoto() (+9 more)

### Community 17 - "Catalogue PDF Export API"
Cohesion: 0.20
Nodes (17): @aws-sdk/client-sqs@^3.1163.0, @aws-sdk/client-sqs, GET(), POST(), dynamo(), parseEnv(), ExportInput, exportInputSchema (+9 more)

### Community 18 - "Stock Detail & Image Carousel"
Cohesion: 0.15
Nodes (11): StockDetail(), NewStockPage(), CarouselImage, ImageCarousel(), clearDrag(), drop(), ImageUploader(), upload() (+3 more)

### Community 19 - "Demo-Parity Catalogue Plan"
Cohesion: 0.17
Nodes (18): Demo-Parity Application Shell, Demo-Parity Catalogues and Sharing Implementation Plan, Private Export Job Pipeline (SQS/Lambda/S3), Release Verification and Deployment (design-qa.md), Reusable Collections Task, Revisioned Inventory, Card Projections and Tags, Saved Catalogues Task, Security and Operational Foundations (requireSameOrigin, consumeRateLimit, writeAudit) (+10 more)

### Community 20 - "Health, Env & Budget Settings"
Cohesion: 0.18
Nodes (13): @aws-sdk/lib-dynamodb, POST(), SettingsPage(), AppEnv, envSchema, optionalName, verifyCurrentPassword(), HealthState (+5 more)

### Community 21 - "Role Manager UI"
Cohesion: 0.15
Nodes (17): labels, RoleManager(), add(), choose(), remove(), save(), AccessSection, accessSections (+9 more)

### Community 22 - "AWS SDK Dependencies"
Cohesion: 0.11
Nodes (19): dependencies, @aws-sdk/client-lambda@^3.1163.0, @aws-sdk/client-s3@^3.1163.0, @aws-sdk/lib-dynamodb@^3.1163.0, @aws-sdk/s3-presigned-post@^3.1163.0, @aws-sdk/s3-request-presigner@^3.1163.0, hash-wasm@^4.12.0, jose@^6.1.2 (+11 more)

### Community 23 - "Roles API"
Cohesion: 0.22
Nodes (14): Context, DELETE(), PATCH(), GET(), POST(), RolesPage(), TeamPage(), newId() (+6 more)

### Community 24 - "TypeScript Config"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 25 - "Android Unit Tests"
Cohesion: 0.16
Nodes (3): PortalSessionBackupTest, AssistedRecipientTest, StockCaptionTest

### Community 27 - "React Modal Parity Plan"
Cohesion: 0.24
Nodes (16): CatalogueModal and CollectionModal, G2W React Modal Parity Implementation Plan, Modal Primitive (Modal component), PortalNav Shared Authenticated Shell, ShareModal and buildCustomerDescription, StockLibraryClient and StockCardView Projection, StockModal, PhotoManager and Image Carousel, Team User Modal and Mutation Hardening (+8 more)

### Community 28 - "Portal Navigation & Logout"
Cohesion: 0.18
Nodes (8): lucide-react@^1.70.0, lucide-react, Layout(), LogoutButton(), base, PortalNav(), state, PortalShell()

### Community 29 - "Android Contact Picker"
Cohesion: 0.24
Nodes (4): ContactPicker, OnStart, Recipient, TextWatcher

### Community 30 - "Original Portal Design Spec"
Cohesion: 0.18
Nodes (14): Delivery Phases 0-4, G2W Portal Proposed Project Design (Discovery Draft), Excel/CSV Stock Import, G2W Portal, Immutable Export Snapshot, Proposed PostgreSQL + Private S3 Architecture, Public-Field Export Schema (no cost/internal notes), Share Composer (+6 more)

### Community 32 - "Android App Docs"
Cohesion: 0.15
Nodes (14): Mister Clothing Android trial 0.1 APK, AndroidX WebKit origin-restricted message listener, android/build-trial.ps1 build script, Sequential acknowledged 192 KiB chunk transfer, FileProvider read-only private cache grants, G2WShare log tag / [G2W Android] console prefix, native-share.js / G2WAndroidShare, Native validation of jobs, stock groups, offsets, MIME types (+6 more)

### Community 33 - "Manual AWS Setup Guide"
Cohesion: 0.27
Nodes (13): MisterClothing-production AWS Budget (20 USD), BudgetControl Lambda, Six DynamoDB tables (identities, workspaces, inventory, catalogues, audit, rateLimits), ExportProcessor Lambda (catalogue PDFs, pdf-lib), SQS export queue and DLQ, health/ready object for health check, S3 image bucket with lifecycle rules, ImageProcessor Lambda (image-processor.cjs) (+5 more)

### Community 34 - "CDK Infrastructure Stack"
Cohesion: 0.21
Nodes (7): app, environment, G2WStack, G2WStackProps, constructs@^10.4.3, aws-cdk-lib, constructs

### Community 35 - "Android Release Build Script"
Cohesion: 0.20
Nodes (7): ANDROID_HOME, G2W_RELEASE_KEY_ALIAS, G2W_RELEASE_KEY_PASSWORD, G2W_RELEASE_KEYSTORE, G2W_RELEASE_STORE_PASSWORD, JAVA_HOME, build-production.sh script

### Community 36 - "Design QA: Sharing & Uploads"
Cohesion: 0.22
Nodes (10): src/domain/android-share.ts adapter (data-native-share-adapter=0.1), Catalogue and organisation update (2026-11-10), Logout and settings guides, Share output modes (originals, detailed photos, combined sheets), 8 MB file check and workspace storage quota, Prepare your share dialog, Bottom selection ribbon, Stock selection and customer share verification (+2 more)

### Community 37 - "Export Processor Lambda"
Cohesion: 0.20
Nodes (8): ddb, handler(), s3, text(), @aws-sdk/client-dynamodb@^3.1163.0, pdf-lib@^1.17.1, @aws-sdk/client-dynamodb, pdf-lib

### Community 38 - "Login, Bootstrap & Recovery Pages"
Cohesion: 0.42
Nodes (6): BootstrapPage(), LoginPage(), { requireSession }, RecoverPage(), AuthShell(), Field()

### Community 39 - "Android Share JS Tests"
Cohesion: 0.20
Nodes (3): jsdom@^27.1.0, jsdom, script

### Community 40 - "Deployment Runbook"
Cohesion: 0.28
Nodes (9): CDK deploy MisterClothing-production, Production checks, MisterClothing deployment runbook, s3:DeleteObject photo deletion policy, Least-privilege Vercel runtime identity (prefer OIDC), Owner-only health and monthly budget controls (USD 20 default), DynamoDB Standard (ap-south-1, PITR, deletion protection), Mister Clothing G2W portal (+1 more)

### Community 41 - "NPM Scripts"
Cohesion: 0.22
Nodes (9): scripts, build, cdk:synth, dev, lint, start, test, test:watch (+1 more)

### Community 42 - "Tag Input Component"
Cohesion: 0.42
Nodes (5): clean(), key(), TagInput(), add(), Harness()

### Community 44 - "Logout Tests"
Cohesion: 0.29
Nodes (4): POST(), {getCookie,revokeSession}, {send}, revokeSession()

### Community 45 - "Design QA: Visual System"
Cohesion: 0.29
Nodes (4): Accessibility QA, Design QA — Mister Clothing G2W, Preserved visual system (sage nav, paper palette, rust accent), SABITKADLI/G2W original demo

### Community 46 - "Android Native Share Script"
Cohesion: 0.43
Nodes (5): canShare(), makeCard(), request(), share(), wrapLines()

### Community 47 - "Owner Roles & First Access"
Cohesion: 0.33
Nodes (6): Reviewer salesperson account for app access, Owner/manager CRUD and owner protection, First login and checks, /bootstrap first-access flow with OWNER_RECOVERY_KEY, Protected owner Milan Singal (milan), Owner/manager/salesperson server-side authorization

### Community 48 - "Root Layout & Fonts"
Cohesion: 0.33
Nodes (3): bodyFont, displayFont, metadata

### Community 49 - "Upload Reservation Repository"
Cohesion: 0.53
Nodes (4): reserveUpload(), StorageSnapshot, {send}, uploadReservationUpdate()

### Community 50 - "Vercel Config"
Cohesion: 0.33
Nodes (5): buildCommand, framework, installCommand, regions, $schema

### Community 51 - "Play Store Feature Graphic"
Cohesion: 0.60
Nodes (5): Mister Clothing Play Store Feature Graphic, Mister Clothing Brand, Size Selection (S, M, L, XL, XXL), Pick Styles from Stock, Send Styles to Buyers on WhatsApp

### Community 52 - "ESLint Config"
Cohesion: 0.40
Nodes (4): eslint@^9.39.1, eslint-config-next@16.4.5, eslint, eslint-config-next

### Community 55 - "Play Store App Icon"
Cohesion: 1.00
Nodes (3): Mister Clothing Play Store App Icon (512px), Blue and Yellow Brand Palette, White 'M' Monogram Logo

### Community 56 - "Android Release Signing"
Cohesion: 0.67
Nodes (3): Production 0.1 APK (com.misterclothing.g2w), 4096-bit RSA release signing key, Session cookie flush on background (12-hour expiry)

## Ambiguous Edges - Review These
- `G2W Demo Visual System (paper #f7f5f0, ink #273a36, terracotta #a3543b)` → `CarnotCRM Visual System (SABITKADLI/carnotcrm@52a11bc)`  [AMBIGUOUS]
  docs/superpowers/specs/2026-11-07-g2w-react-modal-parity-design.md · relation: conceptually_related_to

## Knowledge Gaps
- **44 isolated node(s):** `JAVA_HOME`, `ANDROID_HOME`, `G2W_RELEASE_KEYSTORE`, `G2W_RELEASE_STORE_PASSWORD`, `G2W_RELEASE_KEY_PASSWORD` (+39 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 309 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **17 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `API Routes & Rate Limiting` to `Portal Pages & Catalogue Library`, `Inventory, Collections & Tags`, `Image Upload Pipeline`, `Package Dev Dependencies`, `Login, Bootstrap & Recovery Pages`, `Catalogue & Collection Editors`, `Play Store Release & Data Safety`, `Root Layout & Fonts`, `Catalogue PDF Export API`, `Stock Detail & Image Carousel`, `Health, Env & Budget Settings`, `Role Manager UI`, `AWS SDK Dependencies`, `Roles API`, `Portal Navigation & Logout`?**
  _High betweenness centrality (0.094) - this node is a cross-community bridge._
- **Are the 4 inferred relationships involving `requireSession()` (e.g. with `crud-permissions.test.ts` and `images-download.test.ts`) actually correct?**
  _`requireSession()` has 4 INFERRED edges - model-reasoned connections that need verification._
- **What connects `JAVA_HOME`, `ANDROID_HOME`, `G2W_RELEASE_KEYSTORE` to the rest of the system?**
  _44 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `API Routes & Rate Limiting` be split into smaller, more focused modules?**
  _Cohesion score 0.07368421052631578 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `Frontend Test Tooling` to `API Routes & Rate Limiting`, `CDK Infrastructure Stack`, `Portal Pages & Catalogue Library`, `Inventory, Collections & Tags`, `Image Upload Pipeline`, `Package Dev Dependencies`, `Login, Bootstrap & Recovery Pages`, `Auth, Sessions & Identity`, `Android Share JS Tests`, `Tag Input Component`, `Catalogue & Collection Editors`, `Logout Tests`, `Share Modal & Media Prep`, `Stock Editor & Photo Manager`, `Catalogue PDF Export API`, `Upload Reservation Repository`, `Health, Env & Budget Settings`, `Portal Navigation & Logout`?**
  _High betweenness centrality (0.078) - this node is a cross-community bridge._
- **Should `Android MainActivity & Photo Transfer` be split into smaller, more focused modules?**
  _Cohesion score 0.06533646322378717 - nodes in this community are weakly interconnected._

### Low-confidence Hints
_AMBIGUOUS edges — the extractor was unsure. Verify before acting on these._

- **What is the exact relationship between `G2W Demo Visual System (paper #f7f5f0, ink #273a36, terracotta #a3543b)` and `CarnotCRM Visual System (SABITKADLI/carnotcrm@52a11bc)`?**
  _Edge tagged AMBIGUOUS (relation: conceptually_related_to) - confidence is low._