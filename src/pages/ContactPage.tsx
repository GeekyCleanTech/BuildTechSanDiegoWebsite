import { useEffect } from "react";
import { Mail, MapPin, Phone } from "lucide-react";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { ContactForm } from "@/components/widgets/ContactForm";
import { contactEmail, phoneDisplay, phoneHref } from "@/lib/site";

const TITLE = "Get a Free Quote | BuildTech Unlimited";
const DESCRIPTION =
  "Request a free quote from BuildTech Unlimited for custom homes, ADUs, remodels, and engineering across San Diego County.";

/** Sets the page title and meta description while this page is mounted, then restores them. */
function usePageMeta() {
  useEffect(() => {
    const previousTitle = document.title;
    document.title = TITLE;

    let meta = document.head.querySelector<HTMLMetaElement>('meta[name="description"]');
    const created = !meta;
    if (!meta) {
      meta = document.createElement("meta");
      meta.name = "description";
      document.head.append(meta);
    }
    const previousDescription = meta.content;
    meta.content = DESCRIPTION;

    return () => {
      document.title = previousTitle;
      if (created) meta.remove();
      else meta.content = previousDescription;
    };
  }, []);
}

export default function ContactPage() {
  usePageMeta();

  return (
    <>
      <SiteHeader />
      <main>
        <section className="bg-white pt-32 pb-8 md:pt-40 md:pb-10" aria-labelledby="contact-page-title">
          <div className="container-shell">
            <div className="mb-8 h-1 w-14 bg-gold" />
            <h1 id="contact-page-title" className="section-title text-navy">
              Get a Free Quote
            </h1>
            <p className="mt-6 max-w-[36rem] text-lg text-slate-600">
              Tell us about your project and we&apos;ll get back to you, usually within one business
              day.
            </p>
          </div>
        </section>

        <section id="contact" className="bg-white pb-20 md:pb-28" aria-label="Quote request">
          <div className="container-shell grid gap-10 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-14">
            <div className="rounded-2xl border border-slate-200 bg-offwhite p-6 shadow-sm sm:p-8">
              <ContactForm submitLabel="Request My Quote" />
            </div>

            <aside className="rounded-2xl bg-navy p-8 text-white" aria-labelledby="direct-contact-title">
              <h2 id="direct-contact-title" className="font-heading text-xl font-bold">
                Prefer to talk?
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-white/70">
                Call or email us directly. We&apos;re happy to discuss your project.
              </p>
              <ul className="mt-8 space-y-5">
                <li>
                  <a
                    href={phoneHref}
                    className="focus-ring inline-flex items-center gap-3 rounded font-heading text-lg font-bold hover:text-gold"
                  >
                    <Phone className="size-5 text-gold" aria-hidden="true" />
                    {phoneDisplay}
                  </a>
                </li>
                <li>
                  <a
                    href={`mailto:${contactEmail}`}
                    className="focus-ring inline-flex items-center gap-3 rounded break-all text-[15px] text-white/85 hover:text-gold"
                  >
                    <Mail className="size-5 shrink-0 text-gold" aria-hidden="true" />
                    {contactEmail}
                  </a>
                </li>
                <li className="inline-flex items-center gap-3 text-[15px] text-white/85">
                  <MapPin className="size-5 shrink-0 text-gold" aria-hidden="true" />
                  San Diego County, California
                </li>
              </ul>
              <p className="mt-8 border-t border-white/10 pt-6 text-sm text-white/55">
                General Engineering &amp; Building Contractor
                <br />
                License#: A, B 835149
              </p>
            </aside>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
