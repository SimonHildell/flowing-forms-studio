// ---------------------------------------------------------------------------
// Every project on the site lives in the `entries` list below.
//
// ORDER
//   The order of the list is the order on the page. Move a block up or down
//   to reorder. The first PROJECTS_VISIBLE of them (set in
//   src/components/ProjectsSection.tsx) show before the "Load more" button.
//
// ADDING ONE
//   Copy the TEMPLATE at the bottom of this file, paste it where you want it
//   to appear, and drop the images into src/assets/projects/<folder>/.
//   Nothing else to wire up — see src/data/projectMedia.ts for file naming.
//
// DRAFTS
//   draft: true  keeps a project off the published site, but it still shows
//   while you run `npm run dev`, with a pink DRAFT tag on the card, so you
//   can build it up and click through to its page. Delete the line to
//   publish it.
// ---------------------------------------------------------------------------

import type { ReelItem } from "@/components/Reel";
import { readFolder, PLACEHOLDER_IMAGE } from "./projectMedia";

// Stills (optimised webp)
import zephyrFront from "@/assets/opt/zephyrfront2.webp";
import z1 from "@/assets/opt/z1.webp";
import z2 from "@/assets/opt/z2.webp";
import zSection from "@/assets/opt/bigsection2.webp";
import zGpt from "@/assets/opt/gpt1.webp";
import zFront from "@/assets/opt/front.webp";
import zRender from "@/assets/opt/zr.webp";

import audioFront from "@/assets/opt/sound2front.webp";

import naturumFront from "@/assets/opt/straighteningfront.webp";
import naturumDetail from "@/assets/opt/detail.webp";
import naturumRender from "@/assets/opt/naturumrender.webp";
import naturumProcess from "@/assets/opt/naturumprocess.webp";
import naturumAxo from "@/assets/opt/naturumaxo.webp";

import nakaginFront from "@/assets/opt/growingfront.webp";
import dia1 from "@/assets/opt/diagram-1.webp";
import dia2 from "@/assets/opt/diagram-2.webp";
import dia3 from "@/assets/opt/diagram-3.webp";

import rainFront from "@/assets/opt/project-3.webp";
import v1 from "@/assets/opt/v1.webp";
import v2 from "@/assets/opt/v2.webp";
import v3 from "@/assets/opt/v3.webp";
import v4 from "@/assets/opt/v4.webp";
import v5 from "@/assets/V5.jpg";
import v6 from "@/assets/opt/v6.webp";
import vec from "@/assets/opt/vec.webp";

import studiosFront from "@/assets/opt/project-4.webp";
import axo from "@/assets/opt/exploaxo.webp";
import as1 from "@/assets/opt/as1.webp";
import as2 from "@/assets/opt/as2.webp";
import as3 from "@/assets/opt/as3.webp";

// Looping clips (former GIFs) + their poster frames
import zephyrLoop from "@/assets/Zephyrfront2.mp4";
import zephyrLoopPoster from "@/assets/opt/poster-Zephyrfront2.webp";
import foldLoop from "@/assets/Fold.mp4";
import foldPoster from "@/assets/opt/poster-Fold.webp";

import audioLoop from "@/assets/SOUND2FRONT.mp4";
import audioLoopPoster from "@/assets/opt/poster-SOUND2FRONT.webp";

import naturumLoop from "@/assets/Straighteningfront.mp4";
import naturumLoopPoster from "@/assets/opt/poster-Straighteningfront.webp";
import straighteningLoop from "@/assets/Final.mp4";
import straighteningPoster from "@/assets/opt/poster-Final.webp";
import forkLoop from "@/assets/fork.mp4";
import forkPoster from "@/assets/opt/poster-fork.webp";

import nakaginLoop from "@/assets/growingfront.mp4";
import nakaginLoopPoster from "@/assets/opt/poster-growingfront.webp";

