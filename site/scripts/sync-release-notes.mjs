// Explicit network intake. Rendering and verification use only the saved projection.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync, readdirSync, writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {load} from 'cheerio';
import {assertPublicOutputSafe} from './public-output-privacy.mjs';

const origin = 'https://docs.kamiwaza.ai';
const data = name => new URL('../data/' + name, import.meta.url);
const read = name => JSON.parse(readFileSync(data(name)));
const clean = node => node.text().replaceAll('\u200b', '').replace(/\s+/g, ' ').trim();
const versionPattern = /^\d+\.\d+\.\d+$/;
const digest = text => createHash('sha256').update(text).digest('hex');

function versions() {
  const {releases, releaseStamps = []} = read('publication.json');
  const rows = [...releases, ...releaseStamps, ...read('release-corpora.json').corpora,
    ...read('release-work.json').releases];
  return [...new Set([...rows.map(row => row.version), read('release-stamps-1.3.2.json').targetRelease,
    ...readdirSync(data('verification-snapshots'))])].filter(v => versionPattern.test(v)).sort();
}

function category(title) {
  if (/known issues? fixed|\bfixes\b/i.test(title)) return 'fixes';
  if (/upgrad|action required|going back/i.test(title)) return 'upgrade';
  if (/removed and changed|no longer|breaking changes/i.test(title)) return 'breaking-changes';
  if (/security/i.test(title)) return 'security';
  if (/deprecat|removed/i.test(title)) return 'deprecations';
  if (/known issue/i.test(title)) return 'known-issues';
  if (/^new in/i.test(title)) return 'features';
  return 'changes';
}

function extractSections($, elements) {
  const sections = [{heading: 'Summary', category: 'summary', items: []}];
  const path = [];
  for (const element of elements) {
    const node = $(element);
    const text = clean(node);
    if (!text) continue;
    if (node.is('h3,h4,h5,h6') || (node.is('p') && clean(node.children('strong')) === text)) {
      const level = node.is('p') ? 0 : Number(element.tagName[1]) - 3;
      path.length = level;
      path.push(text);
      const heading = path.filter(Boolean).join(' / ');
      sections.push({heading, category: category(heading), items: []});
    } else if (node.is('ul,ol')) {
      for (const li of node.children('li')) sections.at(-1).items.push(clean($(li)));
    } else {
      assert.ok(node.is('p'), 'Unrecognized release note layout');
      sections.at(-1).items.push(text);
    }
  }
  return sections.filter(row => row.items.length);
}

export function publishedNotes(html, {version, commit, tree, publishedAt}) {
  assert.match(version, versionPattern);
  assert.match(commit, /^[a-f0-9]{40}$/);
  assert.match(tree, /^[a-f0-9]{40}$/);
  assert.ok(Number.isFinite(Date.parse(publishedAt)));
  const url = origin + '/' + version + '/release-notes';
  const $ = load(html);
  assert.equal($('link[rel=canonical]').attr('href'), url);
  const article = $('article .theme-doc-markdown');
  assert.equal(article.length, 1);
  article.find('script,style,.hash-link').remove();
  const title = article.children('h2,h3').filter((_, h) => clean($(h)).replace(/^Kamiwaza /, '') === version);
  assert.equal(title.length, 1, 'Expected exactly one release heading for ' + version);
  const intro = clean(article.children('p').first());
  const match = intro.match(/changes in (\d+\.\d+\.\d+) from (\d+\.\d+\.\d+)\b/i);
  const baseline = match?.[1] === version ? match[2] : null;
  const sections = extractSections($, title.nextUntil(title.is('h2') ? 'h2' : 'h2,h3'));
  assert.ok(sections.length, 'No published changes for ' + version);
  const record = {version, baseline, source: {url, commit, tree, publishedAt, pageSha256: digest(html)}, sections};
  assertPublicOutputSafe(JSON.stringify(record));
  return record;
}

async function download(path) {
  const response = await fetch(origin + path, {redirect: 'error', signal: AbortSignal.timeout(20000)});
  if (response.status === 404) return null;
  assert.ok(response.ok, 'Docs returned ' + response.status);
  return response.text();
}

export async function refresh(targets, previous, request = download) {
  const {docs} = JSON.parse(await request('/versions.json'));
  assert.ok(Array.isArray(docs) && docs.length);
  const result = {};
  for (const version of targets) {
    assert.match(version, versionPattern);
    const matches = docs.filter(row => row.version === version);
    assert.ok(matches.length <= 1, 'Ambiguous docs version');
    const entry = matches[0];
    const old = previous[version];
    if (!entry) {
      assert.ok(!old, 'Previously published version disappeared from the docs index');
      continue;
    }
    if (old && old.source.commit === entry.commit && old.source.tree === entry.tree) {
      result[version] = old;
      continue;
    }
    const html = await request('/' + version + '/release-notes');
    if (html === null && !old) continue;
    result[version] = publishedNotes(html, entry);
  }
  return result;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const file = 'release-notes.json';
  const notes = await refresh(versions(), read(file));
  writeFileSync(data(file), JSON.stringify(notes, null, 2) + '\n');
  console.log('Published release notes for ' + Object.keys(notes).join(', '));
}
