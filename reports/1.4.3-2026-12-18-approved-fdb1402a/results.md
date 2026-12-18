# Kamiwaza 1.4.3 verification report

Evidence date: 2026-12-18

## Scope

Approved PostgreSQL snapshot `postgres-fdb1402a6dac7c4d51ba9ec6` for release 1.4.3. 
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

Approved snapshot: `postgres-fdb1402a6dac7c4d51ba9ec6`. Published at `2026-12-18T06:50:44.251532Z`.

## Limits and assumptions

The approved snapshot reports 1 failed, 6 incomplete, 7 not-run and 25 undefined value streams. This is partial release coverage. Counts describe the approved snapshot and do not imply full release verification.

## Remaining work

39 value streams are not verified in this snapshot. 25 mapped recipes are not successful in this snapshot.
