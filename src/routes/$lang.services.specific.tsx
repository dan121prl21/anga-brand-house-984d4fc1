import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import {
  ArrowRight,
  Bath,
  Box,
  Brush,
  Car,
  Check,
  CookingPot,
  DoorOpen,
  HardHat,
  Microwave,
  Refrigerator,
  Ruler,
  Truck,
  Warehouse,
  type LucideIcon,
} from "lucide-react";
import { SelectionSummary, StepIndicator, countLabel } from "@/components/site/flow";
import { SiteShell } from "@/components/site/site-shell";
import { toLang } from "@/data/brand";
import { extraGroupIds, extraGroups, toggleExtra, type ExtraId } from "@/data/extras";
import { content } from "@/i18n/content";
import { extras as extrasCopy } from "@/i18n/extras";
import { flow } from "@/i18n/flow";
import { specific } from "@/i18n/specific";
import { useExtras } from "@/lib/extras-store";
import { countSelected, toggleOption } from "@/lib/selection";
import { useSelection } from "@/lib/selection-store";
import { pageMeta } from "@/lib/seo";

const icons: Record<ExtraId, LucideIcon> = {
  oven: CookingPot,
  fridge: Refrigerator,
  appliances: Microwave,
  cabinets_inside: Box,
  walls_doors: DoorOpen,
  baseboards: Ruler,
  deep_bathrooms: Bath,
  hard_to_reach: Brush,
  post_move: Truck,
  post_construction: HardHat,
  basement: Warehouse,
  garage: Car,
};

export const Route = createFileRoute("/$lang/services/specific")({
  head: ({ params }) => {
    const lang = toLang(params.lang);
    return { meta: pageMeta(`${specific[lang].category} | ANGA`, specific[lang].categoryDescription) };
  },
  component: SpecificServicesPage,
});

function SpecificServicesPage() {
  const lang = toLang(Route.useParams().lang);
  const copy = content[lang];
  const text = flow[lang];
  const special = specific[lang];
  const items = extrasCopy[lang];
  const navigate = useNavigate();
  const { selection, setSelection } = useSelection();
  const { extras, setExtras } = useExtras();
  const [showHint, setShowHint] = useState(false);
  const total = countSelected(selection) + extras.length;

  return (
    <SiteShell lang={lang} screen="services">
      <section className="selection-section section-pad ambient-background" aria-labelledby="specific-heading">
        <div className="site-container">
          <StepIndicator lang={lang} step={3} />
          <div className="section-heading">
            <p className="eyebrow">
              <span className="eyebrow-line" />
              {text.servicesKicker}
            </p>
            <h1 id="specific-heading" tabIndex={-1}>
              {special.heading}
            </h1>
            <p>{special.intro}</p>
          </div>
          <div className="selection-content">
            <div className="selection-status" aria-live="polite">
              <span className="selection-status-dot" aria-hidden="true" />
              <strong>{countLabel(lang, total)}</strong>
              <span>{copy.selectionHelp}</span>
            </div>
            {extraGroupIds.map((group) => (
              <div className="specific-group" key={group}>
                <h2>{items.groups[group]}</h2>
                <div className="service-option-grid service-option-grid-flat">
                  {extraGroups[group].map((id) => {
                    const selected = extras.includes(id);
                    const Icon = icons[id];
                    const label = items.items[id].label;
                    return (
                      <button
                        key={id}
                        type="button"
                        data-option-id={id}
                        aria-pressed={selected}
                        aria-label={(selected ? copy.removeService : copy.selectService).replace("{service}", label)}
                        className={`service-option${selected ? " is-selected" : ""}`}
                        onClick={() => {
                          setExtras(toggleExtra(extras, id));
                          setShowHint(false);
                        }}
                      >
                        <span className="service-option-icon">
                          <Icon aria-hidden="true" />
                        </span>
                        <span className="service-option-copy">
                          <strong>{label}</strong>
                          <span>{items.items[id].description}</span>
                        </span>
                        <span className="service-option-state" aria-hidden="true">
                          {selected ? <Check /> : <span className="service-option-plus">+</span>}
                        </span>
                        <span className="service-option-action">
                          {selected ? copy.summaryRemove : copy.selectionAdd}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
            <SelectionSummary
              lang={lang}
              selection={selection}
              onRemove={(item) => setSelection(toggleOption(selection, item.space, item.option))}
              onClear={() => {
                setSelection([]);
                setExtras([]);
              }}
              extras={extras}
              onRemoveExtra={(id) => setExtras(extras.filter((item) => item !== id))}
            />
          </div>
          <div className="flow-actions">
            <Link className="button button-outline" to="/$lang/services" params={{ lang }}>
              <ArrowRight className="flow-back-icon" aria-hidden="true" />
              {text.backToCategories}
            </Link>
            <button
              className="button button-primary"
              type="button"
              aria-disabled={total === 0}
              onClick={() => {
                if (total === 0) {
                  setShowHint(true);
                  return;
                }
                void navigate({ to: "/$lang/quote", params: { lang } });
              }}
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
