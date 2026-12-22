import { useRef, useState } from "react";
import Button from "./Button";

interface GalleryProps {
  srcs: string[];
  alt: string;
}

/**
 * Several images sharing one spot on the page. Arrows sit on the image itself,
 * it wraps around at the ends, and you can swipe on a phone or use the
 * arrow keys once it has focus.
 */
const Gallery = ({ srcs, alt }: GalleryProps) => {
  const [index, setIndex] = useState(0);
  const touchX = useRef<number | null>(null);
  const count = srcs.length;

  const go = (step: number) => setIndex((i) => (i + step + count) % count);

  return (
    <div
      className="ffs-gallery group relative select-none outline-none"
      tabIndex={0}
      aria-roledescription="carousel"
      aria-label={`${alt} gallery`}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(1);
        if (e.key === "ArrowLeft") go(-1);
      }}
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
        touchX.current = null;
      }}
    >
      {/* The first image sets the height; the rest stack on top of it. */}
      <div className="relative overflow-hidden">
        {srcs.map((src, i) => (
          <img
            key={src}
            src={src}
            alt={`${alt} - ${i + 1} of ${count}`}
            loading={Math.abs(i - index) <= 1 ? "eager" : "lazy"}
            decoding="async"
            draggable={false}
            className={`w-full h-auto object-cover transition-opacity duration-500 ease-out ${
              i === 0 ? "relative" : "absolute inset-0 h-full"
            } ${i === index ? "opacity-100" : "opacity-0"}`}
          />
        ))}
      </div>

      {count > 1 && (
        <>
          <div className="absolute bottom-0 right-0 flex">
            <Button mark="left" onClick={() => go(-1)} aria-label="Previous image" className="btn--on-image" />
            <Button mark="right" onClick={() => go(1)} aria-label="Next image" className="btn--on-image" />
          </div>

          <p className="gallery-count" aria-live="polite">{index + 1} of {count}</p>
        </>
      )}
    </div>
  );
};

export default Gallery;
