import { useEffect, useRef } from "react";
import Button from "./Button";
import { useOpening } from "./Loader";
import RoleTitle from "./RoleTitle";
import heroPanorama from "@/assets/hero-panorama.webp";
import portfolio from "@/assets/PortfolioSimonHildell.pdf";

const HeroScroll = () => {
  const trackRef = useRef<HTMLDivElement>(null);
  const { canvasRef, word, covered } = useOpening(heroPanorama, trackRef);

  // In-app browsers sometimes hand us a paused animation (backgrounded tab,
  // bfcache restore, a :hover that stuck on a touch screen). Nudge it back.
  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;

    const resume = () => {
      const anims = (el as HTMLElement & { getAnimations?: () => Animation[] }).getAnimations?.();
      anims?.forEach((a) => {
        if (a.playState === "paused") a.play();
      });
    };

    const onVisibility = () => { if (!document.hidden) resume(); };

    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pageshow", onVisibility);
    window.addEventListener("focus", resume);
    document.addEventListener("touchend", resume, { passive: true });
    const t1 = window.setTimeout(resume, 800);
    const t2 = window.setTimeout(resume, 2500);

    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pageshow", onVisibility);
      window.removeEventListener("focus", resume);
      document.removeEventListener("touchend", resume);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, []);

  return (
    <section className="hero">
      <div className="hero__strip">
        <div ref={trackRef} className="animate-scroll-left flex h-full w-max">
          {/* The image twice, for a seamless loop */}
          <img
            src={heroPanorama}
            alt="Mosaic of Simon Hildell's projects"
            decoding="async"
            {...{ fetchpriority: "high" }}
            className="h-full w-auto max-w-none"
          />
          <img
            src={heroPanorama}
            alt=""
            aria-hidden="true"
            decoding="async"
            className="h-full w-auto max-w-none"
          />
        </div>
        {covered && <canvas ref={canvasRef} className="hero__cover" aria-hidden="true" />}
      </div>

      <div className="container hero__foot">
        <RoleTitle loading={word} />
        <div className="hero__buttons">
          <Button
            solid
            mark="down"
            onClick={() => document.getElementById("work")?.scrollIntoView({ behavior: "smooth" })}
          >
            See projects
          </Button>
          <Button href={portfolio} mark="out">Portfolio PDF</Button>
        </div>
      </div>
    </section>
  );
};

export default HeroScroll;
