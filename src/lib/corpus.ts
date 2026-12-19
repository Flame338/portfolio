// The demo corpus for the hero search: LuxCore's own source and docs, cut into passages of a few lines.

export interface Passage {
  path: string;
  line: number;
  text: string;
}

export interface Corpus {
  repo: string;
  commit: string;
  files: string[];
  /** [index into files, first line, text] */
  passages: [number, number, string][];
}

// Tests are left out: they are half the corpus, and their deliberate typos would answer typo queries literally.
export const corpusFile = (path: string): boolean =>
  !path.startsWith('tests/') && (/\.(md|cpp|h|c|py)$/.test(path) || path === 'Makefile');

/**
 * Splits a file at blank lines into passages of at least `min` lines, and cuts any passage at `max` lines.
 * Lines are trimmed: the search and the one-line snippets don't need the indentation.
 */
export function passages(path: string, text: string, min = 4, max = 20): Passage[] {
  const result: Passage[] = [];
  let lines: string[] = [];
  let start = 0;
  const flush = () => {
    if (lines.length > 0) result.push({ path, line: start, text: lines.join('\n') });
    lines = [];
  };
  text.split(/\r?\n/).forEach((raw, i) => {
    const line = raw.trim();
    if (!line) {
      if (lines.length >= min) flush();
      return;
    }
    if (lines.length === 0) start = i + 1;
    lines.push(line);
    if (lines.length >= max) flush();
  });
  flush();
  return result;
}

export function buildCorpus(repo: string, commit: string, files: { path: string; text: string }[]): Corpus {
  const paths = files.map((file) => file.path);
  return {
    repo,
    commit,
    files: paths,
    passages: files.flatMap((file, index) =>
      passages(file.path, file.text).map((p): [number, number, string] => [index, p.line, p.text]),
    ),
  };
}

export const sourceLink = (corpus: Pick<Corpus, 'repo' | 'commit'>, path: string, line: number): string =>
  `${corpus.repo}/blob/${corpus.commit}/${path}#L${line}`;
