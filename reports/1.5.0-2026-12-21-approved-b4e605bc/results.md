# Kamiwaza 1.5.0 verification report

Evidence date: 2026-12-21

## Scope

Approved PostgreSQL snapshot `postgres-b4e605bc7dac798426b45c30` for release 1.5.0. 
Core revision: `5cd8d76e6e5350492cc408491453158f1f1f8b69`. This report preserves the scope and date in the approved snapshot.

## Results

3 of 46 value streams verified; 46 of 83 mapped recipes succeeded.

Verified value streams:

- VS4: Configure Users and Access
- Workroom
- VS7: Create and Manage Workrooms

Successful recipes:

- `Analyst:VS1:kaizen-projects-ui`
- `Analyst:VS1:collaborator-item-visibility-ui`
- `Analyst:VS1:consent-gate-ui`
- `Analyst:VS1:token-renewal-ui`
- `Analyst:VS1:agent-trace-ui`
- `Analyst:VS1:kaizen-project-lifecycle-sdk`
- `Analyst:VS2:registered-dataset-sdk-retrieval`
- `Analyst:VS2:ontology-chat-artifact-ui`
- `Analyst:VS2:uploaded-document-search-ui`
- `Analyst:VS2:managed-dataset-index-sdk`
- `Analyst:VS2:registered-sources-scan-and-retire-sdk`
- `Analyst:VS2:dataset-registry-metadata-sdk`
- `Analyst:VS2:multi-source-inline-sse-retrieval-sdk`
- `Analyst:VS2:retrieval-job-controls-sdk`
- `Analyst:VS5:shared-chat-typing-sdk`
- `Analyst:VS6:workroom-ontology-search-sdk`
- `SysAdmin:Manage-Users-and-Access-Control:local-user-administration-sdk`
- `SysAdmin:Manage-Users-and-Access-Control:personal-access-token-lifecycle-sdk`
- `SysAdmin:Manage-Users-and-Access-Control:session-revocation-sdk`
- `SysAdmin:Manage-Users-and-Access-Control:external-oidc-session-sdk`
- `Operator:VS1:nightly-llamacpp-lifecycle`
- `Operator:VS1:llamacpp-local-chat-sdk`
- `Operator:VS1:openai-compatible-operations-sdk`
- `Operator:VS2:catalog-secret-lifecycle-sdk`
- `Operator:VS2:connector-catalog-types-sdk`
- `Operator:VS3:app-garden-sdk-lifecycle`
- `Operator:VS3:tool-shed-mcp-lifecycle-sdk`
- `Operator:VS4:rebac-decisions-sdk`
- `Operator:VS4:access-requests-sdk`
- `Analyst:Workroom:scoped-document-search-sdk`
- `Analyst:Workroom:writable-dataset-object-lifecycle-sdk`
- `Analyst:Workroom:enter-leave-session-scope-sdk`
- `Operator:VS7:owned-workroom-lifecycle-sdk`
- `Operator:VS7:metadata-only-export-sdk`
- `Operator:VS7:membership-roles-transfer-sdk`
- `Operator:VS7:archive-restore-delete-sdk`
- `Operator:VS7:admin-archived-workroom-delete-sdk`
- `Operator:Configure-Data-Connectors-Service-Accounts:catalog-secret-lifecycle`
- `SysAdmin:Monitor-Health-and-Respond-to-Incidents:read-diagnostics-readiness-and-active-operations-sdk`
- `SysAdmin:Monitor-Health-and-Respond-to-Incidents:console-feeds-sdk`
- `SysAdmin:System-High-and-Banner-Configuration:consent-banner-embed-behavior-sdk`
- `SysAdmin:Provision-and-Configure-Platform:platform-readiness-smoke-sdk`
- `SysAdmin:Track-Usage-by-Users:attributable-dataset-activity-sdk`
- `SysAdmin:SysAdmin-Assistant-for-Operational-Questions:read-only-platform-inspection-sdk`
- `SysAdmin:VS9:federation-identity-gate-sdk`
- `SysAdmin:VS9:job-dispatch-authority-sdk`

## Evidence

Approved snapshot: `postgres-b4e605bc7dac798426b45c30`. Published at `2026-12-21T01:34:23.978704Z`.

Release identity SHA-256: `9f5865699bc929e71f3e9cf08ab02f1fe0f01a20a732b645fdfad8f987b13966`.

### Analyst:VS1:kaizen-projects-ui

