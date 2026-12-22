import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import Button from "./Button";
import Mark from "./Mark";
import { cityBuildings } from "@/data/cityBuildings";
import { getProjectBySlug } from "@/data/projects";
import { useSmoothNavigate } from "@/lib/smoothNavigate";
import { drawIsoCover, sizeCanvas } from "@/lib/isoTiles";
import citySvgRaw from "@/assets/city/city-outlines.svg?raw";
import city1000 from "@/assets/city/city-tile-1000.webp";
import city1905 from "@/assets/city/city-tile-1905.webp";
import city3810 from "@/assets/city/city-tile-3810.webp";

/**
 * The endless city.
 *
 * city-tile-*.webp is the city drawing cut so its right edge continues into its
 * left one. It is laid out side by side as many times as the screen needs, and
 * the position wraps around, so you can go sideways forever.
 *
 * The outlines still come straight from city-outlines.svg, drawn on the full
 * 5196 x 3000 artboard. TILE says which part of that artboard the tile shows.
 */
const ART_W = 5196;
const TILE = { x: 100, y: 80, w: 3810, h: 2870 };

/** How far past "cover" we zoom in, relative to the full artboard. */
const ZOOM_POINTER = 1.25;
const ZOOM_TOUCH = 1.15;
/** Shown when somebody clicks a building that has no page yet. */
const NOT_BUILT = "404: working on this";
/** The round of lights when the city is reached: one more every ... ms. */
const LIGHT_EVERY = 260;
const LIGHT_FOR = 560;

type Anchor = { cx: number; top: number; bottom: number };
type Active = { id: string; copy: number | null } | null;

const mod = (n: number, m: number) => ((n % m) + m) % m;

