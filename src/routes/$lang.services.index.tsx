import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowRight, Building2, Check, House, ListChecks, Sparkles, type LucideIcon } from "lucide-react";
import { StepIndicator } from "@/components/site/flow";
import { Img } from "@/components/site/img";
import { SiteShell } from "@/components/site/site-shell";
import { categoryImages, spacePhotos, toLang } from "@/data/brand";
import { extraIds } from "@/data/extras";
import { extras as extrasCopy } from "@/i18n/extras";
import { specific } from "@/i18n/specific";
import { useExtras } from "@/lib/extras-store";
import { legacyCategories, type QuoteCategory, type ServiceCategory } from "@/data/services";
import { content } from "@/i18n/content";
import { trackEvent } from "@/lib/analytics";
import { categoryDescription, categoryLabel, spaceLabel } from "@/lib/labels";
import { countInCategory, spacesByCategory } from "@/lib/selection";
import { useSelection } from "@/lib/selection-store";
import { pageMeta } from "@/lib/seo";
import type { Lang } from "@/lib/types";

const meta: Record<Lang, { title: string; description: string }> = {
  fr: {
    title: "Services | ANGA",
    description: "Choisissez vos services résidentiels, commerciaux, fenêtres et gouttières.",
  },
  en: {
    title: "Services | ANGA",
    description: "Choose residential, commercial, window and gutter cleaning services.",
  },
  es: {
    title: "Servicios | ANGA",
    description: "Elige servicios residenciales, comerciales, ventanas y canaletas.",
  },
};

const icons: Record<QuoteCategory, LucideIcon> = {
  residential: House,
  commercial: Building2,
  specialized: Sparkles,
};
const images: Record<QuoteCategory, ServiceCategory> = {
  residential: "residential",
  commercial: "commercial",
  specialized: "windows",
};
const eventCategory: Record<QuoteCategory, ServiceCategory> = images;

export const Route = createFileRoute("/$lang/services/")({
  head: ({ params }) => {
    const page = meta[toLang(params.lang)];
    return { meta: pageMeta(page.title, page.description) };
  },
  component: CategoriesPage,
});

function CategoriesPage() {
  const lang = toLang(Route.useParams().lang);
  const copy = content[lang];
  const { selection } = useSelection();
  const { extras } = useExtras();
  const special = specific[lang];
  return (
    <SiteShell lang={lang} screen="services">
      <section
        className="services-section section-pad ambient-background"
        aria-labelledby="services-heading"
      >
        <div className="site-container">
          <StepIndicator lang={lang} step={1} />
          <div className="section-heading">
            <p className="eyebrow">
              <span className="eyebrow-line" />
              {copy.selectionKicker}
            </p>
            <h1 id="services-heading" tabIndex={-1}>
              {copy.servicesHeading}
            </h1>
            <p>{copy.servicesIntro}</p>
          </div>
          <div className="category-grid category-grid-two">
            {legacyCategories.map((category) => {
              const Icon = icons[category];
              const label = categoryLabel(lang, category);
              const examples = spacesByCategory[category]
                .map((space) => spaceLabel(lang, space))
                .join(" · ");
              const count = countInCategory(selection, category);
              return (
                <Link
                  key={category}
                  to="/$lang/services/$category"
                  params={{ lang, category }}
                  className={`category-card category-card-${category}${count > 0 ? " is-active" : ""}`}
                  onClick={() =>
                    trackEvent("service_category_selected", {
                      category: eventCategory[category],
                      lang,
                    })
                  }
                >
                  <span className="category-photo">
                    <Img
                      src={categoryImages[images[category]]}
                      alt=""
                      width={1376}
                      height={768}
                      fill
                    />
                    <span className="category-photo-wash" />
                    <span className="category-icon">
                      <Icon aria-hidden="true" />
                    </span>
                  </span>
                  <span className="category-card-copy">
                    <span className="category-card-heading">
                      <span className="category-card-title">
                        {label}
                        {count > 0 && (
                          <span className="category-count">
                            <Check aria-hidden="true" />
                            {count}
                          </span>
                        )}
                      </span>
                      <ArrowRight aria-hidden="true" className="category-arrow" />
                    </span>
                    <span className="category-description">
                      {categoryDescription(lang, category)}
                    </span>
                    <span className="category-examples">{examples}</span>
                    <span className="category-link">
                      {copy.categoryExplore.replace("{category}", label)}
                    </span>
                  </span>
                </Link>
              );
            })}
            <Link
              to="/$lang/services/specific"
              params={{ lang }}
              className={`category-card category-card-specialized${extras.length > 0 ? " is-active" : ""}`}
            >
              <span className="category-photo">
                <Img src={spacePhotos.houses[1]} alt="" width={1376} height={768} fill />
                <span className="category-photo-wash" />
                <span className="category-icon">
                  <ListChecks aria-hidden="true" />
                </span>
              </span>
              <span className="category-card-copy">
                <span className="category-card-heading">
                  <span className="category-card-title">
                    {special.category}
                    {extras.length > 0 && (
                      <span className="category-count">
                        <Check aria-hidden="true" />
                        {extras.length}
                      </span>
                    )}
                  </span>
                  <ArrowRight aria-hidden="true" className="category-arrow" />
                </span>
                <span className="category-description">{special.categoryDescription}</span>
                <span className="category-examples">
                  {extraIds.slice(0, 4).map((id) => extrasCopy[lang].items[id].label).join(" · ")}
                </span>
                <span className="category-link">
                  {copy.categoryExplore.replace("{category}", special.category)}
                </span>
              </span>
            </Link>
          </div>
          {selection.length + extras.length > 0 && (
            <div className="flow-actions">
              <Link className="button button-primary" to="/$lang/quote" params={{ lang }}>
                {copy.selectionContinue}
                <ArrowRight aria-hidden="true" />
              </Link>
            </div>
          )}
          <p className="photo-note">{copy.galleryImageAlt}</p>
        </div>
      </section>
    </SiteShell>
  );
}
