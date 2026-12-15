import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowRight, MapPin, MessageCircle, Phone } from "lucide-react";
import { SiteShell } from "@/components/site/site-shell";
import { toLang } from "@/data/brand";
import { content } from "@/i18n/content";
import { trackEvent } from "@/lib/analytics";
import { primaryPhone, whatsappPhone, whatsappUrl } from "@/lib/contact";
import { pageMeta } from "@/lib/seo";
import type { Lang } from "@/lib/types";

const meta: Record<Lang, { title: string; description: string }> = {
  fr: {
    title: "Contact | ANGA",
    description: "Contactez Groupe Services Entretien ANGA à Blainville.",
  },
  en: { title: "Contact | ANGA", description: "Contact Groupe Services Entretien ANGA in Blainville." },
  es: {
    title: "Contacto | ANGA",
    description: "Contacta a Groupe Services Entretien ANGA en Blainville.",
  },
};

export const Route = createFileRoute("/$lang/contact")({
  head: ({ params }) => {
    const page = meta[toLang(params.lang)];
    return { meta: pageMeta(page.title, page.description) };
  },
  component: ContactPage,
});

function ContactPage() {
  const lang = toLang(Route.useParams().lang);
  const copy = content[lang];
  return (
    <SiteShell lang={lang} screen="contact">
      <section
        className="contact-screen section-pad ambient-background"
        aria-labelledby="contact-heading"
      >
        <div className="site-container contact-screen-inner">
          <div className="section-heading section-heading-left">
            <p className="eyebrow">
              <span className="eyebrow-line" />
              {copy.contactKicker}
            </p>
            <h1 id="contact-heading" tabIndex={-1}>
              {copy.contactHeading}
            </h1>
            <p>{copy.contactText}</p>
          </div>
          <div className="contact-card-grid">
            <article className="contact-card">
              <span className="contact-card-icon">
                <Phone aria-hidden="true" />
              </span>
              <p>{copy.call}</p>
              <h2>{primaryPhone.display}</h2>
              <a
                className="button button-outline"
                href={`tel:${primaryPhone.tel}`}
                onClick={() => trackEvent("phone_click", { lang })}
              >
                <Phone aria-hidden="true" />
                {copy.call}
              </a>
            </article>
            <article className="contact-card">
              <span className="contact-card-icon">
                <MessageCircle aria-hidden="true" />
              </span>
              <p>WhatsApp</p>
              <h2>{whatsappPhone.display}</h2>
              <a
                className="button button-primary"
                href={whatsappUrl(lang)}
                target="_blank"
                rel="noreferrer"
                onClick={() => trackEvent("whatsapp_click", { lang })}
              >
                {copy.whatsapp}
                <ArrowRight aria-hidden="true" />
              </a>
            </article>
            <article className="contact-card contact-location-card-large">
              <span className="contact-card-icon">
                <MapPin aria-hidden="true" />
              </span>
              <p>{copy.contactLocation}</p>
              <h2>{copy.aboutKicker}</h2>
              <Link className="button button-outline" to="/$lang/services" params={{ lang }}>
                {copy.discoverServices}
                <ArrowRight aria-hidden="true" />
              </Link>
            </article>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