// Full videos (with sound + controls)
import nakaginWalkthrough from "@/assets/opt/nakagin-walkthrough.mp4";
import verdisQuo from "@/assets/opt/VerdisQuo2.mp4";
import tel from "@/assets/opt/Tel.mp4";
import touchdesigner from "@/assets/opt/TD.mp4";
import python from "@/assets/opt/pyth2.mp4";

// Audio interactive: films rendered in Blender, their stills, and the diagrams
import giorgioFilm from "@/assets/projects/audio-interactive/giorgio.mp4";
import giorgioStill from "@/assets/projects/audio-interactive/giorgio.webp";
import monumentFilm from "@/assets/projects/audio-interactive/monument.mp4";
import monumentStill from "@/assets/projects/audio-interactive/monument.webp";
import hallFilm from "@/assets/projects/audio-interactive/veridis-quo.mp4";
import hallStill from "@/assets/projects/audio-interactive/veridis-quo.webp";
import colosseumFilm from "@/assets/projects/audio-interactive/colosseum.mp4";
import colosseumStill from "@/assets/projects/audio-interactive/colosseum.webp";
import parthenonFilm from "@/assets/projects/audio-interactive/parthenon.mp4";
import parthenonStill from "@/assets/projects/audio-interactive/parthenon.webp";
import concreteFilm from "@/assets/projects/audio-interactive/concrete-hall.mp4";
import concreteStill from "@/assets/projects/audio-interactive/concrete-hall.webp";
import magentaStill from "@/assets/projects/audio-interactive/particles-magenta.webp";
import colourStill from "@/assets/projects/audio-interactive/particles-colour.webp";
import tdStill from "@/assets/projects/audio-interactive/touchdesigner.webp";
import pythonStill from "@/assets/projects/audio-interactive/python.webp";
import diagramColosseum from "@/assets/projects/audio-interactive/diagram-colosseum.webp";
import diagramColosseumFull from "@/assets/projects/audio-interactive/diagram-colosseum-full.webp";
import diagramHall from "@/assets/projects/audio-interactive/diagram-industrial-hall.webp";
import diagramHallFull from "@/assets/projects/audio-interactive/diagram-industrial-hall-full.webp";

// Documents
import naturumReport from "@/assets/Report.pdf";

export type Media =
  | { type: "image"; src: string }
  /** GIF-replacement: autoplays, loops, silent, no controls, no progress bar. */
  | { type: "loop"; src: string; poster?: string }
  /** A real video: has sound and controls. */
  | { type: "video"; src: string; poster?: string }
  /** Several images sharing one spot, with arrows to step through them. */
  | { type: "gallery"; srcs: string[] }
  /** Several films or drawings in one frame, one open at a time. See Reel.tsx. */
  | { type: "reel"; shape: "wide" | "tall" | "sheet"; caption?: string; items: ReelItem[] };

export type Detail = string | { text: string; link: { label: string; href: string } };

type ProjectInput = {
  id?: number;
  /** URL segment — /project/<slug>. Changing this changes the shareable link. */
  slug: string;
  title: string;
  category: string;
  year: string;
  /** A blank line ("\n\n") starts a new paragraph. */
  description: string;
  details: Detail[];
  /**
   * Optional blog-style text woven between the images. Block 1 shows under
   * the first image/video, block 2 under the second, and so on; any extra
   * blocks follow at the end. `description` is still the intro at the top.
   */
  post?: string[];
  /**
   * A YouTube video at the end of the page, with a line of text above it.
   * `id` is the part after youtu.be/. Set `vertical` for a Short.
   */
  youtube?: { id: string; text: string; vertical?: boolean };
  /** Pull images and clips from src/assets/projects/<folder>/ automatically. */
  folder?: string;
  /** Hide from the published site; still visible in `npm run dev`. */
  draft?: boolean;
  /** Only for the older projects that list their files by hand. */
  image?: string;
  thumbnailVideo?: string;
  thumbnailPoster?: string;
  /** Clip that sets the main image in motion, and the second in it that matches
      the still. Left out, the card's clip is used from its start. */
  heroVideo?: string;
  heroStart?: number;
  media?: Media[];
};

