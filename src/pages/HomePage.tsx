import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, Phone } from "lucide-react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { Button } from "@/components/ui/button";
import { quoteMailto } from "@/lib/site";
import { SiteHeader } from "@/components/site/SiteHeader";
import { LoopVideo } from "@/components/site/LoopVideo";
import { SiteFooter } from "@/components/site/SiteFooter";

// Slide backgrounds are decorative. `mobile` / `desktop` are object-position focal points:
// the slide is portrait on phones and wide on desktop, so object-cover trims different edges.
const services = [
  {
    title: "Design & Build",
    items: ["Custom Homes", "ADU Companion Unit", "Large Renovations", "Unique Projects"],
    image: {
      src: "/images/service-design-build.webp",
      width: 1200,
      height: 896,
      mobile: "48% 50%",
      desktop: "50% 36%",
    },
  },
  {
    title: "Project Management",
    items: ["In-Fill Subdivisions", "Apartment Buildings", "Budgeting & Scheduling"],
    image: {
      // Low-resolution source (438x324); the overlay and browser smoothing carry it.
      src: "/images/service-project-management.webp",
      width: 438,
      height: 324,
      mobile: "40% 45%",
      desktop: "50% 40%",
    },
  },
  {
    title: "Build From Your Plans",
    items: ["New Construction", "Renovations", "Tenant Improvements"],
    image: {
      src: "/images/service-build-from-plans.webp",
      width: 1200,
      height: 896,
      mobile: "42% 45%",
      desktop: "50% 45%",
    },
  },
  {
    title: "Engineering",
    items: ["Grading & Earthwork", "Underground Utilities", "Erosion Control", "Road Construction"],
    image: {
      src: "/images/service-engineering.webp",
      width: 1515,
      height: 688,
      mobile: "10% 50%",
      desktop: "50% 50%",
    },
  },
];

const testimonials = [
  {
    name: "Alexis & Shane",
    project: "Complete Renovation",
    text: "We hired Mike Corless & BuildTech to remodel an older home we purchased last year, which was in very bad shape. We brought Mike in during our escrow to advise us what the home would require to make it “more up to date” yet not compromise some of the “retro” flavor we both fell in love with. To say Mike was patient is an understatement! We had never been involved in such a huge project before. Mike had a natural ability to understand our needs and found a way to complete our project at a reasonable budget and on time, even when we got in our own way!",
  },
  {
    name: "Graeme Ing",
    project: "New Home",
    text: "We spent a long time looking at every development in North County and Paradise View is by far the best. If you want a custom home fully-loaded, with fantastic attention to detail (Mike’s attention to detail is legendary) buy one. We did and we love our home!",
  },
  {
    name: "Terry S",
    project: "New Home + Remodel",
    text: "Mike Corless and his company BuildTech Unlimited, Inc. is by far one of the most efficient, personable, and professional building companies in San Diego County. Mike designed a gorgeous home, helped with financing, and with his team of professionals built a dramatic new home along with a total remodel of another home on the same property. Scheduling, quality and functionality far exceeded my expectations!",
  },
  {
    name: "Marta & Rob Gomez",
    project: "Renovation",
    text: "Mike Corless has been a godsend to us. We found a bank owned house near our daughter and oldest son. It needed much renovation: new siding, painting inside and out, kitchen modification, and damaged interior doors replaced. Mike regularly communicated and made the whole process seamless. He truly goes the extra mile!",
  },
];

function FadeUp({
  children,
  className = "",
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

function Counter({ value, label }: { value: number; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.7 });
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!inView) return;
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min((now - start) / 1200, 1);
      setCount(Math.round(value * (1 - Math.pow(1 - progress, 3))));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [inView, value]);
  return (
    <div ref={ref} className="border-l border-slate-200 pl-4 first:border-l-0 first:pl-0 sm:pl-5">
      <div className="font-heading text-[clamp(2.2rem,5vw,3.5rem)] font-bold leading-none tracking-[-0.02em] text-navy">
        {count}
        <span className="text-gold">+</span>
      </div>
      <p className="mt-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-500 sm:text-xs sm:tracking-[0.16em]">
        {label}
      </p>
    </div>
  );
}

