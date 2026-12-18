# Kamiwaza 1.4.1 verification report

Evidence date: 2026-12-18

## Scope

Approved PostgreSQL snapshot `postgres-e1a508c09b1938f59a67e089` for release 1.4.1. 
Core revision: `f615ce9d599f2bd09768791b082d1bbe73af9acc`. This report preserves the scope and date in the approved snapshot.

## Results

7 of 46 value streams verified; 24 of 49 mapped recipes succeeded.

Verified value streams:

- Manage Users and Access Control
- Support Audit and Compliance
- VS3: Configure MCP Tools and Applications
- VS4: Configure Users and Access
- Workroom
- VS7: Create and Manage Workrooms
- VS7: Manage Ontologies

Successful recipes:

- `Analyst:VS2:registered-dataset-sdk-retrieval`
- `SysAdmin:Manage-Users-and-Access-Control:local-user-administration-sdk`
- `SysAdmin:Manage-Users-and-Access-Control:personal-access-token-lifecycle-sdk`
- `SysAdmin:Manage-Users-and-Access-Control:session-revocation-sdk`
- `SysAdmin:Support-Audit-and-Compliance:attributable-decision-export-sdk`
- `Operator:VS1:cold-gguf-acquisition`
- `Operator:VS1:existing-external-chat-sdk`
- `Operator:VS1:nightly-llamacpp-lifecycle`
- `Operator:VS1:default-embedding-sdk`
- `Operator:VS1:text-inference`
- `Operator:VS2:catalog-secret-lifecycle-sdk`
- `Operator:VS3:app-garden-sdk-lifecycle`
- `Operator:VS3:skills-library-lifecycle-sdk`
- `Operator:VS3:tool-shed-mcp-lifecycle-sdk`
- `Operator:VS4:rebac-decisions-sdk`
- `Analyst:Workroom:scoped-document-search-sdk`
- `Operator:VS7:owned-workroom-lifecycle-sdk`
- `Operator:VS7:metadata-only-export-sdk`
- `Operator:Configure-Data-Connectors-Service-Accounts:catalog-secret-lifecycle`
- `SysAdmin:Monitor-Health-and-Respond-to-Incidents:read-diagnostics-readiness-and-active-operations-sdk`
- `SysAdmin:System-High-and-Banner-Configuration:consent-banner-embed-behavior-sdk`
- `Analyst:VS7:seeded-workroom-subgraph-sdk`
- `SysAdmin:Provision-and-Configure-Platform:platform-readiness-smoke-sdk`
- `SysAdmin:Track-Usage-by-Users:attributable-dataset-activity-sdk`

## Evidence

Approved snapshot: `postgres-e1a508c09b1938f59a67e089`. Published at `2026-12-18T22:15:37.677087Z`.

Release identity SHA-256: `69e6288def4fff7f8a342f7f2dbbd1ef2f0d7209ea028af84c577ef7db52c691`.

### Analyst:VS2:registered-dataset-sdk-retrieval

Observed: 2026-12-18T19:41:52.120207Z. Evaluated: 2026-12-18T19:49:02.192683Z.
Source: local. Basis: recorded.
Attempt seal SHA-256: `e6c2d3214b74d003e33e55a1f381e2d175ee322afd2c281ee3ce8aa4aea51f57`.
Original mapping: `9e9e741d9eeb92bec375eebcae1cae9d9fcd27c4`. Evaluated mapping: `9e9e741d9eeb92bec375eebcae1cae9d9fcd27c4`.

- complete-native-journey / arrow-flight-retrieval-of-an-ingested-s3-dataset: 1 passed
- complete-native-journey / inline-retrieval-of-an-ingested-s3-dataset: 1 passed

### SysAdmin:Manage-Users-and-Access-Control:local-user-administration-sdk

