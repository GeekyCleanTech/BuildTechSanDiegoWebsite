// Shared by the header and footer so the nav is defined once.
// `home`, `about`, `gallery` and `contact` are the hrefs used when the visitor is on that page.
export const navItems = [
  { label: "HOME", home: "#home", about: "/#home", gallery: "/#home", contact: "/#home" },
  { label: "ABOUT", home: "/about/", about: "/about/", gallery: "/about/", contact: "/about/" },
  { label: "WHY US", home: "#president", about: "#mission", gallery: "/#president", contact: "/#president" },
  { label: "GALLERY", home: "/gallery/", about: "/gallery/", gallery: "#top", contact: "/gallery/" },
  { label: "CONTACT", home: "#contact", about: "#contact", gallery: "#contact", contact: "#contact" },
] as const;

export type NavItem = (typeof navItems)[number];

export function navHref(item: NavItem, pathname: string) {
  if (pathname === "/") return item.home;
  if (pathname.startsWith("/gallery")) return item.gallery;
  if (pathname.startsWith("/contact")) return item.contact;
  return item.about;
}

export const isCurrent = (item: NavItem, pathname: string) =>
  (item.label === "GALLERY" && pathname.startsWith("/gallery")) ||
  (item.label === "CONTACT" && pathname.startsWith("/contact"));
