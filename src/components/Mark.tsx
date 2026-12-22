/**
 * The site's one symbol: the same triangle as the cursor.
 * It replaces every arrow and chevron, turned to say where a button goes.
 * "out" (the corner) means it opens in a new tab.
 */
export type MarkDirection = "right" | "left" | "up" | "down" | "out";

const ANGLE: Record<MarkDirection, number> = { right: 0, down: 90, left: 180, up: -90, out: 0 };

const Mark = ({ to = "right", className = "" }: { to?: MarkDirection; className?: string }) => (
  <svg
    viewBox="0 0 20 24"
    aria-hidden="true"
    className={`mark ${className}`}
    style={{ rotate: `${ANGLE[to]}deg` }}
  >
    <polygon points={to === "out" ? "4,4 18,4 18,18" : "3,2 3,22 18,12"} fill="currentColor" />
  </svg>
);

export default Mark;
