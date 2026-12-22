import { useCallback } from "react";
import { flushSync } from "react-dom";
import { useNavigate } from "react-router-dom";

type Transition = { finished: Promise<void>; ready: Promise<void> };
type Doc = Document & { startViewTransition?: (cb: () => void) => Transition };

/** True when the click should be left to the browser (new tab and so on). */
export const wantsNewTab = (e: React.MouseEvent) =>
  e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey;

/** Fetch and unpack a project's main image when a click looks likely. */
const ready = new Map<string, Promise<unknown>>();
export const prefetchImage = (src?: string) => {
  if (!src) return Promise.resolve();
  let p = ready.get(src);
  if (!p) {
    const img = new Image();
    img.src = src;
    p = img.decode().catch(() => undefined);
    ready.set(src, p);
  }
  return p;
};

/**
 * Goes to another page with a soft fade (timing in index.css, "Going between
 * pages"). The next page is fully drawn before the fade starts and only its
 * opacity changes, so the graphics card does all the work and it never stutters.
 * Browsers without view transitions simply go there straight away.
 */
export const useSmoothNavigate = () => {
  const navigate = useNavigate();

  return useCallback(
    async (to: string, { image }: { image?: string } = {}) => {
      const start = (document as Doc).startViewTransition?.bind(document);
      if (!start || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        navigate(to);
        return;
      }
      // Never wait long: a slow connection should not feel like a dead click.
      await Promise.race([prefetchImage(image), new Promise((r) => setTimeout(r, 200))]);
      const t = start(() => flushSync(() => navigate(to)));
      t.ready.catch(() => undefined);
      t.finished.catch(() => undefined);
    },
    [navigate],
  );
};
