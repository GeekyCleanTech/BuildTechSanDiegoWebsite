import { useEffect, useRef, useState, type ComponentType } from "react";
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  Check,
  ClipboardList,
  ExternalLink,
  HardHat,
  KeyRound,
  MapPin,
  Phone,
  Ruler,
  ShieldCheck,
  Store,
  Wrench,
  type LucideProps,
} from "lucide-react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { Button } from "@/components/ui/button";
import { quoteMailto } from "@/lib/site";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";

const timeline = [
  {
    number: "01",
    icon: Wrench,
    title: "Tradesperson",
    text: "Hands-on in electrical, framing, concrete and finish carpentry across San Diego job sites.",
  },
  {
    number: "02",
    icon: HardHat,
    title: "Builder",
    text: "Grew into design-build, managing crews, subcontractors, permits and schedules.",
  },
  {
    number: "03",
    icon: Building2,
    title: "President, BuildTech Unlimited",
    text: "250+ homes, 300+ renovations and 9 subdivisions delivered across San Diego County.",
  },
];

const primaryServices = [
  {
    image: "/images/home-02.jpg",
    // Remove this `video` entry to roll back to the static photo above.
    video: {
      webm: "/images/custom-homes.webm",
      mp4: "/images/custom-homes.mp4",
      poster: "/images/custom-homes-poster.jpg",
    },
    alt: "BuildTech custom home completed in San Diego County",
    title: "Custom Homes",
    text: "Ground-up design-build homes, from semi-custom subdivisions to one-of-a-kind canyon estates.",
  },
  {
    image: "/images/home-03.jpg",
    // Remove this `video` entry to roll back to the static photo above.
    video: {
      webm: "/images/adu-income-properties.webm",
      mp4: "/images/adu-income-properties.mp4",
      poster: "/images/adu-income-properties-poster.jpg",
    },
    alt: "BuildTech residential property in San Diego County",
    title: "ADUs & Income Properties",
    text: "Detached, attached and garage-conversion ADUs plus multi-family — permit to keys.",
  },
  {
    image: "/images/buildtech-framing.jpg",
    // Remove this `video` entry to roll back to the static photo above.
    video: {
      webm: "/images/sell-renovate.webm",
      mp4: "/images/sell-renovate.mp4",
      poster: "/images/sell-renovate-poster.jpg",
    },
    alt: "BuildTech renovation project during construction",
    title: "Renovate-to-Sell",
    text: "Full-scale rehabs of trustee-sale and investment properties, scoped for return and built for speed.",
  },
];

const renovationServices = [
  {
    image: "/images/cta-build.jpg",
    // Remove this `video` entry to roll back to the static photo above.
    video: {
      webm: "/images/renovations.webm",
      mp4: "/images/renovations.mp4",
      poster: "/images/renovations-poster.jpg",
      // 16:9 clip in a 16:7 box: bias toward the top so the pendant lights aren't cropped.
      position: "center 10%",
    },
    alt: "BuildTech whole-home renovation project",
    title: "Whole-Home Renovations & Room Additions",
    text: "Extensive remodels and second-story view additions.",
  },
  {
    image: "/images/buildtech-kitchen.jpg",
    // Remove this `video` entry to roll back to the static photo above.
    video: {
      webm: "/images/buildtech-kitchen.webm",
      mp4: "/images/buildtech-kitchen.mp4",
      poster: "/images/buildtech-kitchen-poster.jpg",
    },
    alt: "Finished BuildTech kitchen remodel",
    title: "Kitchen Remodels",
    text: "Layout, cabinetry, mechanical and finish work under one contract.",
  },
  {
    image: "/images/home-04.jpg",
    // Remove this `video` entry to roll back to the static photo above.
    video: {
      webm: "/images/bathroom-remodel.webm",
      mp4: "/images/bathroom-remodel.mp4",
      poster: "/images/bathroom-remodel-poster.jpg",
      label: "BuildTech bathroom remodeling project",
    },
    alt: "BuildTech residential remodeling project",
    title: "Bathroom Remodels",
    text: "Full gut-and-rebuild bathrooms, plumbing to tile.",
  },
];

const professionalServices = [
  {
    icon: ClipboardList,
    title: "Owner/Builder Project Management",
    text: "We run the schedule, subs and permits; you keep control.",
  },
  {
    icon: Ruler,
    title: "Site & Civil Engineering",
    text: "Street work, curb cuts, sidewalks, water and sewer connections, underground power, storm-water systems — under our Class A license.",
  },
  {
    icon: Store,
    title: "Commercial Redevelopment",
    text: "Repositioning and redevelopment of commercial properties.",
  },
];

