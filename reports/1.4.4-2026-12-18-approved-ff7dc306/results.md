# Kamiwaza 1.4.4 verification report

Evidence date: 2026-12-18

## Scope

Approved PostgreSQL snapshot `postgres-ff7dc306582343d6c1231c23` for release 1.4.4. 
Core revision: `bfb372930b12107a97125fcb354b4d385ebf49d2`. This report preserves the scope and date in the approved snapshot.

## Results

7 of 46 value streams verified; 23 of 49 mapped recipes succeeded.

Verified value streams:

- Manage Users and Access Control
- VS2: Configure Data Connectors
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
- `Operator:VS1:cold-gguf-acquisition`
- `Operator:VS1:nightly-llamacpp-lifecycle`
- `Operator:VS1:default-embedding-sdk`
- `Operator:VS1:text-inference`
- `Operator:VS2:catalog-secret-lifecycle-sdk`
- `Operator:VS2:managed-connector-lifecycle-sdk`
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

Approved snapshot: `postgres-ff7dc306582343d6c1231c23`. Published at `2026-12-18T15:22:43.781504Z`.

Release identity SHA-256: `0f66b884fd2f5b74d6038e98bce26fb297d7f00834da66726414fcc5ff297b6a`.

### Analyst:VS2:registered-dataset-sdk-retrieval

Observed: 2026-12-18T15:20:42.583272Z. Evaluated: 2026-12-18T15:22:43.781504Z.
Source: local. Basis: recorded.
Attempt seal SHA-256: `90cfabc2c7204cb4bed722aefba766988716236b3e1c42a23210e597da45ab20`.
Original mapping: `f71d9ab6bf5f4a70a15a29eace197deeb1f27b03`. Evaluated mapping: `f71d9ab6bf5f4a70a15a29eace197deeb1f27b03`.

- complete-native-journey / arrow-flight-retrieval-of-an-ingested-s3-dataset: 1 passed
- complete-native-journey / inline-retrieval-of-an-ingested-s3-dataset: 1 passed

### SysAdmin:Manage-Users-and-Access-Control:local-user-administration-sdk

Observed: 2026-12-17T21:41:45.936315Z. Evaluated: 2026-12-18T01:29:45.161706Z.
Source: local. Basis: recorded.
Attempt seal SHA-256: `9561a3b3d8c8246bff5b02fee3cf20f20bea243aa9b323fc5b4bb1da7a579f4a`.
Original mapping: `f71d9ab6bf5f4a70a15a29eace197deeb1f27b03`. Evaluated mapping: `f71d9ab6bf5f4a70a15a29eace197deeb1f27b03`.

- complete-native-journey / local-user-administration-with-non-admin-denial: 1 passed

### SysAdmin:Manage-Users-and-Access-Control:personal-access-token-lifecycle-sdk

Observed: 2026-12-17T21:41:45.936315Z. Evaluated: 2026-12-18T01:29:45.161706Z.
Source: local. Basis: recorded.
Attempt seal SHA-256: `9561a3b3d8c8246bff5b02fee3cf20f20bea243aa9b323fc5b4bb1da7a579f4a`.
Original mapping: `f71d9ab6bf5f4a70a15a29eace197deeb1f27b03`. Evaluated mapping: `f71d9ab6bf5f4a70a15a29eace197deeb1f27b03`.

- complete-native-journey / personal-access-token-authentication-and-revocation: 1 passed
- complete-native-journey / personal-access-token-inventory-and-individual-revocation: 1 passed

### SysAdmin:Manage-Users-and-Access-Control:session-revocation-sdk

Observed: 2026-12-17T21:41:45.936315Z. Evaluated: 2026-12-18T01:29:45.161706Z.
Source: local. Basis: recorded.
Attempt seal SHA-256: `9561a3b3d8c8246bff5b02fee3cf20f20bea243aa9b323fc5b4bb1da7a579f4a`.
Original mapping: `f71d9ab6bf5f4a70a15a29eace197deeb1f27b03`. Evaluated mapping: `f71d9ab6bf5f4a70a15a29eace197deeb1f27b03`.

- complete-native-journey / logout-and-administrator-session-revocation-lifecycle: 1 passed

### Operator:VS1:cold-gguf-acquisition

