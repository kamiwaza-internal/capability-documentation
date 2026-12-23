import {humanize, toMarkdown} from '../src/evidence.mjs';
import {toPdf} from './evidence-files.mjs';

const heading = (level, text) => ({type: 'h', level, text});
const paragraph = text => ({type: 'p', text});
const bullet = text => ({type: 'li', level: 0, text});
const day = timestamp => timestamp.slice(0, 10);
const titleOf = title => title.replace(/^VS\d+:\s+/, '');

function reportSummary(entry, verified) {
  const {counts, passed} = entry.valueStreamVerification;
  const examples = passed.slice(0, 3).map(row => titleOf(row.title));
  const coverage = `We verified ${counts.passed} of ${counts.parents} value streams and ${verified.length} of ${entry.recipes.length} mapped recipes for Kamiwaza ${entry.release}.`;
  if (!examples.length) return coverage;
  const workflows = new Intl.ListFormat('en', {style: 'long', type: 'conjunction'}).format(examples);
  return `${coverage} Verified workflows include ${workflows}.`;
}

function verifiedWorkflows(passed) {
  return [
    heading(2, 'What we verified'),
    paragraph('A value stream is a user workflow. To verify the entire workflow, every recipe needs a complete test mapping, and one eligible run must pass every required check. We evaluate eligible runs against the approved release build and recipe mapping.'),
    ...(passed.length ? passed.map(stream => bullet(titleOf(stream.title)))
      : [paragraph('No value stream has a published pass for this release.')]),
  ];
}

function coverageGaps(counts, recipes, verified) {
  const states = [
    ['Failed', counts.failed, 'Required checks recorded a failed outcome.'],
    ['Incomplete', counts.incomplete, 'Some required checks have results. The workflow did not meet the full verification rule above.'],
    ['Not run', counts.not_run, 'The snapshot has a recipe mapping and no applicable execution result.'],
    ['Unmapped', counts.undefined, 'The snapshot has no recipe mapping for these streams.'],
  ];
  return [
    heading(2, 'What remains unverified'),
    paragraph(`${counts.parents - counts.passed} value streams and ${recipes.length - verified.length} mapped recipes are outside the verified coverage in this snapshot.`),
    ...states.map(([label, count, explanation]) => bullet(`**${label} (${count})**. ${count ? explanation : 'None in this snapshot.'}`)),
    paragraph('The snapshot gives these workflow statuses as totals. Recipe results below names each mapped recipe and shows where it earned a published pass.'),
  ];
}

function verifiedRecipe(recipe, proof) {
  const {scope, limits} = recipe.releaseVerification;
  const checks = proof.checks.reduce((sum, row) => sum + row.passedChecks, 0);
  const source = proof.source === 'kajiya' ? 'Kajiya run' : 'Local run';
  const basis = {
    recorded: 'recorded result',
    reassessed: 'reassessed execution evidence',
    'promoted-candidate': 'accepted candidate evidence',
  }[proof.basis];
  const date = proof.observedAt ? `observed ${day(proof.observedAt)}` : 'observation date unavailable';
  return [
    heading(3, titleOf(recipe.title)),
    paragraph(`${titleOf(recipe.parentTitle)} · ${checks} passed ${checks === 1 ? 'check' : 'checks'} · ${source}, ${basis}, ${date}`),
    paragraph(scope),
    ...limits.map(bullet),
  ];
}

function recipeDetails(recipes, verified, proofs) {
  const gaps = recipes.filter(recipe => !recipe.releaseVerification);
  return [
    heading(2, 'Recipe results'),
    paragraph('Each verified recipe below covers the named checks and scope. Recipes with no published pass follow the verified results.'),
    ...verified.flatMap(recipe => verifiedRecipe(recipe, proofs.get(recipe.id))),
    heading(3, 'Recipes with no published pass'),
    ...(gaps.length ? gaps.map(recipe => bullet(`${titleOf(recipe.title)} (${titleOf(recipe.parentTitle)})`))
      : [paragraph('Every mapped recipe has a published pass.')]),
  ];
}

export function readableVerificationReport(entry, withReplay = false) {
  const {release, publishedAt, recipeSnapshotId, valueStreamVerification, recipes} = entry;
  const {counts, passed} = valueStreamVerification;
  const title = `Kamiwaza ${release} verification report`;
  const verified = recipes.filter(recipe => recipe.releaseVerification);
  const proofs = new Map(entry.recipeEvidence.map(proof => [proof.id, proof]));
  const blocks = [
    heading(1, title),
    {...paragraph(`Published ${day(publishedAt)} · Release verification`), muted: true},
    paragraph(reportSummary(entry, verified)),
    ...verifiedWorkflows(passed),
    ...coverageGaps(counts, recipes, verified),
    heading(2, 'How we verified this release'),
    paragraph('The results come from the approved PostgreSQL snapshot. We reviewed the recorded execution evidence against the release recipe mapping and kept each recipe’s original evidence date and scope. Release sign-off is tracked separately.'),
    ...recipeDetails(recipes, verified, proofs),
    heading(2, 'Replay and evidence'),
    paragraph(withReplay
      ? 'Open replay/README.md in the verification ZIP for recipe instructions, expected outcomes and cleanup. Each check record links the result to its original attempt. Screenshots and raw execution logs are unavailable in this edition.'
      : 'The machine-readable snapshot in the ZIP lists the mapped scenario names, passed check counts, evaluation dates and attempt fingerprints for each verified recipe. This edition contains those check summaries. Captured screenshots and step-by-step replay instructions are unavailable in this download.'),
    paragraph(`Approved snapshot \`${recipeSnapshotId}\`. Use this identifier when citing a result.`),
  ];
  return {
    md: toMarkdown(blocks),
    pdf: toPdf(blocks, {title, footer: `Kamiwaza ${release} verification`, cover: {eyebrow: 'KAMIWAZA RELEASE VERIFICATION'}}),
  };
}

