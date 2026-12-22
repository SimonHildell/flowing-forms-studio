import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { ROLE, SIDES } from "@/data/site";

/** Time between words while they are running, in ms. */
const BEAT = 340;
/** How long after the last scroll movement the word settles. */
const REST = 170;

/**
 * "Computational designer and architecture student". While you scroll, or hold the
 * pointer over the last part, it gets a magenta box and the words run through it;
 * when you stop, the box goes and the word that is showing stays.
 * `loading` is the line shown while the page opens.
 */
const RoleTitle = ({ loading }: { loading: string | null }) => {
  const [word, setWord] = useState({ now: 0, before: -1 });
  const [running, setRunning] = useState(false);
  const [widths, setWidths] = useState<number[]>([]);
  const pick = useRef<HTMLSpanElement>(null);
  const sizer = useRef<HTMLSpanElement>(null);
  const beat = useRef(0);
  const rest = useRef(0);
  const hovering = useRef(false);
  const lastStep = useRef(0);

  const step = useCallback(() => {
    lastStep.current = performance.now();
    setWord((w) => ({ now: (w.now + 1) % SIDES.length, before: w.now }));
  }, []);

  const start = useCallback(() => {
    if (beat.current) return;
    setRunning(true);
    // Short nudges in a row should not run faster than the normal pace.
    if (performance.now() - lastStep.current > BEAT * 0.8) step();
    beat.current = window.setInterval(step, BEAT);
  }, [step]);

  const stop = useCallback(() => {
    window.clearInterval(beat.current);
    beat.current = 0;
    setRunning(false);
  }, []);

  useEffect(() => {
    const onScroll = () => {
      if (window.scrollY > window.innerHeight) return; // out of sight
      start();
      window.clearTimeout(rest.current);
      rest.current = window.setTimeout(() => { if (!hovering.current) stop(); }, REST);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.clearTimeout(rest.current);
      window.clearInterval(beat.current);
      beat.current = 0;
    };
  }, [start, stop]);

  // A resting finger does what the pointer does (see lib/fingerHover.ts).
  useEffect(() => {
    const el = pick.current;
    if (!el) return;
    const enter = () => { hovering.current = true; start(); };
    const leave = () => { hovering.current = false; stop(); };
    el.addEventListener("fingerenter", enter);
    el.addEventListener("fingerleave", leave);
    return () => {
      el.removeEventListener("fingerenter", enter);
      el.removeEventListener("fingerleave", leave);
    };
  }, [start, stop]);

  // The box follows the width of each word, so measure them all once per size.
  useLayoutEffect(() => {
    const el = sizer.current;
    if (!el) return;
    const measure = () =>
      setWidths([...el.children].map((c) => (c as HTMLElement).getBoundingClientRect().width));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <h1 className="display hero__title" aria-label={ROLE}>
      <span className={loading ? "invisible" : ""} aria-hidden="true">
        Computational <br className="hero__narrow" />
        designer <br className="hero__wide" />
        and <br className="hero__narrow" />
        <span
          ref={pick}
          className={`pick ${running ? "is-running" : ""}`}
          onPointerEnter={(e) => {
            if (e.pointerType !== "mouse") return;
            hovering.current = true;
            start();
          }}
          onPointerLeave={(e) => {
            if (e.pointerType !== "mouse") return;
            hovering.current = false;
            stop();
          }}
        >
          {/* Reserves room for the longest word, so nothing else moves. */}
          <span className="pick__sizer" ref={sizer}>
            {SIDES.map((s) => <span key={s}>{s}</span>)}
          </span>
          <span className="pick__box" style={{ width: widths[word.now] }}>
            {word.before >= 0 && (
              <span key={`o${word.before}`} className="pick__word is-out">{SIDES[word.before]}</span>
            )}
            <span key={`n${word.now}`} className={`pick__word ${word.before >= 0 ? "is-in" : ""}`}>
              {SIDES[word.now]}
            </span>
          </span>
        </span>
      </span>
      {loading && <span className="hero__word" aria-hidden="true">{loading}</span>}
    </h1>
  );
};

export default RoleTitle;
