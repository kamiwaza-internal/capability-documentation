# Capability site

## Published 1.3.0 source baseline

Schema 2 adds a source-only development baseline with 43 curated declarations
from kit commit `eff8abf68909ac645c48a3364ea7ef1693ea6f7c`. The remaining 55
kit IDs are explicitly omitted, not declared unsupported or runtime-failed.
The release binding is **not established**: these are pinned component source
snapshots, not an attested shipped 1.3.0 image. Runtime status is untested in this
publication. Existing private historical runtime evidence is not re-scored here.

The same input renders the website and emits `/releases/index.json`, `/llms.txt`,
and `/releases/<id>/bundle.json` plus `bundle.md`. The index hashes exact bundle
bytes. The bundle retains source repo/path/symbol/revision, canonical document
hash, supported operations, prerequisites and complete limitations. It does not
include private run logs, source bodies or customer material. Review every new
projection before pushing it to this public repository; schema validation alone
is not a confidentiality or factual review.

Reproduce the payload with the companion kit exporter, the committed
`publication-selection-1.3.0.json`, the above source commit, PR #3 as review URL,
and `2026-09-25T00:00:00Z` as publication metadata timestamp. That timestamp is
not a test execution date or deployment attestation. Review/merge is approval;
the URL by itself does not prove approval. Full byte regeneration is the check.

Deployment is now automatic after main's build succeeds. PR review is the human
gate; there is no separate environment approval (user decision 2026-09-24).
The environment allows main only and CAPABILITY_SITE_PUBLISH_ENABLED is true.
Keep old publication objects unchanged; corrections use a new revision/ID.

The original scaffold notes below describe schema 1; schema 2 additionally
requires `baselineKind`, `releaseBinding`, omitted IDs and per-capability
declarations. It prohibits runtime verification credit.

Docusaurus presentation for reviewed public capability snapshots. It does not read the repository's legacy `capabilities/`, `tests/`, `synthetic-data/` or `evidence/` trees. Private generation and evidence scoring belong to the capability framework, not this site.

## Verify published downloads

After Pages deploys, the workflow reopens the uploaded site artifact and checks
each release ZIP against its source snapshot and evidence index. It also checks
the live ZIP hashes when the site is reachable. Cloudflare Access can use the
`CAPABILITY_SITE_ACCESS_CLIENT_ID` and `CAPABILITY_SITE_ACCESS_CLIENT_SECRET`
GitHub repository secrets for the live check.

## Local checks

Use Node 22 or later:

```sh
cd site
npm ci --ignore-scripts
npm test
npm run test:integration
npm run build
npm run serve -- --host 127.0.0.1
```

The unit fixtures are synthetic and never imported by the browser page. The catalog input contains reviewed-source declarations proposed for publication. It is not a runtime-verified release.

The integration test requires Linux and a populated npm cache from `npm ci`. It installs dependencies offline into a uniquely named scratch directory, builds a synthetic nonempty catalog, checks HTML escaping and partial-coverage labels, checks that a sibling private canary is not copied, then confirms that invalid verification credit fails the actual build. It never changes production input or deploys the synthetic fixture. Scratch directories are retained for inspection and their paths are printed. This is build-level verification, not a browser interaction test.

## Public projection contract

`data/publication.json` is the only catalog input. Schema 1 contains `releases`. Each snapshot names its version, `development` or `released` channel, exact tested build, full source revision, positive publication revision, UTC publication time, public review PR and capabilities. Each capability contains plain-text title/summary, prerequisites, limits, public distribution, the upstream status, whole-claim assessment and sanitized evidence summaries. See the synthetic unit fixture for the exact shape; never copy its fake evidence into production.

Validation rejects unknown fields, internal distribution, duplicate IDs, cross-build evidence and a verified label without complete clean evidence. It does not compute canonical kit verdicts, verify the reviewer's identity, or prove that prose contains no confidential information. Review metadata is provenance, not an authorization mechanism. Human Customer Delivery review and protected GitHub settings are required before actual publication. A passing node must never be relabeled whole-claim verified here.

Content is rendered as React text, not executable MDX or raw HTML. There is no auto-import of internal documents, even if they already exist in this public repository. Free-text redaction must occur before the payload reaches any public GitHub branch or artifact. The consumer's internal-reference check is defense in depth, not a replacement for upstream review.

## Enable publishing — administrator prerequisite

1. Confirm that every uploaded byte is approved for public distribution. Audit legacy repository content separately; this site does not remove pre-existing exposure or alter Git history.
2. Require reviewed PRs and the `Capability site / build` check on main. Configure actual Customer Delivery approvers and prevent author self-approval/bypass according to organization policy. A URL in JSON does not enforce that review.
3. Configure the `github-pages` environment to allow main only. Approval happens on the PR; no additional deployment reviewer is required.
4. Enable GitHub Pages with **GitHub Actions** as its source. Set its custom domain to `capabilities.kamiwaza.dev`; verify domain ownership, certificate issuance and HTTPS. The site's configured URL/base path already match that domain.
5. The Cloudflare CNAME target is `kamiwaza-internal.github.io`. Check proxy/origin TLS and login-to-origin behavior; never treat custom-domain Access as protection for public source or public origin content.
6. Only after these checks, set repository Actions variable `CAPABILITY_SITE_PUBLISH_ENABLED=true`. Merge reviewed changes to main; deployment follows the successful build automatically.
7. Verify an authorized visitor sees the expected publication/build, an unauthenticated visitor meets the intended Access policy, static assets load, and the deployed page matches the approved commit. No frozen platform API or runtime access is needed.

