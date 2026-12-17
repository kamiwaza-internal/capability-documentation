import assert from 'node:assert/strict';
import {existsSync, lstatSync, readdirSync, readFileSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {assertPublicOutputSafe} from './public-output-privacy.mjs';

export const reportRoot = fileURLToPath(new URL('../static/verification-results', import.meta.url));
// Immutable historical publications keep their original files and URLs.
const legacy = new Set(['1.3.4-2026-10-21', '1.3.4-2026-10-21-retirement',
  '1.3.4-2026-10-22', '1.3.4-2026-10-22-oauth', '1.3.4-2026-10-22-markings']);
export const reportSections = ['Scope', 'Results', 'Evidence', 'Limits and assumptions', 'Remaining work'];

export function loadVerificationReports(root = reportRoot) {
  return readdirSync(root, {withFileTypes: true}).sort((a, b) => a.name.localeCompare(b.name)).map(dir => {
    const match = dir.name.match(/^(\d+\.\d+\.\d+)-(\d{4}-\d{2}-\d{2})(?:-[a-z0-9]+(?:-[a-z0-9]+)*)?$/);
    assert.ok(dir.isDirectory() && match, `Invalid verification report directory: ${dir.name}`);
    const files = readdirSync(join(root, dir.name), {withFileTypes: true}).sort((a, b) => a.name.localeCompare(b.name));
    assert.ok(files.every(file => file.isFile()), `${dir.name}: only regular files are allowed`);
    if (!legacy.has(dir.name)) {
      assert.deepEqual(files.map(file => file.name), ['results.md', 'results.pdf'], `${dir.name}: submit only results.md and results.pdf`);
      const md = readFileSync(join(root, dir.name, 'results.md'), 'utf8');
      assertPublicOutputSafe(md);
      assert.ok(md.startsWith(`# Kamiwaza ${match[1]} verification report\n`), `${dir.name}: version title must match directory`);
      assert.ok(md.includes(`\nEvidence date: ${match[2]}\n`), `${dir.name}: evidence date must match directory`);
      assert.deepEqual([...md.matchAll(/^## (.+)$/gm)].map(row => row[1]), reportSections, `${dir.name}: use the standard report sections`);
      for (const section of reportSections) {
        const body = md.split(`## ${section}\n`)[1]?.split('\n## ')[0]?.trim();
        assert.ok(body && !body.includes('[Replace'), `${dir.name}: complete ${section}`);
      }
      assert.ok(readFileSync(join(root, dir.name, 'results.pdf')).subarray(0, 5).equals(Buffer.from('%PDF-')), `${dir.name}: invalid PDF header`);
    }
    return {id: dir.name, version: match[1], historical: legacy.has(dir.name), files: files.map(file => ({
      name: `verification-results/${dir.name}/${file.name}`, data: readFileSync(join(root, dir.name, file.name)),
    }))};
  });
}

// Reviewed observations are downloadable without adding approval or dashboard records.
const packages = fileURLToPath(new URL('../../reports/', import.meta.url));
export const reportDownloads = ['kit.zip', 'results.pdf', 'results.md', 'results.docx'];

function observedCounts(rows, counts) {
  const total = Object.values(counts).reduce((sum, count) => sum + count, 0);
  assert.ok(Number.isSafeInteger(counts.passed) && total === rows.length + (counts.undefined ?? 0));
  for (const [outcome, count] of Object.entries(counts)) {
    assert.ok(Number.isSafeInteger(count) && count >= 0);
    if (outcome !== 'undefined') assert.equal(rows.filter(row => row.outcome === outcome).length, count);
  }
  return {passed: counts.passed, total};
}

export function observationReports(root = packages) {
  if (!existsSync(root)) return [];
  return readdirSync(root).filter(id => !legacy.has(id)).sort().reverse().map(id => {
    const match = id.match(/^(\d+\.\d+\.\d+)-(\d{4}-\d{2}-\d{2})(?:-[a-z0-9]+)*$/);
    assert.ok(match && lstatSync(join(root, id)).isDirectory(), 'Invalid observation directory');
    const data = JSON.parse(readFileSync(join(root, id, 'results.json')));
    assert.equal(data.release, match[1]);
    assert.equal(data.evidence_date, match[2]);
    assert.equal(data.status, 'release_verification_pending');
    assert.deepEqual(data.accepted_from_run, {streams: 0, recipes: 0});
    const rows = data.defined_streams;
    return {id, version: data.release, date: data.evidence_date,
      streams: observedCounts(rows, data.observed.streams),
      recipes: observedCounts(rows.flatMap(row => row.recipes), data.observed.recipes)};
  });
}

export function observationFiles() {
  return observationReports().flatMap(({id}) => reportDownloads.map(name => {
    const source = join(packages, id, name);
    assert.ok(lstatSync(source).isFile(), 'Expected a regular report file');
    const bytes = readFileSync(source);
    assertPublicOutputSafe(bytes);
    return {path: '/reports/' + id + '/' + name, bytes};
  }));
}

export function checkObservationLinks(home, reports = observationReports()) {
  const section = home.match(/<section aria-labelledby="releases">([\s\S]*?)<\/section>/)?.[1] ?? '';
  for (const {id, version, streams, recipes} of reports) {
    const cards = [...section.matchAll(/<li class="releaseRow"[^>]*>([\s\S]*?)<\/li>/g)]
      .filter(row => row[1].includes(`<span class="releaseVersion">${version}</span>`));
    assert.equal(cards.length, 1, `Missing or duplicate release card for ${version}`);
    const block = cards[0][1].split(`<article data-report="${id}">`)[1]?.split('</article>')[0];
    assert.ok(block?.includes('Verification pending'), `Missing pending report ${id}`);
    const visible = block.replaceAll('<!-- -->', '');
    assert.ok(visible.includes(`${streams.passed} of ${streams.total} value streams`) &&
      visible.includes(`${recipes.passed} of ${recipes.total} recipes`), `Wrong observed totals for ${id}`);
    for (const label of ['For agents', 'For people']) assert.ok(block.includes(`<span class="fileGroupLabel">${label}</span>`));
    for (const name of reportDownloads) {
      assert.ok(block.includes(`<a href="/reports/${id}/${name}"`), `Missing ${id}/${name} download`);
    }
  }
}