Observed: 2026-12-20T06:50:19Z. Evaluated: 2026-12-21T01:34:23.978704Z.
Source: kajiya. Basis: reassessed.
Attempt seal SHA-256: `5d3bca59bd648bdfc9199722fa266412acb6c70b662b1b77b1dbbb6b777e8668`.
Original mapping: `a56f1c1593c636af4f51efc623f57d3fea7edfb5`. Evaluated mapping: `716884e6f0e61659fb57bf0463e3043515fd7a48`.

- row-22 / Analyst:VS1/row-22: 1 passed
- row-27 / Analyst:VS1/row-27: 1 passed
- row-28 / Analyst:VS1/row-28: 1 passed
- row-35 / Analyst:VS1/row-35: 1 passed
- row-36 / Analyst:VS1/row-36: 1 passed
- row-37 / Analyst:VS1/row-37: 1 passed
- row-38 / Analyst:VS1/row-38: 1 passed

### Analyst:VS1:collaborator-item-visibility-ui

Observed: 2026-12-20T06:50:19Z. Evaluated: 2026-12-21T01:34:23.978704Z.
Source: kajiya. Basis: reassessed.
Attempt seal SHA-256: `5d3bca59bd648bdfc9199722fa266412acb6c70b662b1b77b1dbbb6b777e8668`.
Original mapping: `a56f1c1593c636af4f51efc623f57d3fea7edfb5`. Evaluated mapping: `716884e6f0e61659fb57bf0463e3043515fd7a48`.

- row-32 / Analyst:VS1/row-32: 1 passed

### Analyst:VS1:consent-gate-ui

Observed: 2026-12-20T06:50:19Z. Evaluated: 2026-12-21T01:34:23.978704Z.
Source: kajiya. Basis: reassessed.
Attempt seal SHA-256: `5d3bca59bd648bdfc9199722fa266412acb6c70b662b1b77b1dbbb6b777e8668`.
Original mapping: `a56f1c1593c636af4f51efc623f57d3fea7edfb5`. Evaluated mapping: `716884e6f0e61659fb57bf0463e3043515fd7a48`.

- row-13 / Analyst:VS1/row-13: 1 passed
- row-16 / Analyst:VS1/row-16: 1 passed

### Analyst:VS1:token-renewal-ui

Observed: 2026-12-20T06:50:19Z. Evaluated: 2026-12-21T01:34:23.978704Z.
Source: kajiya. Basis: reassessed.
Attempt seal SHA-256: `5d3bca59bd648bdfc9199722fa266412acb6c70b662b1b77b1dbbb6b777e8668`.
Original mapping: `a56f1c1593c636af4f51efc623f57d3fea7edfb5`. Evaluated mapping: `716884e6f0e61659fb57bf0463e3043515fd7a48`.

- row-17 / Analyst:VS1/row-17: 1 passed

### Analyst:VS1:agent-trace-ui

Observed: 2026-12-20T06:50:19Z. Evaluated: 2026-12-21T01:34:23.978704Z.
Source: kajiya. Basis: reassessed.
Attempt seal SHA-256: `5d3bca59bd648bdfc9199722fa266412acb6c70b662b1b77b1dbbb6b777e8668`.
Original mapping: `a56f1c1593c636af4f51efc623f57d3fea7edfb5`. Evaluated mapping: `716884e6f0e61659fb57bf0463e3043515fd7a48`.

- row-40 / Analyst:VS1/row-40: 1 passed

### Analyst:VS1:kaizen-project-lifecycle-sdk

Observed: 2026-12-20T06:50:19Z. Evaluated: 2026-12-21T01:34:23.978704Z.
Source: kajiya. Basis: reassessed.
Attempt seal SHA-256: `5d3bca59bd648bdfc9199722fa266412acb6c70b662b1b77b1dbbb6b777e8668`.
Original mapping: `a56f1c1593c636af4f51efc623f57d3fea7edfb5`. Evaluated mapping: `716884e6f0e61659fb57bf0463e3043515fd7a48`.

- create-update-and-archive-project / kaizen-project-is-created-listed-and-looked-up-and-a-deleted-id-is-refused: 1 passed
- create-update-and-archive-project / kaizen-project-update-needs-the-current-revision: 1 passed
- create-update-and-archive-project / kaizen-project-archive-moves-it-between-listing-views: 1 passed

### Analyst:VS2:registered-dataset-sdk-retrieval

Observed: 2026-12-20T06:50:19Z. Evaluated: 2026-12-21T01:34:23.978704Z.
Source: kajiya. Basis: reassessed.
Attempt seal SHA-256: `5d3bca59bd648bdfc9199722fa266412acb6c70b662b1b77b1dbbb6b777e8668`.
Original mapping: `a56f1c1593c636af4f51efc623f57d3fea7edfb5`. Evaluated mapping: `716884e6f0e61659fb57bf0463e3043515fd7a48`.