PRs only test/build. Pushes to main test/build and, when explicitly enabled, deploy. Deployment uses the built `site/build` artifact only, not the repository root. Failures leave the previously deployed site unchanged. The workflow uses read-only source permissions and Pages/OIDC write permissions only in the deployment job.

## Rollback and failure handling

If a build fails, fix the source through review; do not skip validation. For a bad deployment, disable publishing, prepare a reviewed revert to the last known-good site/input commit, rerun all checks, then enable and deploy that approved main revision. This preserves Git history. Confirm the restored page contents through the custom domain and record the incident. True immutable published snapshot revisions and release comparison are subsequent work, not yet enforced by this scaffold.

## Delivery boundaries

Implemented here: Docusaurus catalog, public projection validator, source declarations, download bundles, text search and status filtering, per-snapshot counts, PR build and main deployment. Pending: shipped-release binding, public runtime evidence, comparisons and automated private-kit synchronization. The exporter is an explicit offline preparation step, not an automatic cross-repository publishing service.

## Dependency maintenance

The lockfile overrides `serialize-javascript` to 7.0.5 and the `sockjs` dependency on `uuid` to 11.1.1. These address GHSA-5c6j-r48x-rmvq, GHSA-qj8w-gfj5-8c6v, and GHSA-w5hq-g745-h8pq. The latter retains the CommonJS `v4` API used by sockjs. Node 22 satisfies the patched serializer's runtime requirement. Re-run `npm ci --ignore-scripts`, tests, production build and `npm audit` when changing these overrides; remove them once the upstream dependency graph resolves patched versions normally. A clean audit is a point-in-time dependency check, not a security certification.


## Project pre-release draft and assessment basis

The new pre-release bundle is schema 4; the containing publication stays schema 2
so previously published source-declaration objects and bundle bytes remain unchanged.
The project baseline separates historical development-build scenarios from accepted
local-contract developer assessments. Only the pinned private lifecycle scorer
decides canonical project credit. A combined project total is never a count of
live runtime passes, and no released-build or human approval credit is added.

Scenario records carry their original execution and kit ingestion dates.
Developer assessments carry assessment dates, observed source revision, conservative curated assumptions and capability
specific limitations. Their kit ingestion date remains null when not established.
Uncurated packet prose, internal URLs, local paths, logs, people, environment values
and evidence-kit names are not exported. Source declarations retain their separate
pinned source citations; an assessment does not establish source curation.

Drafts carry actual generatedAt, publicationState draft, publishedAt null and
reviewReference null. Actual publication and a real reviewed PR require a separately
reviewed transition; neither may be guessed during candidate generation. The site
build has its own timestamp and optional CI commit. Deferred federation IDs remain
included unverified gaps. Unknown fields and contradictory credit, dates or build
binding fail validation. This support does not waive the Customer Delivery review,
protected PR and main build gates described above.

Private accepted-packet identities and raw hashes are never public metadata. They are retained only in a separate private generation receipt, alongside the public-payload hash for audit. Public assessments expose no packet cross-reference or private-input digest.

A new declaration is eligible only when the pinned lifecycle row has current source_curation.tier1 declared. A document projector or an accepted developer assessment does not resolve not-established or re-review-required source curation; those declarations are withheld in full.

## Separate latest scoped observations

Schema 5 adds a strict allowlisted observations array beside the unchanged
historical releases. Releases retain schema-2 validation semantics and exact
existing bundle bytes (source bundles schema 2, pre-release bundle schema 4).
Only an additive 2-to-5 container migration is allowed; previously published
release objects and observations cannot be rewritten or removed.

The new surface exports only typed capability IDs, aggregate and per-capability
scenario counts, original retained run start/finish dates with fractional UTC precision, full kit commit, and bounded local
test-target metadata. It has no raw packet, scenario ID, internal notes, credential,
private source path or raw Linear export fields. The full unobserved catalog is
not published. The declared source catalog size is reviewed privately; included
membership and baseline status are checked against the existing baseline snapshot.

Counts distinguish successful scoped capabilities from capabilities with failing
scenarios. Distinct scenario totals are independently deduplicated upstream and checked exactly against per-capability rows minus typed shared-scenario mappings and the explicit shared-assignment count. A scenario may map to multiple capabilities, so row totals cannot be summed as distinct. A newer
scoped success can coexist with an earlier failed or mixed baseline record.
Neither rewrites history nor grants whole-capability or release credit. New run
counts must never be added to the historical 50/88 baseline or substituted for its
denominator. Preparation, source-commit and site-build dates are separate from
original execution dates.

The website renders observations separately and emits sanitized JSON/plain-text
bundles under /observations/, with an exact-byte SHA-256 index. This consumer
validates structure and consistency; independent source reconciliation and privacy
review remain necessary before publication. Public-site review and deployment
gates are unchanged.


## Scoped release stamps and full release sign-off

Schema 6 adds `releaseStamps` beside unchanged schema-5 `releases` and
`observations`. It does not rewrite historical objects or their bundle bytes.
Every snapshot declares the full reviewed inventory: `included`, `excluded`,
`deferred` and `other-owner` are explicit dispositions. Included capabilities
have `release-stamped`, `failed` or `not-stamped` status. Counts are checked
against unique rows; excluded or deferred rows do not become passes. Scoped stamps retain `wholeClaim: false`, reviewed scope, assumptions and limits.
A clean exact-build stamp may assert `wholeClaim: true` only with
`wholeClaimReview`. The review carries the canonical coverage binding ID,
matching stamp ID, contract SHA-256, pinned Kit revision, chart archive digest,
review time, and public names of every documented operation. The Kit must
revalidate the whole-claim binding against the original replay before export.
The site validates the public fields and their relation to the stamp, including
dates and inventory totals. Publication review checks the source of the binding.
Snapshots carrying a whole-claim review or a complete release recipe verdict emit a `capability-public-release-stamps.v2` bundle. Earlier scoped-only snapshots keep their v1 bundle bytes.

