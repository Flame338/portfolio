# LuxCore in the browser

`luxcore.wasm`, `luxcore.mjs` and `luxcore.d.mts` are copied from
[cf_ai_triage](https://github.com/Flame338/cf_ai_triage) `src/luxcore/` at `ece5e08`. That build is
LuxCore `a5343ff` compiled with Emscripten 4.0.0 (`-Oz`, `-sENVIRONMENT=web`, `-sFILESYSTEM=0`, only the
in-memory C API exported). Emscripten is not needed to build this site; to update LuxCore, rebuild in that
repository and copy the three files again.

Changed on the way:

- `luxcore.d.mts`: `instantiateWasm` may return a promise of the exports, which is what the glue awaits.
- `index.ts` is a trimmed copy of Triage's wrapper. Triage instantiates a `WebAssembly.Module` that Wrangler
  compiles; here `instantiateLuxCore` takes a function, and `src/scripts/luxcore.ts` streams the `.wasm`
  from its hashed asset URL, so the `/portfolio` base path applies.

| | bytes |
|---|---|
| `luxcore.wasm` | 290,220 (119,156 gzip) |
| `luxcore.mjs` after Vite | 9,774 (4,111 gzip) |

The page loads these only when the search box first gets focus. The corpus it searches,
`/search/luxcore-source.json`, is built from the `projects/luxcore` submodule by
`src/pages/search/luxcore-source.json.ts`.