- complete-native-journey / arrow-flight-retrieval-of-an-ingested-s3-dataset: 1 passed
- complete-native-journey / inline-retrieval-of-an-ingested-s3-dataset: 1 passed

### Analyst:VS2:ontology-chat-artifact-ui

Observed: 2026-12-20T06:50:19Z. Evaluated: 2026-12-21T01:34:23.978704Z.
Source: kajiya. Basis: reassessed.
Attempt seal SHA-256: `5d3bca59bd648bdfc9199722fa266412acb6c70b662b1b77b1dbbb6b777e8668`.
Original mapping: `a56f1c1593c636af4f51efc623f57d3fea7edfb5`. Evaluated mapping: `716884e6f0e61659fb57bf0463e3043515fd7a48`.

- row-19 / Analyst:VS2/row-19: 1 passed

### Analyst:VS2:uploaded-document-search-ui

Observed: 2026-12-20T06:50:19Z. Evaluated: 2026-12-21T01:34:23.978704Z.
Source: kajiya. Basis: reassessed.
Attempt seal SHA-256: `5d3bca59bd648bdfc9199722fa266412acb6c70b662b1b77b1dbbb6b777e8668`.
Original mapping: `a56f1c1593c636af4f51efc623f57d3fea7edfb5`. Evaluated mapping: `716884e6f0e61659fb57bf0463e3043515fd7a48`.

- row-23 / Analyst:VS2/row-23: 1 passed

### Analyst:VS2:managed-dataset-index-sdk

Observed: 2026-12-20T06:50:19Z. Evaluated: 2026-12-21T01:34:23.978704Z.
Source: kajiya. Basis: reassessed.
Attempt seal SHA-256: `5d3bca59bd648bdfc9199722fa266412acb6c70b662b1b77b1dbbb6b777e8668`.
Original mapping: `a56f1c1593c636af4f51efc623f57d3fea7edfb5`. Evaluated mapping: `716884e6f0e61659fb57bf0463e3043515fd7a48`.

- complete-native-journey / dataset-index-syncs-managed-revisions-and-retires: 1 passed

### Analyst:VS2:registered-sources-scan-and-retire-sdk

Observed: 2026-12-20T06:50:19Z. Evaluated: 2026-12-21T01:34:23.978704Z.
Source: kajiya. Basis: reassessed.
Attempt seal SHA-256: `5d3bca59bd648bdfc9199722fa266412acb6c70b662b1b77b1dbbb6b777e8668`.
Original mapping: `a56f1c1593c636af4f51efc623f57d3fea7edfb5`. Evaluated mapping: `716884e6f0e61659fb57bf0463e3043515fd7a48`.

- complete-native-journey / registered-s3-and-postgres-sources-list-scan-and-retire-in-their-workroom: 1 passed

### Analyst:VS2:dataset-registry-metadata-sdk

Observed: 2026-12-20T06:50:19Z. Evaluated: 2026-12-21T01:34:23.978704Z.
Source: kajiya. Basis: reassessed.
Attempt seal SHA-256: `5d3bca59bd648bdfc9199722fa266412acb6c70b662b1b77b1dbbb6b777e8668`.
Original mapping: `a56f1c1593c636af4f51efc623f57d3fea7edfb5`. Evaluated mapping: `716884e6f0e61659fb57bf0463e3043515fd7a48`.

- complete-native-journey / catalog-dataset-registry-metadata-permissions-nesting-and-concurrency: 1 passed

### Analyst:VS2:multi-source-inline-sse-retrieval-sdk

Observed: 2026-12-20T06:50:19Z. Evaluated: 2026-12-21T01:34:23.978704Z.
Source: kajiya. Basis: reassessed.
Attempt seal SHA-256: `5d3bca59bd648bdfc9199722fa266412acb6c70b662b1b77b1dbbb6b777e8668`.
Original mapping: `a56f1c1593c636af4f51efc623f57d3fea7edfb5`. Evaluated mapping: `716884e6f0e61659fb57bf0463e3043515fd7a48`.

- complete-native-journey / multi-source-inline-and-sse-retrieval: 5 passed

### Analyst:VS2:retrieval-job-controls-sdk

