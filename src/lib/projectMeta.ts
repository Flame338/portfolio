import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

export interface ProjectMeta {
  updated: Date | null;
  revision: string | null;
  isSubmodule: boolean;
}

export interface MetaDeps {
  root: string;
  exists: (path: string) => boolean;
  git: (args: string[]) => string;
}

const root = process.cwd();

const defaultDeps: MetaDeps = {
  root,
  exists: existsSync,
  git: (args) => execFileSync('git', args, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: 15_000 }),
};

const parseDate = (text: string): Date | null => {
  if (!text) return null;
  const date = new Date(text);
  return Number.isNaN(date.getTime()) ? null : date;
};

export function readProjectMeta(slug: string, recorded: Date | null, deps: MetaDeps = defaultDeps): ProjectMeta {
  const folder = join(deps.root, 'projects', slug);
  const isSubmodule = deps.exists(join(folder, '.git'));
  // This repository's history of a plain folder only shows edits to the page, so the page records the date.
  if (!isSubmodule) return { updated: recorded, revision: null, isSubmodule };
  const log = (...args: string[]) => deps.git(['-C', folder, 'log', '-1', ...args]).trim();
  try {
    const revision = log('--format=%h') || null;
    // The page and its pictures are about the project, so editing them doesn't date the project.
    const updated = parseDate(log('--format=%cI', '--', '.', ':(exclude)portfolio.md', ':(exclude)docs/portfolio'));
    return { updated, revision, isSubmodule };
  } catch {
    return { updated: null, revision: null, isSubmodule };
  }
}
