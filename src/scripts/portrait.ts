/**
 * Redraws the portrait as a grid of dots sized by how dark the drawing is. The dots fly in and
 * settle, and the pointer blows them around. A dot that is out of place is green.
 */
import { calm } from './base';

const canvas = document.querySelector<HTMLCanvasElement>('.portrait canvas')!;
const image = document.querySelector<HTMLImageElement>('.portrait img')!;
const pen = canvas.getContext('2d')!;

interface Dot { homeX: number; homeY: number; x: number; y: number; vx: number; vy: number; size: number }
let dots: Dot[] = [];
let side = 0;
let frame = 0;
const pointer = { x: 0, y: 0, vx: 0, vy: 0, live: false };

function sample(scatter: number) {
  side = canvas.clientWidth;
  const ratio = Math.min(devicePixelRatio, 2);
  canvas.width = canvas.height = side * ratio;
  pen.setTransform(ratio, 0, 0, ratio, 0, 0);

  const cells = Math.min(112, Math.round(side / 2.6));
  const step = side / cells;
  const small = new OffscreenCanvas(cells, cells).getContext('2d')!;
  small.imageSmoothingQuality = 'high';
  small.drawImage(image, 0, 0, cells, cells);
  const { data } = small.getImageData(0, 0, cells, cells);

  dots = [];
  for (let row = 0; row < cells; row++) {
    for (let col = 0; col < cells; col++) {
      const dark = 1 - data[(row * cells + col) * 4]! / 255;
      const fade = Math.min(1, ((cells - row) / cells) * 4);
      const size = step * 0.6 * Math.sqrt(Math.max(0, dark - 0.2)) * fade;
      if (size < step * 0.1) continue;
      const homeX = (col + (row % 2 ? 0.75 : 0.25)) * step;
      const homeY = (row + 0.5) * step;
      const angle = Math.random() * Math.PI * 2;
      const away = scatter * side * (0.2 + Math.random() * 0.5);
      dots.push({ homeX, homeY, x: homeX + Math.cos(angle) * away, y: homeY + Math.sin(angle) * away, vx: 0, vy: 0, size });
    }
  }
}

function draw() {
  const reach = side * 0.17;
  const settled = new Path2D();
  const loose = new Path2D();
  let moving = false;

  for (const dot of dots) {
    if (pointer.live) {
      const dx = dot.x - pointer.x;
      const dy = dot.y - pointer.y;
      const near = 1 - Math.hypot(dx, dy) / reach;
      if (near > 0) {
        dot.vx += (pointer.vx * 0.07 + dx * 0.012) * near;
        dot.vy += (pointer.vy * 0.07 + dy * 0.012) * near;
      }
    }
    dot.vx = (dot.vx + (dot.homeX - dot.x) * 0.03) * 0.86;
    dot.vy = (dot.vy + (dot.homeY - dot.y) * 0.03) * 0.86;
    dot.x += dot.vx;
    dot.y += dot.vy;
    const away = Math.abs(dot.homeX - dot.x) + Math.abs(dot.homeY - dot.y);
    if (away > 0.05) moving = true;

    const path = away > 2.5 ? loose : settled;
    path.moveTo(dot.x + dot.size, dot.y);
    path.arc(dot.x, dot.y, dot.size, 0, 7);
  }

  const style = getComputedStyle(canvas);
  pen.clearRect(0, 0, side, side);
  pen.fillStyle = style.getPropertyValue('--green');
  pen.fill(loose);
  pen.fillStyle = style.getPropertyValue('--fg');
  pen.fill(settled);

  pointer.vx *= 0.8;
  pointer.vy *= 0.8;
  frame = moving || pointer.live ? requestAnimationFrame(draw) : 0;
}

const wake = () => (frame ||= requestAnimationFrame(draw));

await image.decode();
sample(calm.matches ? 0 : 1);
wake();

new ResizeObserver(() => {
  if (canvas.clientWidth === side) return;
  sample(0);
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
