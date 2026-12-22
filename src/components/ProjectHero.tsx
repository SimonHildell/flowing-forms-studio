import { useEffect, useRef, useState } from "react";
import type { Project } from "@/data/projects";

/**
 * The main image of a project. The still shows at once; when the page has
 * settled, the clip loads behind it and takes over on the very frame the still
 * was taken from, so it looks like the picture itself starts to move.
 */
const ProjectHero = ({ project }: { project: Project }) => {
  const ref = useRef<HTMLVideoElement>(null);
  const [load, setLoad] = useState(false);
  const [moving, setMoving] = useState(false);
  const src = project.heroVideo;
  const at = project.heroStart ?? 0;

  useEffect(() => {
    if (!src || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if ((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData) return;
    const t = window.setTimeout(() => setLoad(true), 900);
    return () => window.clearTimeout(t);
  }, [src]);

  useEffect(() => {
    const el = ref.current;
    if (!load || !el) return;
    el.muted = true;
    let seen = true;
    let ready = false;
    const play = () => {
      if (seen && ready && !document.hidden) el.play().catch(() => undefined);
    };
    const go = () => { ready = true; play(); };
    const aim = () => {
      if (at > 0) {
        el.addEventListener("seeked", go, { once: true });
        el.currentTime = at;
      } else go();
    };
    const show = () => setMoving(true);
    el.addEventListener("loadeddata", aim, { once: true });
    el.addEventListener("playing", show, { once: true });
    if (el.readyState >= 2) { el.removeEventListener("loadeddata", aim); aim(); }
    document.addEventListener("visibilitychange", play);
    document.addEventListener("pointerdown", play, { passive: true });
    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      if (seen) play();
      else el.pause();
    });
    io.observe(el);
    return () => {
      io.disconnect();
      el.removeEventListener("loadeddata", aim);
      el.removeEventListener("seeked", go);
      el.removeEventListener("playing", show);
      document.removeEventListener("visibilitychange", play);
      document.removeEventListener("pointerdown", play);
    };
  }, [load, at]);

  return (
    <div className="project-hero">
      <img src={project.image} alt={project.title} />
      {load && src && (
        <video
          ref={ref}
          src={src}
          loop
          muted
          playsInline
          preload="auto"
          disablePictureInPicture
          tabIndex={-1}
          aria-hidden="true"
          className={moving ? "is-moving" : ""}
        />
      )}
    </div>
  );
};

export default ProjectHero;