Observed: 2026-12-20T06:50:19Z. Evaluated: 2026-12-21T01:34:23.978704Z.
Source: kajiya. Basis: reassessed.
Attempt seal SHA-256: `5d3bca59bd648bdfc9199722fa266412acb6c70b662b1b77b1dbbb6b777e8668`.
Original mapping: `a56f1c1593c636af4f51efc623f57d3fea7edfb5`. Evaluated mapping: `716884e6f0e61659fb57bf0463e3043515fd7a48`.

- complete-native-journey / retrieval-job-list-scope-cancel-owner-refusals-ticket-replay-and-request-bounds: 1 passed

### Analyst:VS5:shared-chat-typing-sdk

Observed: 2026-12-20T06:50:19Z. Evaluated: 2026-12-21T01:34:23.978704Z.
Source: kajiya. Basis: reassessed.
Attempt seal SHA-256: `5d3bca59bd648bdfc9199722fa266412acb6c70b662b1b77b1dbbb6b777e8668`.
Original mapping: `a56f1c1593c636af4f51efc623f57d3fea7edfb5`. Evaluated mapping: `716884e6f0e61659fb57bf0463e3043515fd7a48`.

- complete-native-journey / two-member-typing-join-clear-leave-and-cleanup-api-only-excludes-browser-ttl-outage-and-cross-room-isolation: 1 passed

### Analyst:VS6:workroom-ontology-search-sdk

Observed: 2026-12-20T06:50:19Z. Evaluated: 2026-12-21T01:34:23.978704Z.
Source: kajiya. Basis: reassessed.
Attempt seal SHA-256: `5d3bca59bd648bdfc9199722fa266412acb6c70b662b1b77b1dbbb6b777e8668`.
Original mapping: `a56f1c1593c636af4f51efc623f57d3fea7edfb5`. Evaluated mapping: `716884e6f0e61659fb57bf0463e3043515fd7a48`.

- complete-native-journey / workroom-ontology-known-answer-search-and-isolation: 1 passed

### SysAdmin:Manage-Users-and-Access-Control:local-user-administration-sdk

Observed: 2026-12-20T06:50:19Z. Evaluated: 2026-12-21T01:34:23.978704Z.
Source: kajiya. Basis: reassessed.
Attempt seal SHA-256: `5d3bca59bd648bdfc9199722fa266412acb6c70b662b1b77b1dbbb6b777e8668`.
Original mapping: `a56f1c1593c636af4f51efc623f57d3fea7edfb5`. Evaluated mapping: `716884e6f0e61659fb57bf0463e3043515fd7a48`.

- complete-native-journey / local-user-administration-with-non-admin-denial: 1 passed

### SysAdmin:Manage-Users-and-Access-Control:personal-access-token-lifecycle-sdk

Observed: 2026-12-20T06:50:19Z. Evaluated: 2026-12-21T01:34:23.978704Z.
Source: kajiya. Basis: reassessed.
Attempt seal SHA-256: `5d3bca59bd648bdfc9199722fa266412acb6c70b662b1b77b1dbbb6b777e8668`.
Original mapping: `a56f1c1593c636af4f51efc623f57d3fea7edfb5`. Evaluated mapping: `716884e6f0e61659fb57bf0463e3043515fd7a48`.

- complete-native-journey / personal-access-token-authentication-and-revocation: 1 passed
- complete-native-journey / personal-access-token-inventory-and-individual-revocation: 1 passed

### SysAdmin:Manage-Users-and-Access-Control:session-revocation-sdk

Observed: 2026-12-20T06:50:19Z. Evaluated: 2026-12-21T01:34:23.978704Z.
Source: kajiya. Basis: reassessed.
Attempt seal SHA-256: `5d3bca59bd648bdfc9199722fa266412acb6c70b662b1b77b1dbbb6b777e8668`.
Original mapping: `a56f1c1593c636af4f51efc623f57d3fea7edfb5`. Evaluated mapping: `716884e6f0e61659fb57bf0463e3043515fd7a48`.

- complete-native-journey / logout-and-administrator-session-revocation-lifecycle: 1 passed

### SysAdmin:Manage-Users-and-Access-Control:external-oidc-session-sdk

Observed: 2026-12-20T06:50:19Z. Evaluated: 2026-12-21T01:34:23.978704Z.
Source: kajiya. Basis: reassessed.
Attempt seal SHA-256: `5d3bca59bd648bdfc9199722fa266412acb6c70b662b1b77b1dbbb6b777e8668`.
Original mapping: `a56f1c1593c636af4f51efc623f57d3fea7edfb5`. Evaluated mapping: `716884e6f0e61659fb57bf0463e3043515fd7a48`.

