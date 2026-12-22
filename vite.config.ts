import { createServer, defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";
import fs from "node:fs";
import path from "node:path";

const SITE = "https://simonhildell.com";
const alias = { "@": path.resolve(__dirname, "./src") };

/**
 * Gives every project its own real page (docs/project/<slug>/index.html) with
 * its own title, text and preview image, so a link pasted on LinkedIn opens
 * that project and shows its picture. Reads src/data/projects.ts, so new
 * projects are included automatically. Drafts are left out.
 *
 * Preview image: public/share/<slug>.jpg (1200 x 630) if it exists, otherwise
 * the project's own cover.
 */
const built = new Map<string, string>();

const projectPages = (): Plugin => ({
  name: "project-pages",
  apply: "build",
  // Remember what each source image is called in the finished site.
  generateBundle(_, bundle) {
    for (const f of Object.values(bundle)) {
      if (f.type === "asset") f.originalFileNames.forEach((n) => built.set(n, f.fileName));
    }
  },
  async closeBundle() {
    const out = path.resolve(__dirname, "docs");
    const server = await createServer({
      configFile: false,
      root: __dirname,
      logLevel: "error",
      server: { middlewareMode: true, hmr: false, watch: null },
      appType: "custom",
      optimizeDeps: { noDiscovery: true, include: [] },
      resolve: { alias },
    });
    try {
      const { projects } = await server.ssrLoadModule("/src/data/projects.ts");
      const html = fs.readFileSync(path.join(out, "index.html"), "utf8");
      const esc = (s: string) =>
        s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
      const set = (doc: string, attr: string, value: string) =>
        doc.replace(new RegExp(`(<meta ${attr} content=")[^"]*`), (_, a) => a + esc(value));

      for (const p of projects) {
        if (p.draft) continue;
        let share = `share/${p.slug}.jpg`;
        if (!fs.existsSync(path.join(out, share))) {
          const cover = path.join(__dirname, decodeURIComponent(p.image.split("?")[0]));
          if (fs.existsSync(cover)) {
            share = `share/${p.slug}${path.extname(cover)}`;
            fs.mkdirSync(path.join(out, "share"), { recursive: true });
            fs.copyFileSync(cover, path.join(out, share));
          } else share = "share/home.jpg";
        }
        const flat = p.description.replace(/\s+/g, " ").trim();
        const text = flat.length > 200 ? flat.slice(0, 197).replace(/\s\S*$/, "") + "..." : flat;
        const url = `${SITE}/project/${p.slug}/`;
        const title = `${p.title} | Simon Hildell`;

        let doc = html.replace(/<title>[^<]*/, () => `<title>${esc(title)}`);
        doc = set(doc, 'name="description"', text);
        doc = set(doc, 'property="og:title"', title);
        doc = set(doc, 'property="og:description"', text);
        doc = set(doc, 'property="og:url"', url);
        doc = set(doc, 'property="og:image"', `${SITE}/${share}`);
        doc = doc.replace(/(<link rel="canonical" href=")[^"]*/, (_, a) => a + url);
        // Load this project's main image first, not the front page's.
        const main = built.get(decodeURIComponent(p.image.split("?")[0]).replace(/^\//, ""));
        doc = doc.replace(/\s*<link[^>]*data-front[^>]*>/, () =>
          main ? `\n    <link rel="preload" as="image" href="/${main}" fetchpriority="high" />` : "",
        );
        const dir = path.join(out, "project", p.slug);
        fs.mkdirSync(dir, { recursive: true });
        fs.writeFileSync(path.join(dir, "index.html"), doc);
      }
      // Anything unknown opens the front page instead of GitHub's 404.
      fs.writeFileSync(path.join(out, "404.html"), html);
      console.log(`project pages: ${projects.filter((p: { draft?: boolean }) => !p.draft).length}`);
    } finally {
      await server.close();
    }
  },
});

export default defineConfig({
  // Root-relative, so /project/<slug>/ finds the same files as the front page.
  base: "/",
  resolve: { alias },
  plugins: [react(), projectPages()],
  build: {
    // GitHub Pages is configured to serve this repo from the /docs folder.
    outDir: "docs",
    emptyOutDir: true,
    assetsInlineLimit: 0,
  },
});
