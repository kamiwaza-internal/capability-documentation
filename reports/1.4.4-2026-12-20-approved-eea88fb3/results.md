# Kamiwaza 1.4.4 verification report

_Published 2026-12-20 · Release verification_

We verified 9 of 46 value streams and 31 of 49 mapped recipes for Kamiwaza 1.4.4. Verified workflows include Intake Mission and Create / Manage Projects, Manage Users and Access Control, and Support Audit and Compliance.

## What we verified

A value stream is a user workflow. To verify the entire workflow, every recipe needs a complete test mapping, and one eligible run must pass every required check. We evaluate eligible runs against the approved release build and recipe mapping.

- Intake Mission and Create / Manage Projects
- Manage Users and Access Control
- Support Audit and Compliance
- Configure Data Connectors
- Configure MCP Tools and Applications
- Configure Users and Access
- Workroom
- Create and Manage Workrooms
- Manage Ontologies

## What remains unverified

37 value streams and 18 mapped recipes are outside the verified coverage in this snapshot.

- **Failed (1)**. Required checks recorded a failed outcome.
- **Incomplete (8)**. Some required checks have results. The workflow did not meet the full verification rule above.
- **Not run (3)**. The snapshot has a recipe mapping and no applicable execution result.
- **Unmapped (25)**. The snapshot has no recipe mapping for these streams.

The snapshot gives these workflow statuses as totals. Recipe results below names each mapped recipe and shows where it earned a published pass.

## How we verified this release

The results come from the approved PostgreSQL snapshot. We reviewed the recorded execution evidence against the release recipe mapping and kept each recipe’s original evidence date and scope. Release sign-off is tracked separately.

## Recipe results

Each verified recipe below covers the named checks and scope. Recipes with no published pass follow the verified results.

### Verify Kaizen project invitations, membership and Library link access

Intake Mission and Create / Manage Projects · 1 passed check · Local run, recorded result, observed 2026-12-20

All mapped checks passed in one release run.

### Ingest and search synthetic image, audio and video through Core

Discover and Select Data Sources · 1 passed check · Local run, recorded result, observed 2026-12-20

All mapped checks passed in one release run.

### Register owned S3 datasets and retrieve exact seeded rows over inline and trusted Flight transports

Discover and Select Data Sources · 2 passed checks · Local run, recorded result, observed 2026-12-18

All mapped checks passed in one release run.

### Stream one canonical Kaizen conversation turn over the event stream

Configure, Manage, and Govern Agents / A2A Across the Kamiwaza Mesh · 1 passed check · Local run, recorded result, observed 2026-12-20

All mapped checks passed in one release run.

### List the bundled Kaizen agents and run one selected agent

Configure, Manage, and Govern Agents / A2A Across the Kamiwaza Mesh · 1 passed check · Local run, recorded result, observed 2026-12-20

All mapped checks passed in one release run.

### Start a conversation with a supplied Kaizen specialist

Configure, Manage, and Govern Agents / A2A Across the Kamiwaza Mesh · 1 passed check · Local run, recorded result, observed 2026-12-20

All mapped checks passed in one release run.

### Administer one disposable local user end to end through the SDK

Manage Users and Access Control · 1 passed check · Local run, recorded result, observed 2026-12-17

All mapped checks passed in one release run.

### Mint, inventory and revoke personal access tokens through the SDK

Manage Users and Access Control · 2 passed checks · Local run, recorded result, observed 2026-12-17

All mapped checks passed in one release run.

### Revoke exactly the targeted login session through admin and logout paths

Manage Users and Access Control · 1 passed check · Local run, recorded result, observed 2026-12-17

All mapped checks passed in one release run.

### Trace a disposable viewer’s allowed and refused Workroom access through audit export

Support Audit and Compliance · 1 passed check · Local run, recorded result, observed 2026-12-20

All mapped checks passed in one release run.

### Acquire one previously absent quantized GGUF through the native SDK

Configure Models · 1 passed check · Local run, recorded result, observed 2026-12-17

All mapped checks passed in one release run.

### Use an existing external model for one chat completion

Configure Models · 1 passed check · Local run, recorded result, observed 2026-12-20

All mapped checks passed in one release run.

### Deploy and retire one llama.cpp model

Configure Models · 1 passed check · Local run, recorded result, observed 2026-12-17

All mapped checks passed in one release run.

### Use the default local embedding model through the SDK

Configure Models · 1 passed check · Local run, recorded result, observed 2026-12-18

All mapped checks passed in one release run.

### Existing model deployment through native streamed text inference

Configure Models · 1 passed check · Local run, recorded result, observed 2026-12-18

All mapped checks passed in one release run.

### Create, find and delete one governed catalog secret through the SDK

Configure Data Connectors · 1 passed check · Local run, recorded result, observed 2026-12-18

All mapped checks passed in one release run.

### Deploy, check and retire one disposable managed connector

Configure Data Connectors · 1 passed check · Local run, recorded result, observed 2026-12-18

All mapped checks passed in one release run.