- complete-native-journey / external-oidc-broker-establishes-a-platform-browser-session: 1 passed
- complete-native-journey / external-oidc-user-without-a-mapped-role-is-refused-a-platform-session: 1 passed

### Operator:VS1:nightly-llamacpp-lifecycle

Observed: 2026-12-20T06:50:19Z. Evaluated: 2026-12-21T01:34:23.978704Z.
Source: kajiya. Basis: reassessed.
Attempt seal SHA-256: `5d3bca59bd648bdfc9199722fa266412acb6c70b662b1b77b1dbbb6b777e8668`.
Original mapping: `a56f1c1593c636af4f51efc623f57d3fea7edfb5`. Evaluated mapping: `716884e6f0e61659fb57bf0463e3043515fd7a48`.

- complete-native-journey / model-config-and-local-deployment-lifecycle-through-the-sdk: 1 passed

### Operator:VS1:llamacpp-local-chat-sdk

Observed: 2026-12-20T06:50:19Z. Evaluated: 2026-12-21T01:34:23.978704Z.
Source: kajiya. Basis: reassessed.
Attempt seal SHA-256: `5d3bca59bd648bdfc9199722fa266412acb6c70b662b1b77b1dbbb6b777e8668`.
Original mapping: `a56f1c1593c636af4f51efc623f57d3fea7edfb5`. Evaluated mapping: `716884e6f0e61659fb57bf0463e3043515fd7a48`.

- complete-native-journey / deploy-llama-cpp-model-locally-and-serve-chat: 1 passed

### Operator:VS1:openai-compatible-operations-sdk

Observed: 2026-12-20T06:50:19Z. Evaluated: 2026-12-21T01:34:23.978704Z.
Source: kajiya. Basis: reassessed.
Attempt seal SHA-256: `5d3bca59bd648bdfc9199722fa266412acb6c70b662b1b77b1dbbb6b777e8668`.
Original mapping: `a56f1c1593c636af4f51efc623f57d3fea7edfb5`. Evaluated mapping: `716884e6f0e61659fb57bf0463e3043515fd7a48`.

- complete-native-journey / openai-compatible-inference-operation-set: 1 passed

### Operator:VS2:catalog-secret-lifecycle-sdk

Observed: 2026-12-20T06:50:19Z. Evaluated: 2026-12-21T01:34:23.978704Z.
Source: kajiya. Basis: reassessed.
Attempt seal SHA-256: `5d3bca59bd648bdfc9199722fa266412acb6c70b662b1b77b1dbbb6b777e8668`.
Original mapping: `a56f1c1593c636af4f51efc623f57d3fea7edfb5`. Evaluated mapping: `716884e6f0e61659fb57bf0463e3043515fd7a48`.

- complete-native-journey / catalog-governed-secret-lifecycle: 1 passed

### Operator:VS2:connector-catalog-types-sdk

Observed: 2026-12-20T06:50:19Z. Evaluated: 2026-12-21T01:34:23.978704Z.
Source: kajiya. Basis: reassessed.
Attempt seal SHA-256: `5d3bca59bd648bdfc9199722fa266412acb6c70b662b1b77b1dbbb6b777e8668`.
Original mapping: `a56f1c1593c636af4f51efc623f57d3fea7edfb5`. Evaluated mapping: `716884e6f0e61659fb57bf0463e3043515fd7a48`.

- complete-native-journey / admin-scoped-connector-catalog-type-maintenance: 1 passed

### Operator:VS3:app-garden-sdk-lifecycle

Observed: 2026-12-20T06:50:19Z. Evaluated: 2026-12-21T01:34:23.978704Z.
Source: kajiya. Basis: reassessed.
Attempt seal SHA-256: `5d3bca59bd648bdfc9199722fa266412acb6c70b662b1b77b1dbbb6b777e8668`.
Original mapping: `a56f1c1593c636af4f51efc623f57d3fea7edfb5`. Evaluated mapping: `716884e6f0e61659fb57bf0463e3043515fd7a48`.

- complete-native-journey / app-garden-deploy-lifecycle-and-reserved-environment-key-boundary: 1 passed

### Operator:VS3:tool-shed-mcp-lifecycle-sdk

Observed: 2026-12-20T06:50:19Z. Evaluated: 2026-12-21T01:34:23.978704Z.
Source: kajiya. Basis: reassessed.
Attempt seal SHA-256: `5d3bca59bd648bdfc9199722fa266412acb6c70b662b1b77b1dbbb6b777e8668`.
Original mapping: `a56f1c1593c636af4f51efc623f57d3fea7edfb5`. Evaluated mapping: `716884e6f0e61659fb57bf0463e3043515fd7a48`.

