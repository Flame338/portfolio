/*
 * Ordered dither in four flat tones, set per panel in CSS. By default --dither-0 is the panel's own colour and
 * --dither-3 the peak, which sits on the panel's bottom edge. The tones rise no further than --dither-reach,
 * and with --dither-text: clear they also fade out below the panel's content.
 *
 * With --dither-mode: field the tones run from darkest to lightest and fill the whole panel instead, lighter
 * towards the top, with noise scaled to the panel so a short band gets a few broad shapes.
 *
 * The shader runs once per cell, and each cell is a whole number of device pixels, so the grid stays
 * even at any display scaling. The Bayer pattern is fixed; only the noise under it moves. Drawing stops
 * off screen, in hidden tabs, and after one frame under reduced motion.
 */

const CELL = 3; // CSS px, before snapping to device pixels
const FPS = 30;
const MIN_REACH = 64; // CSS px; with less room than this the field is a sliver, so it is not drawn
const TOKENS = ['--dither-0', '--dither-1', '--dither-2', '--dither-3'] as const;

const VERTEX = `attribute vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }`;

const FRAGMENT = `
precision highp float;
uniform float uCell;    // cell size in CSS px
uniform float uSpill;   // CSS px of the canvas below the panel's bottom edge
uniform float uReach;   // CSS px
uniform float uTime;
uniform vec2 uSize;     // the panel in CSS px
uniform float uField;   // 1.0 fills the panel, 0.0 rises from its bottom edge
uniform vec3 uC0, uC1, uC2, uC3;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 s = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), s.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), s.x), s.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 5; i++) { v += a * noise(p); p = p * 2.03 + vec2(1.7, 9.2); a *= 0.5; }
  return v;
}
float bayer2(vec2 a) { a = floor(a); return fract(dot(a, vec2(0.5, a.y * 0.75))); }
float bayer4(vec2 a) { return bayer2(0.5 * a) * 0.25 + bayer2(a); }
float bayer8(vec2 a) { return bayer4(0.5 * a) * 0.25 + bayer2(a); }
void main() {
  vec2 cell = floor(gl_FragCoord.xy);
  vec2 px = (cell + 0.5) * uCell;           // CSS px; y counts up from the canvas bottom
  float rise = px.y - uSpill;               // CSS px above the panel's bottom edge
  float t = uTime * 0.09;
  vec2 q = px / 320.0;                      // noise scale in CSS px, the same in every panel
  float light;
  if (uField > 0.5) {
    vec2 uv = vec2(px.x, rise) / uSize;
    vec2 f = (uv * 2.0 - 1.0) * vec2(uSize.x / uSize.y, 1.0);
    float w = fbm(f * 0.8 + vec2(t * 0.35, -t * 0.25)) - 0.5;
    light = uv.y * 0.85 + w * 0.9 + 0.12 * sin(f.x * 1.3 + t * 1.4) + 0.05;
  } else {
    float w = fbm(q + vec2(t * 0.35, -t * 0.25)) - 0.5;
    light = 1.0 - rise / uReach + w * 0.5 + 0.08 * sin(q.x * 1.3 + t * 1.4);
  }
  float level = floor(clamp(light, 0.0, 0.999) * 3.0 + bayer8(cell));
  vec3 col = uC0;
  if (level >= 1.0) col = uC1;
  if (level >= 2.0) col = uC2;
  if (level >= 3.0) col = uC3;
  gl_FragColor = vec4(col, 1.0);
}
`;

/** Converts any CSS colour to sRGB floats. */
function readColours(style: CSSStyleDeclaration): number[][] {
  const probe = document.createElement('canvas');
  probe.width = probe.height = 1;
  const ctx = probe.getContext('2d', { willReadFrequently: true });
  return TOKENS.map((name) => {
    if (!ctx) return [0, 0, 0];
    ctx.clearRect(0, 0, 1, 1);
    ctx.fillStyle = style.getPropertyValue(name).trim() || 'black';
    ctx.fillRect(0, 0, 1, 1);
    const [r = 0, g = 0, b = 0] = ctx.getImageData(0, 0, 1, 1).data;
    return [r / 255, g / 255, b / 255];
  });
}

/** Reads a px or rem length from a custom property. */
function readLength(style: CSSStyleDeclaration, name: string): number {
  const raw = style.getPropertyValue(name).trim();
  const value = parseFloat(raw);
  if (!Number.isFinite(value)) return 0;
  return raw.endsWith('rem') ? value * parseFloat(getComputedStyle(document.documentElement).fontSize) : value;
}

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  return gl.getShaderParameter(shader, gl.COMPILE_STATUS) ? shader : null;
}

