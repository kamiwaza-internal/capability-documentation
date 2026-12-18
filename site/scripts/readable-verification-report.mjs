import {toMarkdown} from '../src/evidence.mjs';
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
