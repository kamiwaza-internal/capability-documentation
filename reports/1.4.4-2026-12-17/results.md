# Kamiwaza 1.4.4 verification report

Evidence date: 2026-12-17

**Release verification pending.** Tests on the shipped build passed all required recipes for 5 of 46 value streams. Across the full mapping, 14 of 49 recipes passed. These observations have contributed **zero accepted streams and zero accepted recipes** to the release catalog so far.

## Scope

The run exercised the 1.4.4 Helm chart on an isolated, single-node Kubernetes installation. Tests used disposable accounts and resources. A recipe describes a specific task. A value stream groups the recipes needed to complete a broader workflow. Each of the five complete streams below passed within one attempt. Different streams ran in different attempts.

## Results

| Scope | Passed | Failed | Incomplete | Not run | Undefined | Total |
|---|---:|---:|---:|---:|---:|---:|
| Value streams | 5 | 7 | 7 | 2 | 25 | 46 |
| Recipes | 14 | 7 | 10 | 18 | — | 49 |

### Complete workflows observed

| Value stream | What the tests demonstrated | Recipes |
|---|---|---:|
| Analyst · Workroom | Indexed a synthetic document and found it within its workroom. | 1 |
| Operator · VS3 | Exercised a sample App Garden app, Skills Library and a Tool Shed MCP service. | 3 |
| Operator · VS4 | Checked allowed and denied access decisions based on relationships. | 1 |
| Operator · VS7 | Created and managed a workroom and exported its inventory without file contents. | 2 |
| System administrator · Users and access | Administered a disposable user, tested personal access tokens and revoked sessions. | 3 |

### Additional passing recipes

Four more recipe checks passed in streams that still have gaps. Two covered model acquisition and the llama.cpp deployment lifecycle. Two covered related catalog credential operations in separate recipes. These four are included in the 14 above. They do not establish full model serving or connector coverage.

## Evidence

