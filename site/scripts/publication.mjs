import {createHash} from 'node:crypto';
import {unsafePublicText} from './public-output-privacy.mjs';

// Consumer validation only. Verdict computation and publication approval stay upstream.
const sha = /^[a-f0-9]{40}$/;
const id = /^[a-z0-9][a-z0-9.-]{0,119}$/;
function requireValue(ok, message) { if (!ok) throw new Error(message); }

export function requireLegacyVerificationIntake(version) {
  const [major, minor] = version.split('.').map(Number);
  requireValue(major === 0 || (major === 1 && minor < 5),
    'Verification publication for 1.5.0 and later starts in Kajiya Releases after shipment');
}

function shape(value, keys) {
  requireValue(value && typeof value === 'object' && !Array.isArray(value), 'Expected object');
  requireValue(Object.keys(value).length === keys.length && keys.every(k => Object.hasOwn(value, k)), 'Unexpected or missing fields');
}
function text(value) {
  requireValue(typeof value === 'string' && value.trim().length > 0 && value.length <= 8000, 'Invalid text');
  requireValue(!/value[- ]streams?|\bVS-\d+\b/i.test(value), 'Internal planning reference is forbidden');
}
function strings(values) {
  requireValue(Array.isArray(values) && values.length <= 100, 'Invalid text list');
  values.forEach(text);
}
function unique(values) { requireValue(new Set(values).size === values.length, 'Duplicate identifiers'); }
function evidence(record, build) {
  shape(record, ['build', 'outcome', 'summary']);
  requireValue(record.build === build, 'Evidence build mismatch');
  requireValue(['passed', 'passed_with_notes', 'failed', 'skipped'].includes(record.outcome), 'Invalid evidence outcome');
  text(record.summary);
}
function capability(cap, build, sourceOnly) {
  const keys = ['id', 'title', 'distribution', 'summary', 'conditions', 'limits', 'status', 'wholeClaim', 'evidence'];
  shape(cap, sourceOnly ? [...keys, 'declaration'] : keys);
  if (sourceOnly) {
    requireValue(cap.status === 'untested' && cap.wholeClaim === false && cap.evidence.length === 0, 'Source baseline cannot claim runtime credit');
    declaration(cap.declaration);
  }
  requireValue(typeof cap.id === 'string' && id.test(cap.id), 'Invalid capability identifier');
  text(cap.id);
  requireValue(cap.distribution === 'public', 'Only approved public projections can be rendered');
  [cap.title, cap.summary].forEach(text);
  strings(cap.conditions); strings(cap.limits);
  requireValue(['verified', 'partial', 'failed', 'untested'].includes(cap.status), 'Invalid upstream verdict');
  requireValue(typeof cap.wholeClaim === 'boolean', 'Missing whole-claim assessment');
  requireValue(Array.isArray(cap.evidence) && cap.evidence.length <= 100, 'Invalid evidence list');
  cap.evidence.forEach(record => evidence(record, build));
  if (cap.status === 'verified') {
    requireValue(cap.wholeClaim && cap.evidence.length > 0 && cap.evidence.every(e => e.outcome === 'passed'), 'Verified requires whole-claim clean evidence');
  }
}
function declaration(value) {
  shape(value, ['documentSha256', 'citations', 'basis', 'scope', 'mechanicalValidation']);
  requireValue(/^[a-f0-9]{64}$/.test(value.documentSha256), 'Invalid document hash');
  requireValue(value.basis === 'curated-source-review', 'Unsupported declaration basis');
  text(value.scope); text(value.mechanicalValidation);
  requireValue(Array.isArray(value.citations) && value.citations.length > 0, 'Missing declaration citations');
  for (const c of value.citations) {
    shape(c, ['repo', 'path', 'symbol', 'kind', 'closed', 'read_at']);
    [c.repo, c.path, c.symbol, c.kind].forEach(text);
    requireValue(sha.test(c.read_at), 'Declaration must pin source revision');
    requireValue(typeof c.closed === 'boolean', 'Declaration closure required');
  }
}
// Pre-release runtime evidence (schema 2 container, labelled schema 3 in its own bundle):
// the kit's lifecycle verdict from scenario records on development builds. It is a
// separate axis from release verification (`releaseStatus`) and human approval, and
// never carries whole-capability credit.
const devBuild = /^(develop|development-branch)@[a-f0-9]{7,40}$/;
function instant(value) {
  requireValue(typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/.test(value) && Number.isFinite(Date.parse(value)) && new Date(value).toISOString() === value.replace('Z', '.000Z'), 'Invalid evidence timestamp');
  requireValue(Date.parse(value) <= Date.now(), 'Future evidence timestamp');
}
function prereleaseEvidence(record, release, native = false) {
  shape(record, ['scenario', 'build', 'outcome', 'runFinishedAt', 'ingestedAt', 'recordSha256']);
  requireValue(typeof record.scenario === 'string' && /^[A-Za-z0-9][A-Za-z0-9/+._-]{0,159}$/.test(record.scenario), 'Invalid scenario identifier');
  text(record.scenario);
  requireValue(typeof record.build === 'string' && validEvidenceBuild(record.build, release, native), 'Evidence build mismatch');
  requireValue(['passed', 'passed_with_notes', 'failed'].includes(record.outcome), 'Invalid evidence outcome');
  instant(record.runFinishedAt); instant(record.ingestedAt);
  // Run, then ingestion into the kit, then the published kit revision. A record cannot be newer than its corpus.
  requireValue(record.runFinishedAt <= record.ingestedAt && record.ingestedAt <= release.sourceCommittedAt, 'Evidence dates out of order');
  requireValue(typeof record.recordSha256 === 'string' && /^[a-f0-9]{64}$/.test(record.recordSha256), 'Invalid record hash');
}
function developerAssessment(value, release, native = false) {
  shape(value, ['basis', 'assessedAt', 'ingestedAt', 'observedSourceRevision', 'sourceBinding', 'scope', 'assumptions', 'limits', ...(native ? ['verdict'] : [])]);
  if (native) requireValue(['verified', 'partial', 'failed'].includes(value.verdict), 'Invalid local assessment verdict');
  const unbound = native && value.observedSourceRevision === null;
  requireValue(value.basis === 'developer-assessment' && value.sourceBinding === (unbound ? 'not-established' : 'observed-source-only'), 'Invalid assessment basis or source binding');
  requireValue(unbound || sha.test(value.observedSourceRevision), 'Assessment requires observed source revision');
  instant(value.assessedAt);
  requireValue(value.assessedAt <= release.generatedAt, 'Assessment postdates draft');
  if (value.ingestedAt !== null) {
    instant(value.ingestedAt);
    requireValue(value.assessedAt <= value.ingestedAt && value.ingestedAt <= release.generatedAt, 'Assessment ingestion dates out of order');
  }
  text(value.scope); strings(value.assumptions); strings(value.limits);
  requireValue(value.scope === 'Accepted local-contract developer assessment; no live scenario execution.' && value.assumptions.length >= 3 && value.limits.length >= 3, 'Missing assessment scope and limitations');
  requireValue(value.limits[0] === 'No live runtime pass, cross-build equivalence, release verification or human release approval is claimed.', 'Assessment must disclaim runtime and release credit');
  // This new surface carries curated public prose, never private packet prose.
  for (const item of [value.scope, ...value.assumptions, ...value.limits]) {
    requireValue(!/https?:|\/(?:home|tmp|etc|var)\/|PRIVATE|CANARY|KAMIWAZA_|\.env\b|Bearer\s|password|token=|localhost|\b\d{1,3}(?:\.\d{1,3}){3}\b/i.test(item), 'Private assessment content forbidden');
  }
}
// Used only by the hash-bound target-work loader, not general publication intake.
function agentAssessment(value, release, native = false) {
  shape(value, ['basis', 'verdict', 'assessedAt', 'ingestedAt', 'observedSourceRevision', 'sourceBinding', 'targetRelease', 'testedVersion', 'scope', 'operations', 'limits']);
  requireValue(value.basis === 'agent-verification' && value.sourceBinding === 'scoped-agent-observation', 'Invalid agent basis');
  requireValue(value.targetRelease === release.version && observedRevisionValid(value.observedSourceRevision, native), 'Agent target or source mismatch');
  requireValue(['verified', 'partial', 'failed'].includes(value.verdict) && value.ingestedAt === null, 'Invalid native agent verdict');
  instant(value.assessedAt);
  requireValue(value.assessedAt <= release.generatedAt, 'Agent assessment postdates projection');
  requireValue(Array.isArray(value.operations) && value.operations.length > 0 && value.operations.length <= 100, 'Agent operations required');
  for (const operation of value.operations) {
    shape(operation, ['operation', 'status']);
    requireValue(['passed', 'failed', 'incomplete'].includes(operation.status), 'Invalid operation outcome');
  }
  strings(value.limits);
  requireValue(value.limits.length > 0, 'Agent limits required');
  for (const item of [value.testedVersion, value.scope, ...value.operations.map(row => row.operation), ...value.limits]) {
    publicText(item); requireValue(!unsafePublicText(item), 'Private agent content forbidden');
  }
  const outcomes = value.operations.map(row => row.status);
  requireValue(value.verdict !== 'verified' || outcomes.every(status => status === 'passed'), 'Verified agent requires complete passing operations');
}
function scopedProof(value, release) {
  shape(value, ['state', 'proofSha256', 'recipeId', 'recipeRevision', 'recipeSha256', 'buildFingerprint', 'observedAt', 'scope', 'limits']);
  requireValue(['established', 'failed', 'incomplete'].includes(value.state), 'Invalid scoped proof state');
  requireValue(typeof value.recipeId === 'string' && /^[A-Za-z0-9][A-Za-z0-9:._-]{0,119}$/.test(value.recipeId), 'Invalid public recipe identifier');
  publicText(value.recipeId);
  requireValue(Number.isSafeInteger(value.recipeRevision) && value.recipeRevision > 0, 'Invalid recipe revision');
  hash(value.proofSha256); hash(value.recipeSha256); hash(value.buildFingerprint);
  observationInstant(value.observedAt);
  requireValue(orderedObservationTime(value.observedAt) <= orderedObservationTime(release.sourceCommittedAt), 'Proof postdates source commit');
  publicText(value.scope); publicStrings(value.limits);
  requireValue(value.limits.length > 0, 'Scoped proof needs explicit limits');
}
function nativeCarry(cap, release) {
  if (cap.verificationBasis === 'historical-carry') requireValue(cap.carry !== null, 'Carry requires explicit scope');
  if (cap.carry === null) return;
  shape(cap.carry, ['sourceRelease', 'assumptions', 'limits']);
  requireValue(cap.verificationBasis === 'historical-carry' && /^\d+\.\d+\.\d+$/.test(cap.carry.sourceRelease), 'Invalid native carry source');
  const target = release.version.split('.').map(Number);
  const difference = cap.carry.sourceRelease.split('.').map((part, index) => Number(part) - target[index]).find(value => value !== 0);
  requireValue(difference < 0, 'Carry source must precede the target release');
  publicStrings(cap.carry.assumptions); publicStrings(cap.carry.limits);
  requireValue(cap.carry.assumptions.length > 0 && cap.carry.limits.length > 0, 'Carry needs nonempty assumptions and limits');
}