`counts.wholeCapabilityPromotions` counts these whole-claim rows within
`releaseStamped`. A registered operation count and the list of documented
behaviors answer different questions. Earlier scoped rows and bundle revisions
keep their original fields and verdicts.

A schema-6 snapshot may also count operations; the fields are optional per
snapshot and all-or-nothing within one. Every included row then has
`operations: {named, verified}` with `0 <= verified <= named`, equal on a
`release-stamped` row. Every included `not-stamped` row has a `notStampedReason`
of `untested`, `skipped`, `partial` or `incomplete`; no other row has one.
`counts` adds `operationsNamed`, `operationsVerified` and one count per reason,
all re-derived from the rows. An operation is one registered test scenario, or
one operation the capability names that no test covers; a capability with no
registered test names none. The release details show operation counts beside capability stamps. The status
breakdown includes No test yet, Test not run, Partly covered and Not stamped. A snapshot
without these fields renders as before.

`publishedAt` retains the existing publication-metadata convention: the actual
publication review PR opening time. An open release PR can take later evidence,
so its opening time may precede the snapshot's `generatedAt`. The evidence
window must end by generation. `approvedAt` records the separate human decision.

The public projection names the intended release tag or branch/full source
commit, qualified running manifest identity, Core/frontend image digests and
original fresh replay window. A stamp projection binds its canonical ID,
capability, intended release, source, manifest and execution date to that
snapshot. Historical failures remain visible; a stamp can resolve a failure only
with its retained corrective replay ID and a later execution date. Raw evidence
paths, kit names, qualification receipts, private notes and credentials have no
fields here. The synthetic fixture documents the exact allowlist and is never
imported by the product page.

Before publication, compare the complete capability ID set and dispositions
against the pinned canonical Kit cycle/catalog. This consumer checks declared
row consistency, not authenticated catalog completeness; a source reviewer must
reject an omitted row even if the declared counts are self-consistent. Selected
Core/frontend digests are public component projections, not a list of every
image in the full captured manifest (which can include init images).

Canonical stamp intake must reproduce the stamp from original build captures,
qualified intended-source proof, complete scenario evidence, actual runner
receipts and successful cleanup using the Kit lifecycle validator. This consumer
does not execute that validator or authenticate an operator. Do not project an
old observation or an assumed build as a fresh release stamp.

Human release approval is separate. Its scope is `full-inventory`; an approved
decision names the actual approved public role/person and time and binds
`snapshotSha256` to `releaseSnapshotDigest(snapshot)`. That hash is SHA-256 of
UTF-8 `JSON.stringify` of the exact public snapshot with the `approval` property
omitted; property order is retained. Prepare this body before obtaining the
human decision, and use a new immutable revision if it changes. A digest match
only verifies consistency: reviewed intake must establish the genuine human
observations and release-manager decision, including retained failures and
exclusions. Pending approval has null identity, time and digest. Approval does
not require every capability to pass, and never converts failures into passes.

The site renders these snapshots separately and emits `/release-stamps/index.json`
and immutable JSON/plain-text bundles. Adding a schema and passing synthetic
tests grants no production verification, human sign-off, publication or deployment.
Only a reviewed actual publication input update can expose a signed release.


A new replay snapshot can carry `recipeVerifications` and its exact
`chartArchiveDigest`. A row marked `release-verified` and `wholeClaim: true`
covers the named recipe revision. The Kit requires one complete, accepted run
on the release artifacts. The row gives the definition digest, test window,
pinned Kit commit and a digest of the private proof and release identity.
The snapshot supplies the matching Core revision, manifest and image digests.
This verdict adds no capability stamp or full-inventory approval. The catalog
and release downloads show its scope and limits.

## Current capability precedence

The first view derives one primary row per published version/capability without
changing any snapshot or bundle. Accepted verification takes precedence over
untested, skipped, absent or uncurated records. The `verified` filter includes
whole-claim verified, project pre-release verified and scoped release-stamped
records while retaining their distinct labels and original basis/date. The
`failed` filter includes failed-or-mixed records. A missing description is a
visible documentation gap; older declaration text is labelled historical source
context, never a current curated claim or broader verified scope. A source
declaration published after its version's pre-release evidence
(`descriptionOnly()`) only supplies descriptions: its text is current, cited as
"Description source: curated declaration <id>, kit revision <sha>", and it never
selects status, lineage or omissions.

Automatic supersession requires a later failed test bound to the same version,
qualified manifest/environment, exact source and full bounded contract (scope,
assumptions and limits). A later matching passing replay restores precedence.
A narrower stamped claim cannot replace a broader whole-claim accepted contract.
Development channel/build names alone do not prove environment applicability;
those failures remain visible separately. Aggregate local observations lack
scenario/claim bindings and do not revoke accepted historical contracts. A
retained release failure such as News remains a separate visible hold without
inventing its chronology or erasing its accepted pre-release evidence.