const stats = [
  { value: 35, suffix: "+", label: "Years building in San Diego" },
  { value: 250, suffix: "+", label: "Homes" },
  { value: 300, suffix: "+", label: "Renovations" },
  { value: 9, suffix: "", label: "Subdivisions" },
  { value: 50, suffix: "+", label: "Year build standard" },
];

type IconType = ComponentType<LucideProps>;
type ServiceSize = "large" | "medium" | "compact";

function Reveal({
  children,
  className = "",
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduceMotion ? false : { opacity: 0, y: 24 }}
      whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.3, delay, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
}

function SectionHeader({
  eyebrow,
  title,
  intro,
  centered = false,
}: {
  eyebrow?: string;
  title: string;
  intro?: string;
  centered?: boolean;
}) {
  return (
    <div className={centered ? "mx-auto max-w-3xl text-center" : "max-w-4xl"}>
      {eyebrow && <p className="about-eyebrow">{eyebrow}</p>}
      <h2 className="about-heading mt-4 text-[clamp(2.4rem,5vw,3.8rem)] leading-[1.06] text-navy">
        {title}
      </h2>
      {intro && <p className="mt-6 text-lg leading-relaxed text-slate md:text-xl">{intro}</p>}
    </div>
  );
}

function TimelineStep({
  number,
  icon: Icon,
  title,
  text,
  index,
}: {
  number: string;
  icon: IconType;
  title: string;
  text: string;
  index: number;
}) {
  return (
    <Reveal delay={index * 0.1} className="relative flex gap-6 md:block">
      <div className="relative z-10 grid size-14 shrink-0 place-items-center rounded-full border-4 border-offwhite bg-navy text-gold shadow-md md:mb-8 md:size-16">
        <Icon className="size-6" strokeWidth={1.8} aria-hidden="true" />
      </div>
      <div>
        <span className="text-xs font-bold tracking-[.18em] text-steel">STEP {number}</span>
        <h3 className="about-heading mt-2 text-2xl leading-tight text-navy md:text-[1.65rem]">
          {title}
        </h3>
        <p className="mt-4 max-w-sm text-lg leading-relaxed text-slate">{text}</p>
      </div>
    </Reveal>
  );
}

type ServiceVideo = {
  webm: string;
  mp4: string;
  poster: string;
  label?: string;
  position?: string;
};

function ServiceCard({
  image,
  video,
  alt,
  icon: Icon,
  title,
  text,
  index,
  size,
}: {
  image?: string;
  video?: ServiceVideo;
  alt?: string;
  icon?: IconType;
  title: string;
  text: string;
  index: number;
  size: ServiceSize;
}) {
  const compact = size === "compact";
  const medium = size === "medium";
  const reduceMotion = useReducedMotion();
  const videoRef = useRef<HTMLVideoElement>(null);
  const mediaClass =
    "h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.025]";

  // Play only while the clip is on screen; pause when scrolled away to save battery/data.
  // Reduced-motion users never play, so there's nothing to observe.
  useEffect(() => {
    const el = videoRef.current;
    if (!el || reduceMotion) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) el.play().catch(() => {});
        else el.pause();
      },
      { threshold: 0.25 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [video, reduceMotion]);
  return (
    <Reveal delay={index * 0.07} className="h-full">
      <article
        className={`group flex h-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_45px_rgba(15,42,68,.13)] ${compact ? "p-6" : ""}`}
      >
        {image && (
          <div
            className={`${medium ? "aspect-[16/7]" : "aspect-video"} overflow-hidden bg-slate-100`}
          >
            {video ? (
              // Reduced-motion users get the poster only: no autoplay, no loop.
              // `key` remounts the element if the OS preference changes mid-session.
              <video
                key={reduceMotion ? "static" : "motion"}
                ref={(el) => {
                  videoRef.current = el;
                  // React doesn't reliably emit the `muted` attribute; autoplay needs it.
                  if (el) el.muted = true;
                }}
                role="img"
                aria-label={video.label ?? alt}
                autoPlay={!reduceMotion}
                muted
                loop={!reduceMotion}
                playsInline
                preload={reduceMotion ? "none" : "metadata"}
                poster={video.poster}
                style={video.position ? { objectPosition: video.position } : undefined}
                className={mediaClass}
              >
                <source src={video.webm} type="video/webm" />
                <source src={video.mp4} type="video/mp4" />
              </video>
            ) : (
              <img src={image} alt={alt ?? ""} loading="lazy" className={mediaClass} />
            )}
          </div>
        )}
        {compact && Icon && (
          <div className="grid size-11 place-items-center rounded-lg bg-navy text-gold">
            <Icon className="size-5" aria-hidden="true" />
          </div>
        )}
        <div className={`${compact ? "pt-5" : medium ? "p-6" : "p-7 md:p-8"} flex flex-1 flex-col`}>
          <h4
            className={`about-heading text-navy ${compact ? "text-xl" : medium ? "text-[1.35rem]" : "text-2xl"}`}
          >
            {title}
          </h4>
          <p
            className={`${compact ? "mt-3 text-base" : "mt-4 text-lg"} leading-relaxed text-slate`}
          >
            {text}
          </p>
          <a
            href="/#gallery"
            className="focus-ring mt-auto inline-flex w-fit items-center gap-2 rounded pt-6 text-sm font-bold text-steel transition-colors hover:text-navy"
          >
            View projects <ArrowRight className="size-4" aria-hidden="true" />
          </a>
        </div>
      </article>
    </Reveal>
  );
}

