# Kamiwaza 1.4.3 verification report

Evidence date: 2026-12-18

## Scope

Approved PostgreSQL snapshot `postgres-d3233ae7097676a8eee69c32` for release 1.4.3. 
Core revision: `a5e2582244470fb1413e8da3211896e821660f90`. This report preserves the scope and date in the approved snapshot.

## Results

7 of 46 value streams verified; 24 of 49 mapped recipes succeeded.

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
- `Operator:VS1:existing-external-chat-sdk`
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

Approved snapshot: `postgres-d3233ae7097676a8eee69c32`. Published at `2026-12-18T06:50:44.251532Z`.

Release identity SHA-256: `efcb2d0c97c4d6da5181cf948335ea106183849053625821e86325ce27e2e4e3`.

### Analyst:VS2:registered-dataset-sdk-retrieval

Observed: 2026-12-18T06:45:26.155386Z. Evaluated: 2026-12-18T06:45:52.044504Z.
Source: local. Basis: recorded.
Attempt seal SHA-256: `7cf2f64a9180718fd97aa7aa5039a5015805c0266a694a69cabbdcc14008e21f`.
Original mapping: `f02cd84bcacee28c96b2215914345e5e45e6e110`. Evaluated mapping: `f02cd84bcacee28c96b2215914345e5e45e6e110`.

- complete-native-journey / arrow-flight-retrieval-of-an-ingested-s3-dataset: 1 passed
- complete-native-journey / inline-retrieval-of-an-ingested-s3-dataset: 1 passed

### SysAdmin:Manage-Users-and-Access-Control:local-user-administration-sdk

Observed: 2026-12-11T18:16:40Z. Evaluated: 2026-12-11T19:12:59.593323Z.
Source: kajiya. Basis: reassessed.
Attempt seal SHA-256: `c8a035607530e6411c4299c7c8e31d573a320cf0205ead1d665f8a84d656ee97`.
Original mapping: `9da5a0f2e035bd990da606fc01202470458045b0`. Evaluated mapping: `f02cd84bcacee28c96b2215914345e5e45e6e110`.

- complete-native-journey / local-user-administration-with-non-admin-denial: 1 passed

### SysAdmin:Manage-Users-and-Access-Control:personal-access-token-lifecycle-sdk

Observed: 2026-12-11T18:10:38Z. Evaluated: 2026-12-11T19:12:58.146863Z.
Source: kajiya. Basis: reassessed.
Attempt seal SHA-256: `b9f57c76659e32fee9ba98b1fdef5c3ab91fe467eeb12040a76b0d3a9b6920be`.
Original mapping: `9da5a0f2e035bd990da606fc01202470458045b0`. Evaluated mapping: `f02cd84bcacee28c96b2215914345e5e45e6e110`.

- complete-native-journey / personal-access-token-authentication-and-revocation: 1 passed
- complete-native-journey / personal-access-token-inventory-and-individual-revocation: 1 passed

### SysAdmin:Manage-Users-and-Access-Control:session-revocation-sdk

Observed: 2026-12-11T18:10:38Z. Evaluated: 2026-12-11T19:12:58.146863Z.
Source: kajiya. Basis: reassessed.
Attempt seal SHA-256: `b9f57c76659e32fee9ba98b1fdef5c3ab91fe467eeb12040a76b0d3a9b6920be`.
Original mapping: `9da5a0f2e035bd990da606fc01202470458045b0`. Evaluated mapping: `f02cd84bcacee28c96b2215914345e5e45e6e110`.

- complete-native-journey / logout-and-administrator-session-revocation-lifecycle: 1 passed

### Operator:VS1:cold-gguf-acquisition

Observed: 2026-12-11T18:10:38Z. Evaluated: 2026-12-11T19:12:58.146863Z.
Source: kajiya. Basis: reassessed.
Attempt seal SHA-256: `b9f57c76659e32fee9ba98b1fdef5c3ab91fe467eeb12040a76b0d3a9b6920be`.
Original mapping: `9da5a0f2e035bd990da606fc01202470458045b0`. Evaluated mapping: `f02cd84bcacee28c96b2215914345e5e45e6e110`.

- complete-native-journey / cold-quantized-model-acquisition: 1 passed

### Operator:VS1:existing-external-chat-sdk

