import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import {
  ArrowRight,
  Building2,
  Check,
  Droplets,
  House,
  PanelsTopLeft,
  Store,
  type LucideIcon,
} from "lucide-react";
import { StepIndicator } from "@/components/site/flow";
import { Img } from "@/components/site/img";
import { SiteShell } from "@/components/site/site-shell";
import { spaceImages, toLang } from "@/data/brand";
import { content } from "@/i18n/content";
import { flow } from "@/i18n/flow";
import { categoryLabel, optionLabel, spaceDescription, spaceLabel } from "@/lib/labels";
import {
  countInSpace,
  isQuoteCategory,
  optionsBySpace,
  spacesByCategory,
  type SpaceId,
} from "@/lib/selection";
import { useSelection } from "@/lib/selection-store";
import { useExtras } from "@/lib/extras-store";
import { pageMeta } from "@/lib/seo";

const icons: Record<SpaceId, LucideIcon> = {
  houses: House,
  apartments: Building2,
  offices: Building2,
  supermarkets: Store,
  windows: PanelsTopLeft,
  gutters: Droplets,
};

export const Route = createFileRoute("/$lang/services/$category/")({
  beforeLoad: ({ params }) => {
    if (!isQuoteCategory(params.category)) throw notFound();
  },
  head: ({ params }) => {
    const lang = toLang(params.lang);
    const category = isQuoteCategory(params.category) ? params.category : "residential";
    const label = categoryLabel(lang, category);
    return {
      meta: pageMeta(`${label} – ${flow[lang].steps[1]} | ANGA`, flow[lang].spaceIntro),
    };
  },
  component: SpacesPage,
});

function SpacesPage() {
  const params = Route.useParams();
  const lang = toLang(params.lang);
  const category = isQuoteCategory(params.category) ? params.category : "residential";
  const copy = content[lang];
  const text = flow[lang];
  const { selection } = useSelection();
  const { extras } = useExtras();
  const label = categoryLabel(lang, category);

  return (
    <SiteShell lang={lang} screen="services">
      <section
        className="services-section section-pad ambient-background"
        aria-labelledby="spaces-heading"
      >
        <div className="site-container">
          <StepIndicator lang={lang} step={2} />
          <div className="section-heading">
            <p className="eyebrow">
              <span className="eyebrow-line" />
              {text.spaceKicker}
            </p>
            <h1 id="spaces-heading" tabIndex={-1}>
              {text.spaceHeading.replace("{category}", label)}
            </h1>
            <p>{text.spaceIntro}</p>
          </div>
          <div className="category-grid category-grid-two">
            {spacesByCategory[category].map((space) => {
              const Icon = icons[space];
              const name = spaceLabel(lang, space);
              const count = countInSpace(selection, space);
              const examples = optionsBySpace[space]
                .map((option) => optionLabel(lang, space, option))
                .join(" · ");
              return (
                <Link
                  key={space}
                  to="/$lang/services/$category/$space"
                  params={{ lang, category, space }}
                  className={`category-card category-card-${category}${count > 0 ? " is-active" : ""}`}
                >
                  <span className="category-photo">
                    <Img
                      src={spaceImages[space]}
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
                        {name}
                        {count > 0 && (
                          <span className="category-count">
                            <Check aria-hidden="true" />
                            {count}
                          </span>
                        )}
                      </span>
                      <ArrowRight aria-hidden="true" className="category-arrow" />
                    </span>
                    <span className="category-description">{spaceDescription(lang, space)}</span>
                    <span className="category-examples">{examples}</span>
                    <span className="category-link">
                      {text.chooseSpace.replace("{space}", name)}
                    </span>
                  </span>
                </Link>
              );
            })}
          </div>
          <p className="photo-note">{copy.galleryImageAlt}</p>
          <div className="flow-actions">
            <Link className="button button-outline" to="/$lang/services" params={{ lang }}>
              <ArrowRight className="flow-back-icon" aria-hidden="true" />
              {text.backToCategories}
            </Link>
            {selection.length + extras.length > 0 && (
              <Link className="button button-primary" to="/$lang/quote" params={{ lang }}>
                {copy.selectionContinue}
                <ArrowRight aria-hidden="true" />
              </Link>
            )}
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
