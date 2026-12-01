// Gallery data, scraped in document order from https://buildtechsandiego.com/gallery/
// (Elementor page, 8 headings). No imports on purpose: vite.config.ts also reads this file
// at build time to prerender SEO tags for /gallery/.

// Move the photos to our own domain / R2 later by changing only this constant.
export const BASE_URL = "https://buildtechsandiego.com/wp-content/uploads/";

export type PhotoKind = "single" | "before" | "after";
/** [width in px, path under BASE_URL] for a WordPress-generated smaller copy (all verified to load). */
export type Variant = readonly [width: number, path: string];

export type Photo = {
  id: string;
  /** Path under BASE_URL of the full-size file. */
  src: string;
  category: CategorySlug;
  /** Intrinsic pixel size of `src`. */
  w: number;
  h: number;
  alt: string;
  kind: PhotoKind;
  /** id of the matching before/after photo (same project, shared filename prefix). */
  pair?: string;
  variants?: readonly Variant[];
};

export const CATEGORIES = [
  { slug: "custom-home", label: "Custom Home" },
  { slug: "adu", label: "ADU | Income Property" },
  { slug: "renovation", label: "Renovation | Room Addition" },
  { slug: "project-management", label: "Project Management" },
  { slug: "engineering", label: "Engineering" },
  // The source page has two headings: "Kitchen Remodel" (6 standalone image widgets: 3 before/after
  // pairs) and "Bathroom Remodel" (a 2-photo gallery: 1 before/after pair). Merged into one category.
  { slug: "kitchen-bath", label: "Kitchen & Bath" },
  { slug: "trustee-sale", label: "Trustee Sale Renovation" },
] as const;

export type CategorySlug = (typeof CATEGORIES)[number]["slug"];

