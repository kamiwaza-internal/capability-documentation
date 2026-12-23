import React, {useId, useState} from 'react';
import {verificationDownloadPath} from '../value-stream-snapshot.mjs';
import {capabilityVerdict, cleanTitle, linkedCapabilityIds, recipeProof, releaseVerificationSummary, streamPassed} from '../value-stream-map.mjs';

function PassBar({label, result}) {
  return <div className="verificationMeter">
    <div><strong>{label}</strong><span>{result ? `${result.passed}/${result.total}` : 'No published totals'}</span></div>
    {result && <progress aria-label={label} aria-valuetext={`${result.passed} of ${result.total}`}
      value={result.passed} max={Math.max(1, result.total)}/>}
  </div>;
}

export function VerificationSummary({streams, corpus}) {
  const totals = releaseVerificationSummary(streams, corpus);
  const {publishedAt, recipeSnapshotId, snapshotPath, exclusions} = corpus;
  return <section aria-label="Release verification summary">
    {recipeSnapshotId && <p className="verificationScope">
      Evidence from <a href={snapshotPath ?? `/release-stamps/${recipeSnapshotId}/bundle.json`}>snapshot {recipeSnapshotId}</a>
      {publishedAt && <> · {snapshotPath ? 'Snapshot dated' : 'Publication review opened'}{' '}
        <time dateTime={publishedAt}>{publishedAt.slice(0, 10)}</time> UTC</>}
      {snapshotPath && <> · <a href={verificationDownloadPath(corpus)} download>Capability Kit ZIP</a></>}
    </p>}
    <p className="verificationScope">
      Value stream totals cover the published inventory. The map below shows {streams.length} mapped value streams.
      Recipe totals cover the mapped recipes.
    </p>
    {exclusions !== undefined && <div className="verificationScope">
      <strong>Snapshot exclusions</strong>
      {exclusions.length > 0
        ? <ul>{exclusions.map(exclusion => <li key={exclusion}>{exclusion}</li>)}</ul>
        : <p>None listed.</p>}
    </div>}
    <div className="verificationMeters">
      <PassBar label="Value streams passed" result={totals.streams}/>
      <PassBar label="Recipes passed" result={totals.recipes}/>
    </div>
  </section>;
}

function Outcome({passed, scoped}) {
  const status = passed ? 'passed' : scoped ? 'scoped' : 'unknown';
  const label = passed ? 'Passed' : scoped ? 'Scoped evidence' : 'No published verdict';
  return <span className={`verificationOutcome verificationOutcome--${status}`}>{label}</span>;
}

function CapabilityLinks({recipe, capabilities}) {
  const ids = linkedCapabilityIds(recipe);
  return <>
    <h4>Linked capabilities</h4>
    {ids.length ? <ul className="verificationCapabilities">{ids.map(id => {
      const capability = capabilities.get(id);
      const verdict = capabilityVerdict(capability);
      const role = recipe.reviewedVerifies.includes(id) ? 'Verification target' : 'Used by this recipe';
      return <li key={id}>
        <strong>{capability?.title ?? id}</strong>
        <small>{role}</small>
        <small>{verdict ? `${verdict.label} · ${verdict.value}` : 'No capability verdict in this snapshot'}</small>
        <code>{id}</code>
      </li>;
    })}</ul> : <p>No capabilities are mapped to this recipe.</p>}
  </>;
}

function Recipe({recipe, corpus, capabilities}) {
  const verification = recipe.releaseVerification;
  return <details className="verificationRecipe">
    <summary>
      <strong>{cleanTitle(recipe.title)}</strong>
      <Outcome passed={Boolean(verification)} scoped={Boolean(recipeProof(recipe, corpus))}/>
    </summary>
    <div className="verificationRecipeBody">
      <CapabilityLinks recipe={recipe} capabilities={capabilities}/>
      {verification && <p className="verificationScope">
        {verification.scope}{' '}
        <a href={corpus.snapshotPath ?? `/catalog/#${verification.snapshotId}--${recipe.id}`}>Recipe evidence</a>
      </p>}
      {verification?.limits.length > 0 && <ul>{verification.limits.map(limit => <li key={limit}>{limit}</li>)}</ul>}
    </div>
  </details>;
}

function StreamRow({stream, corpus, capabilities, hasReleaseRecipes}) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const passed = stream.recipes.filter(recipe => recipe.releaseVerification).length;
  return <>
    <tr>
      <th scope="row">
        <button type="button" className="verificationStreamToggle" onClick={() => setOpen(!open)}
          aria-expanded={open} aria-controls={open ? id : undefined}>
          <span aria-hidden="true">{open ? '▾' : '▸'}</span>
          <span><strong>{stream.title}</strong><small>{stream.persona}</small></span>
        </button>
      </th>
      <td>{hasReleaseRecipes ? `${passed} of ${stream.recipes.length}` : 'No published results'}</td>
      <td><Outcome passed={streamPassed(stream, corpus)}/></td>
    </tr>
    {open && <tr><td colSpan={3} id={id} className="verificationExpanded">
      {stream.recipes.map(recipe =>
        <Recipe key={recipe.id} recipe={recipe} corpus={corpus} capabilities={capabilities}/>)}
    </td></tr>}
  </>;
}

export default function StreamVerifications({streams, corpus}) {
  const capabilities = new Map(corpus.capabilities.map(capability => [capability.id, capability]));
  const hasReleaseRecipes = Boolean(corpus.valueStreamVerification || corpus.recipes.some(recipe => recipe.releaseVerification));
  return <table className="verificationStreams" aria-label="Value stream results">
    <thead><tr><th scope="col">Value stream</th><th scope="col">Recipes passed</th><th scope="col">Result</th></tr></thead>
    <tbody>{streams.map(stream =>
      <StreamRow key={stream.id} stream={stream} corpus={corpus} capabilities={capabilities}
        hasReleaseRecipes={hasReleaseRecipes}/>)}</tbody>
  </table>;
}