function prereleaseCapability(cap, release, proofRevision, agentProjection = false) {
  const native = Object.hasOwn(release, 'recipeInventory');
  const keys = ['id', 'title', 'distribution', 'summary', 'conditions', 'limits', 'status', 'wholeClaim', 'evidence', 'declaration', 'releaseStatus', 'verificationBasis', 'assessment'];
  shape(cap, [...keys, ...(proofRevision ? ['proof'] : []), ...(native ? ['carry'] : [])]);
  if (native) nativeCarry(cap, release);
  requireValue(typeof cap.id === 'string' && id.test(cap.id), 'Invalid capability identifier');
  text(cap.id);
  requireValue(cap.distribution === 'public', 'Only approved public projections can be rendered');
  if (cap.declaration === null) {
    requireValue(cap.title === null && cap.summary === null && Array.isArray(cap.conditions) && cap.conditions.length === 0 && Array.isArray(cap.limits) && cap.limits.length === 0, 'Text requires a curated declaration');
  } else {
    declaration(cap.declaration); [cap.title, cap.summary].forEach(text); strings(cap.conditions); strings(cap.limits);
    const structural = JSON.stringify([cap.title, cap.summary, cap.conditions, cap.limits, cap.declaration]);
    requireValue(!/https?:\/\/|\/(?:home|tmp|etc|var)\/|PRIVATE|CANARY|\.env\b|localhost|[A-Z][A-Z0-9]+_[A-Z0-9_]+|\b(?:\d{1,3}\.){3}\d{1,3}\b/.test(structural), 'Private declaration content forbidden');
  }
  requireValue(['prerelease-verified', 'failed-or-mixed', 'not-yet-verified'].includes(cap.status), 'Invalid pre-release verdict');
  requireValue(cap.wholeClaim === false, 'Pre-release evidence cannot claim whole-capability credit');
  requireValue(['not-stamped', 'failed'].includes(cap.releaseStatus), 'Release verification requires an established release binding');
  requireValue(Array.isArray(cap.evidence) && cap.evidence.length <= 100, 'Invalid evidence list');
  cap.evidence.forEach(record => prereleaseEvidence(record, release, native));
  unique(cap.evidence.map(record => record.scenario));
  requireValue(['historical-scenario', 'developer-assessment', 'none', ...(proofRevision ? ['value-stream'] : []), ...(agentProjection ? ['agent-verification', 'historical-carry'] : [])].includes(cap.verificationBasis), 'Invalid verification basis');
  if (proofRevision) {
    if (cap.proof !== null) scopedProof(cap.proof, release);
    if (cap.verificationBasis === 'value-stream') {
      requireValue(cap.status === 'prerelease-verified' && cap.proof?.state === 'established', 'Scoped proof credit requires an established native verdict');
    }
  }
  if (cap.verificationBasis === 'historical-carry') requireValue(cap.status === 'prerelease-verified' && cap.evidence.length === 0 && cap.assessment === null, 'Native carry cannot invent execution');
  if (cap.verificationBasis === 'agent-verification') {
    agentAssessment(cap.assessment, release, native);
    requireValue(cap.status === ({verified:'prerelease-verified', partial:'not-yet-verified', failed:'failed-or-mixed'})[cap.assessment.verdict], 'Agent verdict mismatch');
    requireValue(cap.status !== 'prerelease-verified' || !cap.evidence.some(row => row.outcome === 'failed'), 'Agent cannot hide known failure');
  } else if (cap.verificationBasis === 'developer-assessment') {
    if (native) requireValue(cap.status === ({verified:'prerelease-verified', partial:'not-yet-verified', failed:'failed-or-mixed'})[cap.assessment?.verdict] && cap.evidence.length === 0, 'Local assessment verdict mismatch');
    else requireValue(cap.status === 'prerelease-verified' && cap.evidence.length === 0 && cap.assessment !== null && cap.releaseStatus === 'not-stamped', 'Assessment cannot supply runtime or release evidence');
    developerAssessment(cap.assessment, release, native);
  } else {
    requireValue(cap.assessment === null && (cap.verificationBasis === 'historical-scenario' ? cap.evidence.length > 0 : cap.evidence.length === 0), 'Contradictory verification basis');
  }
  const failed = cap.evidence.filter(record => record.outcome === 'failed').length;
  if (cap.status === 'prerelease-verified') requireValue(cap.verificationBasis !== 'none', 'Pre-release verified requires clean scenario evidence or effective scoped proof');
  if (cap.status === 'prerelease-verified' && cap.verificationBasis === 'historical-scenario') requireValue(cap.evidence.length > 0 && failed === 0, 'Pre-release verified requires clean scenario evidence');
  if (cap.status === 'prerelease-verified' && cap.verificationBasis === 'value-stream') requireValue(failed === 0, 'Effective proof credit cannot hide a failing scenario');
  if (cap.proof?.state === 'failed') requireValue(cap.status === 'failed-or-mixed', 'Failed proof cannot grant verification credit');
  if (cap.status === 'failed-or-mixed') requireValue(failed > 0 || cap.proof?.state === 'failed' || cap.assessment?.verdict === 'failed', 'Failed or mixed requires a failing record or proof');
  if (cap.status === 'not-yet-verified') requireValue(cap.evidence.length === 0 || cap.assessment?.verdict === 'partial', 'Unverified capability cannot carry evidence');
}
function prereleaseRelease(value, containerSchema, agentProjection = false) {
  const native = containerSchema === 9 && Object.hasOwn(value, 'recipeInventory');
  agentProjection = agentProjection || native;
  const agentRevision = agentProjection && Object.hasOwn(value.counts, 'agentVerified');
  const carryRevision = agentProjection && Object.hasOwn(value.counts, 'carriedVerified');
  const proofRevision = Object.hasOwn(value.counts, 'scopedProofVerified');
  requireValue(!proofRevision || [8, 9].includes(containerSchema), 'Scoped proof requires publication schema 8');
  requireValue(value.channel === 'development' && value.releaseBinding === 'not-established' && value.approval.status === 'pending', 'Pre-release evidence cannot claim a release binding or approval');
  const legacyBases = 'historical development-build scenarios and local-contract assessments';
  if (native) requireValue(value.build === `${value.version}; native prerelease evidence; original observation builds retained; not release verification`, 'Invalid native build scope');
  if (!native && agentRevision) requireValue(value.build === `${value.version}; scoped pre-release agent observations and retained historical evidence; tested versions are recorded per assessment; no final release certification`, 'Agent projection cannot invent aggregate build');
  if (!native && !proofRevision && !agentRevision) requireValue(value.build === value.version + '; project pre-release baseline: ' + legacyBases + '; not a released ' + value.version + ' artifact; release unverified', 'Project baseline cannot invent an aggregate tested build');
  strings(value.omittedCapabilities); unique(value.omittedCapabilities);
  requireValue(value.omittedCapabilities.every(x => id.test(x) && !value.capabilities.some(c => c.id === x)), 'Invalid omitted capability');
  instant(value.sourceCommittedAt);
  requireValue(value.sourceCommittedAt <= value.generatedAt, 'Draft cannot predate its evidence corpus');
  requireValue(Array.isArray(value.testedBuilds) && (proofRevision || agentProjection || value.testedBuilds.length > 0) && value.testedBuilds.length <= 500 && value.testedBuilds.every(b => typeof b === 'string' && (devBuild.test(b) || native && /^build-fingerprint@[a-f0-9]{64}$/.test(b))), 'Invalid tested builds');
  unique(value.testedBuilds);
  value.capabilities.forEach(cap => prereleaseCapability(cap, value, proofRevision, agentProjection));
  strings(value.deferredCapabilities); unique(value.deferredCapabilities);
  requireValue(value.deferredCapabilities.every(cid => value.capabilities.some(c => c.id === cid && c.status === 'not-yet-verified')), 'Deferred capability must remain an included unverified gap');
  const records = value.capabilities.flatMap(cap => cap.evidence);
  requireValue(value.testedBuilds.every(b => records.some(record => record.build === b)), 'Tested build has no evidence');
  // The window is derived, never authored: an old run cannot be presented as a newer one.
  const runs = records.map(record => record.runFinishedAt).sort();
  if (proofRevision && runs.length === 0) requireValue(value.evidenceWindow === null, 'Absent scenarios require a null evidence window');
  else {
    shape(value.evidenceWindow, ['earliestRunFinishedAt', 'latestRunFinishedAt']);
    requireValue((runs.length > 0 || agentProjection) && value.evidenceWindow.earliestRunFinishedAt === (runs[0] ?? null) && value.evidenceWindow.latestRunFinishedAt === (runs.at(-1) ?? null), 'Evidence window must match the recorded runs');
  }
  const assessments = value.capabilities.filter(cap => cap.assessment).map(cap => cap.assessment.assessedAt).sort();
  if (proofRevision && assessments.length === 0) requireValue(value.assessmentWindow === null, 'Absent assessments require a null assessment window');
  else {
    shape(value.assessmentWindow, ['earliestAssessedAt', 'latestAssessedAt']);
    requireValue((assessments.length > 0 || agentProjection) && value.assessmentWindow.earliestAssessedAt === (assessments[0] ?? null) && value.assessmentWindow.latestAssessedAt === (assessments.at(-1) ?? null), 'Assessment window must match accepted assessments');
  }
  if (proofRevision) {
    const proofs = value.capabilities.map(cap => cap.proof?.observedAt).filter(Boolean).sort(
      (a, b) => orderedObservationTime(a).localeCompare(orderedObservationTime(b)));
    if (proofs.length === 0) requireValue(value.proofWindow === null, 'Absent proofs require a null proof window');
    else {
      shape(value.proofWindow, ['earliestObservedAt', 'latestObservedAt']);
      requireValue(value.proofWindow.earliestObservedAt === proofs[0] && value.proofWindow.latestObservedAt === proofs.at(-1), 'Proof window must match the observed proofs');
    }
    const present = [
      ...(runs.length ? ['historical development-build scenarios'] : []),
      ...(assessments.length ? ['local-contract assessments'] : []),
      ...(proofs.length ? ['scoped proofs'] : []),
    ];
    const bases = present.length === 0 ? 'no qualifying evidence' : present.length === 1 ? present[0] : present.slice(0, -1).join(', ') + ' and ' + present.at(-1);
    if (!native) requireValue(value.build === value.version + '; project pre-release baseline: ' + bases + '; not a released ' + value.version + ' artifact; release unverified', 'Project baseline cannot invent an aggregate tested build');
  }
  const count = status => value.capabilities.filter(cap => cap.status === status).length;
  const countKeys = ['included', 'prereleaseVerified', 'scenarioVerified', 'developerAssessed', 'failedOrMixed', 'notYetVerified', 'releaseVerified', 'releaseFailed'];
  shape(value.counts, [...countKeys, ...(proofRevision ? ['scopedProofVerified'] : []), ...(agentRevision ? ['agentVerified'] : []), ...(carryRevision ? ['carriedVerified'] : [])]);
  if (agentProjection) requireValue((value.counts.carriedVerified ?? 0) === value.capabilities.filter(c => c.verificationBasis === 'historical-carry').length, 'Carry count mismatch');
  if (agentProjection) requireValue((value.counts.agentVerified ?? 0) === value.capabilities.filter(c => c.verificationBasis === 'agent-verification' && c.status === 'prerelease-verified').length, 'Agent count mismatch');

  requireValue(value.counts.included === value.capabilities.length && value.counts.prereleaseVerified === count('prerelease-verified') &&
    value.counts.scenarioVerified === value.capabilities.filter(c => c.status === 'prerelease-verified' && c.verificationBasis === 'historical-scenario').length &&
    value.counts.developerAssessed === value.capabilities.filter(c => c.verificationBasis === 'developer-assessment' && c.status === 'prerelease-verified').length &&
    (!proofRevision || value.counts.scopedProofVerified === value.capabilities.filter(c => c.status === 'prerelease-verified' && c.verificationBasis === 'value-stream').length) &&
    value.counts.prereleaseVerified === value.counts.scenarioVerified + value.counts.developerAssessed + (proofRevision ? value.counts.scopedProofVerified : 0) + (agentRevision ? value.counts.agentVerified : 0) + (carryRevision ? value.counts.carriedVerified : 0) &&
    value.counts.failedOrMixed === count('failed-or-mixed') && value.counts.notYetVerified === count('not-yet-verified') &&
    value.counts.releaseVerified === 0 && value.counts.releaseFailed === value.capabilities.filter(cap => cap.releaseStatus === 'failed').length, 'Counts must match the published capabilities');
}
function approval(value) {
  shape(value, ['status', 'approvedBy', 'approvedAt']);
  requireValue(['pending', 'approved'].includes(value.status), 'Invalid release approval status');
  if (value.status === 'approved') {
    text(value.approvedBy);
    requireValue(typeof value.approvedAt === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/.test(value.approvedAt) && Number.isFinite(Date.parse(value.approvedAt)), 'Approved release requires an approval timestamp');
  } else {
    requireValue(value.approvedBy === null && value.approvedAt === null, 'A pending release cannot name an approver');
  }
}
// Publication time and review PR come together. Only a kind with an explicit publication state
// may be a draft, and a draft names neither.
function publicationIdentity(value, stateful) {
  if (stateful) requireValue(['draft', 'published'].includes(value.publicationState), 'Invalid publication state');
  if (stateful && value.publicationState === 'draft') {
    requireValue(value.publishedAt === null && value.reviewReference === null, 'Draft cannot invent publication or review identity');
    return;
  }
  instant(value.publishedAt);
  // Only the pre-release kind carries a generation time (its shape was checked first).
  if (Object.hasOwn(value, 'generatedAt')) requireValue(value.generatedAt <= value.publishedAt, 'Publication predates generation');
  requireValue(typeof value.reviewReference === 'string' && /^https:\/\/github\.com\/kamiwaza-internal\/capability-documentation\/pull\/[1-9]\d*$/.test(value.reviewReference), 'Public review PR reference required');
}
// Tested build: scenario evidence on one release-identified build, in the schema-1 capability
// shape and under its rules. Text is published only when curated; without it all four text
// fields are empty together, as for pre-release evidence.
const passing = record => ['passed', 'passed_with_notes'].includes(record.outcome);
// The status must follow from the records on the row (`verified` is checked by `capability`).
const TESTED_EVIDENCE = {
  verified: () => true,
  partial: records => records.some(passing),
  failed: records => !records.some(passing) && records.some(record => record.outcome === 'failed'),
  untested: records => records.length === 0,
};
function testedCapability(cap, build) {
  if (cap?.title === null) {
    // Never verified on the id alone: a verified claim needs its curated title and summary.
    requireValue(cap.status !== 'verified', 'Verified requires a curated title and summary');
    requireValue(cap.summary === null && [cap.conditions, cap.limits].every(emptyList), 'Text requires a curated description');
    capability({...cap, title: cap.id, summary: cap.id}, build, false);
  } else capability(cap, build, false);
  requireValue(TESTED_EVIDENCE[cap.status](cap.evidence), 'Tested-build status contradicts its evidence: ' + cap.id);
}
// Run after `release` has checked the shape. No release binding exists for this kind, so its
// channel is development; a draft is not approved.
function testedRelease(value) {
  requireValue(value.channel === 'development', 'A tested build has no release binding: channel must be development');
  if (value.publicationState === 'draft') requireValue(value.approval.status === 'pending', 'A draft tested build cannot be approved');
}
// From container schema 5, a release without `baselineKind` is a tested build.
const testedReleases = releases => releases.filter(value => value.baselineKind === undefined).forEach(testedRelease);
// `container` is true from container schema 5, the first level that admits a tested-build release
// beside the schema-2 kinds. It has no `baselineKind` and carries an explicit `publicationState`.
function release(value, schema, container = false, options = {}) {
  const containerSchema = typeof options === 'number' ? options : options.containerSchema ?? schema;
  const agentProjection = typeof options === 'number' ? false : options.agentProjection ?? false;
  const keys = ['id', 'version', 'channel', 'approval', 'build', 'sourceRevision', 'publicationRevision', 'publishedAt', 'reviewReference', 'capabilities'];
  const prerelease = schema >= 2 && value?.baselineKind === 'prerelease-evidence';
  requireValue(prerelease || schema < 3, 'Schema 3 carries pre-release evidence only');
  const tested = container && value?.baselineKind === undefined;
  const sourceOnly = schema === 2 && !prerelease && !tested;
  const baseline = [...keys, 'baselineKind', 'releaseBinding', 'omittedCapabilities'];
  const proofRevision = prerelease && Object.hasOwn(value.counts ?? {}, 'scopedProofVerified');
  const prereleaseKeys = [...baseline, 'sourceCommittedAt', 'testedBuilds', 'evidenceWindow', 'counts', 'publicationState', 'generatedAt', 'assessmentWindow', 'deferredCapabilities'];
  const expectedKeys = prerelease ? proofRevision ? [...prereleaseKeys, 'proofWindow'] : prereleaseKeys : sourceOnly ? baseline : tested ? [...keys, 'publicationState'] : keys;
  shape(value, containerSchema === 9 && Object.hasOwn(value, 'recipeInventory') ? [...expectedKeys, 'recipeInventory'] : expectedKeys);
  if (containerSchema === 9 && Object.hasOwn(value, 'recipeInventory')) nativeRecipes(value);
  if (sourceOnly) {
    requireValue(value.baselineKind === 'source-declaration' && value.channel === 'development' && value.releaseBinding === 'not-established', 'Source baseline cannot claim released-build binding');
    strings(value.omittedCapabilities); unique(value.omittedCapabilities);
    requireValue(value.omittedCapabilities.every(x => id.test(x) && !value.capabilities.some(c => c.id === x)), 'Invalid omitted capability');
  }
  requireValue(typeof value.id === 'string' && id.test(value.id), 'Invalid release identifier');
  text(value.id);
  requireValue(typeof value.version === 'string' && /^\d+\.\d+\.\d+(?:-[a-z0-9.-]+)?$/.test(value.version), 'Invalid version');
  requireValue(['development', 'released'].includes(value.channel), 'Invalid release channel');
  approval(value.approval);
  text(value.build);
  requireValue(value.build === value.version || value.build.startsWith(value.version + '; '), 'Build must identify the selected version');
  requireValue(typeof value.sourceRevision === 'string' && sha.test(value.sourceRevision), 'Source must be a full commit');
  requireValue(Number.isSafeInteger(value.publicationRevision) && value.publicationRevision > 0, 'Invalid publication revision');
  if (prerelease) instant(value.generatedAt);
  publicationIdentity(value, prerelease || tested);
  requireValue(Array.isArray(value.capabilities) && value.capabilities.length > 0 && value.capabilities.length <= 2000, 'Release must contain approved capabilities');
  if (prerelease) prereleaseRelease(value, containerSchema, agentProjection);
  else value.capabilities.forEach(cap => tested ? testedCapability(cap, value.build) : capability(cap, value.build, sourceOnly));
  unique(value.capabilities.map(cap => cap.id));
}
// Strict allowlist: aggregate scoped observations never alter canonical lifecycle verdicts.
// No private prose, scenario identities, raw packets, locations or execution receipts.
function count(value) { requireValue(Number.isSafeInteger(value) && value >= 0 && value <= 100000, 'Invalid observation count'); }
function identifier(value) { requireValue(typeof value === 'string' && id.test(value), 'Invalid observation identifier'); text(value); }
function observationInstant(value) {
  requireValue(typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,6})?Z$/.test(value), 'Invalid observation timestamp');
  const normalized = value.replace(/(?:\.\d+)?Z$/, 'Z');
  requireValue(Number.isFinite(Date.parse(value)) && new Date(normalized).toISOString() === normalized.replace('Z', '.000Z'), 'Invalid observation timestamp');
  requireValue(Date.parse(value) <= Date.now(), 'Future observation timestamp');
}
const orderedObservationTime = value => value.replace(/(?:\.(\d+))?Z$/, (_, fraction = '') => '.' + fraction.padEnd(6, '0') + 'Z');
// Approved observed IDs outside the included historical baseline; no new free-form IDs.
const outsideObservationIds = new Set([
  'context.workroom-document-search', 'workrooms.admin-oversight',
  'workrooms.archive-and-delete', 'workrooms.create', 'workrooms.export-bundle',
  'workrooms.membership-and-roles', 'workrooms.org-decommission', 'workrooms.session-scoping',
]);
function scopedObservations(value, releases) {
  shape(value, ['id', 'basis', 'sourceKitRevision', 'sourceCommittedAt', 'packetGeneratedAt', 'generatedAt', 'evidenceWindow', 'sdkExecutionWindow', 'target', 'baselineId', 'counts', 'sharedScenarioMappings', 'capabilities']);
  identifier(value.id);
  requireValue(value.basis === 'scoped-runtime-observations', 'Invalid observation basis');
  requireValue(typeof value.sourceKitRevision === 'string' && sha.test(value.sourceKitRevision), 'Observation source must be a full commit');
  [value.sourceCommittedAt, value.packetGeneratedAt, value.generatedAt].forEach(observationInstant);
  shape(value.evidenceWindow, ['earliestStartedAt', 'latestFinishedAt']);
  observationInstant(value.evidenceWindow.earliestStartedAt); observationInstant(value.evidenceWindow.latestFinishedAt);
  shape(value.sdkExecutionWindow, ['earliestStartedAt', 'latestFinishedAt']);
  observationInstant(value.sdkExecutionWindow.earliestStartedAt); observationInstant(value.sdkExecutionWindow.latestFinishedAt);
  const timeline = [value.evidenceWindow.earliestStartedAt, value.evidenceWindow.latestFinishedAt, value.packetGeneratedAt, value.sourceCommittedAt, value.generatedAt].map(orderedObservationTime);
  requireValue(timeline.every((time, index) => index === 0 || timeline[index - 1] <= time), 'Observation dates out of order');
  requireValue(orderedObservationTime(value.sdkExecutionWindow.earliestStartedAt) <= orderedObservationTime(value.evidenceWindow.earliestStartedAt) &&
    orderedObservationTime(value.evidenceWindow.latestFinishedAt) <= orderedObservationTime(value.sdkExecutionWindow.latestFinishedAt) &&
    orderedObservationTime(value.sdkExecutionWindow.latestFinishedAt) <= orderedObservationTime(value.packetGeneratedAt), 'SDK phase dates out of order');
  shape(value.target, ['version', 'environment', 'sourceRevision', 'sourceBinding', 'releaseBinding']);
  requireValue(typeof value.target.version === 'string' && /^\d+\.\d+\.\d+$/.test(value.target.version) &&
    value.target.environment === 'local' && value.target.releaseBinding === 'not-established', 'Invalid scoped target or release claim');
  requireValue((value.target.sourceBinding === 'not-established' && value.target.sourceRevision === null) ||
    (value.target.sourceBinding === 'observed-source-only' && typeof value.target.sourceRevision === 'string' && sha.test(value.target.sourceRevision)), 'Invalid observed target source binding');
  const baseline = releases.find(r => r.id === value.baselineId && r.baselineKind === 'prerelease-evidence');
  requireValue(Boolean(baseline), 'Observation baseline missing');
  requireValue(Array.isArray(value.capabilities) && value.capabilities.length > 0 && value.capabilities.length <= 2000, 'Invalid observed capabilities');
  const byId = new Map(baseline.capabilities.map(cap => [cap.id, cap]));
  for (const cap of value.capabilities) {
    shape(cap, ['id', 'inIncludedBaseline', 'baselineStatus', 'passedScenarios', 'passedWithNotesScenarios', 'failedScenarios']);
    identifier(cap.id);
    requireValue(byId.has(cap.id) || outsideObservationIds.has(cap.id), 'Unapproved public observation identifier');
    requireValue(typeof cap.inIncludedBaseline === 'boolean' && cap.inIncludedBaseline === byId.has(cap.id), 'Observation baseline membership mismatch');
    requireValue(cap.baselineStatus === (byId.get(cap.id)?.status ?? null), 'Observation cannot relabel canonical baseline');
    [cap.passedScenarios, cap.passedWithNotesScenarios, cap.failedScenarios].forEach(count);
    requireValue(cap.passedScenarios + cap.passedWithNotesScenarios + cap.failedScenarios > 0, 'Observed capability requires a scenario');
  }
  unique(value.capabilities.map(cap => cap.id));
  shape(value.counts, ['catalog', 'observedCapabilities', 'successfulCapabilities', 'capabilitiesWithFailures', 'inIncludedBaseline', 'outsideIncludedBaseline', 'passedScenarios', 'passedWithNotesScenarios', 'failedScenarios', 'sharedScenarioAssignments', 'wholeCapabilityPromotions', 'releaseVerified']);
  Object.values(value.counts).forEach(count);
  const c = value.counts;
  const rows = value.capabilities;
  requireValue(c.catalog >= rows.length && c.catalog <= 2000 && c.observedCapabilities === rows.length &&
    c.successfulCapabilities === rows.filter(row => row.failedScenarios === 0).length &&
    c.capabilitiesWithFailures === rows.filter(row => row.failedScenarios > 0).length &&
    c.inIncludedBaseline === rows.filter(row => row.inIncludedBaseline).length &&
    c.outsideIncludedBaseline === rows.filter(row => !row.inIncludedBaseline).length, 'Observation scope counts mismatch');
  // Scenario-to-capability mapping is many-to-many. Only already-public capability
  // IDs and typed outcomes describe overlap; private scenario IDs are never exported.
  requireValue(Array.isArray(value.sharedScenarioMappings) && value.sharedScenarioMappings.length <= 1000, 'Invalid shared scenario mappings');
  const outcomeKey = {passed: 'passedScenarios', passed_with_notes: 'passedWithNotesScenarios', failed: 'failedScenarios'};
  const overlap = {passedScenarios: 0, passedWithNotesScenarios: 0, failedScenarios: 0};
  const usage = new Map();
  const identities = [];
  const observed = new Map(rows.map(row => [row.id, row]));
  for (const mapping of value.sharedScenarioMappings) {
    shape(mapping, ['outcome', 'capabilityIds']);
    requireValue(Object.hasOwn(outcomeKey, mapping.outcome), 'Invalid shared scenario outcome');
    requireValue(Array.isArray(mapping.capabilityIds) && mapping.capabilityIds.length >= 2 && mapping.capabilityIds.length <= rows.length, 'Invalid shared scenario capabilities');
    unique(mapping.capabilityIds);
    const key = outcomeKey[mapping.outcome];
    for (const capabilityId of mapping.capabilityIds) {
      requireValue(typeof capabilityId === 'string' && observed.has(capabilityId), 'Shared scenario references unobserved capability');
      const usageId = key + ':' + capabilityId;
      const used = (usage.get(usageId) ?? 0) + 1;
      usage.set(usageId, used);
      requireValue(used <= observed.get(capabilityId)[key], 'Shared scenario exceeds capability outcome count');
    }
    identities.push(mapping.outcome + ':' + [...mapping.capabilityIds].sort().join(','));
    overlap[key] += mapping.capabilityIds.length - 1;
  }
  unique(identities);
  for (const key of Object.values(outcomeKey)) {
    requireValue(c[key] === rows.reduce((total, row) => total + row[key], 0) - overlap[key], 'Distinct scenario counts mismatch');
  }
  requireValue(Object.values(overlap).reduce((sum, value) => sum + value, 0) === c.sharedScenarioAssignments, 'Shared scenario assignment count mismatch');
  requireValue(c.wholeCapabilityPromotions === 0 && c.releaseVerified === 0, 'Scoped observations cannot promote whole capabilities or release credit');
}
// Canonical release stamps carry scoped credit unless the Kit supplies a bound whole-claim review.
// This validates a curated projection; upstream replay and human identity stay under review.
function hash(value) { requireValue(typeof value === 'string' && /^[a-f0-9]{64}$/.test(value), 'Invalid SHA256'); }
function publicText(value) {
  text(value);
  const normalized = value.replaceAll('\\/', '/').replace(/\\u002f/gi, '/').replace(/&#(?:47|x2f);/gi, '/');
  requireValue(!/https?:|\/(?:home|Users|tmp|etc|var|root)\/|[a-z]:\\+(?:Users|Temp)\\+|PRIVATE|CANARY|KAMIWAZA_|\.env\b|Bearer\s|password|(?:access[_-]?token|session[_-]?id|api[_-]?key|secret|token)['"]?\s*[:=]|localhost|\b\d{1,3}(?:\.\d{1,3}){3}\b/i.test(normalized), 'Private release content forbidden');
}
function publicStrings(values) { strings(values); values.forEach(publicText); }
export function releaseSnapshotDigest(snapshot) {
  const {approval: ignored, ...body} = snapshot;
  return createHash('sha256').update(JSON.stringify(body)).digest('hex');
}
// Operation counts and not-stamped reasons are optional per snapshot and all-or-nothing within
// one: its counts declare them, and then every row carries exactly the fields it is due. An
// included row counts its operations; only an included, not-stamped row gives a reason.
const notStampedReasons = ['untested', 'skipped', 'partial', 'incomplete'];
function operationFields(cap) {
  if (cap?.disposition !== 'included') return [];
  shape(cap.operations, ['named', 'verified']);
  const {named, verified} = cap.operations;
  requireValue([named, verified].every(Number.isSafeInteger) && 0 <= verified && verified <= named, 'Invalid operation counts');
  if (cap.status === 'release-stamped') requireValue(verified === named, 'Stamped capability must verify every named operation');
  if (cap.status !== 'not-stamped') return ['operations'];
  requireValue(notStampedReasons.includes(cap.notStampedReason), 'Invalid not-stamped reason');
  return ['operations', 'notStampedReason'];
}
function operationCounts(included) {
  const sum = key => included.reduce((total, cap) => total + cap.operations[key], 0);
  return {operationsNamed: sum('named'), operationsVerified: sum('verified'),
    ...Object.fromEntries(notStampedReasons.map(reason => [reason, included.filter(cap => cap.notStampedReason === reason).length]))};
}
function wholeClaimReview(review, cap, generatedAt) {
  shape(review, ['id', 'stampId', 'contractSha256', 'kitRevision', 'chartArchiveDigest', 'reviewedAt', 'operations']);
  [review.id, review.stampId, review.contractSha256].forEach(hash);
  requireValue(review.stampId === cap.stamp.id && typeof review.kitRevision === 'string' && sha.test(review.kitRevision), 'Whole-claim source or stamp binding mismatch');
  requireValue(typeof review.chartArchiveDigest === 'string' &&
    /^sha256:[a-f0-9]{64}$/.test(review.chartArchiveDigest), 'Invalid reviewed chart archive digest');
  observationInstant(review.reviewedAt);
  requireValue(orderedObservationTime(cap.stamp.finishedAt) <= orderedObservationTime(review.reviewedAt) &&
    orderedObservationTime(review.reviewedAt) <= orderedObservationTime(generatedAt), 'Whole-claim review outside its replay and publication window');
  publicStrings(review.operations);
  requireValue(review.operations.length > 0, 'Whole-claim review needs documented operations');
  unique(review.operations);
}
function releaseRecipeVerifications(snapshot) {
  const rows = snapshot.recipeVerifications;
  requireValue(Array.isArray(rows) && rows.length > 0 && rows.length <= 500, 'Invalid recipe verifications');
  requireValue(typeof snapshot.chartArchiveDigest === 'string' &&
    /^sha256:[a-f0-9]{64}$/.test(snapshot.chartArchiveDigest), 'Recipe verification requires the release chart archive digest');
  requireValue(snapshot.capabilities.every(row => !row.wholeClaimReview ||
    row.wholeClaimReview.chartArchiveDigest === snapshot.chartArchiveDigest), 'Recipe and capability chart archives differ');
  for (const row of rows) {
    shape(row, ['id', 'revision', 'recipeSha256', 'title', 'scope', 'limits', 'status', 'wholeClaim', 'basis',
      'startedAt', 'finishedAt', 'evidenceSha256', 'kitCommit']);
    requireValue(typeof row.id === 'string' && /^[a-zA-Z0-9-]+:[a-zA-Z0-9.-]+:[a-zA-Z0-9.-]+$/.test(row.id)
      && row.id.length <= 180, 'Invalid release recipe ID');
    requireValue(Number.isSafeInteger(row.revision) && row.revision > 0, 'Invalid recipe revision');
    requireValue(row.status === 'release-verified' && row.wholeClaim === true &&
      row.basis === 'complete-release-recipe-replay', 'Full recipe replay required');
    hash(row.recipeSha256); hash(row.evidenceSha256);
    requireValue(typeof row.kitCommit === 'string' && sha.test(row.kitCommit), 'Recipe verification requires a pinned Kit commit');
    publicText(row.title); publicText(row.scope); publicStrings(row.limits);
    [row.startedAt, row.finishedAt].forEach(observationInstant);
    const {earliestStartedAt, latestFinishedAt} = snapshot.evidenceWindow;
    requireValue(orderedObservationTime(earliestStartedAt) <= orderedObservationTime(row.startedAt) &&
      orderedObservationTime(row.startedAt) <= orderedObservationTime(row.finishedAt) &&
      orderedObservationTime(row.finishedAt) <= orderedObservationTime(latestFinishedAt), 'Recipe replay outside evidence window');
  }
  unique(rows.map(row => row.id));
}

function valueStreamVerification(result) {
  shape(result, ['kitCommit', 'ledgerSha256', 'counts', 'passed']);
  hash(result.ledgerSha256);
  requireValue(typeof result.kitCommit === 'string' && sha.test(result.kitCommit), 'Value-stream results require a pinned Kit commit');
  const {counts, passed} = result;
  const states = ['passed', 'failed', 'incomplete', 'not_run', 'undefined'];
  shape(counts, ['parents', ...states]);
  requireValue(Object.values(counts).every(value => Number.isSafeInteger(value) && value >= 0)
    && counts.parents === states.reduce((sum, state) => sum + counts[state], 0), 'Invalid value-stream totals');
  requireValue(Array.isArray(passed) && passed.length === counts.passed, 'Passing stream totals disagree');
  for (const row of passed) {
    shape(row, ['id', 'title']);
    publicText(row.id); publicText(row.title);
  }
  unique(passed.map(row => row.id));
}

function releasedSnapshot(value) {
  const recipeFields = Object.hasOwn(value ?? {}, 'recipeVerifications') ? ['chartArchiveDigest', 'recipeVerifications'] : [];
  const streamFields = Object.hasOwn(value ?? {}, 'valueStreamVerification') ? ['valueStreamVerification'] : [];
  shape(value, ['id', 'version', 'basis', 'source', 'manifestId', 'images', 'evidenceWindow', 'generatedAt', 'publicationRevision', 'publishedAt', 'reviewReference', 'capabilities', 'counts', 'approval', ...recipeFields, ...streamFields]);
  if (streamFields.length) {
    requireValue(recipeFields.length > 0, 'Published stream verdicts require recipe verification results');
    valueStreamVerification(value.valueStreamVerification);
  }
  identifier(value.id);
  requireValue(typeof value.version === 'string' && /^\d+\.\d+\.\d+$/.test(value.version), 'Invalid release version');
  requireValue(value.basis === 'canonical-release-replay', 'Canonical replay required');
  shape(value.source, ['ref', 'sourceRevision']);
  requireValue([`v${value.version}`, `refs/tags/v${value.version}`, `release/${value.version}`].includes(value.source.ref) && sha.test(value.source.sourceRevision), 'Exact intended release source required');
  hash(value.manifestId);
  requireValue(Array.isArray(value.images) && value.images.length >= 2 && value.images.length <= 100, 'Qualified image identities required');
  for (const image of value.images) {
    shape(image, ['component', 'digest']); identifier(image.component);
    requireValue(typeof image.digest === 'string' && /^sha256:[a-f0-9]{64}$/.test(image.digest), 'Invalid image digest');
  }
  unique(value.images.map(image => image.component));
  requireValue(['core', 'frontend'].every(component => value.images.some(image => image.component === component)), 'Core and frontend image identities required');
  shape(value.evidenceWindow, ['earliestStartedAt', 'latestFinishedAt']);
  const window = value.evidenceWindow;
  [window.earliestStartedAt, window.latestFinishedAt, value.generatedAt, value.publishedAt].forEach(observationInstant);
  // The shared review PR can open before a later snapshot and its evidence exist.
  requireValue(orderedObservationTime(window.earliestStartedAt) <= orderedObservationTime(window.latestFinishedAt) &&
    orderedObservationTime(window.latestFinishedAt) <= orderedObservationTime(value.generatedAt), 'Release dates out of order');
  requireValue(Number.isSafeInteger(value.publicationRevision) && value.publicationRevision > 0, 'Invalid publication revision');
  requireValue(typeof value.reviewReference === 'string' && /^https:\/\/github\.com\/kamiwaza-internal\/capability-documentation\/pull\/[1-9]\d*$/.test(value.reviewReference), 'Public review PR reference required');
  requireValue(Array.isArray(value.capabilities) && value.capabilities.length > 0 && value.capabilities.length <= 2000, 'Full release inventory required');
  const withOperations = Object.hasOwn(value.counts ?? {}, 'operationsNamed');
  for (const cap of value.capabilities) {
    requireValue(cap?.wholeClaim === false || cap?.wholeClaim === true && Object.hasOwn(cap, 'wholeClaimReview'),
      'Scoped release stamps cannot promote whole capabilities without a bound review');
    shape(cap, ['id', 'distribution', 'disposition', 'status', 'wholeClaim', 'scope', 'assumptions', 'limits', 'stamp', 'failures', ...(cap.wholeClaim === true ? ['wholeClaimReview'] : []), ...(withOperations ? operationFields(cap) : [])]);
    identifier(cap.id);
    requireValue(cap.distribution === 'public', 'Only approved public projections can be rendered');
    requireValue(['included', 'excluded', 'deferred', 'other-owner'].includes(cap.disposition), 'Invalid release inventory disposition');
    requireValue(['release-stamped', 'failed', 'not-stamped'].includes(cap.status), 'Invalid release stamp status');
    if (cap.wholeClaim) requireValue(cap.status === 'release-stamped' && withOperations && cap.operations?.verified > 0,
      'Whole-claim review requires a clean release stamp and tested operations');
    publicText(cap.scope); publicStrings(cap.assumptions); publicStrings(cap.limits);
    requireValue(Array.isArray(cap.failures) && cap.failures.length <= 100, 'Invalid release failures');
    for (const failure of cap.failures) {
      shape(failure, ['finishedAt', 'summary', 'resolvedByStampId']);
      observationInstant(failure.finishedAt); publicText(failure.summary);
      requireValue(orderedObservationTime(failure.finishedAt) <= orderedObservationTime(value.generatedAt), 'Release failure postdates snapshot');
      if (failure.resolvedByStampId !== null) hash(failure.resolvedByStampId);
    }
    const unresolved = cap.failures.filter(failure => failure.resolvedByStampId === null);
    if (cap.status === 'release-stamped') {
      requireValue(cap.disposition === 'included' && cap.stamp !== null && unresolved.length === 0, 'Only clean included replay may be stamped');
      const stamp = cap.stamp;
      shape(stamp, ['id', 'basis', 'targetRelease', 'capability', 'manifestId', 'releaseSource', 'finishedAt']);
      hash(stamp.id);
      requireValue(stamp.basis === 'fresh-release-replay' && stamp.targetRelease === value.version && stamp.capability === cap.id && stamp.manifestId === value.manifestId, 'Release stamp binding mismatch');
      shape(stamp.releaseSource, ['ref', 'sourceRevision']);
      requireValue(stamp.releaseSource.ref === value.source.ref && stamp.releaseSource.sourceRevision === value.source.sourceRevision, 'Release stamp source mismatch');
      observationInstant(stamp.finishedAt);
      requireValue(orderedObservationTime(window.earliestStartedAt) <= orderedObservationTime(stamp.finishedAt) && orderedObservationTime(stamp.finishedAt) <= orderedObservationTime(window.latestFinishedAt), 'Stamp outside fresh replay window');
      requireValue(cap.failures.every(failure => failure.resolvedByStampId === stamp.id && orderedObservationTime(failure.finishedAt) < orderedObservationTime(stamp.finishedAt)), 'Historical failure requires its corrective replay');
      if (cap.wholeClaim) wholeClaimReview(cap.wholeClaimReview, cap, value.generatedAt);
    } else {
      requireValue(cap.stamp === null && cap.failures.every(failure => failure.resolvedByStampId === null), 'Unstamped capability cannot supply a stamp or failure resolution');
      if (cap.disposition === 'included') requireValue((cap.status === 'failed') === (unresolved.length > 0), 'Failed status must retain unresolved failure');
      if (cap.disposition !== 'included') requireValue(cap.status === 'not-stamped', 'Excluded/deferred/other-owner is not a verification verdict');
    }
  }
  unique(value.capabilities.map(cap => cap.id));
  unique(value.capabilities.filter(cap => cap.stamp).map(cap => cap.stamp.id));
  shape(value.counts, ['catalog', 'included', 'excluded', 'deferred', 'otherOwner', 'releaseStamped', 'failed', 'notStamped', 'wholeCapabilityPromotions', ...(withOperations ? ['operationsNamed', 'operationsVerified', ...notStampedReasons] : [])]);
  const rows = value.capabilities;
  const dispositionCount = disposition => rows.filter(cap => cap.disposition === disposition).length;
  const statusCount = status => rows.filter(cap => cap.disposition === 'included' && cap.status === status).length;
  const derived = {catalog: rows.length, included: dispositionCount('included'), excluded: dispositionCount('excluded'), deferred: dispositionCount('deferred'), otherOwner: dispositionCount('other-owner'), releaseStamped: statusCount('release-stamped'), failed: statusCount('failed'), notStamped: statusCount('not-stamped'), wholeCapabilityPromotions: rows.filter(cap => cap.wholeClaim).length};
  if (withOperations) Object.assign(derived, operationCounts(rows.filter(cap => cap.disposition === 'included')));
  requireValue(Object.entries(derived).every(([key, number]) => value.counts[key] === number), 'Release counts must match full inventory');
  shape(value.approval, ['status', 'scope', 'approvedBy', 'approvedAt', 'snapshotSha256']);
  if (recipeFields.length) releaseRecipeVerifications(value);
  const decision = value.approval;
  requireValue(decision.scope === 'full-inventory' && ['pending', 'approved'].includes(decision.status), 'Full inventory release decision required');
  if (decision.status === 'approved') {
    publicText(decision.approvedBy); observationInstant(decision.approvedAt); hash(decision.snapshotSha256);
    requireValue(decision.snapshotSha256 === releaseSnapshotDigest(value), 'Release approval snapshot binding mismatch');
    requireValue(orderedObservationTime(value.generatedAt) <= orderedObservationTime(decision.approvedAt), 'Release approval predates snapshot');
    requireValue(derived.releaseStamped > 0, 'Release approval requires genuine scoped stamps');
  } else requireValue(decision.approvedBy === null && decision.approvedAt === null && decision.snapshotSha256 === null, 'Pending decision cannot invent human approval');
}
// A bundle-only level: exactly one tested build, validated as it is inside a container schema 5
// or 6 publication. It is never a publication container, so it carries no observations.
export const TESTED_BUNDLE_SCHEMA = 7;
function testedBundle(input) {
  shape(input, ['schema', 'releases']);
  requireValue(Array.isArray(input.releases) && input.releases.length === 1, 'A tested-build bundle holds exactly one release');
  requireValue(input.releases[0]?.baselineKind === undefined, 'A tested-build bundle holds a tested build only');
  release(input.releases[0], 2, true);
  testedReleases(input.releases);
  return input;
}
// Container schema 5 and 6: tested-build release checks, then the observations.
function containerParts(input) {
  testedReleases(input.releases);
  requireValue(Array.isArray(input.observations) && input.observations.length > 0 && input.observations.length <= 500, 'Invalid observations list');
  input.observations.forEach(value => scopedObservations(value, input.releases));
  unique(input.observations.map(value => value.id));
}
function releaseStampsOf(input) {
  requireValue(Array.isArray(input.releaseStamps) && input.releaseStamps.length > 0 && input.releaseStamps.length <= 500, 'Invalid release stamp snapshots');
  input.releaseStamps.forEach(releasedSnapshot);
  unique(input.releaseStamps.map(value => value.id));
  unique([...input.releases, ...input.observations, ...input.releaseStamps].map(value => value.id));
}
const CONTAINER_KEYS = {5: ['schema', 'releases', 'observations'], 6: ['schema', 'releases', 'observations', 'releaseStamps'], 8: ['schema', 'releases', 'observations', 'releaseStamps'], 9: ['schema', 'releases', 'observations', 'releaseStamps']};
function proofBundle(input) {
  shape(input, ['schema', 'releases']);
  requireValue(Array.isArray(input.releases) && input.releases.length === 1, 'A scoped proof bundle holds exactly one release');
  const item = input.releases[0];
  requireValue(item?.baselineKind === 'prerelease-evidence' && Object.hasOwn(item.counts ?? {}, 'scopedProofVerified'), 'A scoped proof bundle needs a proof revision');
  release(item, 2, true, 8);
  return input;
}
export function validatePublication(input) {
  if (input?.schema === TESTED_BUNDLE_SCHEMA) return testedBundle(input);
  if (input?.schema === 9 && !Object.hasOwn(input, 'releaseStamps')) {
    shape(input, ['schema', 'releases']);
    requireValue(input.releases.length === 1, 'A native bundle holds one release');
    validateNativeCycleRelease(input.releases[0]);
    return input;
  }
  if (input?.schema === 8 && !Object.hasOwn(input, 'releaseStamps')) return proofBundle(input);
  shape(input, CONTAINER_KEYS[input?.schema] ?? ['schema', 'releases']);
  requireValue([1, 2, 3, 4, 5, 6, 8, 9].includes(input.schema), 'Unsupported publication schema');
  requireValue(Array.isArray(input.releases) && input.releases.length <= 500, 'Invalid releases list');
  const container = input.schema >= 5;
  input.releases.forEach(value => release(value, container ? 2 : input.schema, container, input.schema));
  unique(input.releases.map(r => r.id));
  if (container) containerParts(input);
  if ([6, 8, 9].includes(input.schema)) releaseStampsOf(input);
  return input;
}

// The caller separately pins the bytes, reviewed Kit source and target version.
export function validateFreshAgentRelease(value) {
  requireValue(value?.baselineKind === 'prerelease-evidence' && value.publicationState === 'draft', 'Expected native prerelease draft');
  requireValue(!Object.hasOwn(value.counts ?? {}, 'scopedProofVerified'), 'Value-stream projection is not accepted here');
  release(value, 4, false, {containerSchema:4, agentProjection:true});
  return value;
}


function nativeRecipes(release) {
  requireValue(Array.isArray(release.recipeInventory), 'Native recipe inventory required');
  unique(release.recipeInventory.map(recipe => recipe.id));
  const known = new Set(release.capabilities.map(cap => cap.id));
  for (const recipe of release.recipeInventory) {
    shape(recipe, ['id', 'title', 'definitionRevision', 'sourceVersion', 'orderedStepCount', 'definitionSha256', 'capabilityIds', 'reviewedVerifies', 'scopedSdkProof', 'gaps']);
    hash(recipe.definitionSha256);
    requireValue(/^[A-Za-z0-9][A-Za-z0-9:._-]{0,119}$/.test(recipe.id), 'Invalid native recipe identifier');
    publicText(recipe.id); publicText(recipe.title); publicText(recipe.sourceVersion);
    requireValue(Number.isSafeInteger(recipe.definitionRevision) && recipe.definitionRevision > 0, 'Invalid recipe revision');
    requireValue(Number.isSafeInteger(recipe.orderedStepCount) && recipe.orderedStepCount >= 0, 'Invalid step count');
    for (const ids of [recipe.capabilityIds, recipe.reviewedVerifies]) {
      requireValue(Array.isArray(ids) && ids.every(cid => known.has(cid)), 'Recipe references an unknown capability'); unique(ids);
    }
    for (const cid of recipe.reviewedVerifies) {
      const proof = release.capabilities.find(cap => cap.id === cid)?.proof;
      requireValue(proof?.recipeId === recipe.id && proof.recipeSha256 === recipe.definitionSha256, 'Recipe claim must bind the exact definition');
      requireValue(proof.recipeRevision === recipe.definitionRevision, 'Recipe claim revision mismatch');
    }
    requireValue(recipe.scopedSdkProof === 'none' && emptyList(recipe.gaps), 'Recipe definition cannot grant proof');
  }
}

export function validateNativeCycleRelease(value) {
  requireValue(Array.isArray(value.recipeInventory), 'Native recipe inventory required');
  release(value, 2, true, {containerSchema:9, agentProjection:true});
  return value;
}


function observedRevisionValid(revision, native) {
  if (sha.test(revision)) return true;
  return native && revision === null;
}

function validEvidenceBuild(build, release, native) {
  if (!release.testedBuilds.includes(build)) return false;
  if (devBuild.test(build)) return true;
  return native && /^build-fingerprint@[a-f0-9]{64}$/.test(build);
}


const emptyList = value => Array.isArray(value) && value.length === 0;