Observed: 2026-12-18T19:31:45.919262Z. Evaluated: 2026-12-18T19:48:52.045037Z.
Source: local. Basis: recorded.
Attempt seal SHA-256: `538c163b78575663d52e14e9fefd826dacf728340677560255df45b33ceacd9e`.
Original mapping: `9e9e741d9eeb92bec375eebcae1cae9d9fcd27c4`. Evaluated mapping: `9e9e741d9eeb92bec375eebcae1cae9d9fcd27c4`.

- complete-native-journey / local-user-administration-with-non-admin-denial: 1 passed

### SysAdmin:Manage-Users-and-Access-Control:personal-access-token-lifecycle-sdk

Observed: 2026-12-18T19:31:45.919262Z. Evaluated: 2026-12-18T19:48:52.045037Z.
Source: local. Basis: recorded.
Attempt seal SHA-256: `538c163b78575663d52e14e9fefd826dacf728340677560255df45b33ceacd9e`.
Original mapping: `9e9e741d9eeb92bec375eebcae1cae9d9fcd27c4`. Evaluated mapping: `9e9e741d9eeb92bec375eebcae1cae9d9fcd27c4`.

- complete-native-journey / personal-access-token-authentication-and-revocation: 1 passed
- complete-native-journey / personal-access-token-inventory-and-individual-revocation: 1 passed

### SysAdmin:Manage-Users-and-Access-Control:session-revocation-sdk

Observed: 2026-12-18T19:31:45.919262Z. Evaluated: 2026-12-18T19:48:52.045037Z.
Source: local. Basis: recorded.
Attempt seal SHA-256: `538c163b78575663d52e14e9fefd826dacf728340677560255df45b33ceacd9e`.
Original mapping: `9e9e741d9eeb92bec375eebcae1cae9d9fcd27c4`. Evaluated mapping: `9e9e741d9eeb92bec375eebcae1cae9d9fcd27c4`.

- complete-native-journey / logout-and-administrator-session-revocation-lifecycle: 1 passed

### SysAdmin:Support-Audit-and-Compliance:attributable-decision-export-sdk

Observed: 2026-12-18T19:45:38.690415Z. Evaluated: 2026-12-18T19:49:11.540032Z.
Source: local. Basis: recorded.
Attempt seal SHA-256: `a6236f3aeac124499754aa8421ee6645226a87ee26f47888514ea0402a0779b4`.
Original mapping: `9e9e741d9eeb92bec375eebcae1cae9d9fcd27c4`. Evaluated mapping: `9e9e741d9eeb92bec375eebcae1cae9d9fcd27c4`.

- complete-native-audit-journey / fresh-attributable-activity-and-authorization-decision-export: 1 passed

### Operator:VS1:cold-gguf-acquisition

Observed: 2026-12-18T19:58:07.645312Z. Evaluated: 2026-12-18T20:24:00.512098Z.
Source: local. Basis: recorded.
Attempt seal SHA-256: `9ff2ced76c47b810c42c41bf163642407cf5974cdb511fe9c044729e6021ae08`.
Original mapping: `9e9e741d9eeb92bec375eebcae1cae9d9fcd27c4`. Evaluated mapping: `9e9e741d9eeb92bec375eebcae1cae9d9fcd27c4`.

- complete-native-journey / cold-quantized-model-acquisition: 1 passed

### Operator:VS1:existing-external-chat-sdk

Observed: 2026-12-18T20:55:00.403710Z. Evaluated: 2026-12-18T20:57:49.390081Z.
Source: local. Basis: recorded.
Attempt seal SHA-256: `19156a4ed0b8cb834634889b67ef24cd32eeea54517fc4160f98ae4ae2a90917`.
Original mapping: `9e9e741d9eeb92bec375eebcae1cae9d9fcd27c4`. Evaluated mapping: `9e9e741d9eeb92bec375eebcae1cae9d9fcd27c4`.

- existing-external-chat / existing-external-deployment-discovers-one-model-and-answers-through-kamiwaza: 1 passed

### Operator:VS1:nightly-llamacpp-lifecycle

