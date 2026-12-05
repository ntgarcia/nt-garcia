import type { Project } from "../data/projects";
import manifest from "../data/image-manifest.json";
import sizeData from "../data/image-sizes.json";

const imagesByFolder: Record<string, string[]> = manifest;

/** Every image in a project's imageFolder(s), falling back to its thumbnails. */
export function projectImages(project: Project): string[] {
  if (!project.imageFolder) return project.thumbnails;

  const folders = Array.isArray(project.imageFolder)
    ? project.imageFolder
    : [project.imageFolder];
  const images = folders.flatMap((folder) => imagesByFolder[folder] ?? []);

  return images.length > 0 ? images : project.thumbnails;
}

const sizes = sizeData as unknown as Record<
  string,
  [number, number]
>;

/** Width and height recorded at build time, so the layout doesn't shift as images load. */
export function imageSize(src: string): [number, number] | undefined {
  return sizes[src];
}
