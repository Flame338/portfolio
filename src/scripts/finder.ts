import { sourceLink, type Corpus } from '../lib/corpus.ts';
import { clockResolution, formatDuration, matchingKeys } from '../lib/luxSearch.ts';
import type { LuxIndex } from '../lib/luxcore/index.ts';
import { matchesTokens } from '../lib/search.ts';

const input = document.querySelector<HTMLInputElement>('#finder-input');
const count = document.querySelector<HTMLElement>('#finder-count');
const empty = document.querySelector<HTMLElement>('#finder-empty');
const demo = document.querySelector<HTMLElement>('#finder-demo');
const foot = document.querySelector<HTMLElement>('#finder-foot');
const showAll = document.querySelector<HTMLButtonElement>('#finder-all');
const rows = [...document.querySelectorAll<HTMLElement>('[data-finder-row]')].map((element) => ({
  element,
  tokens: (element.dataset.tokens ?? '').split(' '),
  highlight: element.hasAttribute('data-highlight'),
}));

// With nothing typed the list shows only the highlights, until the visitor asks for all of it.
let expanded = false;

// Until LuxCore has loaded, or if it can't, the plain search in search.ts answers. Both follow the same rules.
let portfolio: LuxIndex | null = null;
let source: { corpus: Corpus; index: LuxIndex; resolution: number } | null = null;

const status = demo?.querySelector<HTMLElement>('[data-demo-status]');
const hitItems = [...(demo?.querySelectorAll<HTMLElement>('[data-demo-hit]') ?? [])];
const hint = hitItems[0]?.textContent ?? '';
const start = '\u0002';
const end = '\u0003';

function setStatus(text: string) {
  if (status) status.textContent = text;
}

// The snippet arrives with private markers around the matched words; turn them into <mark> without parsing HTML.
function marked(snippet: string): Node[] {
  return snippet.split(start).flatMap((part, i) => {
    if (i === 0) return [document.createTextNode(part)];
    const [hit, rest = ''] = part.split(end);
    const mark = document.createElement('mark');
    mark.textContent = hit;
    return [mark, document.createTextNode(rest)];
  });
}

function showSource(query: string) {
  if (!source) return;
  const { corpus, index, resolution } = source;
  const size = `LuxCore source · ${corpus.passages.length.toLocaleString('en-US')} passages`;
  if (!query.trim()) {
    setStatus(size);
    hitItems.forEach((item, i) => item.replaceChildren(i === 0 ? hint : ''));
    hitItems[0]?.classList.add('finder-hint');
    return;
  }
  // LuxCore completes the word being typed but forgives typos only in finished words,
  // so a second search treats the last word as finished and fills any slots the first left.
  const before = performance.now();
  const typing = index.search(query, hitItems.length);
  const finished = /\s$/.test(query) ? [] : index.search(`${query} `, hitItems.length);
  const took = performance.now() - before;
  const seen = new Set(typing.map((hit) => hit.key));
  const hits = [...typing, ...finished.filter((hit) => !seen.has(hit.key))].slice(0, hitItems.length);
  setStatus(`${size} · ${formatDuration(took, resolution)}`);
  hitItems[0]?.classList.remove('finder-hint');
  hitItems.forEach((item, i) => {
    const hit = hits[i];
    if (!hit) {
      item.replaceChildren(i === 0 ? 'No passage matches.' : '');
      return;
    }
    const [file, line, text] = corpus.passages[Number(hit.key)];
    const path = corpus.files[file];
    const link = document.createElement('a');
    link.href = sourceLink(corpus, path, line);
    link.textContent = `${path}:${line}`;
    const snippet = index.snippet(hit.key, 'body', query, { length: 60, startMarker: start, endMarker: end, ellipsis: '…' });
    const body = document.createElement('span');
    body.replaceChildren(...marked(snippet ?? text));
    item.replaceChildren(link, ' ', body);
  });
}

if (input && count && empty) {
  const update = () => {
    let keys: Set<string> | null | undefined;
    try {
      if (portfolio) keys = matchingKeys(portfolio, input.value);
    } catch {
      portfolio = null;
    }
    const typed = input.value.trim() !== '';
    const compact = !typed && !expanded && rows.some((row) => row.highlight);
    let hits = 0;
    rows.forEach(({ element, tokens, highlight }, i) => {
      const hit = keys === undefined ? matchesTokens(tokens, input.value) : keys === null || keys.has(String(i));
      element.hidden = compact ? !highlight : !hit;
      if (!element.hidden) hits++;
    });
    const engine = portfolio ? 'LuxCore WASM · ' : '';
    count.textContent = `${engine}${hits} of ${rows.length} entries`;
    empty.hidden = hits > 0;
    if (foot) foot.hidden = typed || !rows.some((row) => row.highlight);
    if (showAll) {
      showAll.textContent = expanded ? 'Show highlights' : `Show all ${rows.length}`;
      showAll.setAttribute('aria-expanded', String(expanded));
    }
    try {
      showSource(input.value);
    } catch {
      source = null;
      setStatus('LuxCore source · not available');
    }
  };

  const load = async () => {
    setStatus('LuxCore source · loading');
    try {
      const { loadLuxCore, portfolioIndex, corpusIndex } = await import('./luxcore.ts');
      const luxcore = await loadLuxCore();
      portfolio = portfolioIndex(luxcore, rows);
      update();
      const { corpus, index } = await corpusIndex(luxcore, demo?.dataset.corpus ?? '');
      if (corpus.passages.length === 0) throw new Error('empty corpus');
      source = { corpus, index, resolution: clockResolution(() => performance.now()) };
      update();
    } catch {
      setStatus(portfolio ? 'LuxCore source · not available' : 'LuxCore did not load · plain search');
    }
  };

  showAll?.addEventListener('click', () => {
    expanded = !expanded;
    update();
  });

  // '/' jumps to the search box from anywhere that isn't already taking text.
  document.addEventListener('keydown', (event) => {
    if (event.key !== '/' || event.ctrlKey || event.metaKey || event.altKey) return;
    const target = event.target as HTMLElement | null;
    if (target?.closest('input, textarea, select, [contenteditable=""], [contenteditable="true"]')) return;
    event.preventDefault();
    input.focus();
  });

  input.addEventListener('focus', load, { once: true });
  input.addEventListener('input', update);
  update();
}
