import React from 'react';
import {gapLabels, linkedCapabilityIds, recipeProof} from '../value-stream-map.mjs';

function RecipeChecks({steps}) {
  return <><h4>Recipe steps and check bindings</h4><ol>{steps.map(step => <li key={step.id}>
    <code>{step.id}</code>
    <ul>{step.links.map(link => <li key={link.capabilityId}><code>{link.capabilityId}</code> · {link.role}</li>)}</ul>
    {step.scenarios.length ? <ul>{step.scenarios.map(scenario => <li key={scenario}><code>{scenario}</code></li>)}</ul>
      : <p>No check binding is published for this step.</p>}
  </li>)}</ol></>;
}

export default function RecipeDetail({recipe, capability, corpus}) {
  const proof = recipeProof(recipe, corpus);
  const limits = recipe?.releaseVerification?.limits ?? recipe?.limits ?? [];
  return <aside className="mapDetail" aria-label={capability ? `Capability details: ${capability.id}` : `Recipe details: ${recipe?.id ?? "selection"}`}>
    <p className="mapEyebrow">{capability ? 'Capability detail' : 'Recipe detail'}</p>
    <h3>{capability?.title ?? recipe?.title ?? 'Select a recipe'}</h3>
    {capability ? <>
      <code>{capability.id}</code>
      <dl><dt>Inventory scope</dt><dd>{capability.disposition}</dd>{(capability.details ?? []).map(item => <React.Fragment key={item.label}><dt>{item.label}</dt><dd>{item.value}</dd></React.Fragment>)}</dl>
      {capability.conditions?.length > 0 && <><h4>Conditions & assumptions</h4><ul>{capability.conditions.map((item, index) => <li key={index}>{item}</li>)}</ul></>}
      {capability.limits?.length > 0 && <><h4>Limits</h4><ul>{capability.limits.map((item, index) => <li key={index}>{item}</li>)}</ul></>}
      <p>This capability retains its own identity and evidence scope wherever it is used. Connections do not grant additional verification.</p>
    </> : recipe && <>
      <code>{recipe.id}</code>
      <dl><dt>Definition</dt><dd>Revision {recipe.definitionRevision} · {recipe.orderedStepCount} authored steps</dd>
        <dt>Definition source version</dt><dd>{recipe.sourceVersion}</dd>
        {recipe.releaseVerification
          ? <><dt>Recipe verdict</dt><dd><a href={corpus.snapshotPath ?? '/catalog/#' + recipe.releaseVerification.snapshotId + '--' + recipe.id}>Fully verified for {recipe.sourceVersion}</a></dd></>
          : <><dt>Scoped journey</dt><dd>{proof ? 'Established in this source snapshot' : 'No established proof in this source snapshot'}</dd></>}
        <dt>Complete UI journey</dt><dd>Not established</dd>{!recipe.releaseVerification && <><dt>Recipe release membership</dt><dd>Not established</dd></>}</dl>
      <p>{recipe.releaseVerification ? recipe.releaseVerification.scope : proof ? 'Retained proof covers only its recorded scopes and build. The reviewed claims below keep their independent capability verdicts; they do not certify the parent stream.' : 'A recipe definition records a plan. It does not establish a passing run.'}</p>
      <h4>Reviewed capability claims</h4>
      {recipe.reviewedVerifies.length ? <ul>{recipe.reviewedVerifies.map(id => <li key={id}><code>{id}</code></li>)}</ul> : <p>No reviewed claims published for this recipe.</p>}
      {recipe.reviewedVerifies.length > 0 && !proof && <p>These reviewed links have no established scoped SDK proof here.</p>}
      {recipe.capabilityIds && <><h4>Capability ingredients</h4><ul>{linkedCapabilityIds(recipe).filter(id => !recipe.steps || !recipe.reviewedVerifies.includes(id)).map(id => <li key={id}><code>{id}</code> · ingredient only</li>)}</ul></>}
      {limits.length > 0 && <><h4>Recipe limits</h4><ul>{limits.map((item, index) => <li key={index}>{item}</li>)}</ul></>}
      {recipe.steps && <RecipeChecks steps={recipe.steps}/>}
      {recipe.gaps.length > 0 && <><h4>Recorded gaps</h4><ul>{recipe.gaps.map(gap => <li key={gap}>{gapLabels[gap]}</li>)}</ul></>}
      <p>{recipe.capabilityIds ? 'Recipe links show the declared scope of this definition. Check outcomes are recorded separately.' : 'Step instructions and ingredient links are not published in this inventory snapshot.'}</p>
    </>}
  </aside>;
}
