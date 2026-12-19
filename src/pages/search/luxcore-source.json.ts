import type { APIRoute } from 'astro';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildCorpus, corpusFile } from '../../lib/corpus.ts';

// LuxCore's source and docs at the checked-out submodule commit, for the hero search to index in the browser.
export const GET: APIRoute = () => {
  const folder = join(process.cwd(), 'projects', 'luxcore');
  const git = (...args: string[]) =>
    execFileSync('git', ['-C', folder, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  let corpus = buildCorpus('https://github.com/Flame338/LuxCore', '', []);
  if (existsSync(join(folder, '.git'))) {
    const files = git('ls-files')
      .split('\n')
      .filter(corpusFile)
      .map((path) => ({ path, text: readFileSync(join(folder, path), 'utf8') }));
    corpus = buildCorpus(corpus.repo, git('rev-parse', 'HEAD'), files);
  }
  return new Response(JSON.stringify(corpus), { headers: { 'Content-Type': 'application/json' } });
};
