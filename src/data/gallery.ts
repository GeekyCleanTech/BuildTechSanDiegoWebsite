// Gallery data, scraped in document order from https://buildtechsandiego.com/gallery/
// (Elementor page, 8 headings). No imports on purpose: vite.config.ts also reads this file
// at build time to prerender SEO tags for /gallery/.

// Photos are self-hosted in public/images/projects/ (WebP, longest edge capped at 1920px); the
// subpaths below are unchanged from the original WordPress uploads folder, except .jpg/.jpeg -> .webp.
// Root-relative on purpose; gallerySeo.ts builds absolute URLs for Open Graph and JSON-LD.
export const BASE_URL = "/images/projects/";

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
    src: "2025/03/BER-EXT-AFTER-scaled-2.webp",
    category: "adu",
    w: 1920,
    h: 1016,
    alt: "ADU exterior after construction",
    kind: "after",
    pair: "adu-04",
    variants: [
      [768, "2025/03/BER-EXT-AFTER-scaled-2-768x406.webp"],
      [1024, "2025/03/BER-EXT-AFTER-scaled-2-1024x542.webp"],
      [1536, "2025/03/BER-EXT-AFTER-scaled-2-1536x812.webp"],
    ],
  },
  {
    id: "adu-02",
    src: "2025/03/dew-ext-after-scaled-2.webp",
    category: "adu",
    w: 1920,
    h: 1393,
    alt: "Income property exterior after construction",
    kind: "after",
    pair: "adu-05",
    variants: [
      [768, "2025/03/dew-ext-after-scaled-2-768x557.webp"],
      [1024, "2025/03/dew-ext-after-scaled-2-1024x743.webp"],
      [1536, "2025/03/dew-ext-after-scaled-2-1536x1114.webp"],
    ],
  },
  {
    id: "adu-03",
    src: "2020/04/Buildtech-multifamily-design-build-1.webp",
    category: "adu",
    w: 1668,
    h: 1190,
    alt: "Multifamily design-build project exterior",
    kind: "single",
    variants: [
      [768, "2020/04/Buildtech-multifamily-design-build-1-768x548.webp"],
      [1024, "2020/04/Buildtech-multifamily-design-build-1-1024x731.webp"],
      [1536, "2020/04/Buildtech-multifamily-design-build-1-1536x1096.webp"],
    ],
  },
  {
    id: "adu-04",
    src: "2025/03/BER-EXT-BEFORE-scaled-2.webp",
    category: "adu",
    w: 1920,
    h: 978,
    alt: "ADU exterior before construction",
    kind: "before",
    pair: "adu-01",
    variants: [
      [768, "2025/03/BER-EXT-BEFORE-scaled-2-768x391.webp"],
      [1024, "2025/03/BER-EXT-BEFORE-scaled-2-1024x522.webp"],
      [1536, "2025/03/BER-EXT-BEFORE-scaled-2-1536x782.webp"],
    ],
  },
  {
    id: "adu-05",
    src: "2025/03/dew-ext-before-scaled-2.webp",
    category: "adu",
    w: 1920,
    h: 1440,
    alt: "Income property exterior before construction",
    kind: "before",
    pair: "adu-02",
    variants: [
      [768, "2025/03/dew-ext-before-scaled-2-768x576.webp"],
      [1024, "2025/03/dew-ext-before-scaled-2-1024x768.webp"],
      [1536, "2025/03/dew-ext-before-scaled-2-1536x1152.webp"],
    ],
  },
  {
    id: "renovation-01",
    src: "2025/03/whis-ext-after-1.webp",
    category: "renovation",
    w: 1920,
    h: 1294,
    alt: "Renovated stucco home exterior with an arched wood door, after completion",
    kind: "after",
    variants: [
      [768, "2025/03/whis-ext-after-1-768x518.webp"],
      [1024, "2025/03/whis-ext-after-1-1024x690.webp"],
      [1536, "2025/03/whis-ext-after-1-1536x1035.webp"],
    ],
  },
  {
    id: "renovation-02",
    src: "2020/04/BTU-Pt.-Loma-historic-property-ADU-addition-1.webp",
    category: "renovation",
    w: 933,
    h: 651,
    alt: "Point Loma historic property with an ADU addition",
    kind: "single",
    variants: [[768, "2020/04/BTU-Pt.-Loma-historic-property-ADU-addition-1-768x536.webp"]],
  },
  {
    id: "renovation-03",
    src: "2025/03/dew-custom-fence-scaled-2.webp",
    category: "renovation",
    w: 1920,
    h: 1394,
    alt: "Custom wood fence and stone entry courtyard",
    kind: "single",
    variants: [
      [768, "2025/03/dew-custom-fence-scaled-2-768x558.webp"],
      [1024, "2025/03/dew-custom-fence-scaled-2-1024x744.webp"],
      [1536, "2025/03/dew-custom-fence-scaled-2-1536x1115.webp"],
    ],
  },
  {
    id: "renovation-04",
    src: "2020/04/Dewitt-1057-Price-remodel-16-scaled-2.webp",
    category: "renovation",
    w: 1920,
    h: 1440,
    alt: "Remodeled interior staircase with a cable railing",
    kind: "single",
    variants: [
      [768, "2020/04/Dewitt-1057-Price-remodel-16-scaled-2-768x576.webp"],
      [1024, "2020/04/Dewitt-1057-Price-remodel-16-scaled-2-1024x768.webp"],
      [1536, "2020/04/Dewitt-1057-Price-remodel-16-scaled-2-1536x1152.webp"],
    ],
  },
  {
    id: "renovation-05",
    src: "2020/04/IMG_5026-scaled-e1740968809243-1.webp",
    category: "renovation",
    w: 1920,
    h: 1438,
    alt: "Home addition under construction with scaffolding",
    kind: "single",
    variants: [
      [768, "2020/04/IMG_5026-scaled-e1740968809243-1-768x575.webp"],
      [1024, "2020/04/IMG_5026-scaled-e1740968809243-1-1024x767.webp"],
      [1536, "2020/04/IMG_5026-scaled-e1740968809243-1-1536x1150.webp"],
    ],
  },
  {
    id: "renovation-06",
    src: "2025/03/vern-rear-ext-after-1.webp",
    category: "renovation",
    w: 1893,
    h: 1418,
    alt: "Rear exterior and pool of a renovated home, after completion",
    kind: "after",
    variants: [
      [768, "2025/03/vern-rear-ext-after-1-768x575.webp"],
      [1024, "2025/03/vern-rear-ext-after-1-1024x767.webp"],
      [1536, "2025/03/vern-rear-ext-after-1-1536x1151.webp"],
    ],
  },
  {
    id: "project-management-01",
    src: "2020/04/Buildtech-Framing-subdivision-1.webp",
    category: "project-management",
    w: 1802,
    h: 1259,
    alt: "Subdivision framing in progress on a hillside site",
    kind: "single",
    variants: [
      [768, "2020/04/Buildtech-Framing-subdivision-1-768x537.webp"],
      [1024, "2020/04/Buildtech-Framing-subdivision-1-1024x715.webp"],
      [1536, "2020/04/Buildtech-Framing-subdivision-1-1536x1073.webp"],
    ],
  },
  {
    id: "project-management-02",
    src: "2020/04/Buildtech-subdivision-pre-final-aerial-1.webp",
    category: "project-management",
    w: 1035,
    h: 695,
    alt: "Aerial view of a subdivision near completion",
    kind: "single",
    variants: [
      [768, "2020/04/Buildtech-subdivision-pre-final-aerial-1-768x516.webp"],
      [1024, "2020/04/Buildtech-subdivision-pre-final-aerial-1-1024x688.webp"],
    ],
  },
  {
    id: "project-management-03",
    src: "2025/03/pv-subdivision-scaled-2.webp",
    category: "project-management",
    w: 1920,
    h: 1268,
    alt: "Completed home in a new subdivision",
    kind: "single",
    variants: [
      [768, "2025/03/pv-subdivision-scaled-2-768x507.webp"],
      [1024, "2025/03/pv-subdivision-scaled-2-1024x676.webp"],
      [1536, "2025/03/pv-subdivision-scaled-2-1536x1014.webp"],
    ],
  },
  {
    id: "project-management-04",
    src: "2020/04/custom-homes-build-Buildtech-Construction-Masters-photos-266-1.webp",
    category: "project-management",
    w: 1456,
    h: 1081,
    alt: "Custom home wood framing under construction",
    kind: "single",
    variants: [
      [768, "2020/04/custom-homes-build-Buildtech-Construction-Masters-photos-266-1-768x570.webp"],
      [1024, "2020/04/custom-homes-build-Buildtech-Construction-Masters-photos-266-1-1024x760.webp"],
    ],
  },
  {
    id: "project-management-05",
    src: "2020/04/Buildtech-complex-custom-home-build-1.webp",
    category: "project-management",
    w: 795,
    h: 496,
    alt: "Multi-level custom home framing on a hillside lot",
    kind: "single",
    variants: [[768, "2020/04/Buildtech-complex-custom-home-build-1-768x479.webp"]],
  },
  {
    id: "engineering-01",
    src: "2020/04/Buildtech-Poway-roofwork-aerial-1.webp",
    category: "engineering",
    w: 743,
    h: 344,
    alt: "Aerial view of roofwork in Poway",
    kind: "single",
  },
  {
    id: "engineering-02",
    src: "2020/04/Buildtech-La-Paz-Summit-Lemon-orchard-construction-1-1-1.webp",
    category: "engineering",
    w: 1665,
    h: 1116,
    alt: "Road and curb construction beside a lemon orchard at La Paz Summit",
    kind: "single",
    variants: [
      [768, "2020/04/Buildtech-La-Paz-Summit-Lemon-orchard-construction-1-1-1-768x515.webp"],
      [1024, "2020/04/Buildtech-La-Paz-Summit-Lemon-orchard-construction-1-1-1-1024x686.webp"],
      [1536, "2020/04/Buildtech-La-Paz-Summit-Lemon-orchard-construction-1-1-1-1536x1030.webp"],
    ],
  },
  {
    id: "engineering-03",
    src: "2020/04/Buildtech-foundation-work-1.webp",
    category: "engineering",
    w: 954,
    h: 618,
    alt: "Foundation forms and a concrete pump boom on a building site",
    kind: "single",
    variants: [[768, "2020/04/Buildtech-foundation-work-1-768x498.webp"]],
  },
  {
    id: "engineering-04",
    src: "2020/04/Buildtech-Paradise-View-grass-and-concrete-drive-1.webp",
    category: "engineering",
    w: 500,
    h: 350,
    alt: "Crew placing a concrete drive at Paradise View",
    kind: "single",
  },
  {
    id: "engineering-05",
    src: "2020/04/Buildtech-Paradise-View-grading-road-work1-1.webp",
    category: "engineering",
    w: 1498,
    h: 1123,
    alt: "Grading and road work at Paradise View",
    kind: "single",
    variants: [
      [768, "2020/04/Buildtech-Paradise-View-grading-road-work1-1-768x576.webp"],
      [1024, "2020/04/Buildtech-Paradise-View-grading-road-work1-1-1024x768.webp"],
    ],
  },
  {
    id: "engineering-06",
    src: "2020/04/Buildtech-Paradise-View-grading-road-work2-1.webp",
    category: "engineering",
    w: 1283,
    h: 1076,
    alt: "Grading equipment and crew on road work at Paradise View",
    kind: "single",
    variants: [
      [768, "2020/04/Buildtech-Paradise-View-grading-road-work2-1-768x644.webp"],
      [1024, "2020/04/Buildtech-Paradise-View-grading-road-work2-1-1024x859.webp"],
    ],
  },
  {
    id: "engineering-07",
    src: "2020/04/Buildtech-grading-aerial-1.webp",
    category: "engineering",
    w: 1830,
    h: 1135,
    alt: "Aerial view of a graded building site",
    kind: "single",
    variants: [
      [768, "2020/04/Buildtech-grading-aerial-1-768x476.webp"],
      [1024, "2020/04/Buildtech-grading-aerial-1-1024x635.webp"],
      [1536, "2020/04/Buildtech-grading-aerial-1-1536x953.webp"],
    ],
  },
  {
    id: "engineering-08",
    src: "2020/04/sub-d-Buildtech-Construction-Masters-photos-020-e1587967209835-1.webp",
    category: "engineering",
    w: 1920,
    h: 1540,
    alt: "Aerial view of subdivision grading",
    kind: "single",
    variants: [
      [768, "2020/04/sub-d-Buildtech-Construction-Masters-photos-020-e1587967209835-1-768x616.webp"],
      [
        1024,
        "2020/04/sub-d-Buildtech-Construction-Masters-photos-020-e1587967209835-1-1024x822.webp",
      ],
      [
        1536,
        "2020/04/sub-d-Buildtech-Construction-Masters-photos-020-e1587967209835-1-1536x1232.webp",
      ],
    ],
  },
  {
    id: "engineering-09",
    src: "2020/04/Buildtech-Mike-Corless-1.webp",
    category: "engineering",
    w: 1600,
    h: 1200,
    alt: "Earth scraper and a worker on a graded site",
    kind: "single",
    variants: [
      [768, "2020/04/Buildtech-Mike-Corless-1-768x576.webp"],
      [1024, "2020/04/Buildtech-Mike-Corless-1-1024x768.webp"],
      [1536, "2020/04/Buildtech-Mike-Corless-1-1536x1152.webp"],
    ],
  },
  {
    id: "engineering-10",
    src: "2020/04/Buildtech-Paradise-View-road-work-line-of-sight-1.webp",
    category: "engineering",
    w: 1500,
    h: 1125,
    alt: "Excavators and crew at a Paradise View road work site",
    kind: "single",
    variants: [
      [768, "2020/04/Buildtech-Paradise-View-road-work-line-of-sight-1-768x576.webp"],
      [1024, "2020/04/Buildtech-Paradise-View-road-work-line-of-sight-1-1024x768.webp"],
    ],
  },
  {
    id: "kitchen-bath-01",
    src: "2025/03/cortez-before-scaled-2.webp",
    category: "kitchen-bath",
    w: 1920,
    h: 1440,
    alt: "Kitchen before remodel with open shelving and base cabinets",
    kind: "before",
    pair: "kitchen-bath-02",
    variants: [
      [768, "2025/03/cortez-before-scaled-2-768x576.webp"],
      [1024, "2025/03/cortez-before-scaled-2-1024x768.webp"],
      [1536, "2025/03/cortez-before-scaled-2-1536x1152.webp"],
    ],
  },
  {
    id: "kitchen-bath-02",
    src: "2025/03/cortez-after-scaled-3.webp",
    category: "kitchen-bath",
    w: 1920,
    h: 1215,
    alt: "Kitchen after remodel with gray-green cabinets and wood-look flooring",
    kind: "after",
    pair: "kitchen-bath-01",
    variants: [
      [768, "2025/03/cortez-after-scaled-3-768x486.webp"],
      [1024, "2025/03/cortez-after-scaled-3-1024x648.webp"],
      [1536, "2025/03/cortez-after-scaled-3-1536x972.webp"],
    ],
  },
  {
    id: "kitchen-bath-03",
    src: "2025/03/mira-before-scaled-2.webp",
    category: "kitchen-bath",
    w: 1920,
    h: 1329,
    alt: "Kitchen before remodel with dated cabinets and an electric range",
    kind: "before",
    pair: "kitchen-bath-04",
    variants: [
      [768, "2025/03/mira-before-scaled-2-768x532.webp"],
      [1024, "2025/03/mira-before-scaled-2-1024x709.webp"],
      [1536, "2025/03/mira-before-scaled-2-1536x1063.webp"],
    ],
  },
  {
    id: "kitchen-bath-04",
    src: "2025/03/mira-after-2.webp",
    category: "kitchen-bath",
    w: 986,
    h: 620,
    alt: "Kitchen after remodel with white cabinets and a gas range",
    kind: "after",
    pair: "kitchen-bath-03",
    variants: [[768, "2025/03/mira-after-2-768x483.webp"]],
  },
  {
    id: "kitchen-bath-05",
    src: "2025/03/wind-river-k-before-scaled-2.webp",
    category: "kitchen-bath",
    w: 1920,
    h: 1468,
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
    src: "2025/03/wind-river-k-after-1.webp",
    category: "kitchen-bath",
    w: 937,
    h: 667,
    alt: "Kitchen after remodel with white cabinets and island seating",
    kind: "after",
    pair: "kitchen-bath-05",
    variants: [[768, "2025/03/wind-river-k-after-1-768x547.webp"]],
  },
  {
    id: "kitchen-bath-07",
    src: "2025/03/cort-before-scaled-2.webp",
    category: "kitchen-bath",
    w: 1920,
    h: 1391,
    alt: "Bathroom before remodel with a walk-in shower",
    kind: "before",
    pair: "kitchen-bath-08",
    variants: [
      [768, "2025/03/cort-before-scaled-2-768x557.webp"],
      [1024, "2025/03/cort-before-scaled-2-1024x742.webp"],
      [1536, "2025/03/cort-before-scaled-2-1536x1113.webp"],
    ],
  },
  {
    id: "kitchen-bath-08",
    src: "2025/03/cort-after-scaled-2.webp",
    category: "kitchen-bath",
    w: 1920,
    h: 1417,
    alt: "Bathroom after remodel with new tile and vanity",
    kind: "after",
    pair: "kitchen-bath-07",
    variants: [
      [768, "2025/03/cort-after-scaled-2-768x567.webp"],
      [1024, "2025/03/cort-after-scaled-2-1024x756.webp"],
      [1536, "2025/03/cort-after-scaled-2-1536x1133.webp"],
    ],
  },
  {
    id: "trustee-sale-01",
    src: "2025/03/wind-1.webp",
    category: "trustee-sale",
    w: 1000,
    h: 667,
    alt: "Renovated home interior with an open staircase and living area",
    kind: "single",
    variants: [[768, "2025/03/wind-1-768x512.webp"]],
  },
  {
    id: "trustee-sale-02",
    src: "2025/03/vista-ext-reno-1.webp",
    category: "trustee-sale",
    w: 1596,
    h: 1130,
    alt: "Exterior of a renovated single-story home with a covered porch",
    kind: "single",
    variants: [
      [768, "2025/03/vista-ext-reno-1-768x544.webp"],
      [1024, "2025/03/vista-ext-reno-1-1024x725.webp"],
      [1536, "2025/03/vista-ext-reno-1-1536x1088.webp"],
    ],
  },
  {
    id: "trustee-sale-03",
    src: "2025/03/forney-1.webp",
    category: "trustee-sale",
    w: 1920,
    h: 1215,
    alt: "Renovated home exterior with a detached garage",
    kind: "single",
    variants: [
      [768, "2025/03/forney-1-768x486.webp"],
      [1024, "2025/03/forney-1-1024x648.webp"],
      [1536, "2025/03/forney-1-1536x972.webp"],
    ],
  },
  {
    id: "trustee-sale-04",
    src: "2025/03/7th-ave-after-2-1.webp",
    category: "trustee-sale",
    w: 1200,
    h: 800,
    alt: "Renovated kitchen with white cabinets and granite counters, after completion",
    kind: "after",
    variants: [
      [768, "2025/03/7th-ave-after-2-1-768x512.webp"],
      [1024, "2025/03/7th-ave-after-2-1-1024x683.webp"],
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