- complete-native-journey / tool-shed-deploy-mcp-protocol-handshake-discovery-and-stop: 1 passed

### Operator:VS4:rebac-decisions-sdk

Observed: 2026-12-20T06:50:19Z. Evaluated: 2026-12-21T01:34:23.978704Z.
Source: kajiya. Basis: reassessed.
Attempt seal SHA-256: `5d3bca59bd648bdfc9199722fa266412acb6c70b662b1b77b1dbbb6b777e8668`.
Original mapping: `a56f1c1593c636af4f51efc623f57d3fea7edfb5`. Evaluated mapping: `716884e6f0e61659fb57bf0463e3043515fd7a48`.

- complete-native-journey / rebac-attributable-allow-decisions-and-policy-shaped-denies: 1 passed

### Operator:VS4:access-requests-sdk

Observed: 2026-12-20T06:50:19Z. Evaluated: 2026-12-21T01:34:23.978704Z.
Source: kajiya. Basis: reassessed.
Attempt seal SHA-256: `5d3bca59bd648bdfc9199722fa266412acb6c70b662b1b77b1dbbb6b777e8668`.
Original mapping: `a56f1c1593c636af4f51efc623f57d3fea7edfb5`. Evaluated mapping: `716884e6f0e61659fb57bf0463e3043515fd7a48`.

- complete-native-journey / access-requests-cover-resources-decisions-grantor-changes-deduplication-and-rate-limits: 1 passed

### Analyst:Workroom:scoped-document-search-sdk

Observed: 2026-12-20T06:50:19Z. Evaluated: 2026-12-21T01:34:23.978704Z.
Source: kajiya. Basis: reassessed.
Attempt seal SHA-256: `5d3bca59bd648bdfc9199722fa266412acb6c70b662b1b77b1dbbb6b777e8668`.
Original mapping: `a56f1c1593c636af4f51efc623f57d3fea7edfb5`. Evaluated mapping: `716884e6f0e61659fb57bf0463e3043515fd7a48`.

- index-search-and-check-scope / index-a-document-and-enforce-workroom-scoped-search: 1 passed

### Analyst:Workroom:writable-dataset-object-lifecycle-sdk

Observed: 2026-12-20T06:50:19Z. Evaluated: 2026-12-21T01:34:23.978704Z.
Source: kajiya. Basis: reassessed.
Attempt seal SHA-256: `5d3bca59bd648bdfc9199722fa266412acb6c70b662b1b77b1dbbb6b777e8668`.
Original mapping: `a56f1c1593c636af4f51efc623f57d3fea7edfb5`. Evaluated mapping: `716884e6f0e61659fb57bf0463e3043515fd7a48`.

- complete-native-journey / writable-dataset-content-lifecycle: 1 passed

### Analyst:Workroom:enter-leave-session-scope-sdk

Observed: 2026-12-20T06:50:19Z. Evaluated: 2026-12-21T01:34:23.978704Z.
Source: kajiya. Basis: reassessed.
Attempt seal SHA-256: `5d3bca59bd648bdfc9199722fa266412acb6c70b662b1b77b1dbbb6b777e8668`.
Original mapping: `a56f1c1593c636af4f51efc623f57d3fea7edfb5`. Evaluated mapping: `716884e6f0e61659fb57bf0463e3043515fd7a48`.

- complete-native-journey / workroom-enter-and-leave-scope-catalog-datasets-to-the-session: 1 passed

### Operator:VS7:owned-workroom-lifecycle-sdk

Observed: 2026-12-20T06:50:19Z. Evaluated: 2026-12-21T01:34:23.978704Z.
Source: kajiya. Basis: reassessed.
Attempt seal SHA-256: `5d3bca59bd648bdfc9199722fa266412acb6c70b662b1b77b1dbbb6b777e8668`.
Original mapping: `a56f1c1593c636af4f51efc623f57d3fea7edfb5`. Evaluated mapping: `716884e6f0e61659fb57bf0463e3043515fd7a48`.

- exercise-sdk-workroom-lifecycle / workroom-creation-and-crud-lifecycle: 4 passed

### Operator:VS7:metadata-only-export-sdk

Observed: 2026-12-20T06:50:19Z. Evaluated: 2026-12-21T01:34:23.978704Z.
Source: kajiya. Basis: reassessed.
Attempt seal SHA-256: `5d3bca59bd648bdfc9199722fa266412acb6c70b662b1b77b1dbbb6b777e8668`.
Original mapping: `a56f1c1593c636af4f51efc623f57d3fea7edfb5`. Evaluated mapping: `716884e6f0e61659fb57bf0463e3043515fd7a48`.

