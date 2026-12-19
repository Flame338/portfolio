import assert from 'node:assert/strict';
import { test } from 'node:test';
import { markdownToHtml } from 'satteri';
import { recordingFrames } from './recordingFrames.ts';

const render = async (markdown: string): Promise<string> =>
  (await markdownToHtml(markdown, { hastPlugins: [recordingFrames] })).html;

test('a GIF on its own line goes into a frame that scrolls, with a hint', async () => {
  const html = await render('Before.\n\n![Recall searching](docs/portfolio/search.gif)\n\nAfter.\n');
  assert.match(
    html,
    /<figure class="recording"><div class="recording-frame" tabindex="0" role="region" aria-label="Terminal recording"><img src="docs\/portfolio\/search.gif" alt="Recall searching"><\/div><figcaption class="recording-hint mono">Swipe sideways to see the whole terminal.<\/figcaption><\/figure>/,
  );
  assert.match(html, /<p>Before.<\/p>/);
  assert.match(html, /<p>After.<\/p>/);
});

test('other images, and GIFs inside running text, stay as they are', async () => {
  assert.equal(await render('![Loop](docs/portfolio/loop.svg)\n'), '<p><img src="docs/portfolio/loop.svg" alt="Loop"></p>\n');
  assert.doesNotMatch(await render('See ![it](a.gif) here.\n'), /recording/);
});