function Testimonials() {
  const [emblaRef, emblaApi] = useEmblaCarousel({ align: "start", loop: true });
  const [selectedIndex, setSelectedIndex] = useState(0);
  const updateSelection = useCallback(() => {
    if (emblaApi) setSelectedIndex(emblaApi.selectedScrollSnap());
  }, [emblaApi]);
  useEffect(() => {
    if (!emblaApi) return;
    updateSelection();
    emblaApi.on("select", updateSelection).on("reInit", updateSelection);
    return () => {
      emblaApi.off("select", updateSelection).off("reInit", updateSelection);
    };
  }, [emblaApi, updateSelection]);
  return (
    <section
      id="testimonials"
      className="section-space overflow-hidden bg-navy text-white"
      aria-labelledby="testimonials-title"
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft") emblaApi?.scrollPrev();
        if (event.key === "ArrowRight") emblaApi?.scrollNext();
      }}
    >
      <div className="container-shell">
        <FadeUp className="mb-12 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <h2 id="testimonials-title" className="section-title mt-4 text-white">
              What Home Owners Say
            </h2>
          </div>
          <div className="flex gap-3">
            <Button
              variant="outlineLight"
              size="icon"
              onClick={() => emblaApi?.scrollPrev()}
              aria-label="Previous testimonial"
            >
              <ArrowLeft />
            </Button>
            <Button
              variant="outlineLight"
              size="icon"
              onClick={() => emblaApi?.scrollNext()}
              aria-label="Next testimonial"
            >
              <ArrowRight />
            </Button>
          </div>
        </FadeUp>
        <div className="overflow-hidden" ref={emblaRef}>
          <div className="-ml-5 flex">
            {testimonials.map((t) => (
              <div
                className="min-w-0 flex-[0_0_100%] pl-5 md:flex-[0_0_66.666%] xl:flex-[0_0_50%]"
                key={t.name}
              >
                <article className="flex h-full min-h-[380px] flex-col rounded-xl border border-white/12 bg-white/[.07] p-7 shadow-2xl backdrop-blur-sm sm:p-10">
                  <div
                    className="mb-8 text-6xl font-bold leading-none text-gold"
                    aria-hidden="true"
                  >
                    “
                  </div>
                  <blockquote className="flex-1 text-base leading-relaxed text-white/82 sm:text-[17px]">
                    {t.text}
                  </blockquote>
                  <footer className="mt-8 flex flex-wrap items-center gap-3 border-t border-white/10 pt-6">
                    <cite className="font-heading text-lg font-bold not-italic text-white">
                      {t.name}
                    </cite>
                    <span className="rounded-full bg-gold px-3 py-1 text-[10px] font-bold uppercase tracking-[.12em] text-navy">
                      {t.project}
                    </span>
                  </footer>
                </article>
              </div>
            ))}
          </div>
        </div>
        <div
          className="mt-8 flex justify-center gap-2"
          role="tablist"
          aria-label="Choose testimonial"
        >
          {testimonials.map((t, index) => (
            <button
              key={t.name}
              type="button"
              role="tab"
              aria-label={`Go to testimonial ${index + 1}`}
              aria-selected={index === selectedIndex}
              onClick={() => emblaApi?.scrollTo(index)}
              className={`focus-ring h-2.5 rounded-full transition-all ${index === selectedIndex ? "w-8 bg-gold" : "w-2.5 bg-white/30 hover:bg-white/60"}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

function ServiceDeck() {
  const reduceMotion = useReducedMotion();
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const total = services.length;

  // One slide per track width (scroll-snap), so the target offset is index * width.
  const goTo = useCallback(
    (index: number) => {
      const track = trackRef.current;
      if (!track) return;
      const next = (index + total) % total;
      track.scrollTo({
        left: next * track.clientWidth,
        behavior: reduceMotion ? "auto" : "smooth",
      });
    },
    [reduceMotion, total],
  );

  // Swipes and scroll-snap move the track natively; derive the active slide from it.
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() =>
        setActive(Math.round(track.scrollLeft / track.clientWidth)),
      );
    };
    track.addEventListener("scroll", update, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      track.removeEventListener("scroll", update);
    };
  }, []);

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="Our services"
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft") {
          event.preventDefault();
          goTo(active - 1);
        }
        if (event.key === "ArrowRight") {
          event.preventDefault();
          goTo(active + 1);
        }
      }}
      className="relative overflow-hidden rounded-xl bg-navy text-white shadow-[0_22px_50px_rgba(15,42,68,.13)]"
    >
      <div className="absolute inset-x-0 top-0 z-10 h-1 bg-gold" />
      <div
        ref={trackRef}
        tabIndex={0}
        aria-live="polite"
        className="focus-ring flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {services.map((s, index) => (
          <div
            key={s.title}
            role="group"
            aria-roledescription="slide"
            aria-label={`${index + 1} of ${total}`}
            className="relative isolate flex min-h-[34rem] w-full shrink-0 snap-center flex-col justify-center overflow-hidden bg-navy p-8 pt-12 sm:min-h-[30rem] sm:p-12 lg:min-h-[36rem] lg:p-16"
          >
            <img
              src={s.image.src}
              alt=""
              aria-hidden="true"
              width={s.image.width}
              height={s.image.height}
              loading={index === 0 ? "eager" : "lazy"}
              decoding="async"
              draggable={false}
              style={{ "--pos-m": s.image.mobile, "--pos-d": s.image.desktop } as CSSProperties}
              className="absolute inset-0 -z-20 h-full w-full select-none object-cover [object-position:var(--pos-m)] sm:[object-position:var(--pos-d)]"
            />
            {/* Phones/tablets: text spans the slide, so darken evenly. Desktop: fade from the text side. */}
            <div className="absolute inset-0 -z-10 bg-navy/80 lg:hidden" />
            <div className="absolute inset-0 -z-10 hidden bg-gradient-to-r from-navy/90 via-navy/70 to-navy/35 lg:block" />
            <div className="max-w-xl">
              <p className="font-heading text-sm font-bold tracking-[.18em] text-gold">
                {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
              </p>
              <div className="mt-5 h-1 w-14 bg-gold" />
              <h3 className="mt-6 break-words font-heading text-4xl font-bold leading-[1.05] tracking-[-.02em] sm:text-5xl lg:text-6xl">
                {s.title}
              </h3>
              <ul className="mt-8 space-y-4 sm:space-y-5">
                {s.items.map((item) => (
                  <li key={item} className="flex gap-4 text-lg leading-snug text-white sm:text-xl">
                    <Check
                      className="mt-1 size-5 shrink-0 text-gold"
                      strokeWidth={2.5}
                      aria-hidden="true"
                    />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>
      <div className="flex items-center justify-between gap-4 border-t border-white/10 px-6 py-4 sm:px-12 lg:px-16">
        <div className="-ml-2 flex items-center">
          {services.map((s, index) => (
            <button
              key={s.title}
              type="button"
              aria-label={`Go to slide ${index + 1}`}
              aria-current={index === active ? "true" : undefined}
              onClick={() => goTo(index)}
              className="focus-ring grid h-9 w-9 place-items-center rounded-full"
            >
              <span
                className={`h-2.5 rounded-full transition-all duration-300 motion-reduce:transition-none ${index === active ? "w-6 bg-gold" : "w-2.5 bg-white/35"}`}
              />
            </button>
          ))}
        </div>
        <div className="flex gap-3">
          <Button
            type="button"
            variant="outlineLight"
            size="icon"
            aria-label="Previous service"
            onClick={() => goTo(active - 1)}
          >
            <ArrowLeft aria-hidden="true" />
          </Button>
          <Button
            type="button"
            variant="outlineLight"
            size="icon"
            aria-label="Next service"
            onClick={() => goTo(active + 1)}
          >
            <ArrowRight aria-hidden="true" />
          </Button>
        </div>
      </div>
    </div>
  );
}

export default function HomePage() {
  useEffect(() => {
    document.title = "BuildTech Unlimited San Diego – Building Inspiring Spaces";
  }, []);

  // Arriving from another page via /#section (e.g. "View projects" -> /#gallery): the browser's own
  // fragment scroll runs before React has rendered the section, so scroll once it exists.
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (!id) return;
    const frame = requestAnimationFrame(() =>
      document.getElementById(id)?.scrollIntoView({ behavior: "instant", block: "start" }),
    );
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <>
      <SiteHeader />
      <main>
        <section
          id="home"
          className="relative flex min-h-[760px] items-end overflow-hidden bg-navy text-white md:min-h-[820px]"
        >
          <img
            src="/images/hero-home.avif"
            alt="Finished BuildTech home"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(8,28,46,.95)_0%,rgba(15,42,68,.74)_48%,rgba(15,42,68,.18)_100%)]" />
          <div className="absolute inset-0 overflow-hidden">
            <video
              className="absolute inset-0 h-full w-full object-cover object-center"
              autoPlay
              muted
              loop
              playsInline
              aria-hidden="true"
            >
              <source src="/videos/hero-background.mp4" type="video/mp4" />
            </video>
            <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(8,28,46,.95)_0%,rgba(15,42,68,.74)_48%,rgba(15,42,68,.18)_100%),linear-gradient(0deg,rgba(8,28,46,.7)_0%,transparent_48%)]" />
          </div>
          <div className="container-shell relative z-10 pb-20 pt-40 md:pb-28">
            <motion.div
              initial={{ opacity: 0, y: 28 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
              className="max-w-4xl"
            >
              <p className="mb-7 flex items-center gap-4 text-sm font-semibold tracking-[.1em] text-white/80 sm:text-base">
                <span className="h-px w-10 bg-gold" />
                Residential | Multi-family | Commercial
              </p>
              <h1 className="font-heading max-w-4xl text-[clamp(3.3rem,8.5vw,7.5rem)] font-bold leading-[.9] tracking-[-.035em] text-white">
                BUILDING
                <br />
                <span className="text-gold">INSPIRING</span> SPACES
              </h1>
              <div className="mt-10 flex flex-col items-start gap-6 sm:flex-row sm:items-center">
                <Button asChild size="lg">
                  <a href={quoteMailto}>
                    GET A FREE QUOTE
                    <ArrowUpRight />
                  </a>
                </Button>
                <a
                  href="tel:6196797051"
                  className="focus-ring group flex items-center gap-3 rounded-md font-heading text-lg font-bold text-white"
                >
                  <span className="grid size-11 place-items-center rounded-full border border-white/30 transition-colors group-hover:border-gold group-hover:text-gold">
                    <Phone className="size-4" />
                  </span>
                  619-679-7051
                </a>
              </div>
            </motion.div>
          </div>
        </section>

        <section id="about" className="section-space bg-white" aria-labelledby="about-title">
          <div className="container-shell grid items-center gap-14 lg:grid-cols-[.8fr_1.2fr] lg:gap-24">
            <FadeUp>
              <p className="eyebrow">BuildTech Unlimited, Inc.</p>
              <h2 id="about-title" className="section-title mt-5 text-navy">
                Over 35 Years of Experience In San Diego County
              </h2>
            </FadeUp>
            <FadeUp delay={0.1}>
              <p className="text-xl leading-[1.65] text-slate sm:text-2xl">
                Our management staff and dedicated team of subcontractors have built over 250 new
                homes and completed over 300 renovations throughout San Diego County
              </p>
              <div
                id="overview"
                className="mt-12 grid grid-cols-3 gap-3 border-t border-slate-200 pt-10 sm:gap-8"
              >
                <Counter value={35} label="Years" />
                <Counter value={250} label="New Homes" />
                <Counter value={300} label="Renovations" />
              </div>
            </FadeUp>
          </div>
        </section>

        <section
          id="services"
          className="section-space bg-offwhite"
          aria-labelledby="services-title"
        >
          <div className="container-shell">
            <FadeUp className="mb-14 max-w-2xl">
              <h2 id="services-title" className="section-title mt-5 text-navy">
                Our Services
              </h2>
            </FadeUp>
            <FadeUp>
              <ServiceDeck />
            </FadeUp>
          </div>
        </section>

        <section
          id="president"
          className="relative overflow-hidden bg-navy py-24 text-white md:py-28"
        >
          <div className="absolute -top-40 right-0 size-[500px] rounded-full bg-steel/20 blur-3xl" />
          <div className="container-shell relative">
            <FadeUp className="mx-auto max-w-5xl text-center">
              <div className="mx-auto mb-8 h-1 w-14 bg-gold" />
              <blockquote className="font-heading text-[clamp(1.9rem,4vw,3.5rem)] font-bold leading-[1.2] tracking-[-.02em]">
                “Our goal is to excel in customer service and have a positive impact on each
                community and every person we work with.”
              </blockquote>
              <p className="mt-8 text-sm font-semibold uppercase tracking-[.16em] text-gold">
                — Michael Corless, President
              </p>
            </FadeUp>
          </div>
        </section>

        <section id="gallery" className="bg-white py-6" aria-label="BuildTech project gallery">
          <div className="px-3">
            <FadeUp className="overflow-hidden rounded-xl">
              <LoopVideo
                webm="/images/gallery-custom-homes.webm"
                mp4="/images/gallery-custom-homes.mp4"
                poster="/images/gallery-custom-homes-poster.jpg"
                label="BuildTech custom home project"
                className="aspect-video h-auto max-h-[80vh] w-full object-cover transition-transform duration-700 hover:scale-[1.02]"
              />
            </FadeUp>
          </div>
        </section>

        <Testimonials />

        <section
          id="contact"
          className="relative isolate flex min-h-[560px] items-center overflow-hidden text-white"
        >
          <img
            src="/images/cta-build.jpg"
            alt="BuildTech construction project"
            loading="lazy"
            className="absolute inset-0 -z-20 h-full w-full scale-105 object-cover blur-[2px]"
          />
          <div className="absolute inset-0 -z-10 bg-navy/80" />
          <div className="container-shell py-24 text-center">
            <FadeUp className="mx-auto max-w-4xl">
              <p className="eyebrow text-gold">BuildTech Unlimited, Inc.</p>
              <h2 className="mt-5 font-heading text-[clamp(2.5rem,6vw,5.5rem)] font-bold leading-[.98] tracking-[-.035em]">
                Building Tomorrow&apos;s Homes Today
              </h2>
              <p className="mt-7 text-lg text-white/80 sm:text-xl">
                Contact us today for all your construction needs
              </p>
              <Button asChild size="lg" className="mt-10">
                <a href={quoteMailto}>
                  GET A FREE QUOTE
                  <ArrowUpRight />
                </a>
              </Button>
            </FadeUp>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
