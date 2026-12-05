// Lists every image under public/design, per folder, into
// app/data/image-manifest.json. Runs before `dev` and `build` so galleries
// don't need a serverless function that reads the disk (Vercel would bundle
// all of public/ into it and blow past the function size limit).
import { readFileSync, readdirSync, writeFileSync } from "fs";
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
const IMAGE_EXTENSIONS = [
  ".jpg", ".jpeg", ".png", ".gif", ".webp", ".svg",
  // Videos play in the galleries too.
  ".mp4", ".m4v", ".mov", ".webm",
];
const MP4_EXTENSIONS = [".mp4", ".m4v", ".mov"];

// Sort like Finder (case-insensitive, numbers by value) so filename
// prefixes like 01-, 02- control gallery order.
const byName = (a, b) =>
  a.localeCompare(b, "en", { numeric: true, sensitivity: "base" });

const manifest = {};
/** "/design/x/01.jpg" → [width, height], as displayed (EXIF rotation applied). */
const sizes = {};

/**
 * An MP4/MOV's display size, from its video track header ("tkhd" box):
 * width and height are the box's last 8 bytes (16.16 fixed point), after a
 * 3x3 matrix whose first entry is 0 when the video is turned 90°.
 */
function videoSize(file) {
  const buffer = readFileSync(file);
  let from = 0;
  for (;;) {
    const at = buffer.indexOf("tkhd", from);
    if (at < 4) return null;
    from = at + 4;
    const start = at - 4;
    const size = buffer.readUInt32BE(start);
    if (size !== 92 && size !== 104) continue; // version 0 or 1 only
    if (start + size > buffer.length) continue;
    const width = buffer.readUInt32BE(start + size - 8) / 65536;
    const height = buffer.readUInt32BE(start + size - 4) / 65536;
    if (!width || !height) continue; // audio track
    const turned = buffer.readInt32BE(start + size - 44) === 0;
    return turned ? [height, width] : [width, height];
  }
}

function measure(path) {
  const lower = path.toLowerCase();
  if (MP4_EXTENSIONS.some((ext) => lower.endsWith(ext))) {
    try {
      const size = videoSize(join(PUBLIC_DIR, path));
      if (size) sizes[path] = size.map(Math.round);
    } catch {
      // Unreadable video: it just won't get a reserved size.
    }
    return;
  }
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
