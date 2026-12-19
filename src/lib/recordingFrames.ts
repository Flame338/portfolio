import type { Element } from 'hast';
import type { HastPluginDefinition } from 'satteri';

/**
 * Puts each GIF in a write-up in a frame that scrolls sideways. The GIFs are terminal recordings, about
 * 1,100 px wide, so on a phone they would shrink until the terminal text is a few pixels tall; inside the
 * frame they keep a readable size instead (see .recording in global.css). Other images are left alone.
 *
 * The image node itself is only wrapped, never copied, so Astro's own image step still finds it.
 */
export const recordingFrames: HastPluginDefinition = {
  name: 'recording-frames',
  element: {
    filter: ['img'],
    visit(image, ctx) {
      if (!isRecording(image)) return;
      const paragraph = ctx.parent(image);
      if (paragraph.type !== 'element' || paragraph.tagName !== 'p' || !holdsOnly(paragraph, image)) return;
      ctx.setField(paragraph, 'tagName', 'figure');
      ctx.setProperty(paragraph, 'className', ['recording']);
      ctx.wrapNode(image, {
        type: 'element',
        tagName: 'div',
        properties: { className: ['recording-frame'], tabIndex: 0, role: 'region', ariaLabel: 'Terminal recording' },
        children: [],
      });
      ctx.appendChild(paragraph, {
        type: 'element',
        tagName: 'figcaption',
        properties: { className: ['recording-hint', 'mono'] },
        children: [{ type: 'text', value: 'Swipe sideways to see the whole terminal.' }],
      });
    },
  },
};

function isRecording(image: Readonly<Element>): boolean {
  const src = image.properties.src;
  return typeof src === 'string' && /\.gif$/i.test(src.split(/[?#]/)[0] ?? '');
}

/** Whether the paragraph holds the image and nothing else but whitespace. */
function holdsOnly(paragraph: Readonly<Element>, image: Readonly<Element>): boolean {
  const others = paragraph.children.filter((child) => !(child.type === 'text' && child.value.trim() === ''));
  return others.length === 1 && others[0]?.type === 'element' && others[0].tagName === 'img' && others[0].properties.src === image.properties.src;
}
