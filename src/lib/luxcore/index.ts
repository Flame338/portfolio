import createLuxCore, { type LuxCoreModule } from './luxcore.mjs';

export type { LuxCoreModule };

const OK = 0;
const NOT_FOUND = 2;

export interface Hit {
  key: string;
  score: number;
}

export interface SnippetOptions {
  length?: number;
  startMarker?: string;
  endMarker?: string;
  ellipsis?: string;
}

/** Instantiates the module from its imports, for example with WebAssembly.instantiateStreaming. */
export type Instantiate = (imports: WebAssembly.Imports) => Promise<WebAssembly.WebAssemblyInstantiatedSource>;

const encoder = new TextEncoder();
const decoder = new TextDecoder();

export function instantiateLuxCore(instantiate: Instantiate): Promise<LuxCoreModule> {
  return createLuxCore({
    // The glue awaits what this returns and reads the exports from it.
    instantiateWasm: (imports, receiveInstance) =>
      instantiate(imports).then(({ instance, module }) => receiveInstance(instance, module)),
  });
}

class Frame {
  readonly m: LuxCoreModule;
  private readonly cleanups: (() => void)[] = [];

  constructor(m: LuxCoreModule) {
    this.m = m;
  }

  alloc(size: number): number {
    const ptr = this.m._malloc(Math.max(size, 1));
    if (ptr === 0) throw new Error('LuxCore: out of memory');
    this.cleanups.push(() => this.m._free(ptr));
    return ptr;
  }

  slot(): number {
    const ptr = this.alloc(4);
    this.m.HEAPU32[ptr >>> 2] = 0;
    return ptr;
  }

  read(slot: number): number {
    return this.m.HEAPU32[slot >>> 2];
  }

  string(value: string): [number, number] {
    const capacity = value.length * 3;
    const ptr = this.alloc(capacity);
    // Take HEAPU8 after _malloc: growing memory replaces the view.
    const { written } = encoder.encodeInto(value, this.m.HEAPU8.subarray(ptr, ptr + capacity));
    return [ptr, written];
  }

  defer(cleanup: () => void): void {
    this.cleanups.push(cleanup);
  }

  release(): void {
    for (let i = this.cleanups.length - 1; i >= 0; i--) this.cleanups[i]();
  }
}

function withFrame<T>(m: LuxCoreModule, body: (f: Frame) => T): T {
  const frame = new Frame(m);
  try {
    return body(frame);
  } finally {
    frame.release();
  }
}

function check(m: LuxCoreModule, status: number): void {
  if (status !== OK) {
    const ptr = m._lux_status_message(status);
    const end = m.HEAPU8.indexOf(0, ptr);
    throw new Error(`LuxCore: ${utf8(m, ptr, end - ptr)}`);
  }
}

function utf8(m: LuxCoreModule, ptr: number, length: number): string {
  return decoder.decode(m.HEAPU8.subarray(ptr, ptr + length));
}

function takeText(f: Frame, text: number): string {
  const { m } = f;
  f.defer(() => m._lux_text_free(text));
  return utf8(m, m._lux_text_data(text), m._lux_text_length(text));
}

function takeHits(f: Frame, hits: number): Hit[] {
  const { m } = f;
  f.defer(() => m._lux_hits_free(hits));
  const length = f.slot();
  const result: Hit[] = [];
  for (let i = 0, n = m._lux_hits_count(hits); i < n; i++) {
    const key = m._lux_hits_key(hits, i, length);
    result.push({ key: utf8(m, key, f.read(length)), score: m._lux_hits_score(hits, i) });
  }
  return result;
}

function takeStrings(f: Frame, strings: number): string[] {
  const { m } = f;
  f.defer(() => m._lux_strings_free(strings));
  const length = f.slot();
  const result: string[] = [];
  for (let i = 0, n = m._lux_strings_count(strings); i < n; i++) {
    const ptr = m._lux_strings_get(strings, i, length);
    result.push(utf8(m, ptr, f.read(length)));
  }
  return result;
}

/** One LuxCore index in WebAssembly memory. Adapted from the Workers wrapper in cf_ai_triage. */
export class LuxIndex {
  private readonly m: LuxCoreModule;
  private readonly ptr: number;

  constructor(m: LuxCoreModule) {
    this.m = m;
    this.ptr = withFrame(m, (f) => {
      const config = f.slot();
      m.HEAPU32[config >>> 2] = 0; // no phrase positions: the site never runs phrase queries
      const out = f.slot();
      check(m, m._lux_index_create_with(config, out));
      return f.read(out);
    });
    if (this.ptr === 0) throw new Error('LuxCore: index not created');
  }

  add(key: string, title: string, body: string): void {
    withFrame(this.m, (f) => {
      const [k, kl] = f.string(key);
      const [t, tl] = f.string(title);
      const [b, bl] = f.string(body);
      check(this.m, this.m._lux_index_add(this.ptr, k, kl, t, tl, b, bl));
    });
  }

  size(): number {
    return withFrame(this.m, (f) => {
      const size = f.slot();
      check(this.m, this.m._lux_index_size(this.ptr, size));
      return f.read(size);
    });
  }

  /** Typed text: ranked, typo-tolerant, and the unfinished last word is completed. */
  search(query: string, limit = 10): Hit[] {
    return withFrame(this.m, (f) => {
      const [q, ql] = f.string(query);
      const out = f.slot();
      check(this.m, this.m._lux_index_search(this.ptr, q, ql, limit, out));
      return takeHits(f, f.read(out));
    });
  }

  /** Query syntax: whole words, no completion, no typos. */
  searchQuery(query: string, limit = 10): Hit[] {
    return withFrame(this.m, (f) => {
      const [q, ql] = f.string(query);
      const out = f.slot();
      const offset = f.slot();
      check(this.m, this.m._lux_index_search_query(this.ptr, q, ql, limit, out, offset));
      return takeHits(f, f.read(out));
    });
  }

  /** Index terms that complete the last word, most common first. */
  suggest(prefix: string, limit = 10): string[] {
    return withFrame(this.m, (f) => {
      const [q, ql] = f.string(prefix);
      const out = f.slot();
      check(this.m, this.m._lux_index_suggest(this.ptr, q, ql, limit, out));
      return takeStrings(f, f.read(out));
    });
  }

  snippet(key: string, field: 'title' | 'body', query: string, options: SnippetOptions = {}): string | null {
    return withFrame(this.m, (f) => {
      const [k, kl] = f.string(key);
      const [fi, fl] = f.string(field);
      const [q, ql] = f.string(query);
      const markers: [number, number][] = [options.startMarker, options.endMarker, options.ellipsis].map((text) =>
        text === undefined ? [0, 0] : f.string(text),
      );
      // lux_snippet_options: size_t length, then (pointer, length) for start marker, end marker, ellipsis.
      const opts = f.alloc(7 * 4);
      this.m.HEAPU32.set([options.length ?? 0, ...markers.flat()], opts >>> 2);
      const out = f.slot();
      const status = this.m._lux_index_snippet(this.ptr, k, kl, fi, fl, q, ql, opts, out);
      if (status === NOT_FOUND) return null;
      check(this.m, status);
      return takeText(f, f.read(out));
    });
  }
}
