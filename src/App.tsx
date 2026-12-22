import { useLayoutEffect } from "react";
import Header from "./components/Header";
import HeroScroll from "./components/HeroScroll";
import ProjectsSection from "./components/ProjectsSection";
import AboutSection from "./components/AboutSection";
import IsoCity from "./components/IsoCity";
import GameSection from "./components/GameSection";
import Footer from "./components/Footer";

const App = () => {
  // Coming back from a project (button or browser back) should land where you
  // left off, not at the top of the page.
  useLayoutEffect(() => {
    document.title = "Simon Hildell | Computational & Architectural Design";
    const saved = sessionStorage.getItem("ffs:home-scroll");
    const y = Number(saved);
    if (saved === null || !Number.isFinite(y) || y <= 0) {
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
      return;
    }
    const restore = () => window.scrollTo({ top: y, behavior: "instant" as ScrollBehavior });
    restore();
    // Media loading in above the fold can shift things; re-apply once.
    requestAnimationFrame(restore);
    const t = window.setTimeout(() => {
      restore();
      sessionStorage.removeItem("ffs:home-scroll");
    }, 120);
    return () => window.clearTimeout(t);
  }, []);

  return (
    <>
      <Header />
      <main>
        <HeroScroll />
        <ProjectsSection />
        <AboutSection />
        <IsoCity />
        <GameSection />
      </main>
      <Footer />
    </>
  );
};

export default App;