- export-and-check-inventory-without-payloads / a-populated-workroom-exports-metadata-and-inventory-never-its-payloads: 1 passed

### Operator:VS7:membership-roles-transfer-sdk

Observed: 2026-12-20T06:50:19Z. Evaluated: 2026-12-21T01:34:23.978704Z.
Source: kajiya. Basis: reassessed.
Attempt seal SHA-256: `5d3bca59bd648bdfc9199722fa266412acb6c70b662b1b77b1dbbb6b777e8668`.
Original mapping: `a56f1c1593c636af4f51efc623f57d3fea7edfb5`. Evaluated mapping: `716884e6f0e61659fb57bf0463e3043515fd7a48`.

- complete-native-journey / workroom-member-roles-ownership-transfer-and-confirmed-removal: 1 passed

### Operator:VS7:archive-restore-delete-sdk

Observed: 2026-12-20T06:50:19Z. Evaluated: 2026-12-21T01:34:23.978704Z.
Source: kajiya. Basis: reassessed.
Attempt seal SHA-256: `5d3bca59bd648bdfc9199722fa266412acb6c70b662b1b77b1dbbb6b777e8668`.
Original mapping: `a56f1c1593c636af4f51efc623f57d3fea7edfb5`. Evaluated mapping: `716884e6f0e61659fb57bf0463e3043515fd7a48`.

- complete-native-journey / owner-archives-restores-previews-and-deletes-a-workroom: 1 passed

### Operator:VS7:admin-archived-workroom-delete-sdk

Observed: 2026-12-20T06:50:19Z. Evaluated: 2026-12-21T01:34:23.978704Z.
Source: kajiya. Basis: reassessed.
Attempt seal SHA-256: `5d3bca59bd648bdfc9199722fa266412acb6c70b662b1b77b1dbbb6b777e8668`.
Original mapping: `a56f1c1593c636af4f51efc623f57d3fea7edfb5`. Evaluated mapping: `716884e6f0e61659fb57bf0463e3043515fd7a48`.

- complete-native-journey / administrator-finds-and-deletes-another-user-s-archived-workroom: 1 passed

### Operator:Configure-Data-Connectors-Service-Accounts:catalog-secret-lifecycle

Observed: 2026-12-20T06:50:19Z. Evaluated: 2026-12-21T01:34:23.978704Z.
Source: kajiya. Basis: reassessed.
Attempt seal SHA-256: `5d3bca59bd648bdfc9199722fa266412acb6c70b662b1b77b1dbbb6b777e8668`.
Original mapping: `a56f1c1593c636af4f51efc623f57d3fea7edfb5`. Evaluated mapping: `716884e6f0e61659fb57bf0463e3043515fd7a48`.

- store-replace-and-check-secret-metadata / catalog-secret-metadata-excludes-values-and-clobber-is-explicit: 1 passed

### SysAdmin:Monitor-Health-and-Respond-to-Incidents:read-diagnostics-readiness-and-active-operations-sdk

Observed: 2026-12-20T06:50:19Z. Evaluated: 2026-12-21T01:34:23.978704Z.
Source: kajiya. Basis: reassessed.
Attempt seal SHA-256: `5d3bca59bd648bdfc9199722fa266412acb6c70b662b1b77b1dbbb6b777e8668`.
Original mapping: `a56f1c1593c636af4f51efc623f57d3fea7edfb5`. Evaluated mapping: `716884e6f0e61659fb57bf0463e3043515fd7a48`.

- read-and-verify / read-cluster-diagnostics-resource-readiness-and-active-operations: 1 passed

### SysAdmin:Monitor-Health-and-Respond-to-Incidents:console-feeds-sdk

Observed: 2026-12-20T06:50:19Z. Evaluated: 2026-12-21T01:34:23.978704Z.
Source: kajiya. Basis: reassessed.
Attempt seal SHA-256: `5d3bca59bd648bdfc9199722fa266412acb6c70b662b1b77b1dbbb6b777e8668`.
Original mapping: `a56f1c1593c636af4f51efc623f57d3fea7edfb5`. Evaluated mapping: `716884e6f0e61659fb57bf0463e3043515fd7a48`.

- complete-native-journey / console-feeds-preserve-private-history-and-update-tray-state: 1 passed

### SysAdmin:System-High-and-Banner-Configuration:consent-banner-embed-behavior-sdk

