import { useEffect, useState } from "react";
import { Mail, Menu, Phone } from "lucide-react";
import { useLocation } from "react-router";
import { Button } from "@/components/ui/button";
import { quoteMailto } from "@/lib/site";
import { Sheet, SheetClose, SheetContent, SheetTrigger } from "@/components/ui/sheet";

const navItems = [
  { label: "HOME", homeHref: "#home", aboutHref: "/#home" },
  { label: "ABOUT", homeHref: "/about", aboutHref: "/about" },
  { label: "WHY US", homeHref: "#president", aboutHref: "#mission" },
  { label: "GALLERY", homeHref: "#gallery", aboutHref: "/#gallery" },
  { label: "CONTACT", homeHref: "#contact", aboutHref: "#contact" },
] as const;

export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const isHome = location.pathname === "/";

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 24);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  const solid = scrolled || !isHome;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${solid ? "border-b border-white/10 bg-navy/92 shadow-[0_8px_30px_rgba(4,18,31,.16)] backdrop-blur-xl" : "bg-gradient-to-b from-navy/75 to-transparent"}`}
    >
      <div
        className={`container-shell flex items-center justify-between transition-all ${solid ? "h-20" : "h-24"}`}
      >
        <a
          href={isHome ? "#home" : "/#home"}
          className="focus-ring shrink-0 rounded-md"
          aria-label="BuildTech Unlimited home"
        >
          <img
            src="/images/header-logo.svg"
            alt="BuildTech Unlimited, Inc"
            className="h-[68px] w-auto sm:h-[76px]"
          />
        </a>
        <nav className="hidden items-center gap-5 xl:flex" aria-label="Primary navigation">
          {navItems.map((item) => (
            <a
              key={item.label}
              href={isHome ? item.homeHref : item.aboutHref}
              className="focus-ring rounded py-2 text-[11px] font-bold tracking-[.08em] text-white/85 transition-colors hover:text-gold"
            >
              {item.label}
            </a>
          ))}
          <a
            href="tel:6196797051"
            className="focus-ring inline-flex items-center gap-2 rounded py-2 font-heading text-sm font-bold text-white transition-colors hover:text-gold"
          >
            <Phone className="size-4" aria-hidden="true" />
            619-679-7051
          </a>
          <Button asChild variant="outlineGold" size="sm">
            <a href={quoteMailto}>GET A FREE QUOTE</a>
          </Button>
        </nav>
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="ghostLight" size="icon" className="xl:hidden" aria-label="Open menu">
              <Menu aria-hidden="true" />
            </Button>
          </SheetTrigger>
          <SheetContent>
            <div className="flex h-full flex-col pt-12">
              <nav className="flex flex-col" aria-label="Mobile navigation">
                {navItems.map((item, index) => (
                  <SheetClose asChild key={item.label}>
                    <a
                      href={isHome ? item.homeHref : item.aboutHref}
                      className="focus-ring border-b border-white/10 py-5 font-heading text-lg font-bold text-white transition-colors hover:text-gold"
                    >
                      <span className="mr-4 text-xs text-gold">0{index + 1}</span>
                      {item.label}
                    </a>
                  </SheetClose>
                ))}
              </nav>
              <Button asChild className="mt-10 w-full">
                <a href={quoteMailto}>
                  <Mail aria-hidden="true" />
                  GET A FREE QUOTE
                </a>
              </Button>
              <a
                href="tel:6196797051"
                className="focus-ring mt-auto mb-3 self-start rounded font-heading text-xl font-bold text-white"
              >
                619-679-7051
              </a>
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
