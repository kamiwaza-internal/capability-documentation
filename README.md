# Kamiwaza Capability Documentation

What the Kamiwaza platform can do, written down one capability at a time, with the
evidence behind each claim. Published at
[capabilities.kamiwaza.dev](https://capabilities.kamiwaza.dev/).

This repository is for developers building on Kamiwaza and for partners who need to
answer "does the platform do X?" accurately. Every claim states its conditions and
limits, and says whether it is only documented or also verified.

## Three ways to use it

| You want to | Do this |
|---|---|
| Read or share a release's evidence | Open [capabilities.kamiwaza.dev](https://capabilities.kamiwaza.dev/) and download that release's Zip, MD or PDF. Each starts with its own reading rules, so you can paste it into any AI assistant with no skill installed. |
| Browse every record | Open the [full catalog](https://capabilities.kamiwaza.dev/catalog/). |
| Ask an AI assistant, or check an RFP or project plan | Install the `capability-grounding` skill (below). It answers from these records only and cites them. |
| Read the data yourself | Fetch [`/releases/index.json`](https://capabilities.kamiwaza.dev/releases/index.json), then the versioned bundle it points to. [`/llms.txt`](https://capabilities.kamiwaza.dev/llms.txt) states the reading rules. |

## Evidence across releases

The **1.3.4** download preserves the original tagged-build replay and its source
corpus: 30 scoped scenario stamps among 88 original included capabilities. Its
original failures, exclusions and limits remain attached. Later corrective builds
are not added to that tagged-release record.

**1.3.5 prerelease** is the current work target on `release/1.3.0`. Its download
retains the later cumulative scoped-proof history, including all 73 proof-bearing
capabilities and the 58 historical prerelease entries, with their original tested
builds and dates. That history is available for qualification; it is not 73 fresh
1.3.5 tests or accepted release carry-forward. Original JSON snapshots and dated
report URLs remain unchanged. `site/data/release-work.json` binds this presentation
to exact prior bytes without changing canonical evidence.

The native 1.3.5 baseline separately carries **58 prerelease verifications**.
That count overlaps the 73 scoped-proof histories; do not add them. The former
run-lifecycle assessment is withheld from current carry because its required
correction remains unmerged. Its original evidence is preserved. Prerelease carry
does not establish fresh execution or release certification.
The 58 carried capabilities and 58 historical ledger entries are different sets;
each retains its own source and status.

Use **Release verified — tested this release**, **Release verified — carried forward**,
and **Prerelease verified** as defined in [Release verification and carry-forward](VERIFICATION-STATUS.md).
Both accepted fresh and carried evidence count toward release coverage, deduplicated
by capability ID. Historical prerelease evidence stays visible separately.

Test the release delta: new or affected behavior and unresolved impact. Unchanged
capabilities do not require full replay after an applicable change-impact review.
Carry-forward preserves the original test date, scope and limitations; it is not a
new test or new capability. This policy does not automatically promote existing
results or change any published count.

## Ask an AI assistant

The `capability-grounding` skill makes an assistant answer capability questions from
the published records and nothing else. It cites the record for every claim, keeps
"documented", "pre-release verified" and "release verified" apart, and reports **Not
established** when the records are silent. It does not guess, and it does not test a
running system.

### Claude Code

```bash
claude plugin marketplace add kamiwaza-internal/capability-documentation
claude plugin install capability-grounding@kamiwaza-capabilities
```

Then ask in plain words, for example:

> Does Kamiwaza support serving more than one model on a single GPU?

### Checking a document against the platform

A project plan or architecture defaults to **solution fit**. The skill maps each
workflow to the published operations it depends on, flags missing integrations and
separates customer decisions from technical gaps. A proposed combination of
operations gets no end-to-end verification credit.

- Ask a **quick question** for a short answer with scope and evidence.
- Request **gap analysis** for missing evidence, dependencies and remaining work.
- Use **RFP/RFI** for a formal requirement matrix in source order.
- Request a **verification audit** for a strict claim-by-claim review with hashes.

Name a release in the question or use `--version X.Y.Z` in the prompt. By default
the skill compares published release versions across inventories. The
[recipe index](https://capabilities.kamiwaza.dev/verification/value-streams/index.json)
identifies each version's approved snapshot and downloadable kit. A recipe can
establish a specific action even when the same version has no capability inventory.
The skill labels that gap and keeps earlier evidence separate.

### Other assistants

The skill is one Markdown file:
[`plugins/capability-grounding/skills/capability-grounding/SKILL.md`](plugins/capability-grounding/skills/capability-grounding/SKILL.md).
Add it to your assistant as a skill or as instructions. It reads
`https://capabilities.kamiwaza.dev`; where that site needs a sign-in the assistant
cannot complete, it reads the same records from a checkout of this repository instead.

### What the skill sends

It fetches whole published files. It does not send your question, your documents or
any customer text to the site.

## How to read a claim

Every capability carries two independent signals. They are never collapsed.

| Tier | Means | Does **not** mean |
|---|---|---|
| **Tier 1 — Declared** | The shipped source establishes this surface, cited to a pinned revision. | That it was tested, meets an SLA, or works on your configuration. |
| **Tier 2 — Verified** | A passing record proves the operations on a named build. | That other builds or untested configurations behave the same. |

Tier 1 without Tier 2 is a normal, honest state — "the platform supports this; we have not proven it for this release." It is not a warning sign. A capability can also be **Tier 1 declared with a known Tier 2 failure**; both are reported, because a declaration is not erased by a failing test and a failing test is never shown as working behavior.

Two things that look like "no" and are not:

- **Not established** — we cannot back the claim from this repo, for this release. It is **not** a statement that the platform cannot do it.
- **Omitted** — the capability was deliberately left out of this publication. Not declared unsupported, not failed.

Only **not supported** — a cited, explicit exclusion — means the platform does not do something. **Absence from this repo is "not established," never "not supported."**

## Release status

A published release is either **approved** or **pending**.

**Pending** means it is published before release-manager sign-off: accurate to the evidence held at publication time, subject to change before approval, and **not a release commitment**. Pending is shown on the release itself, not only on the landing page, because readers deep-link a single release and paste single claims into documents.

Note the two are separate questions. *Channel* (`development` / `released`) is about what the evidence is bound to — source snapshot or an attested build. *Approval* is about whether a human signed the release off. A release can be runtime-verified and still unapproved; a source baseline is unverified no matter who approved it. Merging a publication PR approves **publishing**; it does not by itself make a release approved.

If a release does not say approved, treat it as pending.

## What is in this repository

| Path | Contents |
|---|---|
| `site/` | The published site and its data. `site/data/publication.json` is the reviewed catalog the site and the bundles are built from. See [the site contract](site/README.md). |
| [Verification reports](reports/) | Approved packages with an agent ZIP and Markdown, Word, and PDF downloads linked from each report README. |
| `plugins/capability-grounding/` | The assistant skill described above. |
| `capabilities/` | One Markdown file per capability — what it does, its conditions, its limits |
| `evidence/` | Records proving each tested claim — which test, which release, when |
| `tests/` | SDK-based automated tests exercising these capabilities |
| `synthetic-data/` | Sample data used to run those tests |

Some directories are still being populated; not every capability has automated evidence here yet.

## Provenance

This documentation is generated from Kamiwaza's internal capability-tracking process and reviewed before publishing. Only reviewed merges to `main` publish. It reflects a specific point in time per release; check a capability's evidence record for the release it was last validated against.

## Something wrong or missing?

Open an issue. This repository grows every release, and a claim that reads wrong is worth reporting.

## Kamiwaza Capability Kit

Download **Capability Kit ZIP** under **For agents** on the release card and give the ZIP to an assistant that
can read archives. No plugin installation or network access is required. Try asking
“Which parts of this project are demonstrated, what needs integration, and which
choices are ours?” The assistant should name the release and cite the source files.

The build packages the canonical `capability-grounding` skill as `SKILL.md` alongside
`AGENTS.md` and `CLAUDE.md`. The manifest pins the skill version and source digests.
Verify the unpacked files with `sha256sum -c SHA256SUMS` from the archive root.
Compare the ZIP itself to its published index digest for independent integrity checking.

- `capabilities.json` indexes the included inventories with their original versions.
- `operations.json`, `recipes.json` and `value-streams.json` expose available recipe
  steps, evidence links and scoped results. A recipe-only publication can have
  fewer records than a platform inventory.
- `integrations.json` points to candidate recipes by title. `composition.json`
  preserves their step order and link roles. Confirm exact permissions, handoffs
  and tested actions in the source. Empty indexes mean that information is unavailable.
- `limitations.json` and the synthetic formatting examples explain how to handle gaps.

Each release card offers `kamiwaza-capability-kit-<version>.zip`. Both publication
paths provide reports in `human-readable/` and sources in `machine-readable/`.
Verification snapshots retain identical root copies of `verification.json`,
`results.md` and `results.pdf` for existing readers. The manifest identifies the
publication. If a card also links an original kit, keep its evidence separate
from the current snapshot. A mapped workflow without a passing run remains
unverified. Only an explicit exclusion establishes that it is unsupported.

Existing download URLs remain available. Dated report packages retain their
original bytes.

## Release comparisons in the Capability Kit

Ask “What changed in 1.5.0, what do I need to do before upgrading, and which
workflows have new test evidence?” The grounding skill uses the baseline named
by the publisher. For 1.5.0 that is 1.4.4. A patch with no explicit baseline
gets its own changes without a guessed comparison.

- `human-readable/release-notes.md` and `release-notes.pdf` contain the
  release-specific section of the public notes. Follow the source URL for the
  complete upgrade guide and linked references.
- `machine-readable/changelog.json` groups those changes by published heading.
  `machine-readable/version-delta.json` indexes the sections and compares
  recorded coverage when both current verification snapshots are available.
  A recipe pass is comparable only for matching IDs, revisions and hashes.
- `manifest.json` records the source URL, docs commit, tree, publication date,
  page hash and generated JSON hashes. A missing exact-version page is marked
  unavailable. Release notes cannot grant verification or human approval.

The site workflow refreshes the public notes on main and daily at 07:23 UTC.
From `site/`, run `node scripts/sync-release-notes.mjs` to refresh the local
catalog from the [published versions](https://docs.kamiwaza.ai/versions.json).
The command reads only versioned public pages. Builds and offline checks use
the saved catalog. CI publishes that catalog at `/release-notes.json` and
reuses the deployed copy when checking the generated ZIPs. Dated reports
and original verification records keep their existing bytes.

## Capability reference downloads

Each published evidence version has a Capability Kit reference in PDF and Markdown.
It contains the capability evidence, conditions, limits and explicit gaps.
The ZIP download includes six readable documents under `human-readable/` and their
published source JSON under `machine-readable/`, plus reading instructions and
checksums. No plugin or Slack bot is required. Draft usage suggestions,
product use cases and Word output are excluded from this release-facing kit.

Recipe content is optional and bound to the exact reviewed publication. The
older 1.3.0 Connector Builder pilot is retained as a historical source projection;
it is omitted from current downloads because its publication binding is stale.
A future recipe publication needs a freshly generated, reviewed binding. Typed
recipe links must match one exact source and publication revision, and their
publication gate remains disabled until a reviewed export is pinned.

`corpus/1.3.4/` contains the separate release inventory and recipe-readiness review
candidate. The site build prepares it as a clearly labelled PDF, Markdown and ZIP
with its exact catalog and source manifest. Its four scoped SDK proofs and six
prerelease capability credits remain separate from the 30 scoped release stamps.
The source snapshot is unbound and has no human release approval; downloading it
does not award new proof or approve the release. A build consistency gate checks
its files, source pins, counts, ZIP members, checksums and homepage links.

## Weekly scoped verification

**Value streams verified → Recipes succeeded → Capabilities demonstrated.** The [value-stream map](https://capabilities.kamiwaza.dev/value-streams/)
opens on the latest release with a published map. The release selector identifies releases
whose publication contains capability evidence and is still awaiting a recipe map.
Definitions and verification results are scoped to the displayed release.

A verified capability count means unique capability IDs with passing registered
journeys on the named release, not exhaustive coverage of every operation. New
journeys for an already verified ID and refreshed runs are reported separately.
Where a stamp supplies `scope` and `limits`, the catalog and downloadable evidence
show those alongside its status. The absence of those fields does not establish
whole-capability coverage; existing scenario and global limits still apply.

Where a release snapshot provides them, the site reports operations verified
alongside capabilities stamped, and says why each remaining capability is not
stamped: no test yet, test not run, or partly covered. The operation count covers
only capabilities that have a registered test, so it is always shown with the
number that have none.

The private GitHub capability-kit corpus remains canonical for original evidence.
Keep prerelease verification visible independently of release stamps, including
its original version, provenance, scope and limits. A smaller fresh-release count
must never replace the prerelease inventory. Public projections retain reviewed
historical evidence and links; later failures affect current credit without
erasing earlier observations. Count distinct capability IDs per axis and never
sum overlapping prerelease and release counts.

The producer policy is [capability-kit's weekly verification contract](https://github.com/kamiwaza-internal/capability-kit/blob/main/docs/weekly-verification.md).
It reuses one stable runtime capture pair for a batch, preserves independent
results, and permits accountable deferred cleanup only for reviewed harmless
synthetic data. Accounts, permissions, secrets, deployments and costly resources
still require prompt cleanup. Public projections must retain the meaning of scope
and cleanup obligations while excluding private fixture and operator details.

Routine test and documentation changes should use one competent review and
required CI; evidence-acceptance or security-sensitive changes need independent
reviewers. Existing repository protection and approval workflows still apply.
This change does not alter historical releases or publish new 1.3.4 counts.

## October 21, 2026 verification update

[Full 1.3.4 results](reports/1.3.4-2026-10-21/results.md),
[PDF](reports/1.3.4-2026-10-21/results.pdf) and
[portable evidence kit](reports/1.3.4-2026-10-21/kit.zip) record all 88 outcomes:
64 accepted scoped release capabilities, 24 remaining, and 58 historical
prerelease entries retained separately (52 in scope: 46 accepted and 6 remaining; 6 outside scope). This cumulative report is based on multiple
captured configurations, not one jointly tested runtime or human release sign-off.
The prior corpus and publication revisions remain historical snapshots; their
30-stamp totals are not the current cumulative count. The ZIP includes machine-readable
results, reading instructions and checksums, not private credentials or a runnable test harness.

## Retired paired-node workflow

Retired workflow: models.two-node-serving (legacy Docker/SSH paired-node serving) is unsupported and excluded from current capability claims and verification targets. Product docs PR #233 removed its installation guide on September 2, 2026 (ENG-2761); Alex confirmed retirement in ENG-14154 and Drew authorized scope removal on October 21. Historical records below retain their original evidence and counts; they do not establish current support. Single-node tensor parallel serving and GPU placement are unaffected.

Earlier scope-corrected results: [Markdown](reports/1.3.4-2026-10-21-retirement/results.md), [PDF](reports/1.3.4-2026-10-21-retirement/results.pdf), [evidence kit](reports/1.3.4-2026-10-21-retirement/kit.zip). Active coverage is 64/87; no new verification was earned by removing this target. The earlier 64/88 snapshot is preserved unchanged.

## October 22 verification update

Accepted scoped coverage is 65/87 after Kit #186 adds the Copilot journey. All 58 historical prerelease entries and previous report bytes remain preserved. Current full results: [PDF](reports/1.3.4-2026-10-22/results.pdf), [Markdown](reports/1.3.4-2026-10-22/results.md), [JSON](reports/1.3.4-2026-10-22/results.json), [evidence kit](reports/1.3.4-2026-10-22/kit.zip). Scope and cleanup are detailed in the report; this is not whole-release approval.

## October 22 OAuth verification update

Accepted scoped coverage is 66/87 after merged Kit #188. All 58 historical prerelease entries and earlier report bytes remain preserved. Full results: [PDF](reports/1.3.4-2026-10-22-oauth/results.pdf), [Markdown](reports/1.3.4-2026-10-22-oauth/results.md), [JSON](reports/1.3.4-2026-10-22-oauth/results.json), [kit](reports/1.3.4-2026-10-22-oauth/kit.zip). Scope and retained fixtures are detailed in the report.

## October 22 commercial-markings verification update

Accepted scoped coverage is 67/87 after merged Kit #189. All 58 historical prerelease entries and earlier report bytes remain preserved. Full results: [PDF](reports/1.3.4-2026-10-22-markings/results.pdf), [Markdown](reports/1.3.4-2026-10-22-markings/results.md), [JSON](reports/1.3.4-2026-10-22-markings/results.json), [kit](reports/1.3.4-2026-10-22-markings/kit.zip). The report preserves provider scope and retained configuration.

### Submit verification updates

Follow [Verification report submissions](REPORT-SUBMISSIONS.md): routine updates add
one PDF and one Markdown file using the fixed template. The build includes them in
the version ZIP automatically. Do not change the capabilities homepage for report updates.

## Capabilities MCP

The read-only `lookup_value_streams` tool returns a published release's value
streams, recipes, capability relationships, verdicts, and source links. Pass
`release` to select a version and `valueStreamId` to select one mapped stream.
The response uses the `kamiwaza.value-stream-lookup.v1` schema.

For a local prototype, run `npm --prefix mcp ci` from the repository root and
configure the MCP client to run `node /path/to/repo/mcp/server.mjs --bundled`.
Bundled mode reads the reviewed 1.4.1 data from this checkout.

Live mode omits `--bundled` and reads a fresh approved snapshot on every call.
The publisher serves the latest map at `/verification/value-streams/current.json`
and each release's latest map at `/verification/value-streams/<release>/current.json`
on the capabilities site. For a Cloudflare Access service token, inject
`CAPABILITIES_ACCESS_CLIENT_ID` and `CAPABILITIES_ACCESS_CLIENT_SECRET` through
the MCP client's environment. The server sends them to the capabilities site's
domain and rejects redirects. Run `npm --prefix mcp test` for the MCP client smoke test.

## 1.4.1 verification downloads (postgres-bcf9788058c4052d93e62944)

<!-- approved-verification:1.4.1:postgres-bcf9788058c4052d93e62944 -->
- [For agents (ZIP)](reports/1.4.1-2026-12-18-approved-bcf97880/kit.zip)
- [Markdown](reports/1.4.1-2026-12-18-approved-bcf97880/results.md)
- [Word (DOCX)](reports/1.4.1-2026-12-18-approved-bcf97880/results.docx)
- [PDF](reports/1.4.1-2026-12-18-approved-bcf97880/results.pdf)

## 1.4.4 verification downloads (postgres-e2d61ccd13f04942b3acb723)

<!-- approved-verification:1.4.4:postgres-e2d61ccd13f04942b3acb723 -->
- [For agents (ZIP)](reports/1.4.4-2026-12-18-approved-e2d61ccd/kit.zip)
- [Markdown](reports/1.4.4-2026-12-18-approved-e2d61ccd/results.md)
- [Word (DOCX)](reports/1.4.4-2026-12-18-approved-e2d61ccd/results.docx)
- [PDF](reports/1.4.4-2026-12-18-approved-e2d61ccd/results.pdf)

## 1.4.4 verification downloads (postgres-2bd56234499efff692eab43e)

<!-- approved-verification:1.4.4:postgres-2bd56234499efff692eab43e -->
- [For agents (ZIP)](reports/1.4.4-2026-12-18-approved-2bd56234/kit.zip)
- [Markdown](reports/1.4.4-2026-12-18-approved-2bd56234/results.md)
- [Word (DOCX)](reports/1.4.4-2026-12-18-approved-2bd56234/results.docx)
- [PDF](reports/1.4.4-2026-12-18-approved-2bd56234/results.pdf)

## 1.4.2 verification downloads (postgres-5d6547d9d5d594ef9547d79d)

<!-- approved-verification:1.4.2:postgres-5d6547d9d5d594ef9547d79d -->
- [For agents (ZIP)](reports/1.4.2-2026-12-18-approved-5d6547d9/kit.zip)
- [Markdown](reports/1.4.2-2026-12-18-approved-5d6547d9/results.md)
- [Word (DOCX)](reports/1.4.2-2026-12-18-approved-5d6547d9/results.docx)
- [PDF](reports/1.4.2-2026-12-18-approved-5d6547d9/results.pdf)

## 1.4.3 verification downloads (postgres-fdb1402a6dac7c4d51ba9ec6)

<!-- approved-verification:1.4.3:postgres-fdb1402a6dac7c4d51ba9ec6 -->
- [For agents (ZIP)](reports/1.4.3-2026-12-18-approved-fdb1402a/kit.zip)
- [Markdown](reports/1.4.3-2026-12-18-approved-fdb1402a/results.md)
- [Word (DOCX)](reports/1.4.3-2026-12-18-approved-fdb1402a/results.docx)
- [PDF](reports/1.4.3-2026-12-18-approved-fdb1402a/results.pdf)

## 1.4.4 verification downloads (postgres-ff7dc306582343d6c1231c23)

<!-- approved-verification:1.4.4:postgres-ff7dc306582343d6c1231c23 -->
- [For agents (ZIP)](reports/1.4.4-2026-12-18-approved-ff7dc306/kit.zip)
- [Markdown](reports/1.4.4-2026-12-18-approved-ff7dc306/results.md)
- [Word (DOCX)](reports/1.4.4-2026-12-18-approved-ff7dc306/results.docx)
- [PDF](reports/1.4.4-2026-12-18-approved-ff7dc306/results.pdf)

## 1.4.3 verification downloads (postgres-d3233ae7097676a8eee69c32)

<!-- approved-verification:1.4.3:postgres-d3233ae7097676a8eee69c32 -->
- [For agents (ZIP)](reports/1.4.3-2026-12-18-approved-d3233ae7/kit.zip)
- [Markdown](reports/1.4.3-2026-12-18-approved-d3233ae7/results.md)
- [Word (DOCX)](reports/1.4.3-2026-12-18-approved-d3233ae7/results.docx)
- [PDF](reports/1.4.3-2026-12-18-approved-d3233ae7/results.pdf)

## 1.4.2 verification downloads (postgres-e0048ae86c0e058d6a0646cf)

<!-- approved-verification:1.4.2:postgres-e0048ae86c0e058d6a0646cf -->
- [For agents (ZIP)](reports/1.4.2-2026-12-18-approved-e0048ae8/kit.zip)
- [Markdown](reports/1.4.2-2026-12-18-approved-e0048ae8/results.md)
- [Word (DOCX)](reports/1.4.2-2026-12-18-approved-e0048ae8/results.docx)
- [PDF](reports/1.4.2-2026-12-18-approved-e0048ae8/results.pdf)

## 1.4.1 verification downloads (postgres-e1a508c09b1938f59a67e089)

<!-- approved-verification:1.4.1:postgres-e1a508c09b1938f59a67e089 -->
- [For agents (ZIP)](reports/1.4.1-2026-12-18-approved-e1a508c0/kit.zip)
- [Markdown](reports/1.4.1-2026-12-18-approved-e1a508c0/results.md)
- [Word (DOCX)](reports/1.4.1-2026-12-18-approved-e1a508c0/results.docx)
- [PDF](reports/1.4.1-2026-12-18-approved-e1a508c0/results.pdf)

## 1.4.1 verification downloads (postgres-890cfe5080d1f91b0a2d1988)

<!-- approved-verification:1.4.1:postgres-890cfe5080d1f91b0a2d1988 -->
- [For agents (ZIP)](reports/1.4.1-2026-12-19-approved-890cfe50/kit.zip)
- [Markdown](reports/1.4.1-2026-12-19-approved-890cfe50/results.md)
- [Word (DOCX)](reports/1.4.1-2026-12-19-approved-890cfe50/results.docx)
- [PDF](reports/1.4.1-2026-12-19-approved-890cfe50/results.pdf)
