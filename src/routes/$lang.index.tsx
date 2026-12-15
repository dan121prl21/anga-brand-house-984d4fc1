import { Link, createFileRoute, redirect } from "@tanstack/react-router";
import { ArrowRight, Building2, Check, Droplets, House, Images, PanelsTopLeft, Phone, Sparkles } from "lucide-react";
import { Img } from "@/components/site/img";
import { SiteShell } from "@/components/site/site-shell";
import { brand, spacePhotos, toLang } from "@/data/brand";
import { extraIds } from "@/data/extras";
import { extras as extrasCopy } from "@/i18n/extras";
import { specific } from "@/i18n/specific";
import { content } from "@/i18n/content";
import { flow } from "@/i18n/flow";
import { primaryPhone } from "@/lib/contact";
import { presetTarget } from "@/lib/selection";
import { pageMeta } from "@/lib/seo";
import type { Lang } from "@/lib/types";

const metadataCopy: Record<Lang, { title: string; description: string }> = {
  fr: {
    title: "Nettoyage résidentiel et commercial à Blainville | ANGA",
    description:
      "Services résidentiels et commerciaux, nettoyage de fenêtres et gouttières à Blainville, Québec. Demandez une soumission à ANGA.",
  },
  en: {
    title: "Residential and commercial cleaning in Blainville | ANGA",
    description:
      "Residential and commercial cleaning, window and gutter services in Blainville, Quebec. Request an estimate from ANGA.",
  },
  es: {
    title: "Limpieza residencial y comercial en Blainville | ANGA",
    description:
      "Limpieza residencial y comercial, ventanas y canaletas en Blainville, Quebec. Solicita una cotización a ANGA.",
  },
};

export const Route = createFileRoute("/$lang/")({
  validateSearch: (search: Record<string, unknown>): { category?: string; service?: string } => {
    const category = search["category"];
    const service = search["service"];
    return {
      ...(typeof category === "string" ? { category } : {}),
      ...(typeof service === "string" ? { service } : {}),
    };
  },
  beforeLoad: ({ params, search }) => {
    // Older links such as /fr?category=commercial&service=offices open the matching step.
    const target = presetTarget(search.category, search.service);
    if (!target) return;
    if (target.space) {
      throw redirect({
        to: "/$lang/services/$category/$space",
        params: { lang: params.lang, category: target.category, space: target.space },
      });
    }
    throw redirect({
      to: "/$lang/services/$category",
      params: { lang: params.lang, category: target.category },
    });
  },
  head: ({ params }) => {
    const lang = toLang(params.lang);
    const meta = metadataCopy[lang];
    const jsonLd = {
      "@context": "https://schema.org",
      "@type": "CleaningService",
      name: brand.name,
      telephone: primaryPhone.display,
      address: {
        "@type": "PostalAddress",
        addressLocality: "Blainville",
        addressRegion: "Québec",
        addressCountry: "CA",
      },
      areaServed: "Blainville, Québec, Canada",
      description: content[lang].subtitle,
      serviceType: [
        "Residential cleaning",
        "Commercial cleaning",
        "Interior and exterior window cleaning",
        "Gutter and downspout cleaning",
      ],
    };
    return {
      meta: pageMeta(meta.title, meta.description),
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        },
      ],
    };
  },
  component: HomePage,
});

