import { useEffect, useRef, useState, type RefObject } from "react";
import { drawGridCover, sizeCanvas } from "@/lib/isoTiles";

/** What the projects are actually doing. Shown once per visit, then the title. */
const LINES = ["Folding panels", "Straightening logs", "Catching rain", "Growing capsules"];
const BEAT = 380;
/**
 * Where the pictures in hero-panorama.webp meet, in px of that file (2845 x 1000).
 * Retrace these if the panorama is replaced.
 */
const IMAGE = { w: 2845, h: 1000 };
const COLS = [0, 353, 709, 1065, 1421, 1777, 2133, 2489];
const ROWS = [0, 200, 400, 600, 800, 1000];
/** How long the strip takes to open, in ms. */
const OPEN_MS = 2000;
const SEEN = "ffs:loaded";

/**
 * The opening of the front page. The strip opens picture by picture, the same
 * way the city further down opens plot by plot. Only the strip is covered: the header, the page and
 * the buttons work from the first moment.
 */
export const useOpening = (image: string, trackRef: RefObject<HTMLElement>) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [run] = useState(() => {
    try {
      // Coming back from a project lands further down; nothing to open there.
      if (Number(sessionStorage.getItem("ffs:home-scroll")) > 0) return "off";
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return "off";
      return sessionStorage.getItem(SEEN) ? "open" : "words";
    } catch {
      return "off";
    }
  });
  const [word, setWord] = useState<string | null>(run === "words" ? LINES[0] : null);
  const [covered, setCovered] = useState(run !== "off");

  useEffect(() => {
    if (run === "off") return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    let alive = true;
    let frame = 0;
    const paint = (progress: number) => {
      sizeCanvas(canvas, canvas.clientWidth, canvas.clientHeight);
      // Follow the strip while it moves, so the tiles stay on their pictures.
      const k = canvas.clientHeight / IMAGE.h;
      const left =
        (trackRef.current?.getBoundingClientRect().left ?? 0) - canvas.getBoundingClientRect().left;
      const xs: number[] = [];
      for (let n = 0; n < 3; n++) COLS.forEach((x) => xs.push(left + (n * IMAGE.w + x) * k));
      const ys = ROWS.map((y) => y * k);
      drawGridCover(canvas, { progress, color: "#fff", line: "#ff1fa0", xs, ys });
    };
    paint(0);

    let i = 0;
    const beat = window.setInterval(() => {
      i += 1;
      setWord((w) => (w === null ? null : LINES[i % LINES.length]));
    }, BEAT);

    const open = () => {
      if (!alive) return;
      window.clearInterval(beat);
      setWord(null);
      try { sessionStorage.setItem(SEEN, "1"); } catch { /* private mode */ }
      const t0 = performance.now();
      const tick = (t: number) => {
        const p = Math.min(1, Math.max(0, (t - t0) / OPEN_MS));
        paint(p);
        if (p < 1) frame = requestAnimationFrame(tick);
        else setCovered(false);
      };
      frame = requestAnimationFrame(tick);
    };

    const img = new Image();
    img.src = image;
    const ready = img.decode ? img.decode().catch(() => undefined) : Promise.resolve();
    const words = new Promise((r) => window.setTimeout(r, run === "words" ? BEAT * LINES.length : 0));
    const slow = new Promise((r) => window.setTimeout(r, 3500));
    Promise.race([Promise.all([ready, words]), slow]).then(open);
    // In-app browsers can freeze animation frames; never leave the cover up.
    const never = window.setTimeout(() => { setWord(null); setCovered(false); }, 6500);

    return () => {
      alive = false;
      cancelAnimationFrame(frame);
      window.clearInterval(beat);
      window.clearTimeout(never);
    };
  }, [run, image, trackRef]);

  return { canvasRef, word, covered };
};