The [1.4.4 recipe definition](https://github.com/kamiwaza-internal/capability-documentation/blob/f71d9ab6bf5f4a70a15a29eace197deeb1f27b03/verification/release-mappings/1.4.4.json) identifies the required steps. The execution used a provisional definition. A subsequent comparison found identical test steps across all 49 recipes in the merged mapping. The review checked SDK scenario records against JUnit outcomes and matched the chart archive and 11 chart image digests to the shipped release.

| Build component | Identifier |
|---|---|
| Core source revision | `bfb372930b12107a97125fcb354b4d385ebf49d2` |
| Helm chart archive SHA-256 | `7179b6beb2e01e2f1632ca35a83bbdbc143b1c8225c5a51658929749759f3ce9` |
| [Mapping revision](https://github.com/kamiwaza-internal/capability-documentation/blob/f71d9ab6bf5f4a70a15a29eace197deeb1f27b03/verification/release-mappings/1.4.4.json) | `f71d9ab6bf5f4a70a15a29eace197deeb1f27b03` |

## Limits and assumptions

The archive signature protects the retained records from later changes. The original installation and execution lack the signed receipts required for release credit. No previous release results or prerelease passes are included. This report makes no whole-release approval claim. See [how release verification works](https://github.com/kamiwaza-internal/capability-documentation/blob/7caec1e56bbb9be3f09e2a59e80607116a12690d/VERIFICATION-STATUS.md).

An incomplete result means required observations were missing. An undefined stream has no mapped recipe. Neither outcome establishes that the feature is unsupported. A later browser check passed two consent and banner tests outside this run. The totals exclude that check.

## Remaining work

| Failed recipe area | Observed gap |
|---|---|
| Dataset retrieval | Inline retrieval succeeded. Arrow Flight returned HTTP 503. |
| Workroom graph | Model rebinding returned HTTP 503. A retry lacked required attribution and failover proof. |
| Extension development | The generated app reported a frontend URL without the required backend URL. |
| Text inference | The model returned a greeting instead of the required exact response. |
| Incident diagnostics | The SDK record omitted required observations, including telemetry delivery. |
| Platform readiness | The SDK record lacked corroboration for all required resource counts. |
| Audit export | The next page was empty after the preceding page indicated more records. |

The next release assessment needs signed execution records, review of the failed and incomplete checks, and an approved publication snapshot.

### Recipe outcomes

The identifiers below match the release definition. The stream column supplies the prefix of each recipe ID.

| Stream | Recipe | Observed result |
|---|---|---|
| `Analyst:VS1` | `project-invitation-sdk` | Incomplete |
| `Analyst:VS2` | `core-multimedia-ingest-search-sdk` | Incomplete |
| `Analyst:VS2` | `owned-oauth-two-user` | Not run |
| `Analyst:VS2` | `registered-dataset-sdk-retrieval` | Failed |
| `Analyst:VS5` | `canonical-conversation-stream-sdk` | Incomplete |
| `Analyst:VS5` | `conversation-streaming` | Not run |
| `Analyst:VS5` | `package-authoring-member-delegation` | Not run |
| `Analyst:VS5` | `prebuilt-agents-selectable-sdk` | Incomplete |
| `Analyst:VS5` | `shared-chat-collaboration-ui` | Not run |
| `Analyst:VS5` | `supplied-specialist` | Incomplete |
| `Analyst:VS6` | `federated-retrieval-mesh-sdk` | Not run |
| `Analyst:VS7` | `seeded-workroom-subgraph-sdk` | Failed |
| `Analyst:Workroom` | `scoped-document-search-sdk` | Passed |
| `Linear:P-EXT-849:extension-development` | `generated-app-deploy-and-iterate` | Failed |
| `Linear:P-EXT-849:extension-development` | `publish-extension-catalog-entry` | Not run |
| `Operator:Configure-Data-Connectors-Service-Accounts` | `catalog-secret-lifecycle` | Passed |
| `Operator:Configure-Data-Connectors-Service-Accounts` | `service-account-source-access` | Not run |
| `Operator:VS1` | `cold-gguf-acquisition` | Passed |
| `Operator:VS1` | `cpu-model-lifecycle-and-text-client` | Not run |
| `Operator:VS1` | `default-embedding-sdk` | Incomplete |
| `Operator:VS1` | `existing-external-chat-sdk` | Not run |
| `Operator:VS1` | `nightly-llamacpp-lifecycle` | Passed |
| `Operator:VS1` | `text-inference` | Failed |
| `Operator:VS2` | `catalog-secret-lifecycle-sdk` | Passed |
| `Operator:VS2` | `managed-connector-lifecycle-sdk` | Incomplete |
| `Operator:VS3` | `app-garden-sdk-lifecycle` | Passed |
| `Operator:VS3` | `skills-library-lifecycle-sdk` | Passed |
| `Operator:VS3` | `tool-shed-mcp-lifecycle-sdk` | Passed |
| `Operator:VS4` | `rebac-decisions-sdk` | Passed |
| `Operator:VS7` | `metadata-only-export-sdk` | Passed |
| `Operator:VS7` | `owned-workroom-lifecycle-sdk` | Passed |
| `SysAdmin:Manage-Users-and-Access-Control` | `local-user-administration-sdk` | Passed |
| `SysAdmin:Manage-Users-and-Access-Control` | `personal-access-token-lifecycle-sdk` | Passed |
| `SysAdmin:Manage-Users-and-Access-Control` | `session-revocation-sdk` | Passed |
| `SysAdmin:Monitor-Health-and-Respond-to-Incidents` | `detect-investigate-and-respond-to-incident` | Not run |
| `SysAdmin:Monitor-Health-and-Respond-to-Incidents` | `read-diagnostics-readiness-and-active-operations-sdk` | Failed |
| `SysAdmin:Provision-and-Configure-Platform` | `install-and-recover-platform` | Not run |
| `SysAdmin:Provision-and-Configure-Platform` | `platform-readiness-smoke-sdk` | Failed |
| `SysAdmin:Support-Audit-and-Compliance` | `attributable-decision-export-sdk` | Failed |
| `SysAdmin:SysAdmin-Assistant-for-Operational-Questions` | `answer-grounded-operational-questions` | Not run |
| `SysAdmin:SysAdmin-Assistant-for-Operational-Questions` | `copilot-governed-protocol-sdk` | Incomplete |
| `SysAdmin:System-High-and-Banner-Configuration` | `configure-system-high-and-live-banners` | Not run |
| `SysAdmin:System-High-and-Banner-Configuration` | `consent-banner-embed-behavior-sdk` | Incomplete |
| `SysAdmin:Track-Usage-by-Users` | `attributable-dataset-activity-sdk` | Incomplete |
| `SysAdmin:Track-Usage-by-Users` | `report-user-usage` | Not run |
| `SysAdmin:VS9` | `cluster-pairing-shared-idp-sdk` | Not run |
| `SysAdmin:VS9` | `execution-gates-layers-sdk` | Not run |
| `SysAdmin:VS9` | `operate-agent-a2a-mesh` | Not run |
| `SysAdmin:VS9` | `remote-jobs-mesh-sdk` | Not run |
