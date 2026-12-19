import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { readProjectMeta, type MetaDeps } from './projectMeta.ts';

const deps = (overrides: Partial<MetaDeps>): MetaDeps => ({
  root: '/repo',
  exists: () => false,
  git: () => '',
  ...overrides,
});

describe('readProjectMeta', () => {
  it('dates a submodule by its latest commit outside portfolio.md and docs/portfolio, and shows HEAD', () => {
    const root = mkdtempSync(join(tmpdir(), 'project-meta-'));
    const folder = join(root, 'projects', 'luxcore');
    const git = (args: string[], date = '2026-01-01T00:00:00Z') =>
      execFileSync('git', ['-C', folder, '-c', 'user.name=t', '-c', 'user.email=t@example.com', '-c', 'commit.gpgsign=false', ...args], {
        encoding: 'utf8',
        env: { ...process.env, GIT_AUTHOR_DATE: date, GIT_COMMITTER_DATE: date },
      });
    const commit = (file: string, date: string) => {
      writeFileSync(join(folder, file), date);
      git(['add', file]);
      git(['commit', '-q', '-m', file], date);
    };
    try {
      mkdirSync(folder, { recursive: true });
      git(['init', '-q']);
      commit('main.cpp', '2026-10-01T10:00:00+05:30');
      commit('portfolio.md', '2026-11-30T10:00:00+05:30');
      mkdirSync(join(folder, 'docs', 'portfolio'), { recursive: true });
      commit('docs/portfolio/chart.svg', '2026-12-19T10:00:00+05:30');

      const meta = readProjectMeta('luxcore', null, {
        root,
        exists: () => true,
        git: (args) => execFileSync('git', args, { encoding: 'utf8' }),
      });

      assert.equal(meta.updated?.toISOString(), '2026-10-01T04:30:00.000Z');
      assert.equal(meta.revision, git(['log', '-1', '--format=%h']).trim());
      assert.equal(meta.isSubmodule, true);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  it('dates a plain folder by the date its page records, not by this repository', () => {
    const recorded = new Date('2026-09-02');
    const meta = readProjectMeta('derive', recorded, deps({ git: () => '2026-11-30T00:00:00Z\n' }));
    assert.deepEqual(meta, { updated: recorded, revision: null, isSubmodule: false });
  });

  it('gives a plain folder no date when its page records none', () => {
    const meta = readProjectMeta('derive', null, deps({ git: () => '2026-11-30T00:00:00Z\n' }));
    assert.equal(meta.updated, null);
  });

  it('returns nulls for a submodule when git fails instead of throwing', () => {
    const failing = deps({
      exists: () => true,
      git: () => {
        throw new Error('not a git repository');
      },
    });
    assert.deepEqual(readProjectMeta('luxcore', null, failing), { updated: null, revision: null, isSubmodule: true });
  });

  it('returns no date for a submodule whose output is empty or unparseable', () => {
    for (const output of ['', 'garbage']) {
      assert.equal(readProjectMeta('luxcore', null, deps({ exists: () => true, git: () => output })).updated, null);
    }
  });
});