Observed: 2026-12-18T20:38:20.371052Z. Evaluated: 2026-12-18T20:50:30.385632Z.
Source: local. Basis: recorded.
Attempt seal SHA-256: `9a25bb9f42778da46a4a804e29bae9e688ee87795855f88816176560ca15206b`.
Original mapping: `9e9e741d9eeb92bec375eebcae1cae9d9fcd27c4`. Evaluated mapping: `9e9e741d9eeb92bec375eebcae1cae9d9fcd27c4`.

- complete-native-journey / model-config-and-local-deployment-lifecycle-through-the-sdk: 1 passed

### Operator:VS1:default-embedding-sdk

Observed: 2026-12-18T20:53:01.134301Z. Evaluated: 2026-12-18T20:57:45.711227Z.
Source: local. Basis: recorded.
Attempt seal SHA-256: `ee85fb7c7a93f53ed4a9d36f1353127a702121d5c6eadeb7be32318ce2056adb`.
Original mapping: `9e9e741d9eeb92bec375eebcae1cae9d9fcd27c4`. Evaluated mapping: `9e9e741d9eeb92bec375eebcae1cae9d9fcd27c4`.

- native-default-embedding / the-platform-default-embedding-model-serves-two-vectors: 1 passed

### Operator:VS1:text-inference

Observed: 2026-12-18T20:59:11.266199Z. Evaluated: 2026-12-18T21:07:43.905994Z.
Source: local. Basis: recorded.
Attempt seal SHA-256: `8849f474c3155534b8f4a6e03af50144a072d0caf1a3b9ca18868aa0efd7504b`.
Original mapping: `9e9e741d9eeb92bec375eebcae1cae9d9fcd27c4`. Evaluated mapping: `9e9e741d9eeb92bec375eebcae1cae9d9fcd27c4`.

- native-text-inference / existing-deployment-streams-exact-native-sdk-text: 1 passed

### Operator:VS2:catalog-secret-lifecycle-sdk

Observed: 2026-12-18T19:46:56.882222Z. Evaluated: 2026-12-18T19:49:15.667832Z.
Source: local. Basis: recorded.
Attempt seal SHA-256: `8a1a4fa0266127873e14784a15cfe420b35b58ff699bab12c54852f47605da03`.
Original mapping: `9e9e741d9eeb92bec375eebcae1cae9d9fcd27c4`. Evaluated mapping: `9e9e741d9eeb92bec375eebcae1cae9d9fcd27c4`.

- complete-native-journey / catalog-governed-secret-lifecycle: 1 passed

### Operator:VS3:app-garden-sdk-lifecycle

Observed: 2026-12-18T20:19:56.005711Z. Evaluated: 2026-12-18T20:23:55.736247Z.
Source: local. Basis: recorded.
Attempt seal SHA-256: `da21461698e0bbd014a5d245fc57e55d362d9e14c1c36583962e554b86aa2d82`.
Original mapping: `9e9e741d9eeb92bec375eebcae1cae9d9fcd27c4`. Evaluated mapping: `9e9e741d9eeb92bec375eebcae1cae9d9fcd27c4`.

- complete-native-journey / app-garden-deploy-lifecycle-and-reserved-environment-key-boundary: 1 passed

### Operator:VS3:skills-library-lifecycle-sdk

Observed: 2026-12-18T20:19:56.005711Z. Evaluated: 2026-12-18T20:23:55.736247Z.
Source: local. Basis: recorded.
Attempt seal SHA-256: `da21461698e0bbd014a5d245fc57e55d362d9e14c1c36583962e554b86aa2d82`.
Original mapping: `9e9e741d9eeb92bec375eebcae1cae9d9fcd27c4`. Evaluated mapping: `9e9e741d9eeb92bec375eebcae1cae9d9fcd27c4`.

- complete-native-journey / skills-library-import-curation-export-and-soft-delete: 1 passed

### Operator:VS3:tool-shed-mcp-lifecycle-sdk

