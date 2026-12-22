import { useLayoutEffect } from "react";
import { Navigate, useParams } from "react-router-dom";
import ProjectDetail from "@/components/ProjectDetail";
import { getProjectBySlug } from "@/data/projects";
import { useSmoothNavigate } from "@/lib/smoothNavigate";

const ProjectPage = () => {
  const { slug } = useParams();
  const go = useSmoothNavigate();
  const project = getProjectBySlug(slug);

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, [slug]);

  useLayoutEffect(() => {
    if (project) document.title = `${project.title} | Simon Hildell`;
  }, [project]);

  if (!project) return <Navigate to="/" replace />;

  return (
    // The key gives each project a fresh page when stepping to the next one.
    <ProjectDetail key={project.slug} project={project} onClose={() => go("/")} />
  );
};

export default ProjectPage;
