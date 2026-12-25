import { useCallback, useEffect, useRef, useState } from "react";
import Button from "./Button";
import Lightbox from "./Lightbox";
import Mark from "./Mark";

export type ReelItem = {
  title: string;
  /** The picture: the still of a film, or the drawing itself. */
  image: string;
  /** Left out for a drawing. */
  video?: string;
  /** Large version of a drawing, opened with "Full size". */
  full?: string;
};

type Props = {
  /** wide = 16:9, tall = 9:16 (phone), sheet = a drawing in A format. */
  shape: "wide" | "tall" | "sheet";
  items: ReelItem[];
  caption?: string;
};

/**
 * Several films (or drawings) in one frame. One is open; the others wait behind
 * it as slices of their own picture. Pressing a slice, the arrows, the arrow
 * keys or swiping opens another one in place. The pictures never scale or move:
 * the slices only open and close, like shutters.
 *
 * Only one film on the whole page has sound at a time. They start silent,
 * because browsers demand it; the first press on a film turns the sound on, and
 * it then follows whichever film is chosen.
 */
const Reel = ({ shape, items, caption }: Props) => {
  const [index, setIndex] = useState(0);
  const [near, setNear] = useState(false);
  const [loud, setLoud] = useState(false);
  const [paused, setPaused] = useState(false);
  const [rolling, setRolling] = useState<number | null>(null);
  const [zoom, setZoom] = useState(false);

  const root = useRef<HTMLDivElement>(null);
  const films = useRef<(HTMLVideoElement | null)[]>([]);
  const line = useRef<HTMLInputElement>(null);
  const now = useRef(0);
  const seen = useRef(false);
  /** Set when the visitor pauses, so scrolling back does not start it again. */
  const held = useRef(false);
  /** Turns false when the visitor presses Mute, and stays so. */
  const wantsSound = useRef(true);
  const swipe = useRef<{ x: number; y: number } | null>(null);

  const item = items[index];
  const isFilm = Boolean(item.video);

  const silenceOthers = (self: HTMLVideoElement) =>
    document.querySelectorAll("video").forEach((v) => { if (v !== self) v.muted = true; });

  /** Everything here runs inside the click, which is what iPhones require. */
  const start = useCallback((i: number, sound: boolean) => {
    const el = films.current[i];
    const src = items[i].video;
    if (!el || !src) return;
    if (!el.getAttribute("src")) el.src = src;
    el.muted = !sound;
    if (sound) silenceOthers(el);
    el.play().catch(() => {
      // Sound refused: better a silent film than a frozen one.
      el.muted = true;
      el.play().catch(() => undefined);
    });
  }, [items]);

  const choose = (i: number) => {
    const to = (i + items.length) % items.length;
    if (to === index) return;
    const old = films.current[index];
    if (old) { old.pause(); old.muted = true; }
    now.current = to;
    held.current = false;
    setPaused(false);
    setIndex(to);
    const el = films.current[to];
    if (el && el.readyState > 0) el.currentTime = 0;
    start(to, wantsSound.current);
  };

  const toggleSound = () => {
    const el = films.current[index];
    if (!el) return;
    wantsSound.current = el.muted;
    if (el.muted) { held.current = false; start(index, true); }
    else el.muted = true;
  };

  /** On the open film: first press gives sound, after that it pauses and plays. */
  const pressOpen = () => {
    if (!isFilm) return item.full && setZoom(true);
    const el = films.current[index];
    if (!el) return;
    if (el.paused) { held.current = false; start(index, wantsSound.current); }
    else if (el.muted && wantsSound.current) start(index, true);
    else { held.current = true; el.pause(); }
  };

  const fullScreen = () => {
    const el = films.current[index] as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null;
    if (!el) return;
    start(index, wantsSound.current);
    if (el.requestFullscreen) {
      el.controls = true;
      const done = () => {
        if (document.fullscreenElement) return;
        el.controls = false;
        document.removeEventListener("fullscreenchange", done);
      };
      document.addEventListener("fullscreenchange", done);
      el.requestFullscreen().catch(() => { el.controls = false; });
    } else el.webkitEnterFullscreen?.();
  };

  // Load only when close, play only while on screen.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const far = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setNear(true); far.disconnect(); }
    }, { rootMargin: "500px 0px" });
    const view = new IntersectionObserver(([e]) => {
      seen.current = e.isIntersecting;
      const film = films.current[now.current];
      if (!film) return;
      if (!e.isIntersecting) film.pause();
      else if (!held.current && film.getAttribute("src")) film.play().catch(() => undefined);
    }, { threshold: 0.15 });
    far.observe(el);
    view.observe(el);
    return () => { far.disconnect(); view.disconnect(); };
  }, []);

  useEffect(() => {
    const el = films.current[now.current];
    const src = items[now.current].video;
    if (!near || !el || !src || el.getAttribute("src")) return;
    el.muted = true;
    el.src = src;
    if (seen.current) el.play().catch(() => undefined);
  }, [near, items]);

  // Autoplay can be refused in in-app browsers and low power mode; try again.
  useEffect(() => {
    const again = () => {
      const el = films.current[now.current];
      if (el?.paused && seen.current && !held.current && !document.hidden && el.getAttribute("src")) {
        el.play().catch(() => undefined);
      }
    };
    document.addEventListener("visibilitychange", again);
    document.addEventListener("touchend", again, { passive: true });
    return () => {
      document.removeEventListener("visibilitychange", again);
      document.removeEventListener("touchend", again);
    };
  }, []);

  const progress = (el: HTMLVideoElement) => {
    if (!line.current || !el.duration) return;
    const p = (el.currentTime / el.duration) * 100;
    line.current.value = String(p);
    line.current.style.setProperty("--p", `${p}%`);
  };

  return (
    <div
      ref={root}
      className={`reel reel--${shape}`}
      style={{ "--others": items.length - 1 } as React.CSSProperties}
      role="group"
      aria-label={caption ?? "Drawings"}
      onKeyDown={(e) => {
        if ((e.target as HTMLElement).tagName === "INPUT") return;
        if (e.key === "ArrowRight") choose(index + 1);
        if (e.key === "ArrowLeft") choose(index - 1);
      }}
    >
      <div
        className="reel__frame"
        onTouchStart={(e) => (swipe.current = { x: e.touches[0].clientX, y: e.touches[0].clientY })}
        onTouchEnd={(e) => {
          if (!swipe.current) return;
          const dx = e.changedTouches[0].clientX - swipe.current.x;
          const dy = e.changedTouches[0].clientY - swipe.current.y;
          swipe.current = null;
          if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) choose(index + (dx < 0 ? 1 : -1));
        }}
      >
        {items.map((it, i) => {
          const open = i === index;
          return (
            <div key={it.title} className={`slice ${open ? "is-open" : ""}`}>
              <div className="slice__media">
                {it.video && (
                  <video
                    ref={(el) => { films.current[i] = el; }}
                    loop
                    muted
                    playsInline
                    preload="auto"
                    onPlaying={() => { setRolling(i); if (i === now.current) setPaused(false); }}
                    onPause={() => i === now.current && setPaused(held.current)}
                    onVolumeChange={(e) => i === now.current && setLoud(!e.currentTarget.muted)}
                    onTimeUpdate={(e) => i === now.current && progress(e.currentTarget)}
                  />
                )}
                <img
                  src={it.image}
                  alt={it.video ? "" : `Diagram: ${it.title}`}
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                  className={it.video && open && rolling === i ? "is-behind" : ""}
                />
              </div>
              <button
                type="button"
                className="slice__press"
                aria-label={
                  !open ? `Open ${it.title}`
                    : it.video ? (paused ? "Play" : loud ? "Pause" : "Play sound")
                      : `Open ${it.title} in full size`
                }
                onClick={() => (open ? pressOpen() : choose(i))}
              >
                {!open && <span className="slice__name">{it.title}</span>}
                {open && paused && <Mark className="slice__paused" />}
              </button>
            </div>
          );
        })}
      </div>

      {isFilm ? (
        <input
          ref={line}
          type="range"
          min={0}
          max={100}
          step={0.1}
          defaultValue={0}
          aria-label="Position in the film"
          className="reel__line"
          onInput={(e) => {
            const el = films.current[index];
            const p = Number(e.currentTarget.value);
            e.currentTarget.style.setProperty("--p", `${p}%`);
            if (el?.duration) el.currentTime = (p / 100) * el.duration;
          }}
        />
      ) : <div className="reel__rule" />}

      <div className="reel__bar">
        <div className="reel__text">
          <h3>{item.title}</h3>
          {caption && <p>{caption}</p>}
        </div>
        <div className="reel__keys">
          {isFilm && (
            <>
              <Button solid={!loud} onClick={toggleSound}>{loud ? "Mute" : "Play sound"}</Button>
              <Button mark="out" onClick={fullScreen} aria-label="Full screen" title="Full screen" />
            </>
          )}
          {item.full && <Button mark="out" onClick={() => setZoom(true)}>Full size</Button>}
          <span className="reel__arrows">
            <Button mark="left" onClick={() => choose(index - 1)} aria-label="Previous" />
            <Button mark="right" onClick={() => choose(index + 1)} aria-label="Next" />
          </span>
        </div>
      </div>

      {zoom && item.full && (
        <Lightbox src={item.full} title={item.title} onClose={() => setZoom(false)} />
      )}
    </div>
  );
};

export default Reel;