Observed: 2026-12-18T06:43:54.451460Z. Evaluated: 2026-12-18T06:44:09.986891Z.
Source: local. Basis: recorded.
Attempt seal SHA-256: `3918e939d0dc5c6b56ebe532127005121e696c7f7847d2a460c8112b4342af82`.
Original mapping: `f02cd84bcacee28c96b2215914345e5e45e6e110`. Evaluated mapping: `f02cd84bcacee28c96b2215914345e5e45e6e110`.

- existing-external-chat / existing-external-deployment-discovers-one-model-and-answers-through-kamiwaza: 1 passed

### Operator:VS1:nightly-llamacpp-lifecycle

Observed: 2026-12-11T18:10:38Z. Evaluated: 2026-12-11T19:12:58.146863Z.
Source: kajiya. Basis: reassessed.
Attempt seal SHA-256: `b9f57c76659e32fee9ba98b1fdef5c3ab91fe467eeb12040a76b0d3a9b6920be`.
Original mapping: `9da5a0f2e035bd990da606fc01202470458045b0`. Evaluated mapping: `f02cd84bcacee28c96b2215914345e5e45e6e110`.

- complete-native-journey / model-config-and-local-deployment-lifecycle-through-the-sdk: 1 passed

### Operator:VS1:default-embedding-sdk

Observed: 2026-12-18T06:42:58.246148Z. Evaluated: 2026-12-18T06:43:24.670118Z.
Source: local. Basis: recorded.
Attempt seal SHA-256: `36ce6f2d481f7a309a39980110e997551ff753dee66542b79b19ffeab11e8538`.
Original mapping: `f02cd84bcacee28c96b2215914345e5e45e6e110`. Evaluated mapping: `f02cd84bcacee28c96b2215914345e5e45e6e110`.

- native-default-embedding / the-platform-default-embedding-model-serves-two-vectors: 1 passed

### Operator:VS1:text-inference

Observed: 2026-12-18T06:43:13.218376Z. Evaluated: 2026-12-18T06:43:38.218101Z.
Source: local. Basis: recorded.
Attempt seal SHA-256: `ab0d8c0ab1f637d05442306be2507a2fc6bd8a2e2f2442bb9f7629fbe2f26e94`.
Original mapping: `f02cd84bcacee28c96b2215914345e5e45e6e110`. Evaluated mapping: `f02cd84bcacee28c96b2215914345e5e45e6e110`.

- native-text-inference / existing-deployment-streams-exact-native-sdk-text: 1 passed

### Operator:VS2:catalog-secret-lifecycle-sdk

Observed: 2026-12-18T06:49:38.631531Z. Evaluated: 2026-12-18T06:49:58.584661Z.
Source: local. Basis: recorded.
Attempt seal SHA-256: `36798131a28a1013f01b0cc5911e2143ee16e02034fa0e953fbc1ab6fbda304d`.
Original mapping: `f02cd84bcacee28c96b2215914345e5e45e6e110`. Evaluated mapping: `f02cd84bcacee28c96b2215914345e5e45e6e110`.

- complete-native-journey / catalog-governed-secret-lifecycle: 1 passed

### Operator:VS2:managed-connector-lifecycle-sdk

Observed: 2026-12-18T06:49:38.631531Z. Evaluated: 2026-12-18T06:49:58.584661Z.
Source: local. Basis: recorded.
Attempt seal SHA-256: `36798131a28a1013f01b0cc5911e2143ee16e02034fa0e953fbc1ab6fbda304d`.
Original mapping: `f02cd84bcacee28c96b2215914345e5e45e6e110`. Evaluated mapping: `f02cd84bcacee28c96b2215914345e5e45e6e110`.

- managed-connector-lifecycle / disposable-managed-connector-registration-and-availability-lifecycle: 1 passed

### Operator:VS3:app-garden-sdk-lifecycle

Observed: 2026-12-18T06:50:29.245765Z. Evaluated: 2026-12-18T06:50:44.251532Z.
Source: local. Basis: recorded.
Attempt seal SHA-256: `38340283adc5f4b8a34901f96cb6d68d5e8bf1d528915b96f6dac0d4914d49bf`.
Original mapping: `f02cd84bcacee28c96b2215914345e5e45e6e110`. Evaluated mapping: `f02cd84bcacee28c96b2215914345e5e45e6e110`.

