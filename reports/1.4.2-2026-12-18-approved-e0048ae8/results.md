# Kamiwaza 1.4.2 verification report

Evidence date: 2026-12-18

## Scope

Approved PostgreSQL snapshot `postgres-e0048ae86c0e058d6a0646cf` for release 1.4.2. 
Core revision: `79d571512972f25ce1bae9a028367d891cbf8cba`. This report preserves the scope and date in the approved snapshot.

## Results

4 of 46 value streams verified; 16 of 24 mapped recipes succeeded.

Verified value streams:

- Manage Users and Access Control
- Support Audit and Compliance
- VS2: Configure Data Connectors
- VS4: Configure Users and Access

Successful recipes:

- `Analyst:VS2:registered-dataset-sdk-retrieval`
- `Analyst:VS5:canonical-conversation-stream-sdk`
- `Analyst:VS5:prebuilt-agents-selectable-sdk`
- `Analyst:VS5:supplied-specialist`
- `SysAdmin:Manage-Users-and-Access-Control:local-user-administration-sdk`
- `SysAdmin:Manage-Users-and-Access-Control:personal-access-token-lifecycle-sdk`
- `SysAdmin:Manage-Users-and-Access-Control:session-revocation-sdk`
- `SysAdmin:Support-Audit-and-Compliance:attributable-decision-export-sdk`
- `Operator:VS1:cold-gguf-acquisition`
- `Operator:VS1:existing-external-chat-sdk`
- `Operator:VS1:nightly-llamacpp-lifecycle`
- `Operator:VS2:catalog-secret-lifecycle-sdk`
- `Operator:VS3:app-garden-sdk-lifecycle`
- `Operator:VS3:skills-library-lifecycle-sdk`
- `Operator:VS3:tool-shed-mcp-lifecycle-sdk`
- `Operator:VS4:rebac-decisions-sdk`

## Evidence

Approved snapshot: `postgres-e0048ae86c0e058d6a0646cf`. Published at `2026-12-18T21:26:01.102834Z`.

Release identity SHA-256: `623e47f00512335141c9ad207f883411645aabe43b5fb61c7d020a15b6e940e1`.

### Analyst:VS2:registered-dataset-sdk-retrieval

Observed: 2026-12-18T15:54:00.139157Z. Evaluated: 2026-12-18T19:34:46.663648Z.
Source: local. Basis: recorded.
Attempt seal SHA-256: `d14010dd12b188ba4e8be8caf40cf9b8de0918977cd4b1d7ed5e0baa26349ccb`.
Original mapping: `067ecfa1dfeebb986edac1199d83a8a8a703701e`. Evaluated mapping: `067ecfa1dfeebb986edac1199d83a8a8a703701e`.

- complete-native-journey / scoped-arrow-flight-retrieval-of-an-ingested-s3-dataset: 1 passed
- complete-native-journey / scoped-inline-retrieval-of-an-ingested-s3-dataset: 1 passed

### Analyst:VS5:canonical-conversation-stream-sdk

Observed: 2026-12-18T21:22:41.945750Z. Evaluated: 2026-12-18T21:26:01.102834Z.
Source: local. Basis: recorded.
Attempt seal SHA-256: `1df712a80f55314e553a92cf7fac98ca6780109cb56747df06f4bd9f01409962`.
Original mapping: `f203ba594c0a5b23eccb0a3c1f8557e140794909`. Evaluated mapping: `f203ba594c0a5b23eccb0a3c1f8557e140794909`.

- complete-native-journey / canonical-conversation-streams-a-replayed-marked-reply: 1 passed

### Analyst:VS5:prebuilt-agents-selectable-sdk

Observed: 2026-12-18T21:22:41.945750Z. Evaluated: 2026-12-18T21:26:01.102834Z.
Source: local. Basis: recorded.
Attempt seal SHA-256: `1df712a80f55314e553a92cf7fac98ca6780109cb56747df06f4bd9f01409962`.
Original mapping: `f203ba594c0a5b23eccb0a3c1f8557e140794909`. Evaluated mapping: `f203ba594c0a5b23eccb0a3c1f8557e140794909`.

- complete-native-journey / bundled-specialist-agents-are-listed-and-selectable-for-chat: 1 passed

### Analyst:VS5:supplied-specialist

