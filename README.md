# simonhildell.com — portfolio site

React + Vite + Tailwind. The build output is plain static HTML/CSS/JS, which is
what GitHub Pages serves.

```sh
npm install      # first time, or after pulling
npm run dev      # local dev server with hot reload
npm run build    # production build -> docs/
npm run deploy   # build + push docs/ to the gh-pages branch
```

## Publishing

`npm run build` writes the whole site into `docs/`. GitHub Pages is served from
that folder on `main`, so publishing is:

```sh
npm run build
git add -A
git commit -m "site update"
git push
```

## Links to projects

Every project has its own address, for example
`https://simonhildell.com/project/zephyr/`. The build writes a real page for each
one (`docs/project/<slug>/`) with its own title, text and preview picture, so it
can be pasted on LinkedIn. New projects are included automatically. Just copy
the address from the browser. Old `/#/project/...`
links still work.

The preview picture is `public/share/<slug>.jpg`, 1200 x 630. If there isn't one,
the project's cover is used. LinkedIn remembers old previews; refresh one at
https://www.linkedin.com/post-inspector/.

## Films in a reel

Audio interactive shows its films in reels: one open, the others as slices, sound
on one at a time. A reel is one entry in the project's `media` list in
`src/data/projects.ts`. To add a film, put the .mp4 and a still (.webp, same name)
in `src/assets/projects/audio-interactive/`, import both and add a line to `items`.
Films are H.264 at 1600 x 900 or 864 x 1536; about 0.5 MB per second.

## Look

The rules are at the top of the main part of `src/index.css`. Buttons are all
`src/components/Button.tsx`, the triangle is `src/components/Mark.tsx`. The big
title, the words it changes between and the contact links are in `src/data/site.ts`. The words on the loading
screen are at the top of `src/components/Loader.tsx`, next to the picture grid of
the front page strip (retrace it if you replace `hero-panorama.webp`). To add a YouTube video to a
project, give it a `youtube` line; see Prompt modelling in `src/data/projects.ts`.

## Adding a project

Everything lives in **`src/data/projects.ts`**, in the `entries` list. The order
of that list is the order on the page — move a block to reorder it.

Copy the TEMPLATE at the bottom of that file, paste it where you want the
project to appear, and fill it in:

```ts
{
  slug: "my-project",          // the URL: /project/my-project
  title: "My project",
  category: "Academic Project",
  year: "2026",
  folder: "my-project",        // src/assets/projects/my-project/
  draft: true,                 // delete this line to publish it
  description: "A sentence or two about the project.",
  details: ["Location: Somewhere", "Software: Rhinoceros, Grasshopper"],
}
```

Then make `src/assets/projects/my-project/` and drop the files in. **No imports
to write** — they're picked up automatically, in filename order:

| file | what it becomes |
|---|---|
| `cover.jpg` | the card image, and the big image atop the project page |
| `cover.mp4` | optional looping clip on the card |
| `hero.jpg` | optional. The big image at the top of the project page, when the card image doesn't crop well to a wide band |
| `hero.mp4` | optional clip that makes the big image move. Same framing as `hero.jpg`, starting on that frame |
| `01-name.jpg` | page images, in filename order — so number them |
| `02-name.loop.mp4` | silent looping clip (what a GIF used to be) |
| `03-name.mp4` | video with sound and play controls |

A clip can have its own still frame: give it the same name with an image
extension (`02-name.loop.mp4` + `02-name.loop.jpg`).

### Drafts

`draft: true` keeps a project off the published site while still showing it when
you run `npm run dev` — with a pink DRAFT tag on the card — so you can build it
up and click through to its page. Delete the line to publish.

A city building pointing at a draft stays un-clickable on the live site until
you publish the project, so nothing ever links into a void.

### How many show before "Show more"

One number, at the top of **`src/components/ProjectsSection.tsx`**:

```ts
const PROJECTS_VISIBLE = 4;
```

Set it to 6, 8, whatever. The button appears only when there are more
than that, and it says how many are left; once expanded it becomes Show fewer.

### The older six projects

Naturum, Zephyr and the rest still list their files by hand with `import`
statements — that's fine, it works, leave it. Only new projects need the
`folder` approach.

## The About portrait

Replace `src/assets/portrait.jpg` with your own photo, keeping that filename.
The crop is the `aspect-[4/5]` class in `src/components/AboutSection.tsx` —
change it to `aspect-square` if you'd rather not crop.

## The cursor

The magenta triangle is defined near the bottom of `src/index.css`, under
"Custom cursor". Two SVGs: the arrow, and the inverted one for anything
clickable. To recolour, change the `%23RRGGBB` values inside them (`%23` is an
escaped `#`). To resize, change `width`, `height` and `viewBox` together. Touch
devices never see it.

## Adding a building to the isometric city

1. **Illustrator** — open the city artwork, trace the new building on the same
   artboard (the artboard must stay 5196 × 3000), and name its layer in
   lowercase, e.g. `myproject`.
2. **Export** — `File → Export → Export As → SVG`, with
   *Styling: Presentation Attributes*, **Object IDs: Layer Names**,
   *Minify: off*, *Responsive: off*. Save over
   `src/assets/city/city-outlines.svg`.
3. **Register it** — add one line to `src/data/cityBuildings.ts`:

   ```ts
   { id: "myproject", title: "My project", slug: "my-project" },
   ```

   `slug` points at a project in `projects.ts`. Leave it out and the building
   still highlights and shows its title, but isn't clickable — handy for work
   that's in the drawing but doesn't have a page yet.

Stroke colour and weight in the SVG are ignored; the site styles the outlines
itself. Nothing else needs touching — hover, tint, the growing line, the label
and the link all come from those two files.

### The endless image

The city shows `city-tile-3810.webp` (and two smaller sizes): the drawing cut along
its streets so the right edge continues into the left, inverted to white on black.
It covers x 100 to 3910 and y 80 to 2950 of the 5196 x 3000 artboard, set as `TILE`
in `src/components/IsoCity.tsx`. Outlines inside that area line up by themselves.
A new or changed drawing needs a new tile. `scripts/city-tile.py` is what made this
one; it finds the cut, and a few touch-ups in it are specific to this drawing.

Clicking a building without a page shows the `NOT_BUILT` text, in the same file.

## The game window

`src/assets/game/game-loop.mp4` is a recorded loop from simonhildell.xyz. The real
game only loads when somebody presses "Play it here".

## Media conventions

- **No GIFs.** Anything that used to be a GIF is an MP4 played by
  `LoopVideo` — autoplay, loop, muted, no controls, no progress bar. Identical
  look, roughly a tenth of the weight.
- Convert one with:
  `ffmpeg -i in.gif -an -vf "scale='min(1400,iw)':-2" -c:v libx264 -crf 25 -preset slow -pix_fmt yuv420p -movflags +faststart out.mp4`
- Optimised stills live in `src/assets/opt/` as WebP; originals stay untouched
  next to them.
