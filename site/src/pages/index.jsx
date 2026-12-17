import React from 'react';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import publication from '../../data/publication.json';
import releaseStamps from '../../data/release-stamps-1.3.2.json';
import releaseCorpora from '../../data/release-corpora.json';
import {CHANGE_NOTE, changesSince, evidenceVersions, shortList, STATUS_KEY, replayOperations, replayStatusKey} from '../evidence.mjs';
import {salesKitPath} from '../sales-kit.mjs';
import usePublishedVerification from '../use-published-verification';
import {latestPublishedSnapshot, mergeVerificationReleases, verificationKitPath} from '../value-stream-snapshot.mjs';

function ReleaseVerificationCounts({release, verification, recipes}) {
  if (!verification) return null;
  const {passed, parents} = verification.counts;
  return <p><Link to={`/value-streams/?release=${encodeURIComponent(release)}`}>{passed} of {parents} value streams verified</Link> · {recipes} recipes succeeded</p>;
}

function ReleaseDownloads({entry, live}) {
  const {version, snapshot, id} = entry;
  const base = id && '/reports/' + id + '/';
  const zip = base ? base + 'kit.zip' : snapshot ? verificationKitPath(snapshot.snapshotPath) : entry.path + '.zip';
  const report = ext => base ? base + 'results.' + ext : snapshot ? verificationKitPath(snapshot.snapshotPath, ext) : salesKitPath(version) + '.' + ext;
  const title = base || snapshot ? 'Verification report' : 'Complete Sales Dev Kit';
  return <div className="releaseFiles">
    <nav className="fileGroup" aria-label={'For agents, ' + version}>
      <span className="fileGroupLabel">For agents</span>
      <a href={zip} title={base || snapshot ? 'Verification kit' : 'All readable documents and machine-readable source records, in labeled folders'} download>ZIP</a>
    </nav>
    {live?.snapshotPath && <nav className="fileGroup verificationDownload" aria-label={'Verification kit, ' + version}>
      <a href={verificationKitPath(live.snapshotPath)} download>Verification ZIP</a>
    </nav>}
    <nav className="fileGroup" aria-label={'For people, ' + version}>
      <span className="fileGroupLabel">For people</span>
      <a href={report('pdf')} title={title + ' PDF'} download>PDF</a>
      <a href={report('md')} title={title + ' Markdown'} download>MD</a>
      {base && <a href={report('docx')} title="Verification report Word document" download>DOCX</a>}
    </nav>
  </div>;
}

function Observation({report}) {
  const {date, streams, recipes} = report;
  return <article data-report={report.id}>
    <p><strong>Verification pending</strong> · Test results from <time dateTime={date}>{date}</time></p>
    <p>Tests passed for {streams.passed} of {streams.total} value streams and {recipes.passed} of {recipes.total} recipes.
      {' '}These results have no release credit.</p>
    <ReleaseDownloads entry={report}/>
  </article>;
}