Observed: 2026-12-18T21:22:41.945750Z. Evaluated: 2026-12-18T21:26:01.102834Z.
Source: local. Basis: recorded.
Attempt seal SHA-256: `1df712a80f55314e553a92cf7fac98ca6780109cb56747df06f4bd9f01409962`.
Original mapping: `f203ba594c0a5b23eccb0a3c1f8557e140794909`. Evaluated mapping: `f203ba594c0a5b23eccb0a3c1f8557e140794909`.

- complete-supplied-specialist-turn / bundled-specialist-agents-are-listed-and-selectable-for-chat: 1 passed

### SysAdmin:Manage-Users-and-Access-Control:local-user-administration-sdk

Observed: 2026-12-18T15:55:05.182560Z. Evaluated: 2026-12-18T15:55:50.675560Z.
Source: local. Basis: recorded.
Attempt seal SHA-256: `f2af0d4416b3e56abad2d2b591f8dcf7f43f8dee41e0ee45c944bd7f8fc30ae8`.
Original mapping: `751d7faec11db94e82e8ef2cc094a6da0d5542c4`. Evaluated mapping: `751d7faec11db94e82e8ef2cc094a6da0d5542c4`.

- complete-native-journey / local-user-administration-with-non-admin-denial: 1 passed

### SysAdmin:Manage-Users-and-Access-Control:personal-access-token-lifecycle-sdk

Observed: 2026-12-18T15:55:05.182560Z. Evaluated: 2026-12-18T15:55:50.675560Z.
Source: local. Basis: recorded.
Attempt seal SHA-256: `f2af0d4416b3e56abad2d2b591f8dcf7f43f8dee41e0ee45c944bd7f8fc30ae8`.
Original mapping: `751d7faec11db94e82e8ef2cc094a6da0d5542c4`. Evaluated mapping: `751d7faec11db94e82e8ef2cc094a6da0d5542c4`.

- complete-native-journey / personal-access-token-authentication-and-revocation: 1 passed
- complete-native-journey / personal-access-token-inventory-and-individual-revocation: 1 passed

### SysAdmin:Manage-Users-and-Access-Control:session-revocation-sdk

Observed: 2026-12-18T15:55:05.182560Z. Evaluated: 2026-12-18T15:55:50.675560Z.
Source: local. Basis: recorded.
Attempt seal SHA-256: `f2af0d4416b3e56abad2d2b591f8dcf7f43f8dee41e0ee45c944bd7f8fc30ae8`.
Original mapping: `751d7faec11db94e82e8ef2cc094a6da0d5542c4`. Evaluated mapping: `751d7faec11db94e82e8ef2cc094a6da0d5542c4`.

- complete-native-journey / logout-and-administrator-session-revocation-lifecycle: 1 passed

### SysAdmin:Support-Audit-and-Compliance:attributable-decision-export-sdk

Observed: 2026-12-18T16:02:26.533802Z. Evaluated: 2026-12-18T16:02:48.686940Z.
Source: local. Basis: recorded.
Attempt seal SHA-256: `87a30683cd6b2d88b76687d2af4e859bb976708fe061bec3a8206432bab170db`.
Original mapping: `751d7faec11db94e82e8ef2cc094a6da0d5542c4`. Evaluated mapping: `751d7faec11db94e82e8ef2cc094a6da0d5542c4`.

- complete-native-audit-journey / fresh-attributable-activity-and-authorization-decision-export: 1 passed

### Operator:VS1:cold-gguf-acquisition

Observed: 2026-12-16T06:24:04.532162Z. Evaluated: 2026-12-18T15:48:59.406656Z.
Source: local. Basis: recorded.
Attempt seal SHA-256: `8414f3b6e5a73aee963f412708031fcd00cb2086b6f15b1df29cfb07f98c1c9f`.
Original mapping: `751d7faec11db94e82e8ef2cc094a6da0d5542c4`. Evaluated mapping: `751d7faec11db94e82e8ef2cc094a6da0d5542c4`.

- complete-native-journey / cold-quantized-model-acquisition: 1 passed

### Operator:VS1:existing-external-chat-sdk

Observed: 2026-12-18T15:22:10.557868Z. Evaluated: 2026-12-18T18:33:31.777031Z.
Source: local. Basis: recorded.
Attempt seal SHA-256: `6825a48488859fe410d2d6c9b40d343c047b5ea1b0a31bc790fe4abee894b23f`.
Original mapping: `cc746b6b5d124f04ad4c49a380a1163b31f3b4d7`. Evaluated mapping: `cc746b6b5d124f04ad4c49a380a1163b31f3b4d7`.