- complete-native-journey / app-garden-deploy-lifecycle-and-reserved-environment-key-boundary: 1 passed

### Operator:VS3:skills-library-lifecycle-sdk

Observed: 2026-12-18T06:50:29.245765Z. Evaluated: 2026-12-18T06:50:44.251532Z.
Source: local. Basis: recorded.
Attempt seal SHA-256: `38340283adc5f4b8a34901f96cb6d68d5e8bf1d528915b96f6dac0d4914d49bf`.
Original mapping: `f02cd84bcacee28c96b2215914345e5e45e6e110`. Evaluated mapping: `f02cd84bcacee28c96b2215914345e5e45e6e110`.

- complete-native-journey / skills-library-import-curation-export-and-soft-delete: 1 passed

### Operator:VS3:tool-shed-mcp-lifecycle-sdk

Observed: 2026-12-18T06:50:29.245765Z. Evaluated: 2026-12-18T06:50:44.251532Z.
Source: local. Basis: recorded.
Attempt seal SHA-256: `38340283adc5f4b8a34901f96cb6d68d5e8bf1d528915b96f6dac0d4914d49bf`.
Original mapping: `f02cd84bcacee28c96b2215914345e5e45e6e110`. Evaluated mapping: `f02cd84bcacee28c96b2215914345e5e45e6e110`.

- complete-native-journey / tool-shed-deploy-mcp-protocol-handshake-discovery-and-stop: 1 passed

### Operator:VS4:rebac-decisions-sdk

Observed: 2026-12-11T18:10:38Z. Evaluated: 2026-12-11T19:12:58.146863Z.
Source: kajiya. Basis: reassessed.
Attempt seal SHA-256: `b9f57c76659e32fee9ba98b1fdef5c3ab91fe467eeb12040a76b0d3a9b6920be`.
Original mapping: `9da5a0f2e035bd990da606fc01202470458045b0`. Evaluated mapping: `f02cd84bcacee28c96b2215914345e5e45e6e110`.

- complete-native-journey / rebac-attributable-allow-decisions-and-policy-shaped-denies: 1 passed

### Analyst:Workroom:scoped-document-search-sdk

Observed: 2026-12-11T18:10:38Z. Evaluated: 2026-12-11T19:12:58.146863Z.
Source: kajiya. Basis: reassessed.
Attempt seal SHA-256: `b9f57c76659e32fee9ba98b1fdef5c3ab91fe467eeb12040a76b0d3a9b6920be`.
Original mapping: `9da5a0f2e035bd990da606fc01202470458045b0`. Evaluated mapping: `f02cd84bcacee28c96b2215914345e5e45e6e110`.

- index-search-and-check-scope / index-a-document-and-enforce-workroom-scoped-search: 1 passed

### Operator:VS7:owned-workroom-lifecycle-sdk

Observed: 2026-12-11T18:16:40Z. Evaluated: 2026-12-11T19:12:59.593323Z.
Source: kajiya. Basis: reassessed.
Attempt seal SHA-256: `c8a035607530e6411c4299c7c8e31d573a320cf0205ead1d665f8a84d656ee97`.
Original mapping: `9da5a0f2e035bd990da606fc01202470458045b0`. Evaluated mapping: `f02cd84bcacee28c96b2215914345e5e45e6e110`.

- exercise-sdk-workroom-lifecycle / workroom-creation-and-crud-lifecycle: 4 passed

### Operator:VS7:metadata-only-export-sdk

Observed: 2026-12-11T18:16:40Z. Evaluated: 2026-12-11T19:12:59.593323Z.
Source: kajiya. Basis: reassessed.
Attempt seal SHA-256: `c8a035607530e6411c4299c7c8e31d573a320cf0205ead1d665f8a84d656ee97`.
Original mapping: `9da5a0f2e035bd990da606fc01202470458045b0`. Evaluated mapping: `f02cd84bcacee28c96b2215914345e5e45e6e110`.

- export-and-check-inventory-without-payloads / a-populated-workroom-exports-metadata-and-inventory-never-its-payloads: 1 passed

### Operator:Configure-Data-Connectors-Service-Accounts:catalog-secret-lifecycle