function HomePage() {
  const lang = toLang(Route.useParams().lang);
  const copy = content[lang];
  const text = flow[lang];
  const special = specific[lang];
  return (
    <SiteShell lang={lang} screen="home">
      <section className="hero ambient-background" aria-labelledby="hero-title">
        <div className="site-container hero-grid">
          <div className="hero-copy">
            <p className="eyebrow">
              <span className="eyebrow-line" />
              {copy.heroKicker}
            </p>
            <h1 id="hero-title" tabIndex={-1}>
              {text.homeHeading}
            </h1>
            <p className="hero-lead">{text.homeLead}</p>
            <p className="hero-description">{copy.subtitle}</p>
            <div className="hero-actions">
              <Link className="button button-primary" to="/$lang/services" params={{ lang }}>
                {copy.discoverServices}
                <ArrowRight aria-hidden="true" />
              </Link>
            </div>
          </div>
          <div className="hero-art">
            <Img
              className="hero-photo"
              src={brand.heroImage}
              alt={copy.heroImageAlt}
              width={1200}
              height={900}
              fill
              priority
            />
            <span className="hero-photo-shade" aria-hidden="true" />
            <span className="hero-image-caption">
              <Sparkles aria-hidden="true" />
              {copy.aboutKicker}
            </span>
            <span className="ambient-drop ambient-drop-one" aria-hidden="true" />
            <span className="ambient-bubble ambient-bubble-one" aria-hidden="true" />
            <span className="ambient-spark ambient-spark-one" aria-hidden="true" />
          </div>
        </div>
      </section>

      <section className="home-section" id="about" aria-labelledby="about-heading">
        <div className="site-container home-two">
          <div>
            <p className="eyebrow">
              <span className="eyebrow-line" />
              {copy.aboutKicker}
            </p>
            <h2 id="about-heading" className="home-heading">{copy.aboutHeading}</h2>
            <p>{copy.aboutText}</p>
            <ul className="home-points" aria-label={copy.whyHeading}>
              {copy.whyPoints.map((point) => (
                <li key={point}>
                  <Check aria-hidden="true" />
                  {point}
                </li>
              ))}
            </ul>
          </div>
          <div className="home-photo">
            <Img src={spacePhotos.houses[0]} alt={copy.aboutImageAlt} width={1400} height={933} fill />
          </div>
        </div>
      </section>

      <section className="home-section home-section-alt" id="services" aria-labelledby="home-services-heading">
        <div className="site-container">
          <p className="eyebrow">
            <span className="eyebrow-line" />
            {copy.selectionKicker}
          </p>
          <h2 id="home-services-heading" className="home-heading">{special.catalogHeading}</h2>
          <p className="home-lead">{special.catalogIntro}</p>
          <div className="home-services">
            {(
              [
                ["residential", "residential", House],
                ["commercial", "commercial", Building2],
                ["specialized", "windows", PanelsTopLeft],
                ["specialized", "gutters", Droplets],
              ] as const
            ).map(([category, key, Icon]) => (
              <Link key={key} className="home-service" to="/$lang/services/$category" params={{ lang, category }}>
                <Icon aria-hidden="true" />
                <strong>{copy.categories[key]}</strong>
                <span>{copy.categoryDescriptions[key]}</span>
              </Link>
            ))}
          </div>
          <h3 className="home-subheading">{special.category}</h3>
          <ul className="home-chips">
            {extraIds.map((id) => (
              <li key={id}>{extrasCopy[lang].items[id].label}</li>
            ))}
          </ul>
          <div className="home-cta">
            <Link className="button button-primary" to="/$lang/services" params={{ lang }}>
              {copy.selectionHeading}
              <ArrowRight aria-hidden="true" />
            </Link>
            <Link className="button button-outline" to="/$lang/services/specific" params={{ lang }}>
              {special.category}
            </Link>
          </div>
        </div>
      </section>

      <section className="home-section" id="gallery" aria-labelledby="gallery-heading">
        <div className="site-container">
          <p className="eyebrow">
            <span className="eyebrow-line" />
            {copy.galleryKicker}
          </p>
          <h2 id="gallery-heading" className="home-heading">{copy.galleryHeading}</h2>
          <div className="home-gallery-empty">
            <Images aria-hidden="true" />
            <strong>{special.galleryEmpty}</strong>
            <span>{special.galleryNote}</span>
          </div>
        </div>
      </section>

      <section className="home-section home-section-alt" id="contact" aria-labelledby="home-contact-heading">
        <div className="site-container">
          <p className="eyebrow">
            <span className="eyebrow-line" />
            {copy.contactKicker}
          </p>
          <h2 id="home-contact-heading" className="home-heading">{special.contactCta}</h2>
          <p className="home-lead">{copy.contactText}</p>
          <div className="home-cta">
            <a className="button button-primary" href={`tel:${primaryPhone.tel}`}>
              <Phone aria-hidden="true" />
              {primaryPhone.display}
            </a>
            <Link className="button button-outline" to="/$lang/contact" params={{ lang }}>
              {copy.contactLink}
            </Link>
            <Link className="button button-outline" to="/$lang/services" params={{ lang }}>
              {copy.quote}
            </Link>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