function Changes({entry}) {
  const changes = changesSince(entry, publication, releaseStamps);
  if (!changes) return null;
  return <details className="releaseChanges">
    <summary>What changed since {changes.since}</summary>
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
  const observations = siteConfig.customFields.observations ?? [];
  const cards = [...versions, ...standalone];
  for (const {version} of observations) {
    if (!cards.some(card => card.version === version)) cards.push({version, reportOnly: true});
  }
  cards.sort((left, right) => right.version.localeCompare(left.version, 'en', {numeric: true}));
  const kinds = Array.from(new Set(versions.map(entry => entry.kind)));
  const currentReplays = new Map();
  for (const snapshot of publication.releaseStamps ?? []) {
    const previous = currentReplays.get(snapshot.version);
    if (!previous || previous.publicationRevision < snapshot.publicationRevision) currentReplays.set(snapshot.version, snapshot);
  }
  return <Layout description="Browse Kamiwaza value streams, recipes, and capability evidence by release.">
    <header className="kitHero"><div className="container">
      <p className="eyebrow">KAMIWAZA SALES DEV KIT</p>
      <h1>Value-stream verification</h1>
    </div></header>
    <main className="container kitMain">
      <section aria-labelledby="releases">
        <h2 id="releases">Releases</h2>
        {cards.length === 0 ? <p>No releases are published yet. No verification is implied.</p> :
          <ul className="releaseList">
          {cards.map(entry => {
            const reports = observations.filter(report => report.version === entry.version)
              .map(report => <Observation key={report.id} report={report}/>);
            if (entry.reportOnly) return <li key={entry.version} className="releaseRow" data-report-only="true">
              <span className="releaseVersion">{entry.version}</span>
              {reports}
            </li>;
            if (entry.snapshot) return <li key={entry.version} className="releaseRow" data-verification-only="true"><div className="releaseText">
              <span className="releaseVersion">{entry.version}</span>
              <ReleaseVerificationCounts release={entry.version} verification={entry.snapshot.valueStreamVerification}
                recipes={entry.snapshot.recipes.filter(recipe => recipe.releaseVerification).length}/>
            </div>
            <ReleaseDownloads entry={entry}/>{reports}</li>;
            const replay = entry.corpus?.currentVerification ? null : entry.replay ?? currentReplays.get(entry.version);
            const bundled = replay && {release: entry.version, publishedAt: replay.publishedAt};
            const candidate = publishedByRelease.get(entry.version);
            const live = candidate && latestPublishedSnapshot(bundled, candidate) === candidate ? candidate : null;
            return <li key={entry.version} className="releaseRow">
            <div className="releaseText">
              <span className="releaseVersion">{entry.version}</span>
              <ReleaseVerificationCounts release={entry.version} verification={live?.valueStreamVerification ?? replay?.valueStreamVerification}
                recipes={live ? live.recipes.filter(recipe => recipe.releaseVerification).length : replay?.recipeVerifications?.length}/>
              <details className="releaseChanges">
                <summary>Capabilities demonstrated and test coverage</summary>
                {replay ? <>
                  <p>{entry.originalCorpus && 'Original tagged release · '}{replay.counts.wholeCapabilityPromotions ? 'Release verification' : 'Scoped build replay'}: {replayOperations(replay) ? `${replayOperations(replay).headline}. ${replayOperations(replay).breakdown}.` : `${replay.counts.releaseStamped} of ${replay.counts.included} included capabilities have scoped release stamps; ${replay.counts.failed} failed selections; ${replay.counts.notStamped} not stamped.`}</p>
                  <p>Human release sign-off: {replay.approval.status}. <Link to={`/catalog/#${replay.id}`}>View capability evidence</Link>.</p>
                </> : <><p>{entry.headline}</p><p>{entry.basis}</p></>}
              </details>
              <Changes entry={entry} />
            </div>
            <ReleaseDownloads entry={entry} live={live}/>{reports}
          </li>;})}</ul>}
        <p className="machineLinks">A Verification ZIP contains the published results and recipe mapping, a README and checksums. The verification report is available as PDF and Markdown. A Sales Dev Kit ZIP includes documents in a human-readable folder and source records in a machine-readable folder. For tools: <a href="/evidence/index.json">evidence/index.json</a> · <a href="/releases/index.json">releases/index.json</a> · <a href="/llms.txt">llms.txt</a>.</p>
      </section>

      <section aria-labelledby="instructions" className="panel panelTint">
        <h2 id="instructions">Instructions</h2>
        <p><span className="betaBadge">Beta</span> For capability questions, attach the release’s Sales Dev Kit ZIP from <a href="#releases">Releases</a>, where available. It includes the PDF and Markdown kit, source records and <code>AGENTS.md</code> reading instructions. If your assistant cannot open a ZIP, attach <code>AGENTS.md</code>, <code>README.md</code> and the files listed in the README.</p>
        <p>For value-stream and recipe results, attach the Verification ZIP. You can also open it and attach <code>verification.json</code> and <code>README.md</code>. Keep the release, status and limits with any answer you share.</p>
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
          <p>Attach that release&rsquo;s Sales Dev Kit to a new chat and ask. It includes published evidence, conditions, limits and known gaps. The ZIP also includes AGENTS.md for consistent answers and README.md listing its evidence documents and source records. The statuses are scoped to the named version.</p>
        </details>
      </section>
    </main>
  </Layout>;
}
