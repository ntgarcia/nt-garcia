// Lists every image under public/design, per folder, into
// app/data/image-manifest.json. Runs before `dev` and `build` so galleries
// don't need a serverless function that reads the disk (Vercel would bundle
// all of public/ into it and blow past the function size limit).
import { readdirSync, writeFileSync } from "fs";
import { join } from "path";
import { createRequire } from "module";

// Next ships image-size; reuse it rather than adding a dependency. Without
// it, sizes are just left out and images lay out once they've loaded.
let imageSize = null;
try {
  imageSize = createRequire(import.meta.url)("next/dist/compiled/image-size").imageSize;
} catch {
  console.warn("image-size not found: skipping image dimensions");
}

const PUBLIC_DIR = "public";
const ROOT = "/design";
const OUTPUT = "app/data/image-manifest.json";
const SIZES_OUTPUT = "app/data/image-sizes.json";
const IMAGE_EXTENSIONS = [".jpg", ".jpeg", ".png", ".gif", ".webp", ".svg"];

// Sort like Finder (case-insensitive, numbers by value) so filename
// prefixes like 01-, 02- control gallery order.
const byName = (a, b) =>
  a.localeCompare(b, "en", { numeric: true, sensitivity: "base" });

const manifest = {};
/** "/design/x/01.jpg" → [width, height], as displayed (EXIF rotation applied). */
const sizes = {};

function measure(path) {
  if (!imageSize) return;
  try {
    const { width, height, orientation } = imageSize(join(PUBLIC_DIR, path));
    if (!width || !height) return;
    sizes[path] = orientation >= 5 ? [height, width] : [width, height];
  } catch {
    // Unreadable file: it just won't get a reserved size.
  }
}

function scan(folder) {
  const entries = readdirSync(join(PUBLIC_DIR, folder), { withFileTypes: true });
  const images = entries
    .filter((entry) => {
      const name = entry.name.toLowerCase();
      return entry.isFile() && IMAGE_EXTENSIONS.some((ext) => name.endsWith(ext));
    })
    .map((entry) => entry.name)
    .sort(byName)
    .map((name) => `${folder}/${name}`);

  if (images.length > 0) manifest[folder] = images;
  images.forEach(measure);

  entries
    .filter((entry) => entry.isDirectory())
    .forEach((entry) => scan(`${folder}/${entry.name}`));
}

scan(ROOT);
writeFileSync(OUTPUT, JSON.stringify(manifest, null, 2) + "\n");
writeFileSync(SIZES_OUTPUT, JSON.stringify(sizes) + "\n");
console.log(`Image manifest: ${Object.keys(manifest).length} folders → ${OUTPUT}`);
