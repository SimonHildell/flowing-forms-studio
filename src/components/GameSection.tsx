import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Button from "./Button";
import LoopVideo from "./LoopVideo";
import gameLoop from "@/assets/game/game-loop.mp4";
import gamePoster from "@/assets/game/game-loop.webp";
import { GAME } from "@/data/site";

/**
 * A window into simonhildell.xyz. It shows a light recorded loop; the real
 * game (3D, sound) only loads when somebody presses play.
 */
const GameSection = () => {
  const [playing, setPlaying] = useState(false);
  const frame = useRef<HTMLIFrameElement>(null);
  // On a phone the game needs the whole screen, so there it opens over the page.
  const [touch] = useState(() => window.matchMedia("(pointer: coarse)").matches);

  useEffect(() => {
    if (!playing) return;
    frame.current?.focus();
    if (!touch) return;
    const root = document.documentElement;
    root.style.overflow = "hidden";
    return () => { root.style.overflow = ""; };
  }, [playing, touch]);

  const game = (
    <iframe
      ref={frame}
      src={GAME}
      title="Simon Hildell's playground city"
      allow="autoplay; fullscreen; encrypted-media"
      onLoad={() => frame.current?.focus()}
    />
  );

  return (
    <section id="game" className="dark-zone section" data-dark="true">
      <div className="container grid grid-cols-1 items-end gap-10 md:grid-cols-12 md:gap-16">
        <div className="md:col-span-4">
          <h2 className="headline">Step inside my city and have a look around</h2>
          <p className="prose-body mt-5">
            There are ten glitches to find, each an anomaly of something I have built, and my desk is
            in there somewhere.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button
              solid
              mark={playing && !touch ? undefined : "right"}
              onClick={() => setPlaying((p) => !p)}
            >
              {playing && !touch ? "Stop the game" : "Play it here"}
            </Button>
            <Button href={GAME} mark="out">Open full screen</Button>
          </div>
        </div>

        <div className="game md:col-span-8">
          {playing && !touch ? (
            game
          ) : (
            <LoopVideo src={gameLoop} poster={gamePoster} className="h-full w-full object-cover" />
          )}
        </div>
      </div>

      {playing && touch &&
        createPortal(
          <div className="game-screen dark-zone" role="dialog" aria-label="Game">
            <div className="game-screen__bar">
              <Button mark="left" className="btn--small" onClick={() => setPlaying(false)}>
                Back to the site
              </Button>
            </div>
            <div className="game-screen__view">{game}</div>
          </div>,
          document.body,
        )}
    </section>
  );
};

export default GameSection;