Observed: 2026-12-18T20:19:56.005711Z. Evaluated: 2026-12-18T20:23:55.736247Z.
Source: local. Basis: recorded.
Attempt seal SHA-256: `da21461698e0bbd014a5d245fc57e55d362d9e14c1c36583962e554b86aa2d82`.
Original mapping: `9e9e741d9eeb92bec375eebcae1cae9d9fcd27c4`. Evaluated mapping: `9e9e741d9eeb92bec375eebcae1cae9d9fcd27c4`.

- complete-native-journey / tool-shed-deploy-mcp-protocol-handshake-discovery-and-stop: 1 passed

### Operator:VS4:rebac-decisions-sdk

Observed: 2026-12-18T19:33:14.260668Z. Evaluated: 2026-12-18T19:48:56.359560Z.
Source: local. Basis: recorded.
Attempt seal SHA-256: `aae9607c83ba4db6285c0a7851db34266094af87f78cedb0622574c96cfe7665`.
Original mapping: `9e9e741d9eeb92bec375eebcae1cae9d9fcd27c4`. Evaluated mapping: `9e9e741d9eeb92bec375eebcae1cae9d9fcd27c4`.

- complete-native-journey / rebac-attributable-allow-decisions-and-policy-shaped-denies: 1 passed

### Analyst:Workroom:scoped-document-search-sdk

Observed: 2026-12-18T21:13:37.306655Z. Evaluated: 2026-12-18T21:17:52.049856Z.
Source: local. Basis: recorded.
Attempt seal SHA-256: `833499b10dc5a6c16dcc8a6102583e6ab2f34daafd1bff25f7556a3a6ca3aadb`.
Original mapping: `9e9e741d9eeb92bec375eebcae1cae9d9fcd27c4`. Evaluated mapping: `9e9e741d9eeb92bec375eebcae1cae9d9fcd27c4`.

- index-search-and-check-scope / index-a-document-and-enforce-workroom-scoped-search: 1 passed

### Operator:VS7:owned-workroom-lifecycle-sdk

Observed: 2026-12-18T22:07:30.468482Z. Evaluated: 2026-12-18T22:07:55.846221Z.
Source: local. Basis: recorded.
Attempt seal SHA-256: `08f9b07fe9298a525f0cd60d97d8116f4e0dd60a7431c8261e8f44e005127515`.
Original mapping: `9e9e741d9eeb92bec375eebcae1cae9d9fcd27c4`. Evaluated mapping: `9e9e741d9eeb92bec375eebcae1cae9d9fcd27c4`.

- exercise-sdk-workroom-lifecycle / workroom-creation-and-crud-lifecycle: 4 passed

### Operator:VS7:metadata-only-export-sdk

Observed: 2026-12-18T22:07:30.468482Z. Evaluated: 2026-12-18T22:07:55.846221Z.
Source: local. Basis: recorded.
Attempt seal SHA-256: `08f9b07fe9298a525f0cd60d97d8116f4e0dd60a7431c8261e8f44e005127515`.
Original mapping: `9e9e741d9eeb92bec375eebcae1cae9d9fcd27c4`. Evaluated mapping: `9e9e741d9eeb92bec375eebcae1cae9d9fcd27c4`.

- export-and-check-inventory-without-payloads / a-populated-workroom-exports-metadata-and-inventory-never-its-payloads: 1 passed

### Operator:Configure-Data-Connectors-Service-Accounts:catalog-secret-lifecycle

Observed: 2026-12-18T20:24:09.460382Z. Evaluated: 2026-12-18T20:50:34.289961Z.
Source: local. Basis: recorded.
Attempt seal SHA-256: `fac18fa2f8b4b426e21bae0990e0cfc93fdc87f9fe37c502867a78486b0eb5a8`.
Original mapping: `9e9e741d9eeb92bec375eebcae1cae9d9fcd27c4`. Evaluated mapping: `9e9e741d9eeb92bec375eebcae1cae9d9fcd27c4`.

- store-replace-and-check-secret-metadata / catalog-secret-metadata-excludes-values-and-clobber-is-explicit: 1 passed