function StatTile({ value, suffix, label }: { value: number; suffix: string; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.65 });
  const reduceMotion = useReducedMotion();
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    if (!inView) return;
    if (reduceMotion) {
      setDisplay(value);
      return;
    }
    let frame = 0;
    const start = performance.now();
    const animate = (now: number) => {
      const progress = Math.min((now - start) / 1200, 1);
      setDisplay(Math.round(value * (1 - Math.pow(1 - progress, 3))));
      if (progress < 1) frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [inView, reduceMotion, value]);
  return (
    <div
      ref={ref}
      className="border-white/15 px-4 py-7 text-center md:border-l md:first:border-l-0"
    >
      <div className="about-heading text-5xl leading-none text-white md:text-6xl">
        {display}
        {suffix}
      </div>
      <p className="mx-auto mt-3 max-w-40 text-sm font-semibold leading-snug text-white/75">
        {label}
      </p>
    </div>
  );
}

function CTABand() {
  return (
    <section
      id="contact"
      className="relative isolate overflow-hidden text-white"
      aria-labelledby="contact-title"
    >
      <img
        src="/images/buildtech-framing.jpg"
        alt="BuildTech residential framing job site"
        loading="lazy"
        className="absolute inset-0 -z-20 h-full w-full object-cover"
      />
      <div className="absolute inset-0 -z-10 bg-navy/88" />
      <div className="about-container py-20 md:py-28">
        <Reveal className="max-w-3xl">
          <p className="about-eyebrow text-gold">Start a conversation</p>
          <h2
            id="contact-title"
            className="about-heading mt-5 text-[clamp(2.6rem,6vw,4.8rem)] leading-[1.02] text-white"
          >
            Talk to Michael about your project.
          </h2>
          <p className="mt-7 max-w-2xl text-lg leading-relaxed text-white/80 md:text-xl">
            Weekly updates, direct access to the people running your job, and a 35-year track record
            behind every decision.
          </p>
          <div className="mt-9 flex flex-col items-start gap-5 sm:flex-row sm:items-center">
            <Button asChild size="lg">
              <a href={quoteMailto}>
                Get a Free Quote <ArrowRight />
              </a>
            </Button>
            <a
              href="tel:6196797051"
              className="focus-ring inline-flex items-center gap-3 rounded-md text-lg font-bold text-white hover:text-gold"
            >
              <Phone className="size-5" />
              619-679-7051
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export default function AboutPage() {
  const [showStickyCta, setShowStickyCta] = useState(false);
  useEffect(() => {
    document.title = "About BuildTech Unlimited, Inc. – San Diego General Contractor";
    window.scrollTo(0, 0);
    const update = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      setShowStickyCta(scrollable > 0 && window.scrollY / scrollable >= 0.5);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return (
    <div className="about-page bg-offwhite text-slate">
      <SiteHeader />
      <main>
        <section className="overflow-hidden bg-white pt-20" aria-labelledby="about-hero-title">
          <div className="about-container grid min-h-[700px] lg:grid-cols-[1.1fr_.9fr]">
            <div className="flex items-center py-14 lg:py-24 lg:pr-16">
              <Reveal>
                <p className="about-eyebrow">About BuildTech</p>
                <h1
                  id="about-hero-title"
                  className="about-heading mt-5 text-[clamp(3.2rem,7vw,6.2rem)] leading-[.93] text-navy"
                >
                  Built from the trades up.
                </h1>
                <p className="mt-8 max-w-2xl text-xl leading-relaxed text-slate">
                  From semi-custom subdivisions to challenging canyon estates, ADUs to multi-family,
                  full-scale rehabs to second-story view additions — Michael Corless has been
                  getting it done, and done well, in San Diego for 35 years.
                </p>
                <div className="mt-7 flex flex-wrap gap-x-4 gap-y-2 border-y border-slate-200 py-5 text-sm font-semibold text-slate">
                  <span className="inline-flex items-center gap-2">
                    <BadgeCheck className="size-4 text-steel" />
                    Michael J. Corless
                  </span>
                  <span>President</span>
                  <span>CSLB #835149 (Class A & B)</span>
                  <span>35 years in San Diego</span>
                </div>
                <div className="mt-8 flex flex-col items-start gap-5 sm:flex-row sm:items-center">
                  <Button asChild size="lg">
                    <a href={quoteMailto}>
                      Get a Free Quote <ArrowRight />
                    </a>
                  </Button>
                  <a
                    href="https://www.cslb.ca.gov/OnlineServices/CheckLicenseII/CheckLicense.aspx"
                    target="_blank"
                    rel="noreferrer"
                    className="focus-ring inline-flex items-center gap-2 rounded-md font-bold text-steel hover:text-navy"
                  >
                    Verify our license <ExternalLink className="size-4" />
                  </a>
                </div>
              </Reveal>
            </div>
            <div className="relative min-h-[480px] lg:-mr-[max(0px,calc((100vw-1200px)/2))] lg:min-h-full">
              <img
                src="/images/michael-corless.jpg"
                alt="Michael Corless, president of BuildTech Unlimited, at a San Diego project"
                className="absolute inset-0 h-full w-full object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-navy/35 to-transparent" />
            </div>
          </div>
        </section>

        <section id="why-us" className="about-section bg-offwhite" aria-labelledby="timeline-title">
          <div className="about-container">
            <Reveal>
              <SectionHeader eyebrow="From the trades up" title="Three decades. One standard." />
            </Reveal>
            <div className="relative mt-16 grid gap-10 md:grid-cols-3 md:gap-12">
              <div className="absolute top-8 right-[12%] left-[3%] hidden h-px bg-slate-300 md:block" />
              {timeline.map((step, index) => (
                <TimelineStep key={step.title} {...step} index={index} />
              ))}
            </div>
          </div>
        </section>

        <section
          id="what-we-build"
          className="about-section bg-white"
          aria-labelledby="build-title"
        >
          <div className="about-container">
            <Reveal>
              <SectionHeader
                eyebrow="What we build"
                title="From canyon estates to kitchen remodels."
                intro="One licensed team, start to finish — design, permits, construction and engineering under a single contract."
              />
            </Reveal>
            <div className="mt-16">
              <h3 className="about-heading text-2xl text-navy">
                Design-Build <span className="text-steel">(our primary focus)</span>
              </h3>
              <div className="mt-7 grid gap-6 lg:grid-cols-3">
                {primaryServices.map((service, index) => (
                  <ServiceCard key={service.title} {...service} index={index} size="large" />
                ))}
              </div>
            </div>
            <div className="mt-20 border-t border-slate-200 pt-14">
              <h3 className="about-heading text-2xl text-navy">Renovations & Additions</h3>
              <div className="mt-7 grid gap-5 lg:grid-cols-3">
                {renovationServices.map((service, index) => (
                  <ServiceCard key={service.title} {...service} index={index} size="medium" />
                ))}
              </div>
            </div>
            <div className="mt-20 border-t border-slate-200 pt-14">
              <h3 className="about-heading text-2xl text-navy">
                Professional & Engineering Services
              </h3>
              <div className="mt-7 grid gap-5 lg:grid-cols-3">
                {professionalServices.map((service, index) => (
                  <ServiceCard key={service.title} {...service} index={index} size="compact" />
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="bg-navy py-9 text-white" aria-label="BuildTech track record">
          <div className="about-container grid grid-cols-2 md:grid-cols-5">
            {stats.map((stat) => (
              <StatTile key={stat.label} {...stat} />
            ))}
          </div>
        </section>

        <section id="mission" className="about-section bg-offwhite" aria-labelledby="mission-title">
          <div className="about-container">
            <Reveal className="mx-auto max-w-4xl text-center">
              <div className="mx-auto mb-10 h-1 w-20 bg-gold" />
              <h2 id="mission-title" className="sr-only">
                Our mission
              </h2>
              <blockquote className="about-heading text-[clamp(2rem,4.5vw,3.5rem)] leading-[1.2] text-navy">
                “Consistent, high-quality design, installation and customer service on every
                project. When quality and speed conflict, quality wins — and we tell you before it
                affects your schedule.”
              </blockquote>
              <p className="mt-8 font-bold text-steel">— Michael Corless, President</p>
              <div className="mx-auto mt-10 h-1 w-20 bg-gold" />
            </Reveal>
          </div>
        </section>

        <section className="about-section bg-white" aria-labelledby="service-area-title">
          <div className="about-container grid items-center gap-14 lg:grid-cols-2 lg:gap-20">
            <Reveal>
              <div className="relative mx-auto aspect-[4/5] max-w-[460px] rounded-xl bg-offwhite p-7 shadow-[inset_0_0_0_1px_#d8dee6]">
                <svg
                  viewBox="0 0 400 500"
                  role="img"
                  aria-label="Stylized map of San Diego County service area"
                  className="h-full w-full"
                >
                  <path
                    d="M108 28 282 42l47 89-12 85 39 86-48 168-172-11-8-86-58-72 32-95-25-93Z"
                    fill="#0f2a44"
                    stroke="#ffc72c"
                    strokeWidth="6"
                  />
                  <path
                    d="m127 113 127 22 30 69-23 73 36 92-51 49-101-10-5-80-43-43 34-75Z"
                    fill="#2b6ba9"
                    opacity=".82"
                  />
                  <path
                    d="M211 350c-24-31-31-45-31-58a31 31 0 1 1 62 0c0 13-7 27-31 58Z"
                    fill="#ffc72c"
                  />
                  <circle cx="211" cy="292" r="10" fill="#0f2a44" />
                </svg>
                <div className="absolute right-6 bottom-6 rounded-lg bg-white px-4 py-3 text-sm font-bold text-navy shadow-lg">
                  <MapPin className="mr-2 inline size-4 text-steel" />
                  San Diego County
                </div>
              </div>
            </Reveal>
            <Reveal delay={0.1}>
              <p className="about-eyebrow">Where we work</p>
              <h2
                id="service-area-title"
                className="about-heading mt-5 text-[clamp(2.5rem,5vw,3.8rem)] leading-[1.05] text-navy"
              >
                Serving San Diego County
              </h2>
              <p className="mt-7 text-lg leading-relaxed text-slate">
                Custom homes, ADUs and renovation projects throughout San Diego County. Smaller
                projects are taken within the City of San Diego as our schedule allows — just ask.
              </p>
              <div className="mt-8 rounded-xl border border-slate-200 bg-offwhite p-6">
                <p className="text-xs font-bold uppercase tracking-[.16em] text-steel">
                  Service area
                </p>
                <ul className="mt-4 space-y-3 text-base text-slate">
                  <li className="flex items-center gap-3">
                    <Check className="size-4 text-steel" />
                    San Diego County
                  </li>
                  <li className="flex items-start gap-3">
                    <Check className="mt-1 size-4 shrink-0 text-steel" />
                    City of San Diego — smaller projects as scheduling allows
                  </li>
                </ul>
              </div>
              <div className="mt-7 flex items-center gap-3 text-sm font-semibold text-slate">
                <ShieldCheck className="size-5 text-steel" />
                Licensed Class A & B contractor
              </div>
            </Reveal>
          </div>
        </section>

        <CTABand />
      </main>
      <SiteFooter />
      <div
        className={`fixed inset-x-0 bottom-0 z-50 border-t border-slate-200 bg-white/96 p-3 shadow-[0_-8px_30px_rgba(15,42,68,.14)] backdrop-blur md:hidden ${showStickyCta ? "translate-y-0" : "pointer-events-none translate-y-full"} transition-transform duration-300`}
      >
        <Button asChild className="w-full">
          <a href={quoteMailto}>
            <KeyRound />
            Get a Free Quote
          </a>
        </Button>
      </div>
    </div>
  );
}
