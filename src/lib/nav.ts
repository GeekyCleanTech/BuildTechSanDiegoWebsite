// Shared by the header and footer so the nav is defined once.
// `home`, `about` and `gallery` are the hrefs used when the visitor is on that page.
export const navItems = [
  { label: "HOME", home: "#home", about: "/#home", gallery: "/#home" },
  { label: "ABOUT", home: "/about", about: "/about", gallery: "/about" },
  { label: "WHY US", home: "#president", about: "#mission", gallery: "/#president" },
  { label: "GALLERY", home: "/gallery/", about: "/gallery/", gallery: "#top" },
  { label: "CONTACT", home: "#contact", about: "#contact", gallery: "#contact" },
] as const;

export type NavItem = (typeof navItems)[number];

export function navHref(item: NavItem, pathname: string) {
  if (pathname === "/") return item.home;
  if (pathname.startsWith("/gallery")) return item.gallery;
  return item.about;
}

export const isCurrent = (item: NavItem, pathname: string) =>
  item.label === "GALLERY" && pathname.startsWith("/gallery");
