import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import { workEntries } from '../data/portfolio.ts';
import { passages, sourceLink } from './corpus.ts';
import { sampleProjects } from './fixtures.ts';
import { clockResolution, formatDuration, matchingKeys } from './luxSearch.ts';
import { instantiateLuxCore, LuxIndex } from './luxcore/index.ts';
import { projectEntry } from './projectModel.ts';
import { entryTokens, search } from './search.ts';

const entries = [...sampleProjects.map((project) => projectEntry(project, '/portfolio')), ...workEntries];

const bytes = readFileSync(new URL('./luxcore/luxcore.wasm', import.meta.url));
const luxcore = await instantiateLuxCore((imports) => WebAssembly.instantiate(bytes, imports));
// The page indexes each row's tokens, the same text the plain search reads.
const index = new LuxIndex(luxcore);
for (const entry of entries) index.add(entry.id, '', entryTokens(entry).join(' '));

const luxIds = (query: string) => {
  const keys = matchingKeys(index, query);
  return entries.filter((entry) => keys === null || keys.has(entry.id)).map((entry) => entry.id);
};
const jsIds = (query: string) => search(entries, query).map((entry) => entry.id);

describe('matchingKeys through LuxCore WASM', () => {
  it('matches everything for an empty or blank query', () => {
    assert.equal(matchingKeys(index, ''), null);
    assert.equal(matchingKeys(index, '   '), null);
  });

  it('gives the same results as the plain search', () => {
    const queries = [
      'serch', 'rust', 'angulr', 'angular spanish', 'rust spanish', 'rus', 'rx', 'sqk', 'ruxt', 'srach',
      'angluar', 'godot', 'tape', 'zzzzqx', 'lucene zzzzqx', 'bm25', 's', 'a', 'sp', 'an', 'c++', 'spring boot',
      'search ', 'equifax', 'go', 'wasm',
    ];
    for (const query of queries) assert.deepEqual(luxIds(query), jsIds(query), `query ${JSON.stringify(query)}`);
  });

  it('finds LuxCore and Recall from the typo "serch"', () => {
    assert.deepEqual(luxIds('serch'), ['luxcore', 'recall']);
  });

  it('keeps to the typo limits', () => {
    assert.deepEqual(luxIds('rx'), []);
    assert.ok(luxIds('ruxt').includes('recall'));
    assert.ok(!luxIds('srach').includes('luxcore'));
    assert.deepEqual(luxIds('angluar'), ['delivery']);
  });
});

describe('passages', () => {
  it('cuts at blank lines once a passage has enough lines, and keeps line numbers', () => {
    const text = 'a\nb\n\nc\nd\ne\n\n\n  f\ng\n';
    assert.deepEqual(passages('x.md', text, 3), [
      { path: 'x.md', line: 1, text: 'a\nb\nc\nd\ne' },
      { path: 'x.md', line: 9, text: 'f\ng' },
    ]);
  });

  it('cuts a long block at the maximum', () => {
    const text = Array.from({ length: 5 }, (_, i) => `line ${i}`).join('\n');
    assert.deepEqual(
      passages('x.cpp', text, 1, 2).map((p) => p.line),
      [1, 3, 5],
    );
  });

  it('links a passage to its line on GitHub', () => {
    assert.equal(
      sourceLink({ repo: 'https://github.com/a/b', commit: 'abc' }, 'src/x.cpp', 12),
      'https://github.com/a/b/blob/abc/src/x.cpp#L12',
    );
  });
});

describe('durations', () => {
  it('shows no more precision than the clock has', () => {
    assert.equal(formatDuration(0.2, 0.1), '0.2 ms');
    assert.equal(formatDuration(0.04, 0.1), '< 0.1 ms');
    assert.equal(formatDuration(0.213, 0.005), '0.21 ms');
    assert.equal(formatDuration(0.4, 1), '< 1 ms');
    assert.equal(formatDuration(3.2, 1), '3 ms');
  });

  it('measures the smallest step of a clock', () => {
    let t = 1234.5;
    assert.equal(clockResolution(() => (t += 0.1), 5), 0.1);
    assert.equal(clockResolution(() => 7), Infinity);
  });
});