Explicit omitted IDs already present in the published baseline remain visible
as excluded documentation/evidence gaps. They do not become failed or unsupported
features. Deferred IDs stay inside their historical included denominator. The
primary view's row/filter counts are presentation counts across versioned public
records, not new verification totals, a replacement release denominator or fresh
1.3.2 credit. Original immutable snapshots and observations remain expandable.

## Current capability status view (derived, not stored)

This compact table sits above the per-capability view described under
"Current capability precedence"; the two are derived independently from the
same published data.

The first section of the catalog page (`/catalog/`) shows one row per capability in the latest
`prerelease-evidence` release. It is computed at render time by
`currentCapabilityView(publication)` in `src/catalog.mjs`. Nothing is written
back to `data/publication.json` or any bundle, and no published record changes.

Precedence rule: an accepted pre-release verification stays current unless a
**later, applicable failed** result supersedes it.

- Applicable means the same version as the acceptance **and** the same contract:
  an observation row marked `scope: 'whole-capability'`, or one naming a
  `scenario` the acceptance rests on. A later applicable pass for that contract
  restores the status; both events stay in the row's history.
- Untested, skipped or absent later results, and missing descriptive text, never
  remove a verification. Missing text is flagged as a documentation gap. Older
  release text is never copied into the current row; the row only points at the
  older release that has it.
- Published observation rows carry per-capability counts for a different target
  (local 1.3.2) and no scenario or scope, so they are not applicable. Their
  failures are shown on the row as "applicability to the accepted contract not
  established" and leave the status unchanged.
- The row keeps its lineage (release id, basis, evidence records or assessment)
  by reference. A 1.3.0 pre-release acceptance is never relabelled as 1.3.2 or
  as release verified. `releaseStatus: failed` is a separate flag.

When the v1.3.2 stamp projection applies to the publication, the section leads
with the computed stamp totals, groups the rows (release stamped, source-contract
verified, not stamped) and shows the stamp as the row's primary status, with the
1.3.0 status on a labelled second line. This is presentation only: the join is
additive, `row.status` and the data are unchanged, and without an applicable
projection the section renders as it did before the stamps existed.

Capabilities that appear only in older source snapshots have no acceptance
record and no row here; they remain in the historical snapshots below.


Omission is a separate published scope event even when the capability has older
declaration or verification records. The primary view retains the omission in
its history and current scope metadata without erasing earlier accepted status
or evidence. A later included record can end the current omission while the
historical event stays visible.

Schema 1 public snapshots supply valid title and summary prose without a source
declaration object. That text remains available with its original prerequisites,
limits and snapshot provenance. It is labelled public snapshot prose rather than
source curation; historical text never becomes a current curated claim. The
pre-release contract still requires a real declaration before uncurated text is
eligible as a description.


Current omission scope compares publication metadata times across release and
stamp snapshots: `publishedAt`, or `generatedAt` for a draft. These are scope
metadata dates, not test execution dates. Revision numbers resolve equal times
only inside their own collection. Equal times across collections do not prove
later inclusion, so omission remains conservative. This scope ordering does not
change accepted evidence precedence, original test dates or historical baseline
membership. Retained history lists provenance in deterministic revision order;
it is not a chronological event list across collections.

## Local 1.3.2 scoped stamp projection

`data/local-stamps.json` is a sanitized public projection of the capability
kit's local scoped verification stamp set
(`reports/2026-10-09-1.3.2-local-verification-stamps/local-verification-stamps.json`,
kit pull request 82). A capability has a local scoped stamp when every latest
scoped scenario recorded for it in the October 8, 2026 local 1.3.2 run passed or
passed with notes. These are not release stamps, not release verification and
not sign-off. Each covers only its listed scenarios on the build that run
recorded, whose core source is `release/1.3.0`, not a 1.3.2 release build.

The projection keeps capability ids, scenario ids, lanes, statuses, run times,
record and stamp hashes, the kit's limits and counts, and the core source ref
and commit. It drops record file paths, full build strings, image digests,
registry hosts, local patch names and capture error text. The stamp and record
hashes are computed in the kit over content that is not published, so they
identify kit records and cannot be recomputed from this file.

Regenerate from a kit checkout; never edit the file by hand:

```sh
cd site
node scripts/project-local-stamps.mjs ../../capability-kit/reports/2026-10-09-1.3.2-local-verification-stamps/local-verification-stamps.json
npm test
```

The script pins the kit commit and pull request it was generated from, so the
same kit bytes always give the same output bytes. `tests/local-stamps.test.mjs`
checks that when the kit file is present (or `KIT_LOCAL_STAMPS` names it) and
skips that one check otherwise.

It is a separate file, not part of `data/publication.json`, because
`publication.json` is a strictly validated, immutable record of published
releases and observations, and its schema is reserved for real release stamps.
A local scoped stamp is neither. `scripts/local-stamps.mjs` validates the file
at build start (`docusaurus.config.js`) and again when it is copied to
`/local-stamps.json`; a stamp with a failed scenario, a capability both stamped
and not stamped, unreconciled counts, any release claim, or a stamp for a
capability the published observation of the same run shows failing, fails the
build.

On the page, `joinLocalStamps(rows, localStamps)` in `src/catalog.mjs` adds a
"Local 1.3.2 scoped stamp" badge to matching rows of the current status view.
It never changes a row's status. Stamped capabilities outside the included rows
are listed by id under the headline.

