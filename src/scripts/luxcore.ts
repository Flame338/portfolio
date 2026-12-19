// Loaded on the first focus of the search box: LuxCore in WebAssembly, and its own source to search.
import type { Corpus } from '../lib/corpus.ts';
import { instantiateLuxCore, LuxIndex, type LuxCoreModule } from '../lib/luxcore/index.ts';
import wasmUrl from '../lib/luxcore/luxcore.wasm?url';

async function instantiate(imports: WebAssembly.Imports): Promise<WebAssembly.WebAssemblyInstantiatedSource> {
  try {
    return await WebAssembly.instantiateStreaming(fetch(wasmUrl), imports);
  } catch {
    // A server that sends the wrong MIME type defeats streaming, not the module.
    const response = await fetch(wasmUrl);
    if (!response.ok) throw new Error(`${response.status} ${wasmUrl}`);
    return WebAssembly.instantiate(await response.arrayBuffer(), imports);
  }
}

export const loadLuxCore = (): Promise<LuxCoreModule> => instantiateLuxCore(instantiate);

export function portfolioIndex(luxcore: LuxCoreModule, rows: readonly { tokens: readonly string[] }[]): LuxIndex {
  const index = new LuxIndex(luxcore);
  rows.forEach((row, i) => index.add(String(i), '', row.tokens.join(' ')));
  return index;
}

const nextTask = () => new Promise((resolve) => setTimeout(resolve));

/** Fetches the corpus and indexes it in slices, so typing stays smooth meanwhile. */
export async function corpusIndex(luxcore: LuxCoreModule, url: string): Promise<{ corpus: Corpus; index: LuxIndex }> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${response.status} ${url}`);
  const corpus: Corpus = await response.json();
  const index = new LuxIndex(luxcore);
  let slice = performance.now();
  for (const [i, [file, , text]] of corpus.passages.entries()) {
    index.add(String(i), corpus.files[file], text);
    if (performance.now() - slice > 8) {
      await nextTask();
      slice = performance.now();
    }
  }
  return { corpus, index };
}
