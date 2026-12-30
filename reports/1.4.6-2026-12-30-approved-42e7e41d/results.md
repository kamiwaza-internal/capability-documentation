# Kamiwaza 1.4.6 verification report

_Published 2026-12-30 · Release verification_

We verified 6 of 34 value streams and 35 of 93 mapped recipes for Kamiwaza 1.4.6. Verified workflows include IA-2: Validate the platform against guardrails, Configuring Data Connectors, and Create and Manage Workrooms.

## What we verified

A value stream is a user workflow. To verify the entire workflow, every recipe needs a complete test mapping, and one eligible run must pass every required check. We evaluate eligible runs against the approved release build and recipe mapping.

- IA-2: Validate the platform against guardrails
- Configuring Data Connectors
- Create and Manage Workrooms
- VS2.5: No-code Self-service Data Connector Integration
- Chat with Data in a Workroom
- Manage Ontologies

## What remains unverified

28 value streams and 58 mapped recipes are outside the verified coverage in this snapshot.

- **Failed (0)**. None in this snapshot.
- **Incomplete (8)**. Some required checks have results. The workflow did not meet the full verification rule above.
- **Not run (6)**. The snapshot has a recipe mapping and no applicable execution result.
- **Unmapped (14)**. The snapshot has no recipe mapping for these streams.

The snapshot gives these workflow statuses as totals. Recipe results below names each mapped recipe and shows where it earned a published pass.

## How we verified this release

The results come from the approved PostgreSQL snapshot. We reviewed the recorded execution evidence against the release recipe mapping and kept each recipe’s original evidence date and scope. Release sign-off is tracked separately.

## Recipe results

Each verified recipe below covers the named checks and scope. Recipes with no published pass follow the verified results.

### Check readiness counts during a disposable connector registration

DA-1: Install a platform and reach first chat · 1 passed check · Local run, recorded result, observed 2026-12-29

All mapped checks passed in one release run.

### Read cluster diagnostics, resource readiness, and active operations using the SDK

DA-5: Diagnose a blocked or degraded platform · 1 passed check · Local run, recorded result, observed 2026-12-29

All mapped checks passed in one release run.

### Read console feeds that keep private history and update tray state

DA-5: Diagnose a blocked or degraded platform · 1 passed check · Local run, recorded result, observed 2026-12-29

All mapped checks passed in one release run.

### Acquire one previously absent quantized GGUF through the native SDK

KA-1: Serve a model · 1 passed check · Local run, recorded result, observed 2026-12-29

All mapped checks passed in one release run.

### Deploy and retire one llama.cpp model

KA-1: Serve a model · 1 passed check · Local run, recorded result, observed 2026-12-29

All mapped checks passed in one release run.

### Use the default local embedding model through the SDK

KA-1: Serve a model · 1 passed check · Local run, recorded result, observed 2026-12-29

All mapped checks passed in one release run.

### Existing model deployment through native streamed text inference

KA-1: Serve a model · 1 passed check · Local run, recorded result, observed 2026-12-29

All mapped checks passed in one release run.

### Deploy, discover and stop one MCP tool server from the Tool Shed

KA-2: Add a tool, application, or connector · 1 passed check · Local run, recorded result, observed 2026-12-29

All mapped checks passed in one release run.

### Upsert, read and remove connector catalog types as an administrator, with non-admin refusal

KA-2: Add a tool, application, or connector · 1 passed check · Local run, recorded result, observed 2026-12-29

All mapped checks passed in one release run.

### Require pinned extension catalog metadata, refuse unpinned releases and withdraw owned metadata (excludes deployment and cluster admission)

IA-2: Validate the platform against guardrails · 1 passed check · Local run, recorded result, observed 2026-12-29

All mapped checks passed in one release run.

### Publish and read back an extension catalog entry

Configuring Data Connectors · 1 passed check · Local run, recorded result, observed 2026-12-29

All mapped checks passed in one release run.

### Create, find and delete one governed catalog secret through the SDK

VS2.5: Configuring Data Sources · 1 passed check · Local run, recorded result, observed 2026-12-29

All mapped checks passed in one release run.

### Store and replace a connector credential without exposing its secret value

VS2.5: Configuring Data Sources · 1 passed check · Local run, recorded result, observed 2026-12-29

All mapped checks passed in one release run.

### Administer one disposable local user end to end through the SDK

Configure Users and Access · 1 passed check · Local run, recorded result, observed 2026-12-29

All mapped checks passed in one release run.

### Mint, inventory and revoke personal access tokens through the SDK

Configure Users and Access · 2 passed checks · Local run, recorded result, observed 2026-12-29

All mapped checks passed in one release run.

### Revoke exactly the targeted login session through admin and logout paths

Configure Users and Access · 1 passed check · Local run, recorded result, observed 2026-12-29

All mapped checks passed in one release run.

### Trace a disposable viewer’s allowed and refused Workroom access through audit export

Configure Users and Access · 1 passed check · Local run, recorded result, observed 2026-12-29

All mapped checks passed in one release run.

### Grant, check and revoke one ReBAC viewer relation through the SDK