### Deploy, inspect and retire one owned App Garden application through the SDK

Configure MCP Tools and Applications · 1 passed check · Local run, recorded result, observed 2026-12-18

All mapped checks passed in one release run.

### Import, curate, export and soft-delete one skill package through the SDK

Configure MCP Tools and Applications · 1 passed check · Local run, recorded result, observed 2026-12-18

All mapped checks passed in one release run.

### Deploy, discover and stop one MCP tool server from the Tool Shed

Configure MCP Tools and Applications · 1 passed check · Local run, recorded result, observed 2026-12-18

All mapped checks passed in one release run.

### Grant, check and revoke one ReBAC viewer relation through the SDK

Configure Users and Access · 1 passed check · Local run, recorded result, observed 2026-12-17

All mapped checks passed in one release run.

### Index and find a synthetic document within its Workroom

Workroom · 1 passed check · Local run, recorded result, observed 2026-12-18

All mapped checks passed in one release run.

### Create, find, update, and archive owned Workrooms

Create and Manage Workrooms · 4 passed checks · Local run, recorded result, observed 2026-12-18

All mapped checks passed in one release run.

### Export a populated Workroom inventory without its file contents

Create and Manage Workrooms · 1 passed check · Local run, recorded result, observed 2026-12-18

All mapped checks passed in one release run.

### Store and replace a connector credential without exposing its secret value

Configure Data Connectors – Service Accounts · 1 passed check · Local run, recorded result, observed 2026-12-17

All mapped checks passed in one release run.

### Read cluster diagnostics, resource readiness, and active operations using the SDK

Monitor Health and Respond to Incidents · 1 passed check · Local run, recorded result, observed 2026-12-17

All mapped checks passed in one release run.

### Verify the served embed enforces consent and renders classification banners

System High and Banner Configuration · 2 passed checks · Local run, recorded result, observed 2026-12-17

All mapped checks passed in one release run.

### Seed a scoped Workroom graph and exercise its chat model pin lifecycle

Manage Ontologies · 1 passed check · Local run, recorded result, observed 2026-12-18

All mapped checks passed in one release run.

### Check readiness counts during a disposable connector registration

Provision and Configure Platform · 1 passed check · Local run, recorded result, observed 2026-12-17

All mapped checks passed in one release run.

### Find one member's fresh dataset activity and access decisions

Track Usage by Users · 1 passed check · Local run, recorded result, observed 2026-12-18

All mapped checks passed in one release run.

### Check Copilot action visibility and a governed scripted run

SysAdmin Assistant for Operational Questions · 1 passed check · Local run, recorded result, observed 2026-12-20

All mapped checks passed in one release run.

### Recipes with no published pass

- Connect an owned OAuth provider, isolate two users and disconnect (Discover and Select Data Sources)
- Follow and replay a primary Kaizen agent conversation turn (Configure, Manage, and Govern Agents / A2A Across the Kamiwaza Mesh)
- Create and approve a skill package, then delegate to its agent (Configure, Manage, and Govern Agents / A2A Across the Kamiwaza Mesh)
- Collaborate in a shared conversation with live artifacts, retained history and revocation (Configure, Manage, and Govern Agents / A2A Across the Kamiwaza Mesh)
- Discover and retrieve gated remote data inline, over SSE and over Flight through the SDK (Use Ontologies in Workroom)
- Deploy one CPU model, check arithmetic and logs, and retire its configuration (Configure Models)
- Scaffold, validate, deploy, and revise a generated app (Build, iterate and publish an extension)
- Publish and read back an extension catalog entry (Build, iterate and publish an extension)
- Connect a service-account data source and verify end-user access policy (Configure Data Connectors – Service Accounts)
- Detect, investigate and respond to a synthetic incident (Monitor Health and Respond to Incidents)
- Configure System High and confirm the deployed UI displays the classification banners (System High and Banner Configuration)
- Install, configure and recover the platform (Provision and Configure Platform)
- Produce a time-bounded user usage report and timeline (Track Usage by Users)
- Answer operational questions with grounded deployment evidence (SysAdmin Assistant for Operational Questions)
- Pair, inspect, allowlist, diagnose and disconnect a shared_idp federation through the SDK (Provision, Operate, and Govern Agent/A2A Mesh Infrastructure)
- Install, bind, layer, clear and enforce a cluster execution gate through the SDK (Provision, Operate, and Govern Agent/A2A Mesh Infrastructure)
- Submit, run, monitor, cancel and bound remote jobs across a shared_idp pair through the SDK (Provision, Operate, and Govern Agent/A2A Mesh Infrastructure)
- Provision and operate Agent/A2A gateways and task services (Provision, Operate, and Govern Agent/A2A Mesh Infrastructure)

## Replay and evidence

Open replay/README.md in the verification ZIP for recipe instructions, expected outcomes and cleanup. Each check record links the result to its original attempt. Screenshots and raw execution logs are unavailable in this edition.

Approved snapshot `postgres-eea88fb38bf9fdf68e8f9da3`. Use this identifier when citing a result.
