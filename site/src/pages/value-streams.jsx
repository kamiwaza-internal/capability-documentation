import React, {useEffect, useState} from 'react';
import Layout from '@theme/Layout';
import useBrokenLinks from '@docusaurus/useBrokenLinks';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import StreamGraph from '../components/StreamGraph';
import {defaultStream, streamInventory} from '../value-stream-map.mjs';
import {fetchValueStreamSnapshot} from '../value-stream-snapshot.mjs';
import '../css/value-streams.css';

function StreamMap({releases}) {
  const latestMapped = releases.find(release => release.recipes.length > 0);
  const [selectedVersion, setVersion] = useState(null);
  const version = selectedVersion ?? latestMapped?.release ?? releases[0]?.release ?? '';
  const [streamId, setStreamId] = useState();
  const [selection, setSelection] = useState({});
  const corpus = releases.find(row => row.release === version);
  const streams = corpus ? streamInventory(corpus) : [];
  const stream = streams.find(row => row.id === streamId) ?? defaultStream(streams);
  const selected = stream?.recipes.some(recipe => recipe.id === selection.recipe)
    ? selection : {recipe: stream?.recipes[0]?.id, capability: null};

  function chooseRelease(event) {
    setVersion(event.target.value);
    setStreamId(undefined);
    setSelection({});
  }

  function chooseStream(event) {
    setStreamId(event.target.value);
    setSelection({});
  }

  return <>
    <div className="mapFilters">
      {releases.length > 0 && <label>Release
        <select value={version} onChange={chooseRelease}>
          {releases.map(row => <option key={row.release}>{row.release}</option>)}
        </select>
      </label>}
      {stream && <label>Value stream
        <select value={stream.id} onChange={chooseStream}>
          {streams.map(row => <option value={row.id} key={row.id}>{row.persona} · {row.title}</option>)}
        </select>
      </label>}
    </div>
    {stream ? <div className="mapCanvas">
      <div className="mapColumnLabels"><span>Value stream</span><span>Recipes</span><span>Linked capabilities</span></div>
      <StreamGraph stream={stream} corpus={corpus} selection={selected} onSelect={setSelection}/>
    </div> : <p role="status">{corpus ? `No map published for ${version}.` : 'No maps published yet.'}</p>}
  </>;
}

export default function ValueStreams() {
  const {siteConfig} = useDocusaurusContext();
  const bundled = siteConfig.customFields.dashboardReleases ?? [];
  const [snapshot, setSnapshot] = useState(null);
  useEffect(() => {
    const controller = new AbortController();
    fetchValueStreamSnapshot(controller.signal).then(result => {
      if (!controller.signal.aborted) setSnapshot(result);
    }).catch(() => {}); // The bundled map remains available if the endpoint fails.
    return () => controller.abort();
  }, []);
  const releases = snapshot ? [snapshot, ...bundled.filter(row => row.release !== snapshot.release)] : bundled;
  useBrokenLinks().collectAnchor('stream-map');
  return <Layout title="Value stream map">
    <main id="stream-map" className="container mapMain">
      <h1>Value stream map</h1>
      <StreamMap releases={releases}/>
    </main>
  </Layout>;
}