function setup(gl: WebGLRenderingContext) {
  const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX);
  const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT);
  const program = gl.createProgram();
  if (!vertex || !fragment || !program) return null;
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(program, 'p');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const at = (name: string) => gl.getUniformLocation(program, name);
  return {
    cell: at('uCell'),
    spill: at('uSpill'),
    reach: at('uReach'),
    time: at('uTime'),
    size: at('uSize'),
    field: at('uField'),
    colours: ['uC0', 'uC1', 'uC2', 'uC3'].map(at),
  };
}

function start(canvas: HTMLCanvasElement) {
  const panel = canvas.parentElement;
  const gl = canvas.getContext('webgl', { antialias: false, depth: false, premultipliedAlpha: false });
  if (!panel || !gl) return;
  let uniforms = setup(gl);
  if (!uniforms) return;

  // Elements without a box, such as the script tag Astro places beside the canvas, have no bottom edge to keep clear of.
  const content = [...panel.children].filter((el) => el !== canvas && el.getClientRects().length > 0);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const style = getComputedStyle(canvas);
  const colours = readColours(style);
  const field = style.getPropertyValue('--dither-mode').trim() === 'field';
  let reach = 1;
  let size = [1, 1];
  let cell = CELL;
  let spill = 0;
  let time = 4;
  let last = 0;
  let visible = false;
  let frame = 0;

  const resize = () => {
    const dpr = devicePixelRatio || 1;
    cell = Math.max(1, Math.round(CELL * dpr)) / dpr;
    const { width, height } = panel.getBoundingClientRect();
    const cols = Math.max(1, Math.ceil(width / cell));
    const rows = Math.max(1, Math.ceil(height / cell));
    canvas.width = cols;
    canvas.height = rows;
    canvas.style.width = `${cols * cell}px`;
    canvas.style.height = `${rows * cell}px`;
    spill = rows * cell - height;
    size = [Math.max(1, width), Math.max(1, height)];
    // Noise adds up to a quarter of the reach, so 0.8 of the free space keeps every cell below the content.
    const panelBottom = panel.getBoundingClientRect().bottom;
    const contentBottom = Math.max(...content.map((el) => el.getBoundingClientRect().bottom), panelBottom - height);
    const free = style.getPropertyValue('--dither-text').trim() === 'clear' ? (panelBottom - contentBottom) * 0.8 : Infinity;
    reach = field ? height : Math.max(1, Math.min(readLength(style, '--dither-reach'), free));
    gl.viewport(0, 0, cols, rows);
  };

  const draw = (now: number) => {
    frame = 0;
    if (!uniforms) return;
    if (reach < MIN_REACH) {
      delete canvas.dataset.ready;
      return;
    }
    const still = motion.matches;
    if (!still && last && now - last < 1000 / FPS - 2) {
      frame = requestAnimationFrame(draw);
      return;
    }
    if (!still && last) time += Math.min(0.1, (now - last) / 1000);
    last = now;
    gl.uniform1f(uniforms.cell, cell);
    gl.uniform1f(uniforms.spill, spill);
    gl.uniform1f(uniforms.reach, reach);
    gl.uniform1f(uniforms.time, time);
    gl.uniform2f(uniforms.size, size[0] ?? 1, size[1] ?? 1);
    gl.uniform1f(uniforms.field, field ? 1 : 0);
    uniforms.colours.forEach((at, i) => gl.uniform3fv(at, colours[i] ?? [0, 0, 0]));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    canvas.dataset.ready = '';
    if (!still && visible && !document.hidden) frame = requestAnimationFrame(draw);
  };

  const wake = () => {
    if (frame || !visible) return;
    last = 0;
    frame = requestAnimationFrame(draw);
  };
  const redraw = () => {
    resize();
    cancelAnimationFrame(frame);
    frame = 0;
    wake();
  };

  const sizes = new ResizeObserver(redraw);
  for (const el of [panel, ...content]) sizes.observe(el);
  new IntersectionObserver(([entry]) => {
    visible = entry?.isIntersecting ?? true;
    wake();
  }).observe(panel);
  document.addEventListener('visibilitychange', wake);
  motion.addEventListener('change', redraw);

  // Moving the window to a display with another scale changes the device-pixel cell size.
  const watchScale = () =>
    matchMedia(`(resolution: ${devicePixelRatio}dppx)`).addEventListener(
      'change',
      () => {
        redraw();
        watchScale();
      },
      { once: true },
    );
  watchScale();

  canvas.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
    cancelAnimationFrame(frame);
    frame = 0;
    uniforms = null;
    delete canvas.dataset.ready;
  });
  canvas.addEventListener('webglcontextrestored', () => {
    uniforms = setup(gl);
    redraw();
  });

  resize();
}

document.querySelectorAll<HTMLCanvasElement>('canvas[data-dither]').forEach(start);