const IsoCity = () => {
  const go = useSmoothNavigate();
  const [still] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  const sectionRef = useRef<HTMLElement>(null);
  const viewRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const coverRef = useRef<HTMLCanvasElement>(null);

  const [view, setView] = useState({ w: 0, h: 0, tw: 0, th: 0 });
  const [active, setActive] = useState<Active>(null);
  const [lit, setLit] = useState<string[]>([]);
  /** The building that just answered with NOT_BUILT. */
  const [missing, setMissing] = useState<string | null>(null);

  const pos = useRef({ x: 0, y: 0 });
  const vel = useRef(0);
  const glide = useRef<number | null>(null);
  const wake = useRef(() => {});
  const progress = useRef(still ? 1 : 0);
  const drag = useRef({ on: false, moved: false, sx: 0, sy: 0, bx: 0, by: 0, id: -1, lx: 0, lt: 0, again: false });

  const buildings = useMemo(
    () =>
      cityBuildings.map((b) => {
        // A building pointing at a project that isn't published yet still
        // highlights and shows its title, it just doesn't go anywhere.
        const go = b.slug ? (getProjectBySlug(b.slug) ? `/project/${b.slug}/` : undefined) : undefined;
        return { ...b, go };
      }),
    [],
  );

  // Outlines cropped to the tile, plus where each label sits (in % of a tile).
  const { markup, anchors } = useMemo(() => {
    const doc = new DOMParser().parseFromString(citySvgRaw.replace(/<\?xml[^>]*\?>/, "").trim(), "image/svg+xml");
    const svg = doc.documentElement;
    const [, , vbW] = (svg.getAttribute("viewBox") ?? `0 0 ${ART_W} 3000`).split(/[\s,]+/).map(Number);
    const k = vbW / ART_W;
    svg.setAttribute("viewBox", [TILE.x, TILE.y, TILE.w, TILE.h].map((v) => v * k).join(" "));
    svg.setAttribute("preserveAspectRatio", "none");
    svg.removeAttribute("width");
    svg.removeAttribute("height");

    // Measure on the real page; a parsed document has no geometry.
    const probe = document.createElement("div");
    probe.style.cssText = "position:absolute;width:0;height:0;overflow:hidden;visibility:hidden";
    probe.innerHTML = svg.outerHTML;
    document.body.appendChild(probe);
    const found: Record<string, Anchor> = {};
    buildings.forEach((b) => {
      const g = probe.querySelector<SVGGElement>(`g[id="${b.id}"]`);
      if (!g) return;
      const box = g.getBBox();
      found[b.id] = {
        cx: (((box.x + box.width / 2) / k - TILE.x) / TILE.w) * 100,
        top: ((box.y / k - TILE.y) / TILE.h) * 100,
        bottom: (((box.y + box.height) / k - TILE.y) / TILE.h) * 100,
      };
      g.setAttribute("tabindex", "0");
      g.setAttribute("role", b.go || b.href ? "link" : "button");
      g.setAttribute("aria-label", b.title);
      g.classList.add("is-link");
    });
    // The drawing repeats, so ids become data attributes.
    probe.querySelectorAll("g[id]").forEach((g) => {
      g.setAttribute("data-b", g.id);
      g.removeAttribute("id");
    });
    const markup = probe.innerHTML;
    probe.remove();
    return { markup, anchors: found };
  }, [buildings]);

  // Only the first copy is reachable with the keyboard.
  const markupRepeat = useMemo(
    () => markup.replace(/ tabindex="0"/g, "").replace(/ role="(link|button)"/g, ""),
    [markup],
  );

  const place = useCallback(() => {
    const { tw, th, h } = view;
    if (!tw || !stageRef.current) return;
    pos.current.y = Math.min(0, Math.max(h - th, pos.current.y));
    const x = mod(pos.current.x, tw) - tw;
    stageRef.current.style.transform = `translate3d(${x}px, ${pos.current.y}px, 0)`;
  }, [view]);

  // --- size ------------------------------------------------------------------
  const centred = useRef(false);
  useLayoutEffect(() => {
    const el = viewRef.current;
    if (!el) return;
    const measure = () => {
      const { width: w, height: h } = el.getBoundingClientRect();
      if (!w || !h) return;
      const zoom = window.matchMedia("(pointer: coarse)").matches ? ZOOM_TOUCH : ZOOM_POINTER;
      const scale = Math.max(w / ART_W, h / TILE.h) * zoom;
      const tw = TILE.w * scale;
      const th = TILE.h * scale;
      setView((v) => {
        if (v.w === w && v.h === h && v.tw === tw) return v;
        if (!centred.current) {
          // Start with all the projects between the header and the ground.
          pos.current = { x: w / 2 - tw * 0.5, y: (h - 58) / 2 - th * 0.435 };
          centred.current = true;
        } else if (v.tw) {
          const f = tw / v.tw;
          pos.current.x = w / 2 - (v.w / 2 - pos.current.x) * f;
          pos.current.y = h / 2 - (v.h / 2 - pos.current.y) * f;
        }
        return { w, h, tw, th };
      });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useLayoutEffect(place, [place]);

  // --- the round of lights ----------------------------------------------------
  const arrived = useRef(false);
  const timers = useRef<number[]>([]);
  const endRound = useCallback(() => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
    setLit((l) => (l.length ? [] : l));
  }, []);
  const lightRound = useRef(() => {});
  lightRound.current = () => {
    endRound();
    // Left to right as they stand on the screen right now.
    const x = (id: string) => mod(pos.current.x + (anchors[id].cx / 100) * view.tw, view.tw || 1);
    const order = Object.keys(anchors).sort((a, b) => x(a) - x(b));
    order.forEach((id, i) => {
      const at = 120 + i * LIGHT_EVERY;
      timers.current.push(
        window.setTimeout(() => setLit((l) => [...l, id]), at),
        window.setTimeout(() => setLit((l) => l.filter((o) => o !== id)), at + LIGHT_FOR),
      );
    });
  };

  // --- opening, driven by scroll ----------------------------------------------
  useEffect(() => {
    const section = sectionRef.current!;
    const canvas = coverRef.current!;
    let frame = 0;

    const update = () => {
      frame = 0;
      const r = section.getBoundingClientRect();
      const vh = window.innerHeight;
      if (!still) {
        const from = vh * 0.45;
        const to = -(r.height - vh) * 0.82;
        progress.current = Math.min(1, Math.max(0, (from - r.top) / (from - to)));
      }
      const p = progress.current;
      const dark = String(p > 0.8);
      if (section.dataset.dark !== dark) {
        section.dataset.dark = dark;
        window.dispatchEvent(new Event("ffs:dark")); // the header listens
      }
      canvas.style.display = p >= 1 ? "none" : "block";
      if (p < 1) {
        sizeCanvas(canvas, view.w, view.h);
        drawIsoCover(canvas, { progress: p, color: "#fff", line: "#ff1fa0" });
      }
      // Every time you arrive at the open city, the projects light up in turn.
      const here = p > 0.97 && r.bottom > vh * 0.7;
      const gone = p < 0.85 || r.bottom < vh * 0.3;
      if (here && !arrived.current) {
        arrived.current = true;
        lightRound.current();
      } else if (gone && arrived.current) {
        arrived.current = false;
        endRound();
      }
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [view.w, view.h, still, endRound]);

  useEffect(() => endRound, [endRound]);

  // --- movement: glide after a throw, arrow buttons ----------------------------
  useEffect(() => {
    const el = viewRef.current!;
    let frame = 0;
    let last = 0;
    // Runs only while something is moving; a city at rest costs nothing.
    const tick = (t: number) => {
      const dt = last ? Math.min(0.05, (t - last) / 1000) : 1 / 60;
      last = t;
      let moving = false;
      if (!drag.current.on) {
        if (glide.current !== null) {
          const left = glide.current - pos.current.x;
          pos.current.x += left * Math.min(1, dt * 6);
          if (Math.abs(left) < 0.5) glide.current = null;
          else moving = true;
          place();
        } else if (Math.abs(vel.current) > 4) {
          pos.current.x += vel.current * dt;
          vel.current *= Math.exp(-dt * 3.2);
          moving = true;
          place();
        }
      }
      frame = moving ? requestAnimationFrame(tick) : 0;
      if (!moving) last = 0;
    };
    wake.current = () => { if (!frame) frame = requestAnimationFrame(tick); };

    // Sideways on a trackpad (or shift + wheel) moves the city, not the page.
    const onWheel = (e: WheelEvent) => {
      const dx = e.deltaX || (e.shiftKey ? e.deltaY : 0);
      if (Math.abs(dx) <= Math.abs(e.shiftKey ? 0 : e.deltaY)) return;
      e.preventDefault();
      glide.current = null;
      vel.current = 0;
      pos.current.x -= dx;
      place();
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener("wheel", onWheel);
    };
  }, [place]);

  const step = (dir: 1 | -1) => {
    vel.current = 0;
    const from = glide.current ?? pos.current.x;
    glide.current = from - dir * view.w * 0.45;
    wake.current();
  };

  // --- pointing, dragging, opening --------------------------------------------
  const hitTest = (target: EventTarget): Active => {
    const el = target as Element;
    const id = el.closest?.("[data-b]")?.getAttribute("data-b");
    if (!id || !anchors[id]) return null;
    return { id, copy: Number(el.closest("[data-copy]")?.getAttribute("data-copy") ?? 0) };
  };

  const open = useCallback(
    (id: string) => {
      const b = buildings.find((x) => x.id === id);
      if (b?.go) {
        sessionStorage.setItem("ffs:home-scroll", String(window.scrollY));
        go(b.go, { image: getProjectBySlug(b.slug)?.image });
      } else if (b?.href) {
        window.open(b.href, "_blank", "noopener,noreferrer");
      } else {
        setMissing(id);
      }
    },
    [buildings, go],
  );

  const onPointerDown = (e: React.PointerEvent) => {
    let again = false;
    if (e.pointerType !== "mouse") {
      // A finger lights the building up as soon as it lands, like the pointer.
      const hit = hitTest(e.target);
      if (hit) {
        endRound();
        again = active?.id === hit.id && active.copy === hit.copy;
        if (!again) setActive(hit);
      }
    }
    if (e.button !== 0 && e.pointerType === "mouse") return;
    glide.current = null;
    vel.current = 0;
    drag.current = {
      on: true, moved: false, sx: e.clientX, sy: e.clientY,
      bx: pos.current.x, by: pos.current.y, id: e.pointerId, lx: e.clientX, lt: e.timeStamp, again,
    };
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d.on || d.id !== e.pointerId) return;
    const dx = e.clientX - d.sx;
    const dy = e.clientY - d.sy;
    if (!d.moved && Math.hypot(dx, dy) > 5) {
      d.moved = true;
      e.currentTarget.setPointerCapture?.(e.pointerId);
    }
    if (!d.moved) return;
    const dt = Math.max(1, e.timeStamp - d.lt) / 1000;
    vel.current = vel.current * 0.6 + ((e.clientX - d.lx) / dt) * 0.4;
    d.lx = e.clientX;
    d.lt = e.timeStamp;
    pos.current = { x: d.bx + dx, y: d.by + dy };
    place();
  };

  const onPointerUp = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d.on || d.id !== e.pointerId) return;
    d.on = false;
    if (d.moved) {
      if (e.timeStamp - d.lt > 80 || still) vel.current = 0; // stopped before letting go
      vel.current = Math.max(-2400, Math.min(2400, vel.current));
      wake.current();
      return;
    }
    const hit = hitTest(e.target);
    if (!hit) return setActive(null);
    // Mouse opens straight away. Touch: the first tap shows the name, the second opens.
    if (e.pointerType === "mouse" || d.again) {
      setActive(hit);
      open(hit.id);
    } else setActive(hit);
  };

  const onPointerOver = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || drag.current.on) return;
    if ((e.target as Element).closest?.(".ffs-pin")) return;
    const hit = hitTest(e.target);
    if (hit) endRound(); // the visitor is choosing now
    setActive(hit);
  };

  const onFocus = (e: React.FocusEvent) => {
    const hit = hitTest(e.target);
    if (!hit) return;
    // Undo the browser's own scrolling and bring the building to the middle.
    viewRef.current!.scrollLeft = 0;
    if ((e.target as Element).matches(":focus-visible")) {
      setActive({ id: hit.id, copy: null });
      const want = view.w / 2 - (anchors[hit.id].cx / 100) * view.tw;
      pos.current.x = want;
      pos.current.y = view.h / 2 - (anchors[hit.id].top / 100) * view.th;
      place();
    }
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    const hit = hitTest(e.target);
    if (hit) {
      e.preventDefault();
      open(hit.id);
    }
  };

  // The "not built" answer goes away with the highlight.
  useEffect(() => {
    if (missing && active?.id !== missing) setMissing(null);
  }, [active, missing]);

  // Paint the highlight straight onto the outlines.
  useEffect(() => {
    stageRef.current?.querySelectorAll("[data-b]").forEach((g) => {
      const id = g.getAttribute("data-b");
      const copy = Number(g.closest("[data-copy]")?.getAttribute("data-copy"));
      const on = active?.id === id && (active.copy === null || active.copy === copy);
      g.classList.toggle("is-on", on || lit.includes(id ?? ""));
    });
  }, [active, lit, view.tw]);

  const copies = view.tw ? Math.ceil(view.w / view.tw) + 1 : 2;
  const dpr = Math.min(window.devicePixelRatio || 1, 2) / (window.devicePixelRatio || 1);

  return (
    <section
      id="city"
      ref={sectionRef}
      aria-label="Isometric city of projects"
      className={`city ${still ? "is-still" : ""}`}
    >
      <div className="city__pin">
        <div
          ref={viewRef}
          className="city__view"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onPointerOver={onPointerOver}
          onPointerLeave={(e) => {
            if (e.pointerType === "mouse") setActive(null);
          }}
          onFocus={onFocus}
          onKeyDown={onKeyDown}
          onDragStart={(e) => e.preventDefault()}
        >
          <div ref={stageRef} className="city__stage">
            {Array.from({ length: copies }, (_, i) => (
              <div
                key={i}
                data-copy={i}
                className="city__tile"
                style={{ left: i * view.tw, width: view.tw, height: view.th }}
              >
                <img
                  src={city1905}
                  srcSet={`${city1000} 1000w, ${city1905} 1905w, ${city3810} 3810w`}
                  sizes={`${Math.round((view.tw || 1000) * dpr)}px`}
                  alt={i === 0 ? "Isometric drawing of a city containing Simon Hildell's projects" : ""}
                  draggable={false}
                  loading="lazy"
                  decoding="async"
                />
                <div
                  className="ffs-city-svg"
                  aria-hidden={i > 0}
                  dangerouslySetInnerHTML={{ __html: i === 0 ? markup : markupRepeat }}
                />
                {buildings.map((b) => {
                  const a = anchors[b.id];
                  if (!a) return null;
                  const on =
                    (active?.id === b.id && (active.copy === null || active.copy === i)) || lit.includes(b.id);
                  // Too close to the header: hang the label below the building.
                  const below = (a.top / 100) * view.th + pos.current.y < 175;
                  return (
                    <div
                      key={b.id}
                      className={`ffs-pin ${on ? "is-on" : ""} ${missing === b.id ? "is-missing" : ""} ${below ? "is-below" : ""}`}
                      style={{ left: `${a.cx}%`, top: `${below ? a.bottom : a.top}%` }}
                      aria-hidden="true"
                    >
                      <span
                        className="ffs-pin__text"
                        onPointerUp={(e) => {
                          if (!on || drag.current.moved) return;
                          e.stopPropagation();
                          drag.current.on = false;
                          open(b.id);
                        }}
                      >
                        {missing === b.id ? (
                          <span className="ffs-pin__missing">{NOT_BUILT}</span>
                        ) : (
                          <>{b.title}{(b.go || b.href) && <Mark />}</>
                        )}
                      </span>
                      <span className="ffs-pin__line" />
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        <canvas ref={coverRef} className="city__cover" aria-hidden="true" />

        <div className="city__bar">
          <h2 className="headline">Click one of my projects to visit it</h2>
          <div className="city__steps">
            <Button mark="left" onClick={() => step(-1)} aria-label="Move left in the city" />
            <Button mark="right" onClick={() => step(1)} aria-label="Move right in the city" />
          </div>
        </div>
        <p className="sr-only" aria-live="polite">{missing ? NOT_BUILT : ""}</p>
      </div>
    </section>
  );
};

export default IsoCity;
