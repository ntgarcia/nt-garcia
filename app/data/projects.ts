export type ProjectClient = {
  name: string;
  url: string;
};

export type Project = {
  id: number;
  slug: string;
  title: string;
  /** Shown on the right of the title in the list and column header. */
  year?: string;
  tags: string[];
  client?: ProjectClient;
  /** Short note shown under the project: your contributions, collaborators, etc. */
  description?: string;
  /** Folder(s) under /public to read the full gallery from (listed at build time by scripts/generate-image-manifest.mjs). */
  imageFolder?: string | string[];
  /** Images shown in the homepage thumbnail row, in order. */
  thumbnails: string[];
};

export const projects: Project[] = [
  {
    id: 4,
    slug: "nitehartsyr2",
    year: "2026",
    title: "Niteharts Year 2",
    tags: ["graphic", "web", "merch"],
    imageFolder: "/design/nh26",
    description: "Visual, graphic and merch designs for the Niteharts, Latenite, and VALORANT Takeover.",
    thumbnails: [
      "/design/nh26/01NH26_Lineup_0805_0001_main_layout.jpg",
      "/design/nh26/02NH26 LATENITE.png",
    ],
  },
  {
    id: 12,
    slug: "mruhacks2026",
    year: "2026",
    title: "MRUHacks 2026",
    tags: ["marketing", "graphic", "merch"],
    imageFolder: "/design/mruhacks2026",
    description:
      "Branding and marketing design for MRUHacks 2026, including the Journey to MRUHacks workshop series and applications campaign.",
    thumbnails: [
      "/design/mruhacks2026/01-mruhacks2026-regopen.jpg",
      "/design/mruhacks2026/02-MRUHACKS2026-HOODIEMOCKUP.png",
      "/design/mruhacks2026/MRUHacks2026-Sticker-IO-You-One.png",
    ],
  },
  {
    id: 2,
    slug: "knock2-2026",
    year: "2026",
    title: "Knock2 2026",
    tags: ["graphic", "merch", "motion"],
    description:
      "Visual and graphic design for Knock2's 2026 shows, including the Sound di Alarm release party in Tokyo.",
    imageFolder: "/design/k2-2026",
    thumbnails: [
      "/design/k2-2026/01-K2-SDA-JP-FLYER-EDIT2.jpg",
      "/design/k2-2026/SDA_TITLE_CARD_EDIT.jpg",
    ],
  },
  {
    id: 1,
    slug: "zdk2",
    year: "2026",
    title: "ZDK2 — Zedd x Knock2",
    tags: ["graphic", "logo"],
    imageFolder: "/design/zdk2",
    description: "Logo design for ZDK2, Zedd and Knock2's festival run for Summer 2026.",
    thumbnails: ["/design/zdk2/01-zdk2-logo-ig_0000_1.jpg"],
  },
  {
    id: 3,
    slug: "isoxo-hardcore-diva",
    year: "2026",
    title: "ISOxo Hardcore Diva",
    tags: ["graphic", "web", "merch", "motion"],
    imageFolder: "/design/isoxo-hcd",
    description:
      "Flyer, tour poster, and merch design for ISOxo's Hardcore Diva tour and one-off shows.",
    thumbnails: [
      "/design/isoxo-hcd/01-ISOXO-HCD-TOUR-ANIMATED.mp4",
      "/design/isoxo-hcd/02.jpg",
      "/design/isoxo-hcd/03-HCD-ULTRA-TYPETREATMENTS.mp4",
      "/design/isoxo-hcd/HCD-NY-V2-EDIT.jpg",
    ],
  },
  {
    id: 9,
    slug: "cashmere-cat-9-vinyl",
    year: "2026",
    title: "Cashmere Cat — 9 Vinyl Concept",
    tags: ["graphic"],
    imageFolder: "/design/concepts",
    description:
      "Personal concept design for a vinyl release of Cashmere Cat's 9 — packaging and tracklist artwork exploration.",
    thumbnails: [
      "/design/concepts/9-Vinyl-Concept-NEW_0000_1.jpg",
      "/design/concepts/9-Vinyl-Concept-NEW_0001_2.jpg",
      "/design/concepts/9-Vinyl-Concept-NEW_0002_3.jpg",
      "/design/concepts/9-Vinyl-Concept-NEW_0003_4.jpg",
    ],
  },
  {
    id: 5,
    slug: "mruhacks2025",
    year: "2025",
    title: "MRUHacks 2025",
    tags: ["marketing", "graphic", "merch", "motion"],
    imageFolder: "/design/mruhacks2025",
    description:
      "Branding and design for MRUHacks 2025 as Marketing Lead.",
    thumbnails: [
      "/design/mruhacks2025/banner.png",
      "/design/mruhacks2025/registration-post.png",
      "/design/mruhacks2025/workshop-recap-cover-vol1.jpg",
    ],
  },
  {
    id: 6,
    slug: "niteharts-merch",
    year: "2025",
    title: "Niteharts Year 1",
    tags: ["graphic", "merch"],
    imageFolder: "/design/niteharts",
    // client: {
    //   name: "Niteharts",
    //   url: "https://www.instagram.com/niteharts/",
    // },
    description:
      "Merch designs for Niteharts Year 1 Music Festival based in San Diego, CA.",
    thumbnails: [
      "/design/niteharts/00.jpg",
      "/design/niteharts/02.jpg",
      "/design/niteharts/NITEHARTS_IG_0000_jersey.jpg",
    ],
  },
];

/** Projects appear on the site in the same order they're listed above. */
export function sortedProjects(list: Project[] = projects): Project[] {
  return list;
}