Configure Users and Access · 1 passed check · Local run, recorded result, observed 2026-12-29

All mapped checks passed in one release run.

### Find one member's fresh dataset activity and access decisions

Configure Users and Access · 1 passed check · Local run, recorded result, observed 2026-12-29

All mapped checks passed in one release run.

### Create, find, update, and archive owned Workrooms

Create and Manage Workrooms · 4 passed checks · Local run, recorded result, observed 2026-12-29

All mapped checks passed in one release run.

### Export a populated Workroom inventory without its file contents

Create and Manage Workrooms · 1 passed check · Local run, recorded result, observed 2026-12-29

All mapped checks passed in one release run.

### Assign Workroom member roles, transfer ownership and remove a member with confirmation through the SDK

Create and Manage Workrooms · 1 passed check · Local run, recorded result, observed 2026-12-29

All mapped checks passed in one release run.

### Archive, restore, preview and delete an owned Workroom through the SDK

Create and Manage Workrooms · 1 passed check · Local run, recorded result, observed 2026-12-29

All mapped checks passed in one release run.

### An administrator finds and deletes another user's archived Workroom through the SDK

Create and Manage Workrooms · 1 passed check · Local run, recorded result, observed 2026-12-29

All mapped checks passed in one release run.

### Verify Kaizen project invitations, membership and Library link access

Intake Mission and Create / Manage Projects · 1 passed check · Local run, recorded result, observed 2026-12-29

All mapped checks passed in one release run.

### Stay signed in while the console renews the session

Intake Mission and Create / Manage Projects · 1 passed check · Local run, recorded result, observed 2026-12-29

All mapped checks passed in one release run.

### Verify the served embed enforces consent and renders classification banners

Intake Mission and Create / Manage Projects · 2 passed checks · Local run, recorded result, observed 2026-12-28

All mapped checks passed in one release run.

### Propose a bounded connector GET plan without saving or deploying

VS2.5: No-code Self-service Data Connector Integration · 1 passed check · Local run, recorded result, observed 2026-12-29

All mapped checks passed in one release run.

### Index and find a synthetic document within its Workroom

Chat with Data in a Workroom · 1 passed check · Local run, recorded result, observed 2026-12-29

All mapped checks passed in one release run.

### Create and read synthetic objects in a writable dataset, fence concurrent revisions and enforce the upload cap

Chat with Data in a Workroom · 1 passed check · Local run, recorded result, observed 2026-12-29

All mapped checks passed in one release run.

### Enter a Workroom to scope catalog datasets to the session, then leave to clear the scope

Chat with Data in a Workroom · 1 passed check · Local run, recorded result, observed 2026-12-29

All mapped checks passed in one release run.

### Stream one canonical Kaizen conversation turn over the event stream

Configure, Manage, and Govern Agents / A2A Across the Kamiwaza Mesh · 1 passed check · Local run, recorded result, observed 2026-12-29

All mapped checks passed in one release run.

### List the bundled Kaizen agents and run one selected agent

Configure, Manage, and Govern Agents / A2A Across the Kamiwaza Mesh · 1 passed check · Local run, recorded result, observed 2026-12-29

All mapped checks passed in one release run.

### Start a conversation with a supplied Kaizen specialist

Configure, Manage, and Govern Agents / A2A Across the Kamiwaza Mesh · 1 passed check · Local run, recorded result, observed 2026-12-29

All mapped checks passed in one release run.

### Seed a scoped Workroom graph and exercise its chat model pin lifecycle

Manage Ontologies · 1 passed check · Local run, recorded result, observed 2026-12-29

All mapped checks passed in one release run.

### Recipes with no published pass