Observed: 2026-12-20T06:50:19Z. Evaluated: 2026-12-21T01:34:23.978704Z.
Source: kajiya. Basis: reassessed.
Attempt seal SHA-256: `5d3bca59bd648bdfc9199722fa266412acb6c70b662b1b77b1dbbb6b777e8668`.
Original mapping: `a56f1c1593c636af4f51efc623f57d3fea7edfb5`. Evaluated mapping: `716884e6f0e61659fb57bf0463e3043515fd7a48`.

- read-and-verify / require-consent-per-browser-session-in-the-served-embed: 1 passed
- read-and-verify / render-top-and-bottom-classification-banners-in-the-served-embed: 1 passed

### SysAdmin:Provision-and-Configure-Platform:platform-readiness-smoke-sdk

Observed: 2026-12-20T06:50:19Z. Evaluated: 2026-12-21T01:34:23.978704Z.
Source: kajiya. Basis: reassessed.
Attempt seal SHA-256: `5d3bca59bd648bdfc9199722fa266412acb6c70b662b1b77b1dbbb6b777e8668`.
Original mapping: `a56f1c1593c636af4f51efc623f57d3fea7edfb5`. Evaluated mapping: `716884e6f0e61659fb57bf0463e3043515fd7a48`.

- check-post-install-readiness / platform-resource-counts-across-an-undeployed-connector-registration: 1 passed

### SysAdmin:Track-Usage-by-Users:attributable-dataset-activity-sdk

Observed: 2026-12-20T06:50:19Z. Evaluated: 2026-12-21T01:34:23.978704Z.
Source: kajiya. Basis: reassessed.
Attempt seal SHA-256: `5d3bca59bd648bdfc9199722fa266412acb6c70b662b1b77b1dbbb6b777e8668`.
Original mapping: `a56f1c1593c636af4f51efc623f57d3fea7edfb5`. Evaluated mapping: `716884e6f0e61659fb57bf0463e3043515fd7a48`.

- correlate-owned-member-activity / attributed-allow-and-deny-activity-appears-in-platform-audit-records: 1 passed

### SysAdmin:SysAdmin-Assistant-for-Operational-Questions:read-only-platform-inspection-sdk

Observed: 2026-12-20T06:50:19Z. Evaluated: 2026-12-21T01:34:23.978704Z.
Source: kajiya. Basis: reassessed.
Attempt seal SHA-256: `5d3bca59bd648bdfc9199722fa266412acb6c70b662b1b77b1dbbb6b777e8668`.
Original mapping: `a56f1c1593c636af4f51efc623f57d3fea7edfb5`. Evaluated mapping: `716884e6f0e61659fb57bf0463e3043515fd7a48`.

- complete-native-journey / canonical-read-only-model-directed-platform-inspection-matches-core-and-cleans-conversation-excludes-preview-apply-ui-and-cross-user-authorization: 1 passed

### SysAdmin:VS9:federation-identity-gate-sdk

Observed: 2026-12-20T06:50:19Z. Evaluated: 2026-12-21T01:34:23.978704Z.
Source: kajiya. Basis: reassessed.
Attempt seal SHA-256: `5d3bca59bd648bdfc9199722fa266412acb6c70b662b1b77b1dbbb6b777e8668`.
Original mapping: `a56f1c1593c636af4f51efc623f57d3fea7edfb5`. Evaluated mapping: `716884e6f0e61659fb57bf0463e3043515fd7a48`.

- complete-native-journey / the-receiver-selects-the-identity-mode-and-refuses-untrusted-peer-kc: 2 passed

### SysAdmin:VS9:job-dispatch-authority-sdk

Observed: 2026-12-20T06:50:19Z. Evaluated: 2026-12-21T01:34:23.978704Z.
Source: kajiya. Basis: reassessed.
Attempt seal SHA-256: `5d3bca59bd648bdfc9199722fa266412acb6c70b662b1b77b1dbbb6b777e8668`.
Original mapping: `a56f1c1593c636af4f51efc623f57d3fea7edfb5`. Evaluated mapping: `716884e6f0e61659fb57bf0463e3043515fd7a48`.

- complete-native-journey / job-dispatch-needs-admin-and-records-the-server-derived-identity: 1 passed

## Limits and assumptions

The approved snapshot reports 0 failed, 15 incomplete, 3 not-run and 25 undefined value streams. This is partial release coverage. Counts describe the approved snapshot and do not imply full release verification.

## Remaining work

43 value streams are not verified in this snapshot. 37 mapped recipes are not successful in this snapshot.
