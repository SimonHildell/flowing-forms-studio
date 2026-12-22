import { useEffect, useRef, useState } from "react";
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
  // Phones get the full page instead: the game needs both thumbs and the screen.
  const [touch] = useState(() => window.matchMedia("(pointer: coarse)").matches);

  useEffect(() => {
    if (playing) frame.current?.focus();
  }, [playing]);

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
            {!touch && (
              <Button solid mark={playing ? undefined : "right"} onClick={() => setPlaying((p) => !p)}>
                {playing ? "Stop the game" : "Play it here"}
              </Button>
            )}
            <Button href={GAME} solid={touch} mark="out">Open full screen</Button>
          </div>
        </div>

        <div className="game md:col-span-8">
          {playing ? (
            <iframe
              ref={frame}
              src={GAME}
              title="Simon Hildell's playground city"
              allow="autoplay; fullscreen; encrypted-media"
              onLoad={() => frame.current?.focus()}
            />
          ) : (
            <LoopVideo src={gameLoop} poster={gamePoster} className="h-full w-full object-cover" />
          )}
        </div>
      </div>
    </section>
  );
};

export default GameSection;
