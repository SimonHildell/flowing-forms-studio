import { Link } from "react-router-dom";
import LoopVideo from "./LoopVideo";
import Mark from "./Mark";
import ProjectCard from "./ProjectCard";
import { prefetchImage, useSmoothNavigate, wantsNewTab } from "@/lib/smoothNavigate";
import { projects, type Project } from "@/data/projects";

/** The end of every project page: the next one, large, then all the others. */
const MoreProjects = ({ current }: { current: Project }) => {
  const go = useSmoothNavigate();
  const at = projects.findIndex((p) => p.slug === current.slug);
  const next = projects[(at + 1) % projects.length];
  const others = projects.filter((p) => p !== next && p.slug !== current.slug);

  return (
    <>
      <Link to={`/project/${next.slug}/`} className="next"
        onPointerEnter={() => prefetchImage(next.image)}
        onClick={(e) => {
          if (wantsNewTab(e)) return;
          e.preventDefault();
          go(`/project/${next.slug}/`, {
            image: next.image,
          });
        }}
      >
        <div className="container next__grid">
          <div className="next__text">
            <p>Next project</p>
            <h2 className="display">
              {next.title} <Mark />
            </h2>
          </div>
          <div className="next__media">
            {next.thumbnailVideo ? (
              <LoopVideo
                src={next.thumbnailVideo}
                poster={next.thumbnailPoster ?? next.image}
                className="pointer-events-none h-full w-full object-cover"
              />
            ) : (
              <img src={next.image} alt="" loading="lazy" className="h-full w-full object-cover" />
            )}
          </div>
        </div>
      </Link>

      <section className="container pb-20 pt-14 md:pb-28 md:pt-20">
        <h2 className="headline mb-8 md:mb-10">More projects</h2>
        <div className="more">
          {others.map((p) => (
            <ProjectCard key={p.slug} project={p} small />
          ))}
        </div>
      </section>
    </>
  );
};

export default MoreProjects;