export type Project = Omit<ProjectInput, "image" | "media"> & {
  image: string;
  media: Media[];
};

const entries: ProjectInput[] = [
  {
    slug: "campustratten",
    title: "Campustratten",
    category: "Competition, 1st prize",
    year: "2026",
    folder: "campustratten",
    description:
      "Campustratten is meant to work as an evolution of, and a sibling to, the existing LTH fountain, something with a similar spirit but its own identity on campus. The roofs are designed to be visible from a distance, and the way their angles interact creates a slight imperfection, nothing perfectly aligned, which is exactly what makes them feel approachable rather than monumental. Placed the way they are on campus, they naturally become a meeting spot, somewhere to stop, sit in a circle, and actually have a conversation without needing a reason to be there. Rainwater gets gathered visibly by the roof and filtered down through the central column, so on a rainy day you can sit underneath and watch the water work its way through the filter, or just use what has been stored to wash your bike. Each roof reads as a cone, physically and visually pulling water toward its center, tilted slightly as if bowing toward the greenery closest to it. It ends up being three things at once, a landmark you can spot from across campus, a social node, and a working piece of infrastructure you can actually use.",
    details: [
      "URBFORM 1:1 Competition winner, to be built",
      "Location: LTH campus, Lund",
      "Duo work with Alexander Söderholm",
    ],
  },

  {
    id: 5,
    slug: "zephyr",
    title: "ZEPHYR",
    category: "Academic Project",
    year: "2026",
    image: zephyrFront,
    thumbnailVideo: zephyrLoop,
    thumbnailPoster: zephyrLoopPoster,
    heroStart: 38.5 / 25, // frame / frames per second
    description:
      "A breathing transport hub in Hässleholm. We figured out a panel system rooted in origami which is able to geometrically breathe, or rather expand in three dimensions. Based on projections for human traffic in the hub over the next years, we mapped projected passenger flow in Hässleholm over a full week, matched the peak capacity to the geometry, and let that data sculpt the structure across time. Not to optimize the space. Just as a gesture. The building is quietly acknowledging the people inside it.",
    details: [
      "Location: Hässleholm, Sweden",
      "Software: Rhinoceros, Grasshopper",
      "Together with: Finn Heinecke and Maja Popovic",
    ],
    media: [
      { type: "image", src: z1 },
      { type: "image", src: z2 },
      { type: "image", src: zSection },
      { type: "loop", src: foldLoop, poster: foldPoster },
      { type: "image", src: zGpt },
      { type: "image", src: zFront },
      { type: "image", src: zRender },
    ],
  },

  {
    id: 1,
    slug: "naturum",
    title: "Naturum",
    category: "Academic Project",
    year: "2025",
    image: naturumFront,
    thumbnailVideo: naturumLoop,
    thumbnailPoster: naturumLoopPoster,
    heroStart: 13.5 / 10, // frame / frames per second
    description:
      "A hyperlocal public building that responds to its surroundings and building industry by exploring unconventional construction methods and material use. By utilizing pieces that are normally discarded in the forest industry today, this project sits on the edge of experimental and feasible.",
    details: [
      "Location: Breanäs, Sweden",
      "Area: 550 m²",
      "Software: Rhinoceros, Grasshopper",
      {
        text: "Together with: Theo Edfast",
        link: { label: "Read report here", href: naturumReport },
      },
    ],
    media: [
      { type: "image", src: naturumDetail },
      { type: "image", src: naturumRender },
      { type: "image", src: naturumProcess },
      { type: "image", src: naturumAxo },
      { type: "loop", src: straighteningLoop, poster: straighteningPoster },
      { type: "loop", src: forkLoop, poster: forkPoster },
    ],
  },

  {
    id: 6,
    slug: "audio-interactive",
    title: "Audio interactive",
    category: "Academic + hobby project",
    year: "2026",
    image: audioFront,
    thumbnailVideo: audioLoop,
    thumbnailPoster: audioLoopPoster,
    heroStart: 38.5 / 25, // frame / frames per second
    description:
      'This is geometry that uses sound as its input to generate visuals. It is partly from the course "programming for architects" at LTH but mostly things I do in my spare time. Here I have tried different setups, TouchDesigner, Blender and Python, on some of my favourite songs.',
    details: [
      {
        text: "Workflows: Blender, Python, TouchDesigner",
        link: { label: "Try it here", href: "/audio-visualizer.html" },
      },
    ],
    media: [
      {
        type: "reel",
        shape: "wide",
        caption: "Rendered in Blender",
        items: [
          { title: "Giorgio by Moroder", image: giorgioStill, video: giorgioFilm },
          { title: "Monument", image: monumentStill, video: monumentFilm },
        ],
      },
      {
        type: "reel",
        shape: "tall",
        caption: "Rendered in Blender",
        items: [
          { title: "Monument", image: colosseumStill, video: colosseumFilm },
          { title: "Bizarre love triangle", image: parthenonStill, video: parthenonFilm },
          { title: "Veridis Quo", image: hallStill, video: hallFilm },
          { title: "Love will tear us apart", image: concreteStill, video: concreteFilm },
        ],
      },
      {
        type: "reel",
        shape: "sheet",
        items: [
          { title: "Diagram, Colosseum", image: diagramColosseum, full: diagramColosseumFull },
          { title: "Diagram, industrial hall", image: diagramHall, full: diagramHallFull },
        ],
      },
      {
        type: "reel",
        shape: "wide",
        caption: "Made with TouchDesigner and Python",
        items: [
          { title: "Veridis Quo", image: magentaStill, video: verdisQuo },
          { title: "Television rules the nation", image: colourStill, video: tel },
          { title: "Turn off the lights", image: tdStill, video: touchdesigner },
          { title: "Various", image: pythonStill, video: python },
        ],
      },
    ],
  },

  {
    id: 2,
    slug: "nakagin-capsule",
    title: "Nakagin capsule",
    category: "Academic Project",
    year: "2025",
    image: nakaginFront,
    thumbnailVideo: nakaginLoop,
    thumbnailPoster: nakaginLoopPoster,
    heroStart: (40.5 * 3) / 50, // frame / frames per second
    description:
      "A project where the main goal for us was to learn the Rhino, Grasshopper, and Unreal Engine workflow. We went for the cyberpunky aesthetic and the narrative that some experiment went wrong. Watch the video and hit me up if you want to play in the file.",
    details: [
      "Software: Rhinoceros, Grasshopper, Unreal Engine",
      "Together with: Finn Heinecke and Mikolaj Szczerski",
    ],
    media: [
      { type: "video", src: nakaginWalkthrough },
      { type: "image", src: dia1 },
      { type: "image", src: dia2 },
      { type: "image", src: dia3 },
    ],
  },

  {
    slug: "prompt-modelling",
    title: "Prompt modelling",
    category: "Hobby project",
    year: "2026",
    folder: "prompt-modelling",
    description:
      "If you saw the cover, no it's not diffusion, sorry for the confusion, hah!\n\n" +
      "Alright, openai released GPT 6 Astra which kind of became the kick off for actually usable 3d models. You could already use AI to generate 3d models for a while before, but as meshes with weird topology which were a pain to edit.\n\n" +
      "Then followed opus and everything else and for a while now you can hook up your rhino with an mcp to write the model you want and out comes clean (sometimes) polysurface geometry. Easy to edit, usable and quick. When I found out you could do it I got really excited and started to prompt model the notre dame, rain catcher, and of course tried to get the millennium Falcon. The Falcon was, unfortunately, protected by Lucasfilm and could not be generated. I'll get there sometime though.\n\n" +
      "Pretty quickly the question arose; alright what now? What does this actually change? I am not so sure, but I am pretty confident in that design thinking will not be replaced by this workflow. That is just the nature of how it is set up. The bar has been raised in some cases though. It has never been easier to create a neat context model, so; have a super crisp model of the surrounding of your project or be ashamed! If you read all the way here and have any thoughts or ideas, reach out to me and let's talk bout it!\n\n" +
      "08.11.26",
    post: [
      "", // nothing under the city video
      "context modelling vrooom!",
      "", // nothing under the city series video
      "16.11.26 played around some more.",
    ],
    youtube: { id: "uaYrC7BeQzs", text: "Apparently I made a YouTube video out of this:" },
    details: [],
  },

  {
    id: 3,
    slug: "rain-hub",
    title: "Rain hub",
    category: "Bachelor project",
    year: "2025",
    image: rainFront,
    description:
      "A new way of thinking about a youth center by using rain as a resource rather than an obstacle. The design incorporates innovative water management systems and is designed with a roof that responds to how the rain falls on it. The building accommodates activities which normally disappear during rainy weather for teens.",
    details: [
      "Location: Mölndal, Sweden",
      "Software: Rhinoceros, Grasshopper, Revit",
    ],
    media: [
      { type: "image", src: v6 },
      { type: "image", src: v1 },
      { type: "image", src: v2 },
      { type: "image", src: v3 },
      { type: "image", src: v4 },
      { type: "image", src: v5 },
      { type: "image", src: vec },
    ],
  },

  {
    id: 4,
    slug: "artist-studios",
    title: "Artist studios",
    category: "Academic Project",
    year: "2024",
    image: studiosFront,
    description:
      "A project blending public and private spaces for digital artists in Berlin. Through the building, an organic structure runs all the way from bottom to top reminding bypassers of the public garden on top.",
    details: [
      "Location: Neukölln, Berlin",
      "Software: Rhinoceros, Grasshopper, Revit",
    ],
    media: [
      { type: "image", src: axo },
      { type: "image", src: as1 },
      { type: "image", src: as2 },
      { type: "image", src: as3 },
    ],
  },
];