### SysAdmin:Monitor-Health-and-Respond-to-Incidents:read-diagnostics-readiness-and-active-operations-sdk

Observed: 2026-12-18T19:43:53.472272Z. Evaluated: 2026-12-18T19:49:07.699138Z.
Source: local. Basis: recorded.
Attempt seal SHA-256: `df6a37160ec903c20a40fc7e9da6d9b53a88115b70c4cddea7101506ffedde31`.
Original mapping: `9e9e741d9eeb92bec375eebcae1cae9d9fcd27c4`. Evaluated mapping: `9e9e741d9eeb92bec375eebcae1cae9d9fcd27c4`.

- read-and-verify / read-cluster-diagnostics-resource-readiness-and-active-operations: 1 passed

### SysAdmin:System-High-and-Banner-Configuration:consent-banner-embed-behavior-sdk

Observed: 2026-12-18T20:30:40.759589Z. Evaluated: 2026-12-18T20:50:41.962287Z.
Source: local. Basis: recorded.
Attempt seal SHA-256: `9e9be08d23ba1ea7d452d7b95dcb6ef71524cf8be8a9bee3ae323d0b1943491c`.
Original mapping: `9e9e741d9eeb92bec375eebcae1cae9d9fcd27c4`. Evaluated mapping: `9e9e741d9eeb92bec375eebcae1cae9d9fcd27c4`.

- read-and-verify / require-consent-per-browser-session-in-the-served-embed: 1 passed
- read-and-verify / render-top-and-bottom-classification-banners-in-the-served-embed: 1 passed

### Analyst:VS7:seeded-workroom-subgraph-sdk

Observed: 2026-12-18T22:14:53.993929Z. Evaluated: 2026-12-18T22:15:37.677087Z.
Source: local. Basis: recorded.
Attempt seal SHA-256: `526c16a154d5c6d798e4b8200c8977aeaef7cbc93df46394ed23f3ae0e2d3387`.
Original mapping: `9e9e741d9eeb92bec375eebcae1cae9d9fcd27c4`. Evaluated mapping: `9e9e741d9eeb92bec375eebcae1cae9d9fcd27c4`.

- seeded-graph-and-model-pin / seeded-workroom-graph-and-model-pin-lifecycle: 1 passed

### SysAdmin:Provision-and-Configure-Platform:platform-readiness-smoke-sdk

Observed: 2026-12-18T19:46:56.882222Z. Evaluated: 2026-12-18T19:49:15.667832Z.
Source: local. Basis: recorded.
Attempt seal SHA-256: `8a1a4fa0266127873e14784a15cfe420b35b58ff699bab12c54852f47605da03`.
Original mapping: `9e9e741d9eeb92bec375eebcae1cae9d9fcd27c4`. Evaluated mapping: `9e9e741d9eeb92bec375eebcae1cae9d9fcd27c4`.

- check-post-install-readiness / platform-resource-counts-across-an-undeployed-connector-registration: 1 passed

### SysAdmin:Track-Usage-by-Users:attributable-dataset-activity-sdk

Observed: 2026-12-18T20:56:39.470658Z. Evaluated: 2026-12-18T20:57:53.009034Z.
Source: local. Basis: recorded.
Attempt seal SHA-256: `105a70ede8d0658e3b2029a3e3e77672680d15e499572013377ae454d673fdfb`.
Original mapping: `9e9e741d9eeb92bec375eebcae1cae9d9fcd27c4`. Evaluated mapping: `9e9e741d9eeb92bec375eebcae1cae9d9fcd27c4`.

- correlate-owned-member-activity / attributed-allow-and-deny-activity-appears-in-platform-audit-records: 1 passed

## Limits and assumptions

The approved snapshot reports 0 failed, 8 incomplete, 6 not-run and 25 undefined value streams. This is partial release coverage. Counts describe the approved snapshot and do not imply full release verification.

## Remaining work

39 value streams are not verified in this snapshot. 25 mapped recipes are not successful in this snapshot.
