/**
 * A cover sheet made of isometric plots that open one after another.
 * Used by the loading screen and by the city, so both open the same way.
 */
const TAN30 = Math.tan(Math.PI / 6);
/** How much of the run each plot takes to open. Lower = sharper wave. */
const BAND = 0.34;

type Options = {
  /** 0 = fully covered, 1 = fully open. */
  progress: number;
  color: string;
  /** Outline of the plots that are opening right now. */
  line: string;
};

export const sizeCanvas = (canvas: HTMLCanvasElement, w: number, h: number) => {
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  const W = Math.round(w * dpr);
  const H = Math.round(h * dpr);
  if (canvas.width !== W || canvas.height !== H) {
    canvas.width = W;
    canvas.height = H;
  }
};

export const drawIsoCover = (canvas: HTMLCanvasElement, { progress, color, line }: Options) => {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const { width: W, height: H } = canvas;
  ctx.globalCompositeOperation = "source-over";
  ctx.globalAlpha = 1;
  ctx.clearRect(0, 0, W, H);
  if (progress >= 1) return;
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, W, H);
  if (progress <= 0) return;

  const hw = Math.max(W / 22, H / 14);
  const hh = hw * TAN30;
  const cx = W / 2;
  const cy = H / 2;
  const cols = Math.ceil(cx / (hw * 2)) + 1;
  const rows = Math.ceil(cy / hh) + 1;
  const far = cx + cy / TAN30;

  const plot = (x: number, y: number, s: number) => {
    ctx.beginPath();
    ctx.moveTo(x - hw * s, y);
    ctx.lineTo(x, y - hh * s);
    ctx.lineTo(x + hw * s, y);
    ctx.lineTo(x, y + hh * s);
    ctx.closePath();
  };

  const opening: [number, number, number][] = [];
  ctx.globalCompositeOperation = "destination-out";
  ctx.fillStyle = "#000";
  for (let j = -rows; j <= rows; j++) {
    for (let i = -cols; i <= cols; i++) {
      const x = cx + i * hw * 2 + (j & 1 ? hw : 0);
      const y = cy + j * hh;
      const dist = (Math.abs(x - cx) + Math.abs(y - cy) / TAN30) / far;
      // A little scatter, so it reads as plots being filled in, not a ripple.
      const scatter = Math.abs(Math.sin(i * 127.1 + j * 311.7) * 43758.5) % 1;
      const start = (Math.min(1, dist) * 0.72 + scatter * 0.28) * (1 - BAND);
      const s = Math.min(1, Math.max(0, (progress - start) / BAND));
      if (s <= 0) continue;
      const eased = 1 - Math.pow(1 - s, 3);
      plot(x, y, eased * 1.02);
      ctx.fill();
      if (s < 1) opening.push([x, y, s]);
    }
  }

  ctx.globalCompositeOperation = "source-over";
  ctx.strokeStyle = line;
  ctx.lineWidth = Math.max(1, W / 1400);
  for (const [x, y, s] of opening) {
    ctx.globalAlpha = Math.sin(Math.PI * Math.min(1, s * 1.15));
    plot(x, y, 1);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
};

type GridOptions = Options & {
  /** Vertical and horizontal lines of the grid, in px of the canvas element. */
  xs: number[];
  ys: number[];
};

/** The same opening, but with the straight pictures of the front page strip. */
export const drawGridCover = (
  canvas: HTMLCanvasElement,
  { progress, color, line, xs, ys }: GridOptions,
) => {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const { width: W, height: H } = canvas;
  const k = W / (canvas.clientWidth || W);
  ctx.globalAlpha = 1;
  ctx.clearRect(0, 0, W, H);
  if (progress >= 1) return;
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, W, H);
  if (progress <= 0) return;

  const reach = W / 2 + H / 2;
  const opening: [number, number, number, number, number][] = [];
  for (let i = 0; i < xs.length - 1; i++) {
    const x0 = xs[i] * k;
    const w = xs[i + 1] * k - x0;
    if (x0 + w < 0 || x0 > W) continue;
    for (let j = 0; j < ys.length - 1; j++) {
      const y0 = ys[j] * k;
      const h = ys[j + 1] * k - y0;
      const cx = x0 + w / 2;
      const cy = y0 + h / 2;
      const dist = (Math.abs(cx - W / 2) + Math.abs(cy - H / 2)) / reach;
      const scatter = Math.abs(Math.sin(i * 127.1 + j * 311.7) * 43758.5) % 1;
      const start = (Math.min(1, dist) * 0.62 + scatter * 0.38) * (1 - BAND);
      const s = Math.min(1, Math.max(0, (progress - start) / BAND));
      if (s <= 0) continue;
      const e = 1 - Math.pow(1 - s, 3);
      const pad = s >= 1 ? 1 : 0; // no hairlines between finished pictures
      ctx.clearRect(cx - (w * e) / 2 - pad, cy - (h * e) / 2 - pad, w * e + pad * 2, h * e + pad * 2);
      if (s < 1) opening.push([x0, y0, w, h, s]);
    }
  }
  ctx.strokeStyle = line;
  ctx.lineWidth = Math.max(1, W / 1400);
  for (const [x, y, w, h, s] of opening) {
    ctx.globalAlpha = Math.sin(Math.PI * Math.min(1, s * 1.15));
    ctx.strokeRect(x, y, w, h);
  }
  ctx.globalAlpha = 1;
};
