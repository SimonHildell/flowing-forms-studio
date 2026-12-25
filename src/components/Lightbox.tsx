import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Button from "./Button";

/**
 * A drawing over the whole screen, large enough to read. Drag or scroll to move
 * around in it; press it to switch between readable and whole.
 */
const Lightbox = ({ src, title, onClose }: { src: string; title: string; onClose: () => void }) => {
  const [whole, setWhole] = useState(false);
  const view = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; l: number; t: number; moved: boolean } | null>(null);

  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.documentElement.style.overflow = "hidden";
    window.addEventListener("keydown", key);
    view.current?.focus();
    return () => {
      document.documentElement.style.overflow = "";
      window.removeEventListener("keydown", key);
      before?.focus({ preventScroll: true });
    };
  }, [onClose]);

  /** Switch size around the point that was pressed. */
  const swap = (x: number, y: number) => {
    const el = view.current!;
    const r = el.querySelector("img")!.getBoundingClientRect();
    const fx = (x - r.left) / r.width;
    const fy = (y - r.top) / r.height;
    setWhole((w) => !w);
    requestAnimationFrame(() => {
      const n = el.querySelector("img")!.getBoundingClientRect();
      el.scrollLeft += n.left + fx * n.width - x;
      el.scrollTop += n.top + fy * n.height - y;
    });
  };

  return createPortal(
    <div className="lightbox" role="dialog" aria-modal="true" aria-label={title}>
      <div className="lightbox__bar">
        <h3>{title}</h3>
        <div className="flex gap-3">
          <Button className="btn--small" onClick={() => swap(window.innerWidth / 2, window.innerHeight / 2)}>
            {whole ? "Zoom in" : "Show all"}
          </Button>
          <Button className="btn--small" solid onClick={onClose}>Close</Button>
        </div>
      </div>
      <div
        ref={view}
        tabIndex={0}
        className={`lightbox__view ${whole ? "is-whole" : ""}`}
        onPointerDown={(e) => {
          if (e.pointerType !== "mouse") return;
          const el = e.currentTarget;
          drag.current = { x: e.clientX, y: e.clientY, l: el.scrollLeft, t: el.scrollTop, moved: false };
          el.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d) return;
          if (Math.hypot(e.clientX - d.x, e.clientY - d.y) > 4) d.moved = true;
          e.currentTarget.scrollLeft = d.l - (e.clientX - d.x);
          e.currentTarget.scrollTop = d.t - (e.clientY - d.y);
        }}
        onPointerUp={(e) => {
          const d = drag.current;
          drag.current = null;
          if (d && !d.moved) swap(e.clientX, e.clientY);
        }}
      >
        <img src={src} alt={title} draggable={false} />
      </div>
    </div>,
    document.body,
  );
};

export default Lightbox;
