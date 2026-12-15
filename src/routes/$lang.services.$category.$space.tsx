import { Link, createFileRoute, notFound, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  Check,
  Droplets,
  PanelsTopLeft,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import { SelectionSummary, StepIndicator, countLabel } from "@/components/site/flow";
import { SiteShell } from "@/components/site/site-shell";
import { Img } from "@/components/site/img";
import { spacePhotos, toLang } from "@/data/brand";
import type { ServiceId } from "@/data/services";
import { content } from "@/i18n/content";
import { flow } from "@/i18n/flow";
import { trackEvent } from "@/lib/analytics";
import { optionDescription, optionLabel, spaceLabel } from "@/lib/labels";
import {
  countSelected,
  isOptionSelected,
  isQuoteCategory,
  isServiceId,
  isTaskSpace,
  optionsBySpace,
  serviceCategoryOfSpace,
  spaceBelongsTo,
  toggleOption,
  type OptionId,
  type SpaceId,
} from "@/lib/selection";
import { useSelection } from "@/lib/selection-store";
import { useExtras } from "@/lib/extras-store";
import { pageMeta } from "@/lib/seo";

const serviceIcons: Partial<Record<OptionId, LucideIcon>> = {
  interior_windows: PanelsTopLeft,
  exterior_windows: Sparkles,
  gutter_cleaning: Droplets,
  downspout_cleaning: ArrowDown,
};

export const Route = createFileRoute("/$lang/services/$category/$space")({
  beforeLoad: ({ params }) => {
    // A type of space only opens under its own category, so options never mix.
    if (!isQuoteCategory(params.category) || !spaceBelongsTo(params.category, params.space)) {
      throw notFound();
    }
  },
  head: ({ params }) => {
    const lang = toLang(params.lang);
    const routeSpace = params.space;
    const name =
      isQuoteCategory(params.category) && spaceBelongsTo(params.category, routeSpace)
        ? spaceLabel(lang, routeSpace)
        : flow[lang].steps[2];
    return { meta: pageMeta(`${name} – ${flow[lang].steps[2]} | ANGA`, flow[lang].servicesIntro) };
  },
  component: ServicesPage,
});

function ServicesPage() {
  const params = Route.useParams();
  const lang = toLang(params.lang);
  const category = isQuoteCategory(params.category) ? params.category : "residential";
  const space: SpaceId = spaceBelongsTo(category, params.space) ? params.space : "houses";
  const copy = content[lang];
  const text = flow[lang];
  const navigate = useNavigate();
  const { selection, setSelection } = useSelection();
  const [showHint, setShowHint] = useState(false);
  const { extras, setExtras } = useExtras();
  const total = countSelected(selection) + extras.length;
  const name = spaceLabel(lang, space);

  function toggle(targetSpace: SpaceId, option: OptionId) {
    const wasSelected = isOptionSelected(selection, targetSpace, option);
    const eventService: ServiceId | null = isTaskSpace(targetSpace)
      ? targetSpace
      : isServiceId(option)
        ? option
        : null;
    if (!eventService) return;
    trackEvent(wasSelected ? "service_removed" : "service_selected", {
      service: eventService,
      category: serviceCategoryOfSpace(targetSpace),
      lang,
    });
    setSelection(toggleOption(selection, targetSpace, option));
    setShowHint(false);
  }

  function continueToQuote() {
    // The quote cannot start without at least one service.
    if (total === 0) {
      setShowHint(true);
      return;
    }
    const first = selection[0];
    trackEvent("quote_selection_completed", {
      lang,
      ...(first ? { service: first.id, category: first.category } : {}),
    });
    void navigate({ to: "/$lang/quote", params: { lang } });
  }

  return (
    <SiteShell lang={lang} screen="services">
      <section
        className="selection-section section-pad ambient-background"
        aria-labelledby="selection-heading"
      >
        <div className="site-container">
          <StepIndicator lang={lang} step={3} />
          <div className="section-heading">
            <p className="eyebrow">
              <span className="eyebrow-line" />
              {text.servicesKicker}
            </p>
            <h1 id="selection-heading" tabIndex={-1}>
              {text.servicesHeading.replace("{space}", name)}
            </h1>
            <p>{text.servicesIntro}</p>
          </div>
          <div className="space-photos">
            {spacePhotos[space].map((photo, index) => {
              // Windows and gutters show one photo per service; the others show the space.
              const option = isTaskSpace(space) ? undefined : optionsBySpace[space][index];
              const subject = option ? optionLabel(lang, space, option) : name;
              return (
                <figure className="space-photo" key={photo}>
                  <Img
                    src={photo}
                    alt={`${subject} – ${copy.illustrativeLabel}`}
                    width={1376}
                    height={774}
                    fill
                    priority={index === 0}
                  />
                </figure>
              );
            })}
          </div>
          <p className="photo-note">{copy.galleryImageAlt}</p>
          <div className="selection-content">
            <div className="selection-status" aria-live="polite">
              <span className="selection-status-dot" aria-hidden="true" />
              <strong>{countLabel(lang, total)}</strong>
              <span>{copy.selectionHelp}</span>
            </div>
            <div className="service-option-grid service-option-grid-flat">
              {optionsBySpace[space].map((option) => {
                const selected = isOptionSelected(selection, space, option);
                const label = optionLabel(lang, space, option);
                const description = optionDescription(lang, space, option);
                const Icon = serviceIcons[option] ?? Sparkles;
                return (
                  <button
                    key={option}
                    type="button"
                    data-option-id={option}
                    aria-pressed={selected}
                    aria-label={(selected ? copy.removeService : copy.selectService).replace(
                      "{service}",
                      label,
                    )}
                    className={`service-option${description ? "" : " service-option-compact"}${selected ? " is-selected" : ""}`}
                    onClick={() => toggle(space, option)}
                  >
                    <span className="service-option-icon">
                      <Icon aria-hidden="true" />
                    </span>
                    <span className="service-option-copy">
                      <strong>{label}</strong>
                      {description && <span>{description}</span>}
                    </span>
                    <span className="service-option-state" aria-hidden="true">
                      {selected ? <Check /> : <span className="service-option-plus">+</span>}
                    </span>
                    {description && (
                      <span className="service-option-action">
                        {selected ? copy.summaryRemove : copy.selectionAdd}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
            <SelectionSummary
              lang={lang}
              selection={selection}
              onRemove={(item) => toggle(item.space, item.option)}
              onClear={() => {
                setSelection([]);
                setExtras([]);
              }}
              extras={extras}
              onRemoveExtra={(id) => setExtras(extras.filter((item) => item !== id))}
            />
          </div>
          <div className="flow-actions">
            <Link
              className="button button-outline"
              to="/$lang/services/$category"
              params={{ lang, category }}
            >
              <ArrowRight className="flow-back-icon" aria-hidden="true" />
              {text.backToSpaces}
            </Link>
            <button
              className="button button-primary"
              type="button"
              aria-disabled={total === 0}
              onClick={continueToQuote}
            >
              {copy.selectionContinue}
              <ArrowRight aria-hidden="true" />
            </button>
          </div>
          {showHint && total === 0 && (
            <p className="flow-hint" role="alert">
              {copy.selectionEmpty}
            </p>
          )}
        </div>
      </section>
    </SiteShell>
  );
}
