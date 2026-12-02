import React, {useState} from 'react';
import Layout from '@theme/Layout';
import useBrokenLinks from '@docusaurus/useBrokenLinks';
import {useLocation} from '@docusaurus/router';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import useIsBrowser from '@docusaurus/useIsBrowser';
import StreamGraph from '../components/StreamGraph';
import StreamVerifications, {VerificationSummary} from '../components/StreamVerifications';
import {defaultStream, findStreams, streamInventory} from '../value-stream-map.mjs';
import {mergeVerificationReleases} from '../value-stream-snapshot.mjs';
import usePublishedVerification from '../use-published-verification';
import '../css/value-streams.css';

function MapDiagram({corpus, streams}) {
  const [streamId, setStreamId] = useState();
  const [selection, setSelection] = useState({});
  const stream = streams.find(row => row.id === streamId) ?? defaultStream(streams);
  const selected = stream?.recipes.some(recipe => recipe.id === selection.recipe)
    ? selection : {recipe: stream?.recipes[0]?.id, capability: null};

  function chooseStream(event) {
    setStreamId(event.target.value);
    setSelection({});
  }

  return <section className="mapDiagram" aria-labelledby="map-diagram-title">
    <h2 id="map-diagram-title">Mapping diagram</h2>
    <div className="mapFilters">
      <label>Value stream
        <select value={stream.id} onChange={chooseStream}>
          {streams.map(row => <option value={row.id} key={row.id}>{row.persona} · {row.title}</option>)}
        </select>
      </label>
    </div>
    <div className="mapCanvas">
      <div className="mapColumnLabels"><span>Value stream</span><span>Recipes</span><span>Linked capabilities</span></div>
      <StreamGraph stream={stream} corpus={corpus} selection={selected} onSelect={setSelection}/>
    </div>
  </section>;
}

function ReleaseBreakdown({corpus, streams}) {
  const [query, setQuery] = useState('');
  const visible = findStreams(streams, query, 'all', corpus);
  return <>
    <VerificationSummary streams={streams} corpus={corpus}/>
    <MapDiagram corpus={corpus} streams={streams}/>
    <div className="verificationListHeader">
      <h2>Value streams</h2>
      <input type="search" aria-label="Find a value stream" placeholder="Find a value stream"
        value={query} onChange={event => setQuery(event.target.value)}/>
    </div>
    {visible.length ? <StreamVerifications streams={visible} corpus={corpus}/>
      : <p role="status">No matching value streams.</p>}
  </>;
}

function StreamMap({releases, requestedVersion}) {
  const [selectedVersion, setVersion] = useState(requestedVersion);
  const latestMapped = releases.find(release => release.recipes.length > 0);
  const selected = releases.find(row => row.release === selectedVersion);
  const corpus = selected ?? latestMapped ?? releases[0];
  const version = corpus?.release ?? '';
  const streams = corpus ? streamInventory(corpus) : [];
  return <>
    <div className="mapFilters">
      {releases.length > 0 && <label>Release
        <select value={version} onChange={event => setVersion(event.target.value)}>
          {releases.map(row => <option key={row.release}>{row.release}</option>)}
        </select>
      </label>}
    </div>
    {streams.length ? <ReleaseBreakdown key={version} corpus={corpus} streams={streams}/>
      : <p role="status">{corpus ? `No map published for ${version}.` : 'No maps published yet.'}</p>}
  </>;
}

export default function ValueStreams() {
  const {siteConfig} = useDocusaurusContext();
  const bundled = siteConfig.customFields.dashboardReleases ?? [];
  const {snapshot, nightly} = usePublishedVerification(true);
  const {search} = useLocation();
  const requestedVersion = useIsBrowser() ? new URLSearchParams(search).get('release') : null;
  const releases = mergeVerificationReleases(siteConfig.customFields.verificationSnapshots ?? [], snapshot, bundled);
  useBrokenLinks().collectAnchor('stream-map');
  return <Layout title="Value stream map">
    <main id="stream-map" className="container mapMain">
      <h1>Value stream map</h1>
      {nightly && <p>Latest published Kajiya nightly passed ·{' '}
        <time dateTime={nightly.completedAt}>{nightly.completedAt.slice(0, 10)}</time> · Pre-release</p>}
      <StreamMap key={requestedVersion} releases={releases} requestedVersion={requestedVersion}/>
    </main>
  </Layout>;
}
