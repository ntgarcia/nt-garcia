export type ProjectClient = {
  name: string;
  url: string;
};

export type Project = {
  id: number;
  slug: string;
  title: string;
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
    slug: "niteharts2026",
    title: "Niteharts 2026",
    tags: ["graphic", "web", "merch"],
    imageFolder: "/design/nh26",
    description: "Flyer designs for the Main Lineup and Latenite Lineup.",
    thumbnails: [
      "/design/nh26/01nh26-main-lineup.jpg",
      "/design/nh26/02nh26-latenite-lineup.jpg",
    ],
  },
  {
    id: 12,
    slug: "mruhacks2026",
    title: "MRUHacks 2026",
    tags: ["marketing", "graphic", "merch"],
    imageFolder: "/design/mruhacks2026",
    description:
      "Branding and marketing design for MRUHacks 2026, including the Journey to MRUHacks workshop series and applications campaign.",
    thumbnails: [
      "/design/mruhacks2026/01-mruhacks2026-regopen.png",
      "/design/mruhacks2026/02-MRUHACKS2026-HOODIEMOCKUP.png",
      "/design/mruhacks2026/MRUHacks2026-Sticker-IO-You-One.png",
    ],
  },
  {
    id: 2,
    slug: "knock2-2026",
    title: "Knock2 2026",
    tags: ["graphic", "merch", "motion"],
    description:
      "Working alongside Zach Okami and Paul Kim on the visual and graphic design for Knock2's 2026 shows, including the Sound di Alarm release party in Tokyo (continuously updated).",
    imageFolder: "/design/k2-2026",
    thumbnails: [
      "/design/k2-2026/01-K2-SDA-JP-FLYER-EDIT2.jpg",
      "/design/k2-2026/SDA_TITLE_CARD_EDIT.jpg",
    ],
  },
  {
    id: 1,
    slug: "zdk2",
    title: "ZDK2 — Zedd x Knock2",
    tags: ["graphic", "logo"],
    imageFolder: "/design/zdk2",
    description: "Logo design for ZDK2.",
    thumbnails: ["/design/zdk2/01-zdk2-logo-ig_0000_1.jpg"],
  },
  {
    id: 3,
    slug: "isoxo-hardcore-diva",
    title: "ISOxo Hardcore Diva",
    tags: ["graphic", "web", "merch", "motion"],
    imageFolder: "/design/isoxo-hcd",
    description:
      "Flyer, tour poster, and merch design for ISOxo's Hardcore Diva tour and one-off shows.",
    thumbnails: [
      "/design/isoxo-hcd/01-ISOXO-HCD-TOUR-ANIMATED.gif",
      "/design/isoxo-hcd/02.jpg",
      "/design/isoxo-hcd/03-HCD-ULTRA-TYPETREATMENTS.gif",
      "/design/isoxo-hcd/HCD-NY-V2-EDIT.jpg",
    ],
  },
  {
    id: 9,
    slug: "cashmere-cat-9-vinyl",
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
    title: "MRUHacks 2025",
    tags: ["marketing", "graphic", "merch", "motion"],
    imageFolder: "/design/mruhacks2025",
    description:
      "As the marketing lead for MRUHacks 2025, I helmed the branding, design, and overall social media presence for the hackathon. Along with my team — graphic designer Jashan Singh, social media strategist Meagan Valderrama, and copywriter Sage Odesanya — we delivered a fresh new look to the event.",
    thumbnails: [
      "/design/mruhacks2025/banner.png",
      "/design/mruhacks2025/registration-post.png",
      "/design/mruhacks2025/workshop-recap-cover-vol1.jpg",
    ],
  },
  {
    id: 6,
    slug: "niteharts-merch",
    title: "Niteharts 2025",
    tags: ["graphic", "merch"],
    imageFolder: "/design/niteharts",
    client: {
      name: "Niteharts",
      url: "https://www.instagram.com/niteharts/",
    },
    description:
      "Designed the majority of the merch for Niteharts music festival based in San Diego, CA. Worked closely with their creative director Zach Okami to build off of the branding done in collaboration with Studio Pending. We wanted to make designs easily associated with both the aesthetic of the festival itself as well as with the two headliners, ISOxo and Knock2.",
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