- Install, configure and recover the platform (DA-1: Install a platform and reach first chat)
- Detect, investigate and respond to a synthetic incident (DA-5: Diagnose a blocked or degraded platform)
- Deploy one CPU model, check arithmetic and logs, and retire its configuration (KA-1: Serve a model)
- Use an existing external model for one chat completion (KA-1: Serve a model)
- Discover, register, serve and retire chat and embedding models on an owned private provider (KA-1: Serve a model)
- Serve with vLLM on two same-node NVIDIA devices and verify topology refusals and cleanup (KA-1: Serve a model)
- Deploy a llama.cpp GGUF model locally and serve a chat completion through the SDK (KA-1: Serve a model)
- Answer the OpenAI-compatible inference operations from CPU deployments (KA-1: Serve a model)
- Discover an attestation profile from a registered workload and reject anonymous discovery (KA-2: Add a tool, application, or connector)
- Deploy, check and retire one disposable managed connector (KA-2: Add a tool, application, or connector)
- Deploy, inspect and retire one owned App Garden application through the SDK (KA-2: Add a tool, application, or connector)
- Scaffold and validate a generated app, run it locally, then deploy and update it in place (KA-2: Add a tool, application, or connector)
- Provision and operate Agent/A2A gateways and task services (KA-3: Connect agents over A2A)
- Exercise tenant CPU owner profiles, serving, and cleanup on ARM64 (Configure Models)
- Deploy a diffusion model and confirm SDK routing (Configure Models)
- Connect a service-account data source and verify end-user access policy (VS2.5: Configuring Data Sources)
- Import, curate, export and soft-delete one skill package through the SDK (Configure MCP Tools and Applications)
- Configure System High and confirm the deployed UI displays the classification banners (Configure MCP Tools and Applications)
- Produce a time-bounded user usage report and timeline (Configure Users and Access)
- Check Copilot action visibility and a governed scripted run (Configure Users and Access)
- Answer operational questions with grounded deployment evidence (Configure Users and Access)
- A model-directed, read-only platform inspection matches Core and cleans up its conversation (Configure Users and Access)
- Pair, inspect, allowlist, diagnose and disconnect a shared_idp federation through the SDK (Configure Agent Management and A2A Policies)
- Install, bind, layer, clear and enforce a cluster execution gate through the SDK (Configure Agent Management and A2A Policies)
- Submit, run, monitor, cancel and bound remote jobs across a shared_idp pair through the SDK (Configure Agent Management and A2A Policies)
- A federation receiver admits a shared-IdP peer with posture and refuses an untrusted peer_kc (Configure Agent Management and A2A Policies)
- Job dispatch requires an administrator and records the server-derived identity (Configure Agent Management and A2A Policies)
- Trace a federated job and its audit actor across the mesh (Configure Agent Management and A2A Policies)
- Confirm the receiver refuses a shared identity missing from its allowlist (Configure Agent Management and A2A Policies)
- Confirm an admitted job reaches the receiver and returns its marker (Configure Agent Management and A2A Policies)
- Confirm job execution stops when the receiver gate raises an error (Configure Agent Management and A2A Policies)
- Create, update, share, archive and link Projects through the Kaizen UI (Intake Mission and Create / Manage Projects)
- Make a collaborator's Project item private and share it again (Intake Mission and Create / Manage Projects)
- Accept the System Access Agreement under the operator-notice banners (Intake Mission and Create / Manage Projects)
- Trace a Project chat turn's tool and sub-agent lineage (Intake Mission and Create / Manage Projects)
- Ingest and search synthetic image, audio and video through Core (Discover and Select Data Sources)
- Connect an owned OAuth provider, isolate two users and disconnect (Discover and Select Data Sources)
- Register owned S3 datasets and retrieve exact seeded rows over inline and trusted Flight transports (Discover and Select Data Sources)
- Connect, test and disconnect one Microsoft 365 account (Discover and Select Data Sources)
- Build an ontology graph artifact from a document in chat (Discover and Select Data Sources)
- Find a planted fact by searching uploaded documents (Discover and Select Data Sources)
- Run on-demand ingestion, check dataset ownership and poll job status, then trigger a managed connector (Discover and Select Data Sources)
- Index an owned managed dataset, rebuild it in the background after a content change, search each revision and retire the index (Discover and Select Data Sources)
- List, scan and retire registered S3 and Postgres sources in their Workroom through the SDK (Discover and Select Data Sources)
- Register catalog datasets and check their metadata, permissions, nesting and concurrent updates through the SDK (Discover and Select Data Sources)
- Retrieve object, Parquet and Postgres catalog data inline and over SSE through the SDK (Discover and Select Data Sources)
- List, cancel and bound retrieval jobs, with owner refusals and ticket replay refusal, through the SDK (Discover and Select Data Sources)
- Check member access to M365 content across workrooms (Discover and Select Data Sources)
- Follow and replay a primary Kaizen agent conversation turn (Configure, Manage, and Govern Agents / A2A Across the Kamiwaza Mesh)
- Create and approve a skill package, then delegate to its agent (Configure, Manage, and Govern Agents / A2A Across the Kamiwaza Mesh)
- Collaborate in a shared conversation with live artifacts, retained history and revocation (Configure, Manage, and Govern Agents / A2A Across the Kamiwaza Mesh)
- Two shared-chat members see typing start, clear and leave through the API (Configure, Manage, and Govern Agents / A2A Across the Kamiwaza Mesh)
- Bind a published library skill to a custom agent (Configure, Manage, and Govern Agents / A2A Across the Kamiwaza Mesh)
- Inspect the delegated grant created by member consent (Configure, Manage, and Govern Agents / A2A Across the Kamiwaza Mesh)
- Watch the delegated approval queue and approve and deny pending effects (Configure, Manage, and Govern Agents / A2A Across the Kamiwaza Mesh)
- Discover and retrieve gated remote data inline, over SSE and over Flight through the SDK (Use Ontologies in Workroom)
- Search a Workroom ontology for a known answer and confirm it stays isolated to its Workroom (Use Ontologies in Workroom)
- List only the remote datasets authorized for the requesting user (Use Ontologies in Workroom)

## Replay and evidence

Open replay/README.md in the verification ZIP for recipe instructions, expected outcomes and cleanup. Each check record links the result to its original attempt. Screenshots and raw execution logs are unavailable in this edition.

Approved snapshot `postgres-42e7e41ddc3f479e64273158`. Use this identifier when citing a result.