function executiveSummary(entry) {
  const {counts, passed} = entry.valueStreamVerification;
  const verified = entry.recipes.filter(recipe => recipe.releaseVerification);
  return [
    heading(2, 'What you can demonstrate'),
    paragraph(`For Kamiwaza ${entry.release}, ${verified.length} of ${entry.recipes.length} mapped recipes passed. Together, the approved results cover ${counts.passed} of ${counts.parents} complete workflows. A workflow earns a pass when one eligible run passes every required check across all its recipes.`),
    ...passed.map(stream => bullet(titleOf(stream.title))),
    heading(2, 'Where the evidence stops'),
    paragraph(`Of the remaining workflows, ${counts.incomplete} have partial results, ${counts.not_run} have a mapping but no applicable run, and ${counts.undefined} have no recipe mapping. The snapshot records ${counts.failed} failed workflows.`),
    heading(2, 'Before a customer demo'),
    paragraph('Find the customer’s task in the capability reference. Pick a recipe with a published pass, then use its number in the cookbook to rehearse with test data. For a workflow outside the list above, describe only the steps the recipe covers.'),
  ];
}

function capabilityReference(entry, records) {
  return [
    paragraph('Start with the capability a customer asks about. Each entry shows which recipes use it. A recipe pass covers only the named scenario. A capability may support other operations that the recipe never exercises.'),
    ...entry.capabilities.flatMap(cap => {
      const recipes = entry.recipes.filter(recipe => recipe.capabilityIds.includes(cap.id));
      const rows = recipes.map(recipe => {
        const record = records.get(recipe.id);
        if (!record) return bullet(`**No published pass** · ${recipe.title}`);
        const {proof, number} = record;
        const date = proof.observedAt ? day(proof.observedAt) : 'date unavailable';
        return bullet(`**Recipe ${number}** · ${recipe.title} · ${date} (${proof.basis}). ${recipe.releaseVerification.scope} ${recipe.releaseVerification.limits.join(' ')}`.trim());
      });
      return [heading(2, (cap.title === cap.id ? humanize(cap.id) || cap.id : cap.title) + ' · ' + cap.id),
        ...(rows.length ? rows : [paragraph('No linked recipe in this snapshot.')])];
    }),
  ];
}

function cookbook(records) {
  const blocks = [
    heading(2, 'Before you start'),
    paragraph('Use a disposable environment on this release with synthetic data. Choose the workflow closest to your customer’s task. Each recipe number matches a file in replay/ where you can look up the original checks. These instructions are for rehearsal. Only the approved check record establishes what ran.'),
  ];
  for (const {recipe, guide, number} of records.values()) {
    blocks.push(heading(2, `Recipe ${number} · ${recipe.title}`),
      paragraph(titleOf(recipe.parentTitle)));
    if (!guide) {
      blocks.push(paragraph('Only the check record is available for this recipe revision.'));
      continue;
    }
    blocks.push(bullet('**Gather** · ' + guide.setup), bullet('**Demonstrate** · ' + guide.action),
      bullet('**Confirm** · ' + guide.check), bullet('**Clean up** · ' + guide.cleanup),
      ...recipe.releaseVerification.limits.map(bullet));
  }
  return blocks;
}

export function readerFiles(entry, records, offline = false) {
  return [
    ['summary', 'Executive summary', executiveSummary(entry)],
    ['capabilities', 'Capability reference', capabilityReference(entry, records)],
    ['cookbook', offline ? 'Capability Kit cookbook' : 'Sales Dev Kit cookbook', cookbook(records)],
  ].flatMap(([slug, title, body]) => {
    const blocks = [heading(1, title),
      {...paragraph(`Kamiwaza ${entry.release} · Published ${day(entry.publishedAt)}`), muted: true},
      {...paragraph('Approved snapshot ' + entry.recipeSnapshotId), basis: true}, ...body];
    const name = 'human-readable/' + slug;
    const pdf = toPdf(blocks, {title, footer: `Kamiwaza ${entry.release} · ${title}`, cover: {eyebrow: offline ? 'KAMIWAZA CAPABILITY KIT' : 'KAMIWAZA SALES DEV KIT'}});
    return [{name: name + '.md', data: toMarkdown(blocks)}, {name: name + '.pdf', data: pdf}];
  });
}