Observed: 2026-12-17T21:41:44.694769Z. Evaluated: 2026-12-18T01:29:58.555016Z.
Source: local. Basis: recorded.
Attempt seal SHA-256: `b604a174e24556cbd1b983cf2892c883516659cefc053051786b647a54cefd76`.
Original mapping: `f71d9ab6bf5f4a70a15a29eace197deeb1f27b03`. Evaluated mapping: `f71d9ab6bf5f4a70a15a29eace197deeb1f27b03`.

- complete-native-journey / cold-quantized-model-acquisition: 1 passed

### Operator:VS1:nightly-llamacpp-lifecycle

Observed: 2026-12-17T21:41:44.694769Z. Evaluated: 2026-12-18T01:29:58.555016Z.
Source: local. Basis: recorded.
Attempt seal SHA-256: `b604a174e24556cbd1b983cf2892c883516659cefc053051786b647a54cefd76`.
Original mapping: `f71d9ab6bf5f4a70a15a29eace197deeb1f27b03`. Evaluated mapping: `f71d9ab6bf5f4a70a15a29eace197deeb1f27b03`.

- complete-native-journey / model-config-and-local-deployment-lifecycle-through-the-sdk: 1 passed

### Operator:VS1:default-embedding-sdk

Observed: 2026-12-18T06:39:44.494714Z. Evaluated: 2026-12-18T06:42:31.658985Z.
Source: local. Basis: recorded.
Attempt seal SHA-256: `313904fd0240ee8782a1229568b8a09621e294dcff84bf6ba5aa19396e521072`.
Original mapping: `f71d9ab6bf5f4a70a15a29eace197deeb1f27b03`. Evaluated mapping: `f71d9ab6bf5f4a70a15a29eace197deeb1f27b03`.

- native-default-embedding / the-platform-default-embedding-model-serves-two-vectors: 1 passed

### Operator:VS1:text-inference

Observed: 2026-12-18T15:09:18.347114Z. Evaluated: 2026-12-18T15:11:52.418892Z.
Source: local. Basis: recorded.
Attempt seal SHA-256: `aa99b51b94e3b53634dbcc4917c5062a1515e242e11d6ce67619cc47061854bf`.
Original mapping: `f71d9ab6bf5f4a70a15a29eace197deeb1f27b03`. Evaluated mapping: `f71d9ab6bf5f4a70a15a29eace197deeb1f27b03`.

- native-text-inference / existing-deployment-streams-exact-native-sdk-text: 1 passed

### Operator:VS2:catalog-secret-lifecycle-sdk

Observed: 2026-12-18T06:56:22.964017Z. Evaluated: 2026-12-18T06:58:38.051230Z.
Source: local. Basis: recorded.
Attempt seal SHA-256: `54ead5fe52f62a8d7318e9fa2d236aa60797acbec5f2f1d941dea26e8a0437bb`.
Original mapping: `f71d9ab6bf5f4a70a15a29eace197deeb1f27b03`. Evaluated mapping: `f71d9ab6bf5f4a70a15a29eace197deeb1f27b03`.

- complete-native-journey / catalog-governed-secret-lifecycle: 1 passed

### Operator:VS2:managed-connector-lifecycle-sdk

Observed: 2026-12-18T06:56:22.964017Z. Evaluated: 2026-12-18T06:58:38.051230Z.
Source: local. Basis: recorded.
Attempt seal SHA-256: `54ead5fe52f62a8d7318e9fa2d236aa60797acbec5f2f1d941dea26e8a0437bb`.
Original mapping: `f71d9ab6bf5f4a70a15a29eace197deeb1f27b03`. Evaluated mapping: `f71d9ab6bf5f4a70a15a29eace197deeb1f27b03`.

- managed-connector-lifecycle / disposable-managed-connector-registration-and-availability-lifecycle: 1 passed

### Operator:VS3:app-garden-sdk-lifecycle

Observed: 2026-12-18T03:18:50.222641Z. Evaluated: 2026-12-18T03:20:48.287709Z.
Source: local. Basis: recorded.
Attempt seal SHA-256: `cb3382961fbf006b2d7203757d1d9ab272c5b193a4f28c12c5005a49c1c71b0d`.
Original mapping: `f71d9ab6bf5f4a70a15a29eace197deeb1f27b03`. Evaluated mapping: `f71d9ab6bf5f4a70a15a29eace197deeb1f27b03`.

- complete-native-journey / app-garden-deploy-lifecycle-and-reserved-environment-key-boundary: 1 passed

