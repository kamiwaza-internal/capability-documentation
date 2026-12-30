import React from 'react';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import publication from '../../data/publication.json';
import releaseNotes from '../../data/release-notes.json';
import releaseStamps from '../../data/release-stamps-1.3.2.json';
import releaseCorpora from '../../data/release-corpora.json';
import {CHANGE_NOTE, changesSince, evidenceVersions, shortList, STATUS_KEY, replayOperations, replayStatusKey} from '../evidence.mjs';
import {salesKitPath} from '../sales-kit.mjs';
import usePublishedVerification from '../use-published-verification';
import {hasReadableVerificationReport, latestPublishedSnapshot, mergeVerificationReleases, verificationDownloadPath} from '../value-stream-snapshot.mjs';

function ReleaseVerificationCounts({release, snapshot, replay}) {
  const verification = snapshot?.valueStreamVerification ?? replay?.valueStreamVerification;
  if (!verification) return null;
  const {passed, parents} = verification.counts;
  const succeeded = snapshot ? snapshot.recipes.filter(recipe => recipe.releaseVerification).length
    : replay.recipeVerifications.length;
  const recipes = snapshot ? `${succeeded} of ${snapshot.recipes.length}` : succeeded;
  return <p><Link to={`/value-streams/?release=${encodeURIComponent(release)}`}>{passed} of {parents} value streams verified</Link> · {recipes} recipes succeeded</p>;
}

function ReleaseDownloads({entry, live}) {
  const {version} = entry;
  const snapshot = entry.snapshot ?? (hasReadableVerificationReport(live) ? live : null);
  const zip = snapshot ? verificationDownloadPath(snapshot) : salesKitPath(version) + '.zip';
  const report = ext => snapshot ? verificationDownloadPath(snapshot, ext) : salesKitPath(version) + '.' + ext;
  const title = snapshot ? 'Verification report' : 'Kamiwaza Capability Kit';
  return <div className="releaseFiles">
    <nav className="fileGroup" aria-label={'For agents, ' + version}>
      <span className="fileGroupLabel">For agents</span>
      <a href={zip} title={'Kamiwaza Capability Kit ' + version} download>Capability Kit ZIP</a>
    </nav>
    {live?.snapshotPath && !snapshot && <nav className="fileGroup verificationDownload" aria-label={'Capability Kit snapshot, ' + version}>
      <a href={verificationDownloadPath(live)} download>Capability Kit ZIP (snapshot)</a>
    </nav>}
    <nav className="fileGroup" aria-label={'For people, ' + version}>
      <span className="fileGroupLabel">For people</span>
      <a href={report('pdf')} title={title + ' PDF'} download>PDF</a>
      <a href={report('md')} title={title + ' Markdown'} download>MD</a>
      {releaseNotes[version] && <a href={`https://docs.kamiwaza.ai/${version}/release-notes`}>Release notes</a>}
    </nav>
  </div>;
}

function Changes({entry}) {
  const changes = changesSince(entry, publication, releaseStamps);
  if (!changes) return null;
  return <details className="releaseChanges">
    <summary>Evidence changes since {changes.since}</summary>
    <p>{CHANGE_NOTE}</p>
    <dl>{changes.lists.map(([label, names]) => <React.Fragment key={label}><dt>{label}: {names.length}</dt>{names.length > 0 && <dd>{shortList(names)}</dd>}</React.Fragment>)}</dl>
  </details>;
}