// ---------------------------------------------------------------------------
// TEMPLATE — copy this block, paste it into the list above where you want the
// project to appear, then put the images in src/assets/projects/<folder>/.
//
//   {
//     slug: "my-project",            // the URL: /project/my-project
//     title: "My project",
//     category: "Academic Project",
//     year: "2026",
//     folder: "my-project",          // src/assets/projects/my-project/
//     draft: true,                   // delete this line to publish it
//     description: "A sentence or two about the project.",
//     details: [
//       "Location: Somewhere",
//       "Software: Rhinoceros, Grasshopper",
//       // a line with a link attached:
//       // { text: "Together with: ...", link: { label: "Read more", href: "https://..." } },
//     ],
//   },
//
// To link it from a building in the isometric city, add its slug in
// src/data/cityBuildings.ts.
// ---------------------------------------------------------------------------

/** Fill in whatever the project didn't state by hand from its media folder. */
const resolve = (entry: ProjectInput): Project => {
  const found = entry.folder ? readFolder(entry.folder) : undefined;
  return {
    ...entry,
    image: entry.image ?? found?.image ?? PLACEHOLDER_IMAGE,
    heroVideo: entry.heroVideo ?? (entry.folder ? found?.heroVideo : entry.thumbnailVideo),
    thumbnailVideo: entry.thumbnailVideo ?? found?.thumbnailVideo,
    thumbnailPoster: entry.thumbnailPoster ?? found?.thumbnailPoster,
    media: entry.media ?? found?.media ?? [],
  };
};

/** Drafts are visible while developing, never on the published site. */
export const SHOWING_DRAFTS = import.meta.env.DEV;

export const projects: Project[] = entries
  .filter((entry) => SHOWING_DRAFTS || !entry.draft)
  .map(resolve);

export const getProjectBySlug = (slug?: string) =>
  projects.find((p) => p.slug === slug);