### Operator:VS3:skills-library-lifecycle-sdk

Observed: 2026-12-18T03:18:50.222641Z. Evaluated: 2026-12-18T03:20:48.287709Z.
Source: local. Basis: recorded.
Attempt seal SHA-256: `cb3382961fbf006b2d7203757d1d9ab272c5b193a4f28c12c5005a49c1c71b0d`.
Original mapping: `f71d9ab6bf5f4a70a15a29eace197deeb1f27b03`. Evaluated mapping: `f71d9ab6bf5f4a70a15a29eace197deeb1f27b03`.

- complete-native-journey / skills-library-import-curation-export-and-soft-delete: 1 passed

### Operator:VS3:tool-shed-mcp-lifecycle-sdk

Observed: 2026-12-18T03:18:50.222641Z. Evaluated: 2026-12-18T03:20:48.287709Z.
Source: local. Basis: recorded.
Attempt seal SHA-256: `cb3382961fbf006b2d7203757d1d9ab272c5b193a4f28c12c5005a49c1c71b0d`.
Original mapping: `f71d9ab6bf5f4a70a15a29eace197deeb1f27b03`. Evaluated mapping: `f71d9ab6bf5f4a70a15a29eace197deeb1f27b03`.

- complete-native-journey / tool-shed-deploy-mcp-protocol-handshake-discovery-and-stop: 1 passed

### Operator:VS4:rebac-decisions-sdk

Observed: 2026-12-17T21:41:45.936315Z. Evaluated: 2026-12-18T01:29:45.161706Z.
Source: local. Basis: recorded.
Attempt seal SHA-256: `9561a3b3d8c8246bff5b02fee3cf20f20bea243aa9b323fc5b4bb1da7a579f4a`.
Original mapping: `f71d9ab6bf5f4a70a15a29eace197deeb1f27b03`. Evaluated mapping: `f71d9ab6bf5f4a70a15a29eace197deeb1f27b03`.

- complete-native-journey / rebac-attributable-allow-decisions-and-policy-shaped-denies: 1 passed

### Analyst:Workroom:scoped-document-search-sdk

Observed: 2026-12-18T03:34:48.264093Z. Evaluated: 2026-12-18T03:36:57.142773Z.
Source: local. Basis: recorded.
Attempt seal SHA-256: `9cdfc48209ddb4a3eefb6c66196467f854c952c4c0f928b84394a1d753e45770`.
Original mapping: `f71d9ab6bf5f4a70a15a29eace197deeb1f27b03`. Evaluated mapping: `f71d9ab6bf5f4a70a15a29eace197deeb1f27b03`.

- index-search-and-check-scope / index-a-document-and-enforce-workroom-scoped-search: 1 passed

### Operator:VS7:owned-workroom-lifecycle-sdk

Observed: 2026-12-18T03:34:48.264093Z. Evaluated: 2026-12-18T03:36:57.142773Z.
Source: local. Basis: recorded.
Attempt seal SHA-256: `9cdfc48209ddb4a3eefb6c66196467f854c952c4c0f928b84394a1d753e45770`.
Original mapping: `f71d9ab6bf5f4a70a15a29eace197deeb1f27b03`. Evaluated mapping: `f71d9ab6bf5f4a70a15a29eace197deeb1f27b03`.

- exercise-sdk-workroom-lifecycle / workroom-creation-and-crud-lifecycle: 4 passed

### Operator:VS7:metadata-only-export-sdk

Observed: 2026-12-18T03:34:48.264093Z. Evaluated: 2026-12-18T03:36:57.142773Z.
Source: local. Basis: recorded.
Attempt seal SHA-256: `9cdfc48209ddb4a3eefb6c66196467f854c952c4c0f928b84394a1d753e45770`.
Original mapping: `f71d9ab6bf5f4a70a15a29eace197deeb1f27b03`. Evaluated mapping: `f71d9ab6bf5f4a70a15a29eace197deeb1f27b03`.

- export-and-check-inventory-without-payloads / a-populated-workroom-exports-metadata-and-inventory-never-its-payloads: 1 passed

### Operator:Configure-Data-Connectors-Service-Accounts:catalog-secret-lifecycle

