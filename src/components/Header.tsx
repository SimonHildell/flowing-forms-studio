import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Button from "./Button";
import Mark from "./Mark";
import portfolio from "@/assets/PortfolioSimonHildell.pdf";

const sections = [
  { id: "work", label: "Work" },
  { id: "about", label: "About" },
  { id: "city", label: "City" },
  { id: "game", label: "Game" },
  { id: "contact", label: "Contact" },
];

/** `onClose` adds the close button used on project pages. */
const Header = ({ onClose }: { onClose?: () => void }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [onDark, setOnDark] = useState(false);
  const [active, setActive] = useState("");
  const navigate = useNavigate();
  const { pathname } = useLocation();

  // Turn black over anything marked data-dark, and mark the section in view.
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const mid = 36;
      setOnDark(
        [...document.querySelectorAll<HTMLElement>('[data-dark="true"]')].some((el) => {
          const r = el.getBoundingClientRect();
          return r.top <= mid && r.bottom >= mid;
        }),
      );
      const line = window.innerHeight * 0.45;
      setActive(
        sections.find(({ id }) => {
          const r = document.getElementById(id)?.getBoundingClientRect();
          return r && r.top <= line && r.bottom > line;
        })?.id ?? "",
      );
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    window.addEventListener("ffs:dark", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("ffs:dark", schedule);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [pathname]);

  const goToSection = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    setIsMenuOpen(false);
    const scroll = () => {
      const el = document.getElementById(id);
      if (!el) return;
      // The city opens as you scroll; land where it is fully open.
      const extra = id === "city" ? Math.max(0, el.offsetHeight - window.innerHeight) : 0;
      window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + extra, behavior: "smooth" });
    };
    if (pathname !== "/" && id !== "contact") {
      sessionStorage.removeItem("ffs:home-scroll");
      navigate("/");
      window.setTimeout(scroll, 80);
    } else {
      scroll();
    }
  };

  const links = (
    <>
      {sections.map((s) => (
        <a
          key={s.id}
          href={`/#${s.id}`}
          onClick={goToSection(s.id)}
          className={`nav-link ${active === s.id ? "is-active" : ""}`}
        >
          <Mark />
          {s.label}
        </a>
      ))}
      <a href={portfolio} target="_blank" rel="noopener noreferrer" className="nav-link">
        <Mark to="out" />
        Portfolio
      </a>
    </>
  );

  return (
    <header className={`site-header ${onDark ? "is-dark" : ""}`}>
      <div className="container flex h-16 items-center justify-between md:h-[72px]">
        <Link
          to="/"
          className="site-name"
          onClick={() => {
            sessionStorage.removeItem("ffs:home-scroll");
            if (pathname === "/") window.scrollTo({ top: 0, behavior: "smooth" });
          }}
        >
          Simon Hildell
        </Link>

        <div className="flex items-center gap-6">
          <nav className="hidden items-center gap-7 md:flex">{links}</nav>
          <button
            type="button"
            className="nav-link md:hidden"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-expanded={isMenuOpen}
          >
            {isMenuOpen ? "Close" : "Menu"}
          </button>
          {onClose && (
            <Button mark="left" onClick={onClose} className="btn--small">All projects</Button>
          )}
        </div>
      </div>

      {isMenuOpen && (
        <nav className="site-menu md:hidden">
          <div className="container flex flex-col gap-4 py-6 text-2xl">{links}</div>
        </nav>
      )}
    </header>
  );
};

export default Header;
