import { Phone } from "lucide-react";
import { useLocation } from "react-router";

const navItems = [
  { label: "HOME", homeHref: "#home", aboutHref: "/#home" },
  { label: "ABOUT", homeHref: "/about", aboutHref: "/about" },
  { label: "WHY US", homeHref: "#president", aboutHref: "#mission" },
  { label: "GALLERY", homeHref: "#gallery", aboutHref: "/#gallery" },
  { label: "CONTACT", homeHref: "#contact", aboutHref: "#contact" },
] as const;

export function SiteFooter() {
  const isHome = useLocation().pathname === "/";

  return (
    <footer className="bg-[#091c2d] py-16 text-white">
      <div className="container-shell">
        <div className="grid gap-12 border-b border-white/10 pb-14 lg:grid-cols-[1.4fr_.7fr_.7fr]">
          <div className="max-w-xl">
            <img
              src="/images/footer-logo.svg"
              alt="BuildTech Unlimited, Inc"
              className="h-24 w-auto"
              loading="lazy"
            />
            <p className="mt-7 text-[15px] leading-relaxed text-white/65">
              Construction, real estate development, and project management throughout San Diego
              County. Solution oriented. Value-add inspired. Delivering outstanding quality and
              design on every project.
            </p>
          </div>
          <div>
            <h2 className="font-heading text-sm font-bold uppercase tracking-[.14em] text-gold">
              Navigate
            </h2>
            <nav className="mt-6 flex flex-col gap-3" aria-label="Footer navigation">
              {navItems.map((item) => (
                <a
                  href={isHome ? item.homeHref : item.aboutHref}
                  key={item.label}
                  className="focus-ring w-fit rounded text-sm text-white/65 transition-colors hover:text-white"
                >
                  {item.label}
                </a>
              ))}
            </nav>
          </div>
          <div>
            <h2 className="font-heading text-sm font-bold uppercase tracking-[.14em] text-gold">
              Contact
            </h2>
            <p className="mt-6 font-heading font-bold">Michael J. Corless, President</p>
            <p className="mt-3 text-sm leading-relaxed text-white/65">
              General Engineering & Building Contractor
            </p>
            <p className="mt-2 text-sm text-white/65">License#: A, B 835149</p>
            <p className="mt-2 text-sm text-white/65">San Diego County, California</p>
            <a
              href="mailto:info@buildtechsandiego.com"
              className="focus-ring mt-3 block w-fit rounded text-sm text-white/65 transition-colors hover:text-gold"
            >
              info@buildtechsandiego.com
            </a>
            <a
              href="tel:6196797051"
              className="focus-ring mt-6 inline-flex items-center gap-2 rounded font-heading text-lg font-bold text-white hover:text-gold"
            >
              <Phone className="size-4" />
              619-679-7051
            </a>
          </div>
        </div>
        <div className="pt-7 text-xs uppercase tracking-[.12em] text-white/40">
          © {new Date().getFullYear()} BuildTech Unlimited, Inc.
        </div>
      </div>
    </footer>
  );
}