export const PHOTOS: readonly Photo[] = [
  {
    id: "custom-home-01",
    src: "2025/10/124.webp",
    category: "custom-home",
    w: 600,
    h: 357,
    alt: "Two-story custom home exterior with a landscaped hillside yard",
    kind: "single",
  },
  {
    id: "custom-home-02",
    src: "2025/10/123.webp",
    category: "custom-home",
    w: 600,
    h: 412,
    alt: "Custom home exterior with an attached garage and front lawn",
    kind: "single",
  },
  {
    id: "custom-home-03",
    src: "2025/10/126.webp",
    category: "custom-home",
    w: 600,
    h: 473,
    alt: "Custom home with a red tile roof and flower beds",
    kind: "single",
  },
  {
    id: "custom-home-04",
    src: "2025/10/128.webp",
    category: "custom-home",
    w: 600,
    h: 285,
    alt: "Mediterranean-style custom home with a tile roof and garage",
    kind: "single",
  },
  {
    id: "custom-home-05",
    src: "2025/10/125.avif",
    category: "custom-home",
    w: 600,
    h: 317,
    alt: "Stucco custom home exterior with a rounded tower element",
    kind: "single",
  },
  {
    id: "custom-home-06",
    src: "2025/10/129.webp",
    category: "custom-home",
    w: 600,
    h: 384,
    alt: "Two-story custom home with a gray exterior and two-car garage",
    kind: "single",
  },
  {
    id: "adu-01",
    src: "2025/03/BER-EXT-AFTER-scaled-2.jpeg",
    category: "adu",
    w: 2560,
    h: 1354,
    alt: "ADU exterior after construction",
    kind: "after",
    pair: "adu-04",
    variants: [
      [768, "2025/03/BER-EXT-AFTER-scaled-2-768x406.jpeg"],
      [1024, "2025/03/BER-EXT-AFTER-scaled-2-1024x542.jpeg"],
      [1536, "2025/03/BER-EXT-AFTER-scaled-2-1536x812.jpeg"],
    ],
  },
  {
    id: "adu-02",
    src: "2025/03/dew-ext-after-scaled-2.jpeg",
    category: "adu",
    w: 2560,
    h: 1857,
    alt: "Income property exterior after construction",
    kind: "after",
    pair: "adu-05",
    variants: [
      [768, "2025/03/dew-ext-after-scaled-2-768x557.jpeg"],
      [1024, "2025/03/dew-ext-after-scaled-2-1024x743.jpeg"],
      [1536, "2025/03/dew-ext-after-scaled-2-1536x1114.jpeg"],
    ],
  },
  {
    id: "adu-03",
    src: "2020/04/Buildtech-multifamily-design-build-1.jpg",
    category: "adu",
    w: 1668,
    h: 1190,
    alt: "Multifamily design-build project exterior",
    kind: "single",
    variants: [
      [768, "2020/04/Buildtech-multifamily-design-build-1-768x548.jpg"],
      [1024, "2020/04/Buildtech-multifamily-design-build-1-1024x731.jpg"],
      [1536, "2020/04/Buildtech-multifamily-design-build-1-1536x1096.jpg"],
    ],
  },
  {
    id: "adu-04",
    src: "2025/03/BER-EXT-BEFORE-scaled-2.jpg",
    category: "adu",
    w: 2560,
    h: 1304,
    alt: "ADU exterior before construction",
    kind: "before",
    pair: "adu-01",
    variants: [
      [768, "2025/03/BER-EXT-BEFORE-scaled-2-768x391.jpg"],
      [1024, "2025/03/BER-EXT-BEFORE-scaled-2-1024x522.jpg"],
      [1536, "2025/03/BER-EXT-BEFORE-scaled-2-1536x782.jpg"],
    ],
  },
  {
    id: "adu-05",
    src: "2025/03/dew-ext-before-scaled-2.jpeg",
    category: "adu",
    w: 2560,
    h: 1920,
    alt: "Income property exterior before construction",
    kind: "before",
    pair: "adu-02",
    variants: [
      [768, "2025/03/dew-ext-before-scaled-2-768x576.jpeg"],
      [1024, "2025/03/dew-ext-before-scaled-2-1024x768.jpeg"],
      [1536, "2025/03/dew-ext-before-scaled-2-1536x1152.jpeg"],
    ],
  },
  {
    id: "renovation-01",
    src: "2025/03/whis-ext-after-1.jpg",
    category: "renovation",
    w: 1996,
    h: 1345,
    alt: "Renovated stucco home exterior with an arched wood door, after completion",
    kind: "after",
    variants: [
      [768, "2025/03/whis-ext-after-1-768x518.jpg"],
      [1024, "2025/03/whis-ext-after-1-1024x690.jpg"],
      [1536, "2025/03/whis-ext-after-1-1536x1035.jpg"],
    ],
  },
  {
    id: "renovation-02",
    src: "2020/04/BTU-Pt.-Loma-historic-property-ADU-addition-1.jpg",
    category: "renovation",
    w: 933,
    h: 651,
    alt: "Point Loma historic property with an ADU addition",
    kind: "single",
    variants: [[768, "2020/04/BTU-Pt.-Loma-historic-property-ADU-addition-1-768x536.jpg"]],
  },
  {
    id: "renovation-03",
    src: "2025/03/dew-custom-fence-scaled-2.jpeg",
    category: "renovation",
    w: 2560,
    h: 1859,
    alt: "Custom wood fence and stone entry courtyard",
    kind: "single",
    variants: [
      [768, "2025/03/dew-custom-fence-scaled-2-768x558.jpeg"],
      [1024, "2025/03/dew-custom-fence-scaled-2-1024x744.jpeg"],
      [1536, "2025/03/dew-custom-fence-scaled-2-1536x1115.jpeg"],
    ],
  },
  {
    id: "renovation-04",
    src: "2020/04/Dewitt-1057-Price-remodel-16-scaled-2.jpg",
    category: "renovation",
    w: 2560,
    h: 1920,
    alt: "Remodeled interior staircase with a cable railing",
    kind: "single",
    variants: [
      [768, "2020/04/Dewitt-1057-Price-remodel-16-scaled-2-768x576.jpg"],
      [1024, "2020/04/Dewitt-1057-Price-remodel-16-scaled-2-1024x768.jpg"],
      [1536, "2020/04/Dewitt-1057-Price-remodel-16-scaled-2-1536x1152.jpg"],
    ],
  },
  {
    id: "renovation-05",
    src: "2020/04/IMG_5026-scaled-e1740968809243-1.jpg",
    category: "renovation",
    w: 1920,
    h: 1438,
    alt: "Home addition under construction with scaffolding",
    kind: "single",
    variants: [
      [768, "2020/04/IMG_5026-scaled-e1740968809243-1-768x575.jpg"],
      [1024, "2020/04/IMG_5026-scaled-e1740968809243-1-1024x767.jpg"],
      [1536, "2020/04/IMG_5026-scaled-e1740968809243-1-1536x1150.jpg"],
    ],
  },
  {
    id: "renovation-06",
    src: "2025/03/vern-rear-ext-after-1.jpg",
    category: "renovation",
    w: 1893,
    h: 1418,
    alt: "Rear exterior and pool of a renovated home, after completion",
    kind: "after",
    variants: [
      [768, "2025/03/vern-rear-ext-after-1-768x575.jpg"],
      [1024, "2025/03/vern-rear-ext-after-1-1024x767.jpg"],
      [1536, "2025/03/vern-rear-ext-after-1-1536x1151.jpg"],
    ],
  },
  {
    id: "project-management-01",
    src: "2020/04/Buildtech-Framing-subdivision-1.jpg",
    category: "project-management",
    w: 1802,
    h: 1259,
    alt: "Subdivision framing in progress on a hillside site",
    kind: "single",
    variants: [
      [768, "2020/04/Buildtech-Framing-subdivision-1-768x537.jpg"],
      [1024, "2020/04/Buildtech-Framing-subdivision-1-1024x715.jpg"],
      [1536, "2020/04/Buildtech-Framing-subdivision-1-1536x1073.jpg"],
    ],
  },
  {
    id: "project-management-02",
    src: "2020/04/Buildtech-subdivision-pre-final-aerial-1.jpg",
    category: "project-management",
    w: 1035,
    h: 695,
    alt: "Aerial view of a subdivision near completion",
    kind: "single",
    variants: [
      [768, "2020/04/Buildtech-subdivision-pre-final-aerial-1-768x516.jpg"],
      [1024, "2020/04/Buildtech-subdivision-pre-final-aerial-1-1024x688.jpg"],
    ],
  },
  {
    id: "project-management-03",
    src: "2025/03/pv-subdivision-scaled-2.jpg",
    category: "project-management",
    w: 2560,
    h: 1690,
    alt: "Completed home in a new subdivision",
    kind: "single",
    variants: [
      [768, "2025/03/pv-subdivision-scaled-2-768x507.jpg"],
      [1024, "2025/03/pv-subdivision-scaled-2-1024x676.jpg"],
      [1536, "2025/03/pv-subdivision-scaled-2-1536x1014.jpg"],
    ],
  },
  {
    id: "project-management-04",
    src: "2020/04/custom-homes-build-Buildtech-Construction-Masters-photos-266-1.jpg",
    category: "project-management",
    w: 1456,
    h: 1081,
    alt: "Custom home wood framing under construction",
    kind: "single",
    variants: [
      [768, "2020/04/custom-homes-build-Buildtech-Construction-Masters-photos-266-1-768x570.jpg"],
      [1024, "2020/04/custom-homes-build-Buildtech-Construction-Masters-photos-266-1-1024x760.jpg"],
    ],
  },
  {
    id: "project-management-05",
    src: "2020/04/Buildtech-complex-custom-home-build-1.jpg",
    category: "project-management",
    w: 795,
    h: 496,
    alt: "Multi-level custom home framing on a hillside lot",
    kind: "single",
    variants: [[768, "2020/04/Buildtech-complex-custom-home-build-1-768x479.jpg"]],
  },
  {
    id: "engineering-01",
    src: "2020/04/Buildtech-Poway-roofwork-aerial-1.jpg",
    category: "engineering",
    w: 743,
    h: 344,
    alt: "Aerial view of roofwork in Poway",
    kind: "single",
  },
  {
    id: "engineering-02",
    src: "2020/04/Buildtech-La-Paz-Summit-Lemon-orchard-construction-1-1-1.jpg",
    category: "engineering",
    w: 1665,
    h: 1116,
    alt: "Road and curb construction beside a lemon orchard at La Paz Summit",
    kind: "single",
    variants: [
      [768, "2020/04/Buildtech-La-Paz-Summit-Lemon-orchard-construction-1-1-1-768x515.jpg"],
      [1024, "2020/04/Buildtech-La-Paz-Summit-Lemon-orchard-construction-1-1-1-1024x686.jpg"],
      [1536, "2020/04/Buildtech-La-Paz-Summit-Lemon-orchard-construction-1-1-1-1536x1030.jpg"],
    ],
  },
  {
    id: "engineering-03",
    src: "2020/04/Buildtech-foundation-work-1.jpg",
    category: "engineering",
    w: 954,
    h: 618,
    alt: "Foundation forms and a concrete pump boom on a building site",
    kind: "single",
    variants: [[768, "2020/04/Buildtech-foundation-work-1-768x498.jpg"]],
  },
  {
    id: "engineering-04",
    src: "2020/04/Buildtech-Paradise-View-grass-and-concrete-drive-1.jpg",
    category: "engineering",
    w: 500,
    h: 350,
    alt: "Crew placing a concrete drive at Paradise View",
    kind: "single",
  },
  {
    id: "engineering-05",
    src: "2020/04/Buildtech-Paradise-View-grading-road-work1-1.jpg",
    category: "engineering",
    w: 1498,
    h: 1123,
    alt: "Grading and road work at Paradise View",
    kind: "single",
    variants: [
      [768, "2020/04/Buildtech-Paradise-View-grading-road-work1-1-768x576.jpg"],
      [1024, "2020/04/Buildtech-Paradise-View-grading-road-work1-1-1024x768.jpg"],
    ],
  },
  {
    id: "engineering-06",
    src: "2020/04/Buildtech-Paradise-View-grading-road-work2-1.jpg",
    category: "engineering",
    w: 1283,
    h: 1076,
    alt: "Grading equipment and crew on road work at Paradise View",
    kind: "single",
    variants: [
      [768, "2020/04/Buildtech-Paradise-View-grading-road-work2-1-768x644.jpg"],
      [1024, "2020/04/Buildtech-Paradise-View-grading-road-work2-1-1024x859.jpg"],
    ],
  },
  {
    id: "engineering-07",
    src: "2020/04/Buildtech-grading-aerial-1.jpg",
    category: "engineering",
    w: 1830,
    h: 1135,
    alt: "Aerial view of a graded building site",
    kind: "single",
    variants: [
      [768, "2020/04/Buildtech-grading-aerial-1-768x476.jpg"],
      [1024, "2020/04/Buildtech-grading-aerial-1-1024x635.jpg"],
      [1536, "2020/04/Buildtech-grading-aerial-1-1536x953.jpg"],
    ],
  },
  {
    id: "engineering-08",
    src: "2020/04/sub-d-Buildtech-Construction-Masters-photos-020-e1587967209835-1.jpg",
    category: "engineering",
    w: 1952,
    h: 1566,
    alt: "Aerial view of subdivision grading",
    kind: "single",
    variants: [
      [768, "2020/04/sub-d-Buildtech-Construction-Masters-photos-020-e1587967209835-1-768x616.jpg"],
      [
        1024,
        "2020/04/sub-d-Buildtech-Construction-Masters-photos-020-e1587967209835-1-1024x822.jpg",
      ],
      [
        1536,
        "2020/04/sub-d-Buildtech-Construction-Masters-photos-020-e1587967209835-1-1536x1232.jpg",
      ],
    ],
  },
  {
    id: "engineering-09",
    src: "2020/04/Buildtech-Mike-Corless-1.jpg",
    category: "engineering",
    w: 1600,
    h: 1200,
    alt: "Earth scraper and a worker on a graded site",
    kind: "single",
    variants: [
      [768, "2020/04/Buildtech-Mike-Corless-1-768x576.jpg"],
      [1024, "2020/04/Buildtech-Mike-Corless-1-1024x768.jpg"],
      [1536, "2020/04/Buildtech-Mike-Corless-1-1536x1152.jpg"],
    ],
  },
  {
    id: "engineering-10",
    src: "2020/04/Buildtech-Paradise-View-road-work-line-of-sight-1.jpg",
    category: "engineering",
    w: 1500,
    h: 1125,
    alt: "Excavators and crew at a Paradise View road work site",
    kind: "single",
    variants: [
      [768, "2020/04/Buildtech-Paradise-View-road-work-line-of-sight-1-768x576.jpg"],
      [1024, "2020/04/Buildtech-Paradise-View-road-work-line-of-sight-1-1024x768.jpg"],
    ],
  },
  {
    id: "kitchen-bath-01",
    src: "2025/03/cortez-before-scaled-2.jpeg",
    category: "kitchen-bath",
    w: 2560,
    h: 1920,
    alt: "Kitchen before remodel with open shelving and base cabinets",
    kind: "before",
    pair: "kitchen-bath-02",
    variants: [
      [768, "2025/03/cortez-before-scaled-2-768x576.jpeg"],
      [1024, "2025/03/cortez-before-scaled-2-1024x768.jpeg"],
      [1536, "2025/03/cortez-before-scaled-2-1536x1152.jpeg"],
    ],
  },
  {
    id: "kitchen-bath-02",
    src: "2025/03/cortez-after-scaled-3.jpeg",
    category: "kitchen-bath",
    w: 2560,
    h: 1620,
    alt: "Kitchen after remodel with gray-green cabinets and wood-look flooring",
    kind: "after",
    pair: "kitchen-bath-01",
    variants: [
      [768, "2025/03/cortez-after-scaled-3-768x486.jpeg"],
      [1024, "2025/03/cortez-after-scaled-3-1024x648.jpeg"],
      [1536, "2025/03/cortez-after-scaled-3-1536x972.jpeg"],
    ],
  },
  {
    id: "kitchen-bath-03",
    src: "2025/03/mira-before-scaled-2.jpg",
    category: "kitchen-bath",
    w: 2560,
    h: 1772,
    alt: "Kitchen before remodel with dated cabinets and an electric range",
    kind: "before",
    pair: "kitchen-bath-04",
    variants: [
      [768, "2025/03/mira-before-scaled-2-768x532.jpg"],
      [1024, "2025/03/mira-before-scaled-2-1024x709.jpg"],
      [1536, "2025/03/mira-before-scaled-2-1536x1063.jpg"],
    ],
  },
  {
    id: "kitchen-bath-04",
    src: "2025/03/mira-after-2.jpg",
    category: "kitchen-bath",
    w: 986,
    h: 620,
    alt: "Kitchen after remodel with white cabinets and a gas range",
    kind: "after",
    pair: "kitchen-bath-03",
    variants: [[768, "2025/03/mira-after-2-768x483.jpg"]],
  },
  {
    id: "kitchen-bath-05",
    src: "2025/03/wind-river-k-before-scaled-2.webp",
    category: "kitchen-bath",
    w: 2560,
    h: 1957,
    alt: "Kitchen before remodel with wood cabinets and tile countertops",
    kind: "before",
    pair: "kitchen-bath-06",
    variants: [
      [768, "2025/03/wind-river-k-before-scaled-2-768x587.webp"],
      [1024, "2025/03/wind-river-k-before-scaled-2-1024x783.webp"],
      [1536, "2025/03/wind-river-k-before-scaled-2-1536x1174.webp"],
    ],
  },
  {
    id: "kitchen-bath-06",
    src: "2025/03/wind-river-k-after-1.jpeg",
    category: "kitchen-bath",
    w: 937,
    h: 667,
    alt: "Kitchen after remodel with white cabinets and island seating",
    kind: "after",
    pair: "kitchen-bath-05",
    variants: [[768, "2025/03/wind-river-k-after-1-768x547.jpeg"]],
  },
  {
    id: "kitchen-bath-07",
    src: "2025/03/cort-before-scaled-2.jpeg",
    category: "kitchen-bath",
    w: 2560,
    h: 1855,
    alt: "Bathroom before remodel with a walk-in shower",
    kind: "before",
    pair: "kitchen-bath-08",
    variants: [
      [768, "2025/03/cort-before-scaled-2-768x557.jpeg"],
      [1024, "2025/03/cort-before-scaled-2-1024x742.jpeg"],
      [1536, "2025/03/cort-before-scaled-2-1536x1113.jpeg"],
    ],
  },
  {
    id: "kitchen-bath-08",
    src: "2025/03/cort-after-scaled-2.jpeg",
    category: "kitchen-bath",
    w: 2560,
    h: 1889,
    alt: "Bathroom after remodel with new tile and vanity",
    kind: "after",
    pair: "kitchen-bath-07",
    variants: [
      [768, "2025/03/cort-after-scaled-2-768x567.jpeg"],
      [1024, "2025/03/cort-after-scaled-2-1024x756.jpeg"],
      [1536, "2025/03/cort-after-scaled-2-1536x1133.jpeg"],
    ],
  },
  {
    id: "trustee-sale-01",
    src: "2025/03/wind-1.jpg",
    category: "trustee-sale",
    w: 1000,
    h: 667,
    alt: "Renovated home interior with an open staircase and living area",
    kind: "single",
    variants: [[768, "2025/03/wind-1-768x512.jpg"]],
  },
  {
    id: "trustee-sale-02",
    src: "2025/03/vista-ext-reno-1.jpg",
    category: "trustee-sale",
    w: 1596,
    h: 1130,
    alt: "Exterior of a renovated single-story home with a covered porch",
    kind: "single",
    variants: [
      [768, "2025/03/vista-ext-reno-1-768x544.jpg"],
      [1024, "2025/03/vista-ext-reno-1-1024x725.jpg"],
      [1536, "2025/03/vista-ext-reno-1-1536x1088.jpg"],
    ],
  },
  {
    id: "trustee-sale-03",
    src: "2025/03/forney-1.jpg",
    category: "trustee-sale",
    w: 2300,
    h: 1456,
    alt: "Renovated home exterior with a detached garage",
    kind: "single",
    variants: [
      [768, "2025/03/forney-1-768x486.jpg"],
      [1024, "2025/03/forney-1-1024x648.jpg"],
      [1536, "2025/03/forney-1-1536x972.jpg"],
    ],
  },
  {
    id: "trustee-sale-04",
    src: "2025/03/7th-ave-after-2-1.jpg",
    category: "trustee-sale",
    w: 1200,
    h: 800,
    alt: "Renovated kitchen with white cabinets and granite counters, after completion",
    kind: "after",
    variants: [
      [768, "2025/03/7th-ave-after-2-1-768x512.jpg"],
      [1024, "2025/03/7th-ave-after-2-1-1024x683.jpg"],
    ],
  },
];

export const photoUrl = (path: string) => `${BASE_URL}${path}`;

export const photoSrcSet = (p: Photo) =>
  [
    ...(p.variants ?? []).map(([w, path]) => `${photoUrl(path)} ${w}w`),
    `${photoUrl(p.src)} ${p.w}w`,
  ].join(", ");

export const categoryLabel = (slug: CategorySlug) => CATEGORIES.find((c) => c.slug === slug)!.label;

export const isCategorySlug = (value: string | null): value is CategorySlug =>
  CATEGORIES.some((c) => c.slug === value);

export const photosIn = (slug: CategorySlug | null) =>
  slug ? PHOTOS.filter((p) => p.category === slug) : PHOTOS;

export const photoById = (id: string) => PHOTOS.find((p) => p.id === id);

export const categoryCount = (slug: CategorySlug) => photosIn(slug).length;
