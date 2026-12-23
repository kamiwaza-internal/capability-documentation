# Kamiwaza 1.4.2 verification report

_Published 2026-12-19 · Release verification_

We verified 5 of 46 value streams and 17 of 24 mapped recipes for Kamiwaza 1.4.2. Verified workflows include Intake Mission and Create / Manage Projects, Manage Users and Access Control, and Support Audit and Compliance.

## What we verified

A value stream is a user workflow. To verify the entire workflow, every recipe needs a complete test mapping, and one eligible run must pass every required check. We evaluate eligible runs against the approved release build and recipe mapping.

- Intake Mission and Create / Manage Projects
- Manage Users and Access Control
- Support Audit and Compliance
- Configure Data Connectors
- Configure Users and Access

## What remains unverified

41 value streams and 7 mapped recipes are outside the verified coverage in this snapshot.

- **Failed (0)**. None in this snapshot.
- **Incomplete (4)**. Some required checks have results. The workflow did not meet the full verification rule above.
- **Not run (1)**. The snapshot has a recipe mapping and no applicable execution result.
- **Unmapped (36)**. The snapshot has no recipe mapping for these streams.

The snapshot gives these workflow statuses as totals. Recipe results below names each mapped recipe and shows where it earned a published pass.

## How we verified this release

The results come from the approved PostgreSQL snapshot. We reviewed the recorded execution evidence against the release recipe mapping and kept each recipe’s original evidence date and scope. Release sign-off is tracked separately.

## Recipe results

Each verified recipe below covers the named checks and scope. Recipes with no published pass follow the verified results.

### Create and share one Kaizen project by invitation

Intake Mission and Create / Manage Projects · 1 passed check · Local run, recorded result, observed 2026-12-19

All mapped checks passed in one release run.

### Register owned S3 datasets and retrieve exact seeded rows over inline and trusted Flight transports

Discover and Select Data Sources · 2 passed checks · Local run, recorded result, observed 2026-12-18

All mapped checks passed in one release run.

### Stream one canonical Kaizen conversation turn over the event stream

Configure, Manage, and Govern Agents / A2A Across the Kamiwaza Mesh · 1 passed check · Local run, recorded result, observed 2026-12-18

All mapped checks passed in one release run.

### List the bundled Kaizen agents and run one selected agent

Configure, Manage, and Govern Agents / A2A Across the Kamiwaza Mesh · 1 passed check · Local run, recorded result, observed 2026-12-18

All mapped checks passed in one release run.

### Start a conversation with a supplied Kaizen specialist

Configure, Manage, and Govern Agents / A2A Across the Kamiwaza Mesh · 1 passed check · Local run, recorded result, observed 2026-12-18

All mapped checks passed in one release run.

### Administer one disposable local user end to end through the SDK

Manage Users and Access Control · 1 passed check · Local run, recorded result, observed 2026-12-18

All mapped checks passed in one release run.

### Mint, inventory and revoke personal access tokens through the SDK

Manage Users and Access Control · 2 passed checks · Local run, recorded result, observed 2026-12-18

All mapped checks passed in one release run.

### Revoke exactly the targeted login session through admin and logout paths

Manage Users and Access Control · 1 passed check · Local run, recorded result, observed 2026-12-18

All mapped checks passed in one release run.

### Trace a disposable viewer’s allowed and refused Workroom access through audit export

Support Audit and Compliance · 1 passed check · Local run, recorded result, observed 2026-12-18

All mapped checks passed in one release run.

### Acquire one previously absent quantized GGUF through the native SDK

Configure Models · 1 passed check · Local run, recorded result, observed 2026-12-16

All mapped checks passed in one release run.

### Use an existing external model for one chat completion

Configure Models · 1 passed check · Local run, recorded result, observed 2026-12-18

All mapped checks passed in one release run.

### Deploy and retire one llama.cpp model

Configure Models · 1 passed check · Local run, recorded result, observed 2026-12-16

All mapped checks passed in one release run.

### Create, find and delete one governed catalog secret through the SDK

Configure Data Connectors · 1 passed check · Local run, recorded result, observed 2026-12-18

All mapped checks passed in one release run.

### Deploy, inspect and retire one owned App Garden application through the SDK

Configure MCP Tools and Applications · 1 passed check · Local run, recorded result, observed 2026-12-18

All mapped checks passed in one release run.

### Import, curate, export and soft-delete one skill package through the SDK

Configure MCP Tools and Applications · 1 passed check · Local run, recorded result, observed 2026-12-16

All mapped checks passed in one release run.

### Deploy, discover and stop one MCP tool server from the Tool Shed

Configure MCP Tools and Applications · 1 passed check · Local run, recorded result, observed 2026-12-16

All mapped checks passed in one release run.

### Grant, check and revoke one ReBAC viewer relation through the SDK

Configure Users and Access · 1 passed check · Local run, recorded result, observed 2026-12-18

All mapped checks passed in one release run.

### Recipes with no published pass

- Ingest and search synthetic image, audio and video through Core (Discover and Select Data Sources)
- Connect an owned OAuth provider, isolate two users and disconnect (Discover and Select Data Sources)
- Follow and replay a primary Kaizen agent conversation turn (Configure, Manage, and Govern Agents / A2A Across the Kamiwaza Mesh)
- Create and approve a skill package, then delegate to its agent (Configure, Manage, and Govern Agents / A2A Across the Kamiwaza Mesh)
- Collaborate in a shared conversation with live artifacts, retained history and revocation (Configure, Manage, and Govern Agents / A2A Across the Kamiwaza Mesh)
- Discover and retrieve gated remote data inline, over SSE and over Flight through the SDK (Use Ontologies in Workroom)
- Deploy and retire one CPU model with real native OpenAI arithmetic completions (Configure Models)

## Replay and evidence

Open replay/README.md in the verification ZIP for recipe instructions, expected outcomes and cleanup. Each check record links the result to its original attempt. Screenshots and raw execution logs are unavailable in this edition.

Approved snapshot `postgres-9221c57d5416b32922e48191`. Use this identifier when citing a result.
