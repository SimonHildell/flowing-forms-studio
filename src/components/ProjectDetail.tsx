import Button from "./Button";
import Footer from "./Footer";
import Gallery from "./Gallery";
import Header from "./Header";
import LoopVideo from "./LoopVideo";
import MoreProjects from "./MoreProjects";
import Player from "./Player";
import ProjectHero from "./ProjectHero";
import Reel from "./Reel";
import type { Media, Project } from "@/data/projects";

interface ProjectDetailProps {
  project: Project;
  onClose: () => void;
}

/** "Location: Lund" becomes a labelled row; anything else is a plain row. */
const splitLabel = (text: string) => {
  const m = text.match(/^([^:]{2,24}):\s+(.+)$/s);
  return m ? { label: m[1], value: m[2] } : { label: undefined, value: text };
};

const MediaItem = ({ item, title, index }: { item: Media; title: string; index: number }) => {
  switch (item.type) {
    case "loop":
      return <LoopVideo src={item.src} poster={item.poster} className="h-auto w-full" />;
    case "gallery":
      return <Gallery srcs={item.srcs} alt={title} />;
    case "reel":
      return <Reel shape={item.shape} items={item.items} caption={item.caption} />;
    case "video":
      return <Player src={item.src} poster={item.poster} className="h-auto w-full" />;
    default:
      return (
        <img
          src={item.src}
          alt={`${title}, image ${index + 1}`}
          loading={index > 1 ? "lazy" : undefined}
          decoding="async"
          className="h-auto w-full"
        />
      );
  }
};

const ProjectDetail = ({ project, onClose }: ProjectDetailProps) => (
  <div className="min-h-screen bg-background">
    <Header onClose={onClose} />

    <main>
      <ProjectHero project={project} />

      <div className="container pb-20 pt-10 md:pb-32 md:pt-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12 md:gap-16">
          <div className="md:col-span-5">
            <div className="md:sticky md:top-28">
              <h1 className="display">{project.title}</h1>
              <p className="lead mt-4">{project.category}, {project.year}</p>

              {project.details.length > 0 && (
                <dl className="facts">
                  {project.details.map((detail, index) => {
                    const text = typeof detail === "string" ? detail : detail.text;
                    const link = typeof detail === "string" ? undefined : detail.link;
                    const { label, value } = splitLabel(text);
                    return (
                      <div key={index}>
                        {label && <dt>{label}</dt>}
                        <dd className={label ? "" : "col-span-2"}>
                          {value}
                          {link && (
                            <div className="mt-3">
                              <Button href={link.href} mark="out" className="btn--small">{link.label}</Button>
                            </div>
                          )}
                        </dd>
                      </div>
                    );
                  })}
                </dl>
              )}
            </div>
          </div>

          <div className="md:col-span-7">
            <div className="prose-body mb-12 space-y-5 !text-foreground">
              {project.description.split(/\n\s*\n/).map((paragraph, i) => (
                <p key={i}>{paragraph}</p>
              ))}
            </div>

            <div className="space-y-8">
              {project.media.map((item, index) => (
                <div key={index}>
                  <MediaItem item={item} title={project.title} index={index} />
                  {project.post?.[index] && (
                    <p className="prose-body mb-4 mt-6 !text-foreground">{project.post[index]}</p>
                  )}
                </div>
              ))}
              {project.post?.slice(project.media.length).map((text, i) => (
                <p key={`post-${i}`} className="prose-body !text-foreground">{text}</p>
              ))}
              {project.youtube && (
                <div>
                  <p className="prose-body mb-6 mt-14 !text-foreground">{project.youtube.text}</p>
                  <iframe
                    src={`https://www.youtube-nocookie.com/embed/${project.youtube.id}?rel=0`}
                    title={`${project.title} on YouTube`}
                    loading="lazy"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    referrerPolicy="strict-origin-when-cross-origin"
                    allowFullScreen
                    className={`block w-full border-0 bg-black ${
                      project.youtube.vertical ? "aspect-[9/16] max-w-sm" : "aspect-video"
                    }`}
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <MoreProjects current={project} />
    </main>

    <Footer />
  </div>
);

export default ProjectDetail;