Observed: 2026-12-11T18:16:40Z. Evaluated: 2026-12-11T19:12:59.593323Z.
Source: kajiya. Basis: reassessed.
Attempt seal SHA-256: `c8a035607530e6411c4299c7c8e31d573a320cf0205ead1d665f8a84d656ee97`.
Original mapping: `9da5a0f2e035bd990da606fc01202470458045b0`. Evaluated mapping: `f02cd84bcacee28c96b2215914345e5e45e6e110`.

- store-replace-and-check-secret-metadata / catalog-secret-metadata-excludes-values-and-clobber-is-explicit: 1 passed

### SysAdmin:Monitor-Health-and-Respond-to-Incidents:read-diagnostics-readiness-and-active-operations-sdk

Observed: 2026-12-11T18:16:40Z. Evaluated: 2026-12-11T19:12:59.593323Z.
Source: kajiya. Basis: reassessed.
Attempt seal SHA-256: `c8a035607530e6411c4299c7c8e31d573a320cf0205ead1d665f8a84d656ee97`.
Original mapping: `9da5a0f2e035bd990da606fc01202470458045b0`. Evaluated mapping: `f02cd84bcacee28c96b2215914345e5e45e6e110`.

- read-and-verify / read-cluster-diagnostics-resource-readiness-and-active-operations: 1 passed

### SysAdmin:System-High-and-Banner-Configuration:consent-banner-embed-behavior-sdk

Observed: 2026-12-11T18:16:40Z. Evaluated: 2026-12-11T19:12:59.593323Z.
Source: kajiya. Basis: reassessed.
Attempt seal SHA-256: `c8a035607530e6411c4299c7c8e31d573a320cf0205ead1d665f8a84d656ee97`.
Original mapping: `9da5a0f2e035bd990da606fc01202470458045b0`. Evaluated mapping: `f02cd84bcacee28c96b2215914345e5e45e6e110`.

- read-and-verify / require-consent-per-browser-session-in-the-served-embed: 1 passed
- read-and-verify / render-top-and-bottom-classification-banners-in-the-served-embed: 1 passed

### Analyst:VS7:seeded-workroom-subgraph-sdk

Observed: 2026-12-18T06:46:39.226764Z. Evaluated: 2026-12-18T06:47:06.115423Z.
Source: local. Basis: recorded.
Attempt seal SHA-256: `17a1c8948a396782c145168867f7394ea4ad64c2cbf3ae33bf8155f2583fd42c`.
Original mapping: `f02cd84bcacee28c96b2215914345e5e45e6e110`. Evaluated mapping: `f02cd84bcacee28c96b2215914345e5e45e6e110`.

- seeded-graph-and-model-pin / seeded-workroom-graph-and-model-pin-lifecycle: 1 passed

### SysAdmin:Provision-and-Configure-Platform:platform-readiness-smoke-sdk

Observed: 2026-12-11T18:16:40Z. Evaluated: 2026-12-11T19:12:59.593323Z.
Source: kajiya. Basis: reassessed.
Attempt seal SHA-256: `c8a035607530e6411c4299c7c8e31d573a320cf0205ead1d665f8a84d656ee97`.
Original mapping: `9da5a0f2e035bd990da606fc01202470458045b0`. Evaluated mapping: `f02cd84bcacee28c96b2215914345e5e45e6e110`.

- check-post-install-readiness / platform-resource-counts-across-an-undeployed-connector-registration: 1 passed

### SysAdmin:Track-Usage-by-Users:attributable-dataset-activity-sdk

Observed: 2026-12-11T18:16:40Z. Evaluated: 2026-12-11T19:12:59.593323Z.
Source: kajiya. Basis: reassessed.
Attempt seal SHA-256: `c8a035607530e6411c4299c7c8e31d573a320cf0205ead1d665f8a84d656ee97`.
Original mapping: `9da5a0f2e035bd990da606fc01202470458045b0`. Evaluated mapping: `f02cd84bcacee28c96b2215914345e5e45e6e110`.

- correlate-owned-member-activity / attributed-allow-and-deny-activity-appears-in-platform-audit-records: 1 passed

## Limits and assumptions

The approved snapshot reports 1 failed, 6 incomplete, 7 not-run and 25 undefined value streams. This is partial release coverage. Counts describe the approved snapshot and do not imply full release verification.

## Remaining work

39 value streams are not verified in this snapshot. 25 mapped recipes are not successful in this snapshot.