Both stamp projections name the published records they were joined against:
`baselineReleaseId` (`1.3.0-prerelease-r3`) in both files and, in
`local-stamps.json`, `observationId` (`2026-10-08-local-scoped-runtime`). The
validators always run each file's own checks. The cross-checks against
`publication.json` run only when it holds the named records, and then every one
still fails the build on a mismatch. Against any other publication (the
synthetic ones of `tests/site-build.integration.mjs`, for example) a projection
does not apply: the validator returns `null`, the page shows no badge, count or
paragraph from it (`stampsApply` in `src/catalog.mjs`), and its downloadable
copy and `llms.txt` line are not emitted.

## v1.3.2 release stamp projection

`data/release-stamps-1.3.2.json` is a sanitized public projection of the
capability kit's release replay for git tag `v1.3.2`
(`reports/2026-10-09-1.3.2-release-replay`, kit pull request 83). It holds two
grades that are never mixed:

- A release stamp is the kit seal's output for one capability: the kit derived
  it from a fresh passing run of that capability's registered test on the
  captured v1.3.2 build. It covers the registered kit's scenarios, not every
  operation. The build's source commit is operator-asserted from a CI
  image-digest match, the run was on a local cluster, and it is not human
  release sign-off.
- A source-contract stamp records that a capability's contract kits passed on
  exported v1.3.2 source with mocks or fixtures. It is not runtime evidence and
  is never a release stamp.

The projection keeps, for each release stamp, the capability id, stamp id,
lane (`api` or `sdk`), finish time, scenario ids, selection basis when the kit
recorded one, and whether the stamp rests on a superseding kit. For each
source-contract stamp it keeps the capability id, stamp id, and per kit the kit
id and test counts; for a capability that earned none, the capability id and a
reason without command names. At the top it keeps the target release and tag,
core source ref and commit, manifest id, the `local` environment label, the
`operator-asserted` source commit basis, `humanSignOff: false`, the kit commit,
pull request and report path, limits and counts. It drops record paths and
hashes, plan ids, image digests, registry hosts, test node ids, per-repository
source refs, runner names and everything in the batch receipts and captures.
Stamp ids are computed in the kit over content that is not published, so they
identify kit stamps and cannot be recomputed from this file.

Regenerate from a kit checkout; never edit the file by hand:

```sh
cd site
node scripts/project-release-stamps.mjs ../../capability-kit/reports/2026-10-09-1.3.2-release-replay
npm test
```

The script pins the kit commit and pull request it was generated from and
writes the limits in plain words, so the same kit bytes always give the same
output bytes. `tests/release-stamps-1.3.2.test.mjs` checks that when the kit
report directory is present (or `KIT_RELEASE_REPLAY` names it) and skips that
one check otherwise. (`tests/release-stamps.test.mjs` is a different suite: it
covers release stamp snapshots inside `publication.json`.)

It is a separate file, not part of `data/publication.json`, for the same reason
as the local stamps: `publication.json` snapshots carry a full inventory
decision and a human approval binding, and this replay has neither.
`scripts/release-stamps.mjs` validates the file at build start
(`docusaurus.config.js`) and again when it is copied to
`/release-stamps-1.3.2.json`. `humanSignOff` other than `false`, a duplicate
capability, a capability in both stamp lists, unreconciled counts, an unknown
field, a private path, digest, registry host or stray URL, or a capability that
is neither in the latest pre-release evidence release nor named in
`outsideCatalog`, fails the build.

On the page, `joinReleaseStamps(rows, releaseStamps)` in `src/catalog.mjs` adds
"Release stamped · v1.3.2" and "Source-contract verified · v1.3.2" badges to
matching rows of the current status view, with a filter for each. It never
changes a row's status. Where a row also carries a scoped failure from the
earlier 2026-10-08 local run, both are shown: the release stamp first, the
older failure dated to its run.

## Home page and per-version evidence downloads

The home page (`src/pages/index.jsx`) is the plain entry point: what the kit is, one row per
version with exactly three downloads (ZIP for AI; complete Sales Dev Kit PDF and Markdown
for people), and what each status means. Scoped build replay counts and approval limits stay
inside the corresponding version card. The detailed record view is `/catalog/`
(`src/pages/catalog.jsx`). Alternate summaries and evidence documents remain at their
existing URLs and inside the ZIP.

`src/evidence.mjs` derives one self-contained digest per version at build time:
the newest publication revision of each version, plus a version for each applicable release-stamp
file. Each digest opens with its own reading rules and status key, then lists every capability in
scope once under its status, with conditions, limits and evidence. `scripts/evidence-files.mjs`
renders it to PDF with no new dependencies. `scripts/published-bundles.mjs` packs a complete ZIP:
`human-readable/` holds all six standalone document downloads (complete Sales Dev Kit PDF/MD,
summary PDF/MD, detailed evidence PDF/MD), while `machine-readable/` holds the source publication
JSON and applicable release-stamp JSON. Root `README.md` identifies the audiences and entry points. `AGENTS.md` gives assistant
answering instructions and `CLAUDE.md` imports it;
`SHA256SUMS` checks every file except itself. Archived documents reuse the exact standalone bytes,
and output is deterministic. Files land at
`/evidence/<version>/kamiwaza-capabilities-<version>.{md,pdf,zip}` and are listed with their
SHA-256 in `/evidence/index.json`. They are digests of published records, not new evidence, and
nothing is written back to `data/`.

