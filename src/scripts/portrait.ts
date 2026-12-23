/**
 * Redraws the portrait as screentone: a grid of dots sized by how dark the drawing is.
 * It is pencilled in blue, then inked. The pointer blows the dots around, and any dot
 * out of place turns back to pencil until it settles.
 */
import { calm } from './base';

const REACH = 90;
const SKETCH = 700;
const INK = 1100;

const canvas = document.querySelector<HTMLCanvasElement>('.portrait canvas')!;
const image = document.querySelector<HTMLImageElement>('.portrait img')!;
const pen = canvas.getContext('2d')!;

interface Dot { homeX: number; homeY: number; x: number; y: number; vx: number; vy: number; size: number; turn: number }
let dots: Dot[] = [];
let start = 0;
let frame = 0;
const pointer = { x: 0, y: 0, vx: 0, vy: 0, live: false };

function sample() {
  const side = canvas.clientWidth;
  const ratio = Math.min(devicePixelRatio, 2);
  canvas.width = canvas.height = side * ratio;
  pen.setTransform(ratio, 0, 0, ratio, 0, 0);

  const step = Math.max(3.6, side / 130);
  const cells = Math.round(side / step);
  const small = new OffscreenCanvas(cells, cells).getContext('2d')!;
  small.imageSmoothingQuality = 'high';
  small.drawImage(image, 0, 0, cells, cells);
  const { data } = small.getImageData(0, 0, cells, cells);

  dots = [];
  for (let row = 0; row < cells; row++) {
    for (let col = 0; col < cells; col++) {
      const dark = 1 - data[(row * cells + col) * 4]! / 255;
      const fade = Math.min(1, ((cells - row) / cells) * 5);
      const size = step * 0.66 * Math.sqrt(Math.max(0, dark - 0.2)) * fade;
      if (size < step * 0.1) continue;
      const x = (col + (row % 2 ? 0.75 : 0.25)) * step;
      const y = (row + 0.5) * step;
      dots.push({ homeX: x, homeY: y, x, y, vx: 0, vy: 0, size, turn: (x + y) / (side * 2) + Math.random() * 0.12 });
    }
  }
}

function draw(now: number) {
  const age = now - start;
  const style = getComputedStyle(canvas);
  const ink = new Path2D();
  const pencil = new Path2D();
  let moving = age < SKETCH + INK * 1.2;

  for (const dot of dots) {
    if (pointer.live) {
      const dx = dot.x - pointer.x;
      const dy = dot.y - pointer.y;
      const near = 1 - Math.hypot(dx, dy) / REACH;
      if (near > 0) {
        dot.vx += (pointer.vx * 0.09 + dx * 0.012) * near;
        dot.vy += (pointer.vy * 0.09 + dy * 0.012) * near;
      }
    }
    dot.vx = (dot.vx + (dot.homeX - dot.x) * 0.035) * 0.86;
    dot.vy = (dot.vy + (dot.homeY - dot.y) * 0.035) * 0.86;
    dot.x += dot.vx;
    dot.y += dot.vy;
    const away = Math.abs(dot.homeX - dot.x) + Math.abs(dot.homeY - dot.y);
    if (away > 0.05) moving = true;

    const grown = Math.min(1, Math.max(0, age / SKETCH - dot.turn * 0.6) * 2.5);
    if (!grown) continue;
    const path = away > 3 || age < SKETCH + dot.turn * INK ? pencil : ink;
    path.moveTo(dot.x + dot.size, dot.y);
    path.arc(dot.x, dot.y, dot.size * grown, 0, 7);
  }

  pen.clearRect(0, 0, canvas.width, canvas.height);
  pen.fillStyle = style.getPropertyValue('--pencil');
  pen.fill(pencil);
  pen.fillStyle = style.getPropertyValue('--ink');
  pen.fill(ink);

  pointer.vx *= 0.8;
  pointer.vy *= 0.8;
  frame = moving || pointer.live ? requestAnimationFrame(draw) : 0;
}

const wake = () => (frame ||= requestAnimationFrame(draw));

await image.decode();
sample();
image.parentElement!.classList.add('drawn');
start = calm.matches ? -1e6 : performance.now();
wake();

let width = canvas.clientWidth;
new ResizeObserver(() => {
  if (canvas.clientWidth === width) return;
  width = canvas.clientWidth;
  sample();
  wake();
}).observe(canvas);
new MutationObserver(wake).observe(document.documentElement, { attributeFilter: ['data-theme'] });

if (!calm.matches) {
  canvas.addEventListener('pointermove', (event) => {
    if (pointer.live) {
      pointer.vx = event.offsetX - pointer.x;
      pointer.vy = event.offsetY - pointer.y;
    }
    Object.assign(pointer, { x: event.offsetX, y: event.offsetY, live: true });
    wake();
  });
  for (const type of ['pointerleave', 'pointercancel'] as const) canvas.addEventListener(type, () => (pointer.live = false));
}