- existing-external-chat / existing-external-deployment-discovers-one-model-and-answers-through-kamiwaza: 1 passed

### Operator:VS1:nightly-llamacpp-lifecycle

Observed: 2026-12-16T06:24:04.532162Z. Evaluated: 2026-12-18T15:48:59.406656Z.
Source: local. Basis: recorded.
Attempt seal SHA-256: `8414f3b6e5a73aee963f412708031fcd00cb2086b6f15b1df29cfb07f98c1c9f`.
Original mapping: `751d7faec11db94e82e8ef2cc094a6da0d5542c4`. Evaluated mapping: `751d7faec11db94e82e8ef2cc094a6da0d5542c4`.

- complete-native-journey / model-config-and-local-deployment-lifecycle-through-the-sdk: 1 passed

### Operator:VS2:catalog-secret-lifecycle-sdk

Observed: 2026-12-18T15:55:10.877966Z. Evaluated: 2026-12-18T15:55:37.130445Z.
Source: local. Basis: recorded.
Attempt seal SHA-256: `e75db1e1212cb3c958fc623d60a284529cb1349bcb0c37c36cc1851ecb8ac789`.
Original mapping: `751d7faec11db94e82e8ef2cc094a6da0d5542c4`. Evaluated mapping: `751d7faec11db94e82e8ef2cc094a6da0d5542c4`.

- complete-native-journey / catalog-governed-secret-lifecycle: 1 passed

### Operator:VS3:app-garden-sdk-lifecycle

Observed: 2026-12-18T15:52:31.045211Z. Evaluated: 2026-12-18T15:52:55.499467Z.
Source: local. Basis: recorded.
Attempt seal SHA-256: `7afbc49e7a0c0b3dc3250b70daf59eef2567019466c61637b964bd9eae2076cb`.
Original mapping: `751d7faec11db94e82e8ef2cc094a6da0d5542c4`. Evaluated mapping: `751d7faec11db94e82e8ef2cc094a6da0d5542c4`.

- complete-native-journey / app-garden-deploy-lifecycle-and-reserved-environment-key-boundary: 1 passed

### Operator:VS3:skills-library-lifecycle-sdk

Observed: 2026-12-16T06:23:59.340350Z. Evaluated: 2026-12-18T15:49:20.108106Z.
Source: local. Basis: recorded.
Attempt seal SHA-256: `bdc4a0c4f97133dff255b61657b5bba71455e1a65d62fa4760bbc10ce1ef8e5d`.
Original mapping: `751d7faec11db94e82e8ef2cc094a6da0d5542c4`. Evaluated mapping: `751d7faec11db94e82e8ef2cc094a6da0d5542c4`.

- complete-native-journey / skills-library-import-curation-export-and-soft-delete: 1 passed

### Operator:VS3:tool-shed-mcp-lifecycle-sdk

Observed: 2026-12-16T06:23:59.340350Z. Evaluated: 2026-12-18T15:49:20.108106Z.
Source: local. Basis: recorded.
Attempt seal SHA-256: `bdc4a0c4f97133dff255b61657b5bba71455e1a65d62fa4760bbc10ce1ef8e5d`.
Original mapping: `751d7faec11db94e82e8ef2cc094a6da0d5542c4`. Evaluated mapping: `751d7faec11db94e82e8ef2cc094a6da0d5542c4`.

- complete-native-journey / tool-shed-deploy-mcp-protocol-handshake-discovery-and-stop: 1 passed

### Operator:VS4:rebac-decisions-sdk

Observed: 2026-12-18T15:55:10.877966Z. Evaluated: 2026-12-18T15:55:37.130445Z.
Source: local. Basis: recorded.
Attempt seal SHA-256: `e75db1e1212cb3c958fc623d60a284529cb1349bcb0c37c36cc1851ecb8ac789`.
Original mapping: `751d7faec11db94e82e8ef2cc094a6da0d5542c4`. Evaluated mapping: `751d7faec11db94e82e8ef2cc094a6da0d5542c4`.

- complete-native-journey / rebac-attributable-allow-decisions-and-policy-shaped-denies: 1 passed

## Limits and assumptions

The approved snapshot reports 0 failed, 4 incomplete, 2 not-run and 36 undefined value streams. This is partial release coverage. Counts describe the approved snapshot and do not imply full release verification.

## Remaining work

42 value streams are not verified in this snapshot. 8 mapped recipes are not successful in this snapshot.