export default function Home() {
  const {siteConfig} = useDocusaurusContext();
  const {snapshot} = usePublishedVerification();
  const versions = evidenceVersions(publication, releaseStamps, releaseCorpora.corpora, siteConfig.customFields.currentVerification, siteConfig.customFields.releaseWork);
  const published = mergeVerificationReleases(siteConfig.customFields.verificationSnapshots ?? [], snapshot);
  const publishedByRelease = new Map(published.map(entry => [entry.release, entry]));
  const standalone = published.filter(entry => !versions.some(version => version.version === entry.release))
    .map(snapshot => ({version: snapshot.release, snapshot}));
  const cards = [...versions, ...standalone].sort((left, right) => right.version.localeCompare(left.version, 'en', {numeric: true}));
  const kinds = Array.from(new Set(versions.map(entry => entry.kind)));
  const currentReplays = new Map();
  for (const snapshot of publication.releaseStamps ?? []) {
    const previous = currentReplays.get(snapshot.version);
    if (!previous || previous.publicationRevision < snapshot.publicationRevision) currentReplays.set(snapshot.version, snapshot);
  }
  return <Layout description="Browse Kamiwaza value streams, recipes, and capability evidence by release.">
    <header className="kitHero"><div className="container">
      <p className="eyebrow">KAMIWAZA CAPABILITY KIT</p>
      <h1>Value-stream verification</h1>
    </div></header>
    <main className="container kitMain">
      <section aria-labelledby="releases">
        <h2 id="releases">Releases</h2>
        {cards.length === 0 ? <p>No releases are published yet. No verification is implied.</p> :
          <ul className="releaseList">
          {cards.map(entry => {
            if (entry.snapshot) return <li key={entry.version} className="releaseRow" data-verification-only="true"><div className="releaseText">
              <span className="releaseVersion">{entry.version}</span>
              <ReleaseVerificationCounts release={entry.version} snapshot={entry.snapshot}/>
            </div>
            <ReleaseDownloads entry={entry}/></li>;
            const replay = entry.corpus?.currentVerification ? null : entry.replay ?? currentReplays.get(entry.version);
            const bundled = replay && {release: entry.version, publishedAt: replay.publishedAt};
            const candidate = publishedByRelease.get(entry.version);
            const live = candidate && latestPublishedSnapshot(bundled, candidate) === candidate ? candidate : null;
            const mapped = live ?? (replay && siteConfig.customFields.dashboardReleases.find(row =>
              row.release === entry.version && row.recipeSnapshotId === replay.id));
            const showOriginal = hasReadableVerificationReport(live);
            const details = <>
              <details className="releaseChanges">
                <summary>{showOriginal ? 'Original Capability Kit and test coverage' : 'Capabilities demonstrated and test coverage'}</summary>
                {showOriginal && <p><a href={salesKitPath(entry.version) + '.zip'} download>Download the original Capability Kit (ZIP)</a></p>}
                {replay ? <>
                  <p>{entry.originalCorpus && 'Original tagged release · '}{replay.counts.wholeCapabilityPromotions ? 'Release verification' : 'Scoped build replay'}: {replayOperations(replay) ? `${replayOperations(replay).headline}. ${replayOperations(replay).breakdown}.` : `${replay.counts.releaseStamped} of ${replay.counts.included} included capabilities have scoped release stamps; ${replay.counts.failed} failed selections; ${replay.counts.notStamped} not stamped.`}</p>
                  <p>Human release sign-off: {replay.approval.status}. <Link to={`/catalog/#${replay.id}`}>View capability evidence</Link>.</p>
                </> : <><p>{entry.headline}</p><p>{entry.basis}</p></>}
              </details>
              <Changes entry={entry} />
            </>;
            return <li key={entry.version} className="releaseRow">
            <div className="releaseText">
              <span className="releaseVersion">{entry.version}</span>
              <ReleaseVerificationCounts release={entry.version} snapshot={mapped} replay={replay}/>
              {!showOriginal && details}
            </div>
            <ReleaseDownloads entry={entry} live={live}/>
            {showOriginal && details}
          </li>;})}</ul>}
        <p className="machineLinks">Each Kamiwaza Capability Kit includes offline instructions, source records, checksums and readable documents. Contents reflect the evidence available for that release. For tools: <a href="/evidence/index.json">evidence/index.json</a> · <a href="/releases/index.json">releases/index.json</a> · <a href="/llms.txt">llms.txt</a>.</p>
      </section>

      <section aria-labelledby="instructions" className="panel panelTint">
        <h2 id="instructions">Instructions</h2>
        <p><span className="betaBadge">Beta</span> Attach the release’s Kamiwaza Capability Kit ZIP from <a href="#releases">Releases</a> and ask your question. If your assistant cannot open a ZIP, extract it and provide the files together. Start with <code>AGENTS.md</code> and <code>SKILL.md</code>.</p>
        <p>Read the reports in <code>human-readable/</code> and the source records in <code>machine-readable/</code>. A mapped workflow can still be unverified. Keep the release, status and limits with any answer you share.</p>
        <details className="faq">
          <summary><span className="betaBadge">Dev only</span> Claude Code plugin</summary>
          <p>Add the plugin:</p>
          <pre><code>{'claude plugin marketplace add kamiwaza-internal/capability-documentation\nclaude plugin install capability-grounding@kamiwaza-capabilities'}</code></pre>
          <p>Then ask a question, or paste in an RFP:</p>
          <pre><code>/capability-grounding:capability-grounding Can Kamiwaza deploy and manage MCP tool servers for our agents?</code></pre>
        </details>
      </section>

      <section aria-labelledby="faqs" className="panel">
        <h2 id="faqs">FAQs</h2>
        <details className="faq">
          <summary>What do the statuses mean?</summary>
          <dl className="statusKey">{kinds.flatMap(kind => kind === 'release-replay' ? replayStatusKey(Array.from(currentReplays.values())) : STATUS_KEY[kind]).map(([label, meaning]) => <React.Fragment key={label}><dt>{label}</dt><dd>{meaning}</dd></React.Fragment>)}</dl>
        </details>
        <details className="faq">
          <summary>What counts as a capability?</summary>
          <p>A capability is one thing the platform does that a customer could ask about and that could be claimed or denied on its own, such as &ldquo;can we download models?&rdquo; as distinct from &ldquo;can we control where they run?&rdquo;. Two things are separate capabilities when one could be true while the other is false. Steps of a single flow, internal mechanisms and particular configurations are recorded inside a capability, not as capabilities of their own.</p>
        </details>
        <details className="faq">
          <summary>Does a missing capability mean Kamiwaza can&rsquo;t do it?</summary>
          <p>No. It means <strong>not established</strong>: the evidence cannot back the claim for that release. Only a source record explicitly ruling out the requested behavior establishes &ldquo;not supported&rdquo;. Inventory exclusion means outside this publication.</p>
        </details>
        <details className="faq">
          <summary>What are recipes and value streams?</summary>
          <p>A <strong>value stream</strong> is an end-to-end job a customer persona does with Kamiwaza. A <strong>recipe</strong> defines the steps and checks for that job. A successful run demonstrates the capabilities its checks cover on the tested build. Prerelease proof, release verification and human release approval are recorded separately.</p>
        </details>
        <details className="faq">
          <summary>How do I ask an AI assistant about a release?</summary>
          <p>Attach that release&rsquo;s Capability Kit to a new chat and ask. It includes published evidence, conditions, limits and known gaps. The ZIP also includes AGENTS.md for consistent answers and README.md listing its evidence documents and source records. The statuses are scoped to the named version.</p>
        </details>
      </section>
    </main>
  </Layout>;
}
