import { tokenize } from './search.ts';

export interface LuxHit {
  key: string;
}

/** The part of LuxIndex the portfolio search needs. */
export interface LuxEngine {
  size(): number;
  search(text: string, limit: number): LuxHit[];
  searchQuery(query: string, limit: number): LuxHit[];
  suggest(prefix: string, limit: number): string[];
}

// Terms the query parser reads as one plain word. Anything else is left to search() alone.
const plainTerm = /^[\p{L}\p{N}_]+$/u;
const maxCompletions = 1000;

function addKeys(keys: Set<string>, hits: readonly LuxHit[]): void {
  for (const hit of hits) keys.add(hit.key);
}

/**
 * The documents one query word finds: the word finished (exact, or within LuxCore's typo limits),
 * or the word as the start of any indexed term.
 */
export function termKeys(engine: LuxEngine, term: string, limit: number): Set<string> {
  const keys = new Set<string>();
  // A trailing space tells LuxCore the word is finished, so it looks for typos instead of completing it.
  addKeys(keys, engine.search(`${term} `, limit));
  // LuxCore completes the last word to its most common terms only. The list should drop every entry
  // whose words don't start with the term, so ask for every completion and search for them by name.
  const completions = engine.suggest(term, maxCompletions).filter((t) => plainTerm.test(t));
  if (completions.length > 0) addKeys(keys, engine.searchQuery(completions.join(' OR '), limit));
  addKeys(keys, engine.search(term, limit));
  return keys;
}

/**
 * The keys of the documents that match every word of the query, with the same rules as matchesTokens
 * in search.ts. Null means an empty query, which matches everything.
 */
export function matchingKeys(engine: LuxEngine, query: string): Set<string> | null {
  const terms = tokenize(query);
  if (terms.length === 0) return null;
  const limit = engine.size();
  let result = termKeys(engine, terms[0], limit);
  for (const term of terms.slice(1)) {
    if (result.size === 0) break;
    const keys = termKeys(engine, term, limit);
    result = new Set([...result].filter((key) => keys.has(key)));
  }
  return result;
}

/** The smallest step performance.now() takes here. Browsers coarsen it, often to 0.1 ms. */
export function clockResolution(now: () => number, steps = 20): number {
  let smallest = Infinity;
  let last = now();
  // Bounded, in case the clock is frozen.
  for (let seen = 0, tries = 0; seen < steps && tries < 1e6; tries++) {
    const time = now();
    if (time !== last) {
      smallest = Math.min(smallest, time - last);
      last = time;
      seen++;
    }
  }
  // Subtracting two clock readings leaves float noise, such as 0.09999999 for a 0.1 ms step.
  return Math.round(smallest * 1e4) / 1e4;
}

/** A duration shown no more precisely than the clock measured it. */
export function formatDuration(ms: number, resolution: number): string {
  const decimals = resolution >= 1 ? 0 : resolution >= 0.1 ? 1 : 2;
  const step = 10 ** -decimals;
  if (ms < step) return `< ${step.toFixed(decimals)} ms`;
  return `${ms.toFixed(decimals)} ms`;
}
