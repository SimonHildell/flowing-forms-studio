/**
 * Gives a finger the same effect as a mouse pointer.
 *
 * Whatever the finger rests on gets data-touched, which index.css styles the
 * same as :hover. It follows the finger if it slides to something else.
 *   short tap   works as always
 *   rest        only lights up; lifting the finger does not open anything
 * The element also gets a "fingerenter" and a "fingerleave" event.
 */
const TARGETS = ".btn, .card, .next, .nav-link, .site-name, .link, .footer__mail, .pick, .slice__press";
/** Longer than this, in ms, and it was a rest rather than a tap. */
const REST = 450;
/** Keeps the light on for a moment, so a short tap is seen too. */
const AFTER = 160;

export const startFingerHover = () => {
  let on: Element | null = null;
  let since = 0;

  const set = (el: Element | null) => {
    if (el === on) return;
    const was = on;
    on = el;
    if (was) {
      was.dispatchEvent(new CustomEvent("fingerleave"));
      window.setTimeout(() => { if (on !== was) was.removeAttribute("data-touched"); }, el ? 0 : AFTER);
    }
    if (el) {
      el.setAttribute("data-touched", "");
      el.dispatchEvent(new CustomEvent("fingerenter"));
    }
  };
  // The address keeps the phone's own long press, so it can be copied.
  const resting = () => on !== null && !on.matches(".footer__mail");
  const under = (t: Touch) => document.elementFromPoint(t.clientX, t.clientY)?.closest(TARGETS) ?? null;

  document.addEventListener("touchstart", (e) => {
    since = e.timeStamp;
    set(e.touches.length === 1 ? under(e.touches[0]) : null);
  }, { passive: true });
  document.addEventListener("touchmove", (e) => {
    if (e.touches.length === 1) set(under(e.touches[0]));
  }, { passive: true });
  document.addEventListener("touchend", (e) => {
    if (resting() && e.timeStamp - since > REST && e.cancelable) e.preventDefault();
    set(null);
  }, { passive: false });
  document.addEventListener("touchcancel", () => set(null), { passive: true });
  // Android opens a menu on a long press; the light-up replaces it.
  document.addEventListener("contextmenu", (e) => { if (resting()) e.preventDefault(); });
};