The summary for people (`/evidence/<version>/kamiwaza-<version>-summary.{md,pdf}`) lists each
feature once with one plain label: an "At a glance" table of the labels, then one table per area
(Feature, Status, What it does). Its basis line (the version's `basis`) is printed under the title
in the Markdown and in the cover band of the PDF. Every version but the oldest also carries a "What
changed since <previous version>" section, and the home page shows the same lists collapsed under
each release: newly recorded, now tested (recorded before but not tested), tested earlier but not
yet re-tested, tested earlier with failing scenarios in a published local run of this version, and
now failing. The lists are disjoint, so their counts never exceed the total. A feature whose
published observation of the newer version recorded failing scenarios is never listed as "not yet
re-tested".
`changesSince` in `src/evidence.mjs` derives them by comparing one coarse level per feature
(`tested`, `code-checked`, `failed`, `untested`) between adjacent versions. They are
differences in recorded evidence, not in the product: "not yet re-tested" is never a regression
or a removal, and a feature absent from an older release's records was not recorded, not missing.
A feature whose first record fails is listed as newly recorded, not as "now failing". A list
longer than twelve names shows the first twelve and "and N more"; the count beside it is exact.
A tested-build `partial` capability is graded by the outcomes on its row: with a failed scenario
its summary status reads "Partly tested; some tests failed" and its level is `failed`; otherwise its
level is `tested`. A description or an operation list appears on a row only when a publication of
the same version carries a curated source declaration for that id (`curatedIds` in
`src/evidence.mjs`); for v1.3.2 stamp rows that version is their baseline's, 1.3.0. This holds in the
summary and in the detailed digest. Only the feature's name may come from another version's record:
a name identifies the feature and claims nothing.

A tested build's summary adds, under "Good to know", that it is a draft (or published) publication
on the development channel, that binding to the shipped release is not established, the state of
human approval, and that its kit revision is a kit commit.

## Plain-language capability descriptions

`data/descriptions.json` is a sanitized public projection of the capability kit's records
(`capabilities/<id>.md`): for each capability, the first prose paragraph after the title, as plain
text with Markdown links, emphasis and code marks removed. It says what the feature is for, and
the summary for people prints it in the "What it does" column; a capability without one falls back
to its shortened operation list ("Includes: ..."), and to "No description published yet" without either.

The projection keeps the capability id, that one paragraph, the kit commit and the baseline
release id. It drops the front matter and every later paragraph and section. It reads a record only
for an id with a curated source declaration (a `declaration` with non-null title and summary) in a
non-draft release of `data/publication.json`, so the curation gate above is not bypassed: an id
that is uncurated, or only omitted or deferred, is never read. Records are read with
`git show <KIT_COMMIT>:capabilities/<id>.md`, never from the working tree, so the stamped commit
matches the bytes read. A paragraph that `unsafePublicText` in `scripts/public-output-privacy.mjs`
rejects (the kit exporter's `unsafe_public_text` patterns, plus Linear and `kamiwaza-internal`
GitHub links, secret variable names, IP addresses, registry references and `@sha256:` digests) is
left out; the script prints every dropped id and the reason, and one bad record never fails the
whole projection. A record that opens with a list, table or heading has no description; none is
invented.

Regenerate from a kit checkout; never edit the file by hand:

```sh
cd site
node scripts/project-descriptions.mjs ../../capability-kit
npm test
```

The script pins the kit commit it was generated from; change `KIT_COMMIT` in the same commit that
regenerates from a newer one. `tests/descriptions.test.mjs` checks byte-for-byte regeneration when
the kit checkout is present (or `KIT_CHECKOUT` names it) and skips that one check otherwise.

It is a separate file for the same reason as the stamp projections: `publication.json` is an
immutable record and its capability text is not rewritten. `validateDescriptions` in
`scripts/project-descriptions.mjs` validates the file at build start (`docusaurus.config.js`) and
again before the summaries are written. An unknown field, an unpinned kit commit, a value that is
not non-empty text, an id outside the publication or without a curated declaration, or anything
`scripts/public-output-privacy.mjs` rejects (including `unsafePublicText`), fails the build. Against a publication without the named baseline release the projection
does not apply and no description is printed. The paragraphs are kit prose written for internal
readers: review every regenerated file before it reaches this public repository, because the
validator cannot tell a customer name or an internal reference from ordinary words.

## Tested-build drafts

From container schema 5, `releases` also admits a tested build: scenario evidence recorded on one
release-identified build, such as `1.2.1-tested-r4`. It has no `baselineKind`, uses the schema-1
release and capability fields, and adds `publicationState`. Schema-1 rules still apply to it:
statuses are `verified`, `partial`, `failed` or `untested`, evidence must name the release's
build, and `verified` needs a whole claim with clean passing evidence. Source-declaration and
pre-release objects validate exactly as before, and a tested build is rejected in a schema 1 to 4
publication. The history gate is unchanged.

- `publicationState: draft` requires `publishedAt: null` and `reviewReference: null`. `published`
  requires a real publication time and review PR together. Neither is guessed; the transition is
  a new reviewed revision.
- Capability text is published only when curated. Without it `title` and `summary` are null and
  `conditions` and `limits` are empty, all together, and the status cannot be `verified`.
- The channel is `development`: no release binding exists for this kind. A draft's approval is
  `pending`.
- Status follows the records: `partial` needs a passed or passed-with-notes record, `failed` needs a
  failed record and no passing one, and `untested` has no records.
- `sourceRevision` is the kit commit the exporter ran from. The site labels it "Kit revision".
- Its bundle is labelled schema 7, a bundle-only level holding exactly one tested build, which
  `validatePublication` accepts in that form only. A schema-2 reader fails closed instead of reading
  runtime verdicts as source declarations. Every emitted bundle validates
  (`tests/bundles.test.mjs`).

The 1.2.1 object is the kit exporter's output and is never edited by hand. The exporter runs the
pinned kit revision's own `kit_query.py` for the build and maps its coverage boundary: a
capability with a passing record is `partial`, one with only failed records is `failed`, and one
with no record on the build is left out. It is never `verified` or whole-claim. Per record it
keeps the scenario id, outcome and run finish time; registry hosts, image digests, environments,
SDK refs, steps and record paths are not read out. `channel` is `development` because the kit
records no binding to the shipped artifact, and approval is whatever `kit.yaml` holds (pending).

```sh
cd ../capability-kit
python3 scripts/export_release_publication.py --kit . --revision <full kit commit> \
  --version 1.2.1 --publication-revision 4 \
  --previous ../capability-documentation/site/data/publication.json \
  --output ../capability-documentation/site/data/publication.json
```

`--previous` splices the object in after the last release and keeps every existing byte. Run it
against the publication without that revision; a revision already present is refused. Then
regenerate `data/descriptions.json`, since newly published ids gain a description.

## Complete Sales Dev Kit downloads

`src/sales-kit.mjs` adds reviewed stream paths and explicit gaps to the complete
published capability evidence. `scripts/published-bundles.mjs` emits matching
Markdown and PDF under `/evidence/<version>/kamiwaza-sales-dev-kit-<version>.*`,
indexed and hashed in `/evidence/index.json`. Draft usage suggestions, illustrative
cases and Word output are excluded. Historical publication bundles are unchanged.

`data/value-streams.json` retains the reviewed historical 1.3.0 projection: 25 source
sections, 65 historical candidate mappings in aggregate, one Connector Builder
pilot and 24 recipe gaps. Its whole-stream status is `untested`; passing API
components do not establish deployment or a complete UI journey. This is not the
new 32-recipe 1.3.4 inventory in `../corpus/1.3.4/`.

The consumer validates the complete projection digest and the publication content
hash. A stale optional projection is omitted with a build warning; capability
evidence downloads remain available and explicitly report the missing recipe
projection. The current publication has changed since the historical projection,
so neither its recipe JSON nor its example is emitted in production. A matching
projection includes `machine-readable/value-stream-recipes.json` in the applicable
version's ZIP and indexes `/evidence/<version>/value-stream-recipes.json` with a
checksum. Older recipes never prove a newer build.

A fresh projection must be generated from an immutable private kit source and
reviewed for public prose, exact version/revision scope and privacy before changing
its publication binding or reviewed digest. Never update a hash merely to force an
old projection onto a newer publication. The v3 typed consumer additionally requires
one exact matching prerelease revision, its source commit and recipe digests, and
complete `uses`/`verifies` step links. `reviewedTypedSha256` remains null: no typed
projection is served until a separate publication review pins the export.

`data/sales-guidance.json` retains an empty reviewed guidance projection with
explicit gaps. Its validator checks source/version, publication binding, privacy
and complete gaps; guidance is not rendered into this release-facing kit and does
not compute status. Valid stale guidance is omitted with a warning. Malformed or
unsafe data still fails validation.

The sanitized 1.3.4 corpus remains a review candidate outside `data/publication.json`.
`data/release-corpora.json` pins its catalog and build sources. The site build emits
its held native prerelease summary and recipe-readiness gaps as review-candidate
PDF, Markdown and complete ZIP downloads, including the exact catalog and source
manifest. This does not create an authoritative schema-8 prerelease publication,
establish recipe release membership or grant human approval. Prerelease credit,
technical release replay and human release approval remain independent.

After the production build, `npm run check:release-corpus` regenerates and checks
the Markdown, PDF and ZIP downloads for every source release version, including a
version represented only by a public replay snapshot. It checks the evidence and
publication indexes, source pins, corpus manifests, file bytes, ZIP members,
checksums and the three homepage download links per version. The workflow runs
this gate before uploading any Pages artifact. A failed check blocks publication;
it does not change repository branch-protection settings.


### Updating current verification without changing report layout

Dated report submissions remain append-only PDF/Markdown pairs under
`site/static/verification-results/`. The build automatically includes them in
the existing ZIP; they do not by themselves change accepted capability status.

After canonical capability-kit evidence is accepted, submit its reviewed public
status projection separately as
`site/static/current-verification/<version>/YYYY-MM-DD-<suffix>.json`. Use the
existing `verification-results-report.v1` shape. Preserve prior rows and historical
entries, replace only evidence-backed outcomes, recompute unique capability counts,
and retain the actual merged source commit, stamp digests, scopes and exclusions.
Update `currentVerification.path` and `.sha256` in `site/data/release-corpora.json`.
The existing history gate compares the new binding with the immutable PR/push
base. It requires the earlier digest-bound snapshot to remain available, keeps all
prior capability IDs and preserves every
historical prerelease row unchanged. New capabilities and evidence-backed refreshes
are allowed; earlier evidence remains at its original URL. A reviewed regression
may change a current accepted outcome to not release verified with a nonblank gap
explanation; its prior accepted snapshot remains unchanged. Counts may decrease
when current evidence requires it. The gate preserves history, not a minimum count.
Existing legacy bindings remain supported. Snapshots are append-only; later changes
need a new dated file and binding, never edits to an earlier snapshot.

This source-intake PR is separate from the two-file report PR. No homepage, catalog
component, PDF layout, ZIP implementation or agent-answer instructions need edits.
The existing build derives the recipe guide, ingredient glossary and agent ZIP from
the reviewed current snapshot, and publishes the exact digest-bound JSON at its
source URL. Earlier well-formed snapshots in this public namespace remain published
so prior download citations keep working. Every dated snapshot is public source
material requiring review, even if not the current binding; never place private
fixtures there. A capability pass does not automatically establish a complete recipe.

Run `npm test`, `npm run test:integration`, `npm run build` and
`npm run check:release-corpus` from `site/`. After committing, run
`PUBLICATION_BASE_SHA=<base-commit> node scripts/check-report-submission.mjs` and
`PUBLICATION_BASE_SHA=<base-commit> node scripts/preserve-history.mjs`. Review public
projection text for private prompts, credentials, local paths and internal runtime
addresses; do not copy raw execution logs or browser captures into public output.

## Optional fresh agent evidence in target-work downloads

`release-work.json` may add a `freshProjection` reference with exactly `path`,
`sha256`, `sourceKitCommit`, `releaseId` and `reviewReference`. The file lives under
`site/static/fresh-projections/` and contains the existing native Kit prerelease
export container. Its selected draft release must match the target and pinned Kit
commit; other release objects must exactly match already reviewed publication
history. The selected revision must be last and cover the complete current
ingredient inventory, so omitted current failures cannot borrow a carry label. The reference cites the documentation review PR for these public bytes,
not a fabricated packet attestation. A digest or URL alone is not approval.

The default production configuration has no such reference. Do not add one until
an actual accepted native packet and its curated public projection are reviewed.
Tests use synthetic fixtures only. The native Kit validator and prevailing verdict
remain authoritative; this loader validates the public projection, not private
receipts. Never add agent evidence to `prereleaseCarry` or rewrite retained prior
verification. Fresh observations, effective carry and prior history stay separate
and deduplicated. Native `historical-carry` rows remain carry, never fresh tests.
The selected native projection controls current carry when present; its carried
count must match its rows. Current failed/partial outcomes override a carry label. Actual
tested version, source, operation outcomes and limits appear in both document
formats; an ingredient result does not qualify its recipe.

The existing ZIP contains the exact separate `fresh-agent-projection.json` and
unchanged `retained-prior-verification.json`, plus the same generated PDF/Markdown
bytes as the downloads. Agent instructions remain requirement-support reporting,
not vendor response generation. General publication intake does not accept this
new basis; only the hash-bound target-work loader does. No layout change is needed.

## Native automatic publication intake

Schema 9 carries native cycle candidates with independent scenario, local-contract,
agent-observation, historical-carry and recipe-proof axes. Missing observed source
commits remain explicitly unknown. Carry retains its source cycle and applicability
assumptions; no new runtime execution, released-build binding or human release
approval is inferred. Recipe claims bind the exact authored revision and hash.
Historical schema 2/4/6/8 records and their bundles remain unchanged.

`scripts/check-publication-candidate.mjs` validates a private candidate before public
transport. `scripts/intake-publication.mjs` applies an already reviewed candidate to
an append-only publication revision, or to a separately hash-bound target-work
projection while retaining prior history. Frozen tagged releases reject intake.
Duplicate candidates are no-ops; conflicting bytes under one identity are refused.
The Kit's automation owns candidate generation, private review and public PR
creation; the existing site workflow still validates and deploys reviewed main.

## Release recipe maps

The 1.4.1 release recipe map pins each definition to a Kit revision and binds
its capability links to the published 1.4.1 replay snapshot. The site shows the
ordered recipe steps, declared capability links, and scenario identifiers.
Download the same map as JSON from the value-stream page or its release ZIP.
Map entries describe verification scope. Recipe and value-stream pass results
require separate evidence. Private test selectors and receipts stay in the Kit.

## Live verification feed

The site checks the published feed on load, every minute while visible, and
when the tab becomes visible again. GitHub's feed cache can delay visibility
between checks. A feed update does not rebuild the site.
The `Publish verification feed` workflow updates `current.json` and retains dated
snapshots in the `chore/verification-snapshots` branch. The latest accepted Kajiya
nightly appears on the value-stream page as a separate pre-release result.

Only the approved GitHub App can create or update the feed branch. Install
the app on this repository with Contents write permission and add it as the
sole bypass actor for the feed creation and update rules. Separate rules block
deletion and force pushes for every identity. Set `VERIFICATION_FEED_APP_ID`
and `VERIFICATION_FEED_APP_PRIVATE_KEY` in the `verification-feed` environment,
which is accessible from `main` only. The publisher also signs each record and
its path using that environment's `VERIFICATION_FEED_SIGNING_KEY`. The site and
MCP verify results against the checked-in public key before showing them.

The publishing job dispatches `publish-verification-feed` to this repository
after approving the projection for public distribution. Set the repository
variable `CAPABILITY_FEED_PUBLISHER` to the scoped publishing identity's
GitHub login. The workflow requires an exact sender match. Its `client_payload`
accepts `snapshot` (a `public-value-stream-snapshot.v1` object) or `nightly` (a
`published-kajiya-nightly.v1` object with `completedAt` in UTC and `result`
set to `passed`), or both. The branch is public.
Keep database credentials, internal run records, and raw evidence in their
existing private stores.

```sh
jq -n --slurpfile snapshot "$APPROVED_SNAPSHOT" \
  '{event_type:"publish-verification-feed",client_payload:{snapshot:$snapshot[0]}}' \
  | gh api --method POST repos/kamiwaza-internal/capability-documentation/dispatches --input -
```