Observed: 2026-12-17T21:41:45.936315Z. Evaluated: 2026-12-18T01:29:45.161706Z.
Source: local. Basis: recorded.
Attempt seal SHA-256: `9561a3b3d8c8246bff5b02fee3cf20f20bea243aa9b323fc5b4bb1da7a579f4a`.
Original mapping: `f71d9ab6bf5f4a70a15a29eace197deeb1f27b03`. Evaluated mapping: `f71d9ab6bf5f4a70a15a29eace197deeb1f27b03`.

- store-replace-and-check-secret-metadata / catalog-secret-metadata-excludes-values-and-clobber-is-explicit: 1 passed

### SysAdmin:Monitor-Health-and-Respond-to-Incidents:read-diagnostics-readiness-and-active-operations-sdk

Observed: 2026-12-17T21:39:17.218153Z. Evaluated: 2026-12-18T01:29:54.302766Z.
Source: local. Basis: recorded.
Attempt seal SHA-256: `e8813378d1764769628f99a1442e80a677c30a82d65957a0969a35717e230e4c`.
Original mapping: `f71d9ab6bf5f4a70a15a29eace197deeb1f27b03`. Evaluated mapping: `f71d9ab6bf5f4a70a15a29eace197deeb1f27b03`.

- read-and-verify / read-cluster-diagnostics-resource-readiness-and-active-operations: 1 passed

### SysAdmin:System-High-and-Banner-Configuration:consent-banner-embed-behavior-sdk

Observed: 2026-12-17T21:39:17.218153Z. Evaluated: 2026-12-18T01:29:54.302766Z.
Source: local. Basis: recorded.
Attempt seal SHA-256: `e8813378d1764769628f99a1442e80a677c30a82d65957a0969a35717e230e4c`.
Original mapping: `f71d9ab6bf5f4a70a15a29eace197deeb1f27b03`. Evaluated mapping: `f71d9ab6bf5f4a70a15a29eace197deeb1f27b03`.

- read-and-verify / require-consent-per-browser-session-in-the-served-embed: 1 passed
- read-and-verify / render-top-and-bottom-classification-banners-in-the-served-embed: 1 passed

### Analyst:VS7:seeded-workroom-subgraph-sdk

Observed: 2026-12-18T06:42:57.649309Z. Evaluated: 2026-12-18T06:45:29.375106Z.
Source: local. Basis: recorded.
Attempt seal SHA-256: `4f8b7351235d318d2b40ad8ecf0cb1da7e6df75cc145142ab083040fff9d07a3`.
Original mapping: `f71d9ab6bf5f4a70a15a29eace197deeb1f27b03`. Evaluated mapping: `f71d9ab6bf5f4a70a15a29eace197deeb1f27b03`.

- seeded-graph-and-model-pin / seeded-workroom-graph-and-model-pin-lifecycle: 1 passed

### SysAdmin:Provision-and-Configure-Platform:platform-readiness-smoke-sdk

Observed: 2026-12-17T21:39:42.145015Z. Evaluated: 2026-12-18T01:30:00.967377Z.
Source: local. Basis: recorded.
Attempt seal SHA-256: `d24336188e8972acebee0ca77cec7fd1b41b0c62d4e2843687f1800369353d37`.
Original mapping: `f71d9ab6bf5f4a70a15a29eace197deeb1f27b03`. Evaluated mapping: `f71d9ab6bf5f4a70a15a29eace197deeb1f27b03`.

- check-post-install-readiness / platform-resource-counts-across-an-undeployed-connector-registration: 1 passed

### SysAdmin:Track-Usage-by-Users:attributable-dataset-activity-sdk

Observed: 2026-12-18T06:53:39.882589Z. Evaluated: 2026-12-18T06:56:04.615872Z.
Source: local. Basis: recorded.
Attempt seal SHA-256: `771e67ba6cd5fc8c0e29ac79a5b3f259600e9255321a18b84001f9b0aa94cdb2`.
Original mapping: `f71d9ab6bf5f4a70a15a29eace197deeb1f27b03`. Evaluated mapping: `f71d9ab6bf5f4a70a15a29eace197deeb1f27b03`.

- correlate-owned-member-activity / attributed-allow-and-deny-activity-appears-in-platform-audit-records: 1 passed

## Limits and assumptions

The approved snapshot reports 0 failed, 7 incomplete, 7 not-run and 25 undefined value streams. This is partial release coverage. Counts describe the approved snapshot and do not imply full release verification.

## Remaining work

39 value streams are not verified in this snapshot. 26 mapped recipes are not successful in this snapshot.
