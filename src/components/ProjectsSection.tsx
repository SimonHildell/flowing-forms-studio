import { useRef, useState } from "react";
import Button from "./Button";
import ProjectCard from "./ProjectCard";
import { projects } from "@/data/projects";

/**
 * How many projects show before the "Show more" button.
 * Change this one number — 4, 6, 8 — and everything else follows.
 */
const PROJECTS_VISIBLE = 4;
const OPEN_KEY = "ffs:all-projects";

const ProjectsSection = () => {
  // Remembered for the visit, so coming back from a project lands on the same
  // page length you left.
  const [showAll, setShowAll] = useState(() => sessionStorage.getItem(OPEN_KEY) === "1");
  const sectionRef = useRef<HTMLElement>(null);

  const shown = showAll ? projects : projects.slice(0, PROJECTS_VISIBLE);
  const hidden = projects.length - PROJECTS_VISIBLE;

  const toggle = () => {
    const next = !showAll;
    setShowAll(next);
    sessionStorage.setItem(OPEN_KEY, next ? "1" : "0");
    // Don't leave the visitor stranded far below a grid that just got shorter.
    if (!next) sectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <section id="work" ref={sectionRef} className="section">
      <div className="container">
        <h2 className="headline mb-10 md:mb-14">Projects</h2>

        <div className="grid grid-cols-1 gap-x-6 gap-y-12 md:grid-cols-2 md:gap-x-8 md:gap-y-16">
          {shown.map((project, index) => (
            <ProjectCard key={project.slug} project={project} eager={index < 2} />
          ))}
        </div>

        {hidden > 0 && (
          <div className="mt-14 md:mt-20">
            <Button mark={showAll ? "up" : "down"} onClick={toggle}>
              {showAll ? "Show fewer" : `Show ${hidden} more project${hidden === 1 ? "" : "s"}`}
            </Button>
          </div>
        )}
      </div>
    </section>
  );
};

export default ProjectsSection;
