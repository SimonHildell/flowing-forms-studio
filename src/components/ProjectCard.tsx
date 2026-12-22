import { Link } from "react-router-dom";
import LoopVideo from "./LoopVideo";
import Mark from "./Mark";
import type { Project } from "@/data/projects";
import { prefetchImage, useSmoothNavigate, wantsNewTab } from "@/lib/smoothNavigate";

interface ProjectCardProps {
  project: Project;
  /** The strip of small ones at the bottom of a project page. */
  small?: boolean;
  eager?: boolean;
}

const ProjectCard = ({ project, small, eager }: ProjectCardProps) => {
  const go = useSmoothNavigate();
  return (
  <Link
    to={`/project/${project.slug}/`}
    data-slug={project.slug}
    onPointerEnter={() => prefetchImage(project.image)}
    onClick={(e) => {
      if (wantsNewTab(e)) return;
      e.preventDefault();
      if (!small) sessionStorage.setItem("ffs:home-scroll", String(window.scrollY));
      go(`/project/${project.slug}/`, {
        image: project.image,
      });
    }}
    className={`card ${small ? "card--small" : ""}`}
  >
    <div className="card__media">
      {project.draft && <span className="ffs-draft-badge">Draft</span>}
      {project.thumbnailVideo ? (
        <LoopVideo
          src={project.thumbnailVideo}
          poster={project.thumbnailPoster ?? project.image}
          className="pointer-events-none h-full w-full select-none object-cover"
        />
      ) : (
        <img
          src={project.image}
          alt=""
          loading={eager ? undefined : "lazy"}
          decoding="async"
          className="h-full w-full object-cover"
        />
      )}
    </div>
    <div className="card__line">
      <h3>{project.title}</h3>
      {!small && <p>{project.category}, {project.year}</p>}
      <Mark />
    </div>
  </Link>
  );
};

export default ProjectCard;
