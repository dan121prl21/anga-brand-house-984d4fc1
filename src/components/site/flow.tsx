import { Check, Trash2, X } from "lucide-react";
import { content } from "@/i18n/content";
import { flow } from "@/i18n/flow";
import type { ExtraId } from "@/data/extras";
import type { SelectedService } from "@/data/services";
import { specific } from "@/i18n/specific";
import { specificLabel } from "@/lib/specific-labels";
import { categoryLabel, optionLabel, spaceLabel } from "@/lib/labels";
import { summaryItems, type SummaryItem } from "@/lib/selection";
import type { Lang } from "@/lib/types";

export function countLabel(lang: Lang, count: number) {
  const copy = content[lang];
  return `${count} ${count === 1 ? copy.selectionCount.one : copy.selectionCount.many}`;
}

/** Shows which of the four screens the visitor is on. */
export function StepIndicator({ lang, step }: { lang: Lang; step: 1 | 2 | 3 | 4 }) {
  const text = flow[lang];
  return (
    <ol className="flow-steps" aria-label={text.progressLabel}>
      {text.steps.map((label, index) => {
        const number = index + 1;
        const state = number < step ? "is-done" : number === step ? "is-current" : "";
        return (
          <li key={label} className={state} aria-current={number === step ? "step" : undefined}>
            <span className="flow-step-number">
              {number < step ? <Check aria-hidden="true" /> : number}
            </span>
            <span className="flow-step-label">{label}</span>
          </li>
        );
      })}
    </ol>
  );
}

/** Everything chosen so far, across categories, each line removable. */
export function SelectionSummary({
  lang,
  selection,
  onRemove,
  onClear,
  extras = [],
  onRemoveExtra,
}: {
  lang: Lang;
  selection: readonly SelectedService[];
  onRemove: (item: SummaryItem) => void;
  onClear?: () => void;
  extras?: readonly ExtraId[];
  onRemoveExtra?: (id: ExtraId) => void;
}) {
  const copy = content[lang];
  const items = summaryItems(selection);
  const total = items.length + extras.length;
  return (
    <aside
      className="selection-quick-summary"
      aria-labelledby="selection-quick-summary-title"
      aria-live="polite"
    >
      <div className="quick-summary-heading">
        <p className="summary-overline">{countLabel(lang, total)}</p>
        <h2 id="selection-quick-summary-title">{copy.summaryHeading}</h2>
        {onClear && total > 0 ? (
          <button className="summary-clear" type="button" onClick={onClear}>
            <Trash2 aria-hidden="true" />
            {flow[lang].clearAll}
          </button>
        ) : null}
      </div>
      {total > 0 ? (
        <ul className="quick-summary-list">
          {items.map((item) => {
            const label = optionLabel(lang, item.space, item.option);
            return (
              <li key={`${item.space}-${item.option}`}>
                <span className="quick-summary-copy">
                  <small>
                    {categoryLabel(lang, item.category)} · {spaceLabel(lang, item.space)}
                  </small>
                  <strong>{label}</strong>
                </span>
                <button
                  className="summary-remove"
                  type="button"
                  onClick={() => onRemove(item)}
                  aria-label={`${copy.summaryRemove}: ${spaceLabel(lang, item.space)} – ${label}`}
                >
                  <X aria-hidden="true" />
                </button>
              </li>
            );
          })}
          {extras.map((id) => {
            const label = specificLabel(lang, id);
            return (
              <li key={`specific-${id}`}>
                <span className="quick-summary-copy">
                  <small>{specific[lang].category}</small>
                  <strong>{label}</strong>
                </span>
                {onRemoveExtra && (
                  <button
                    className="summary-remove"
                    type="button"
                    onClick={() => onRemoveExtra(id)}
                    aria-label={`${copy.summaryRemove}: ${label}`}
                  >
                    <X aria-hidden="true" />
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="quick-summary-empty">{copy.selectionEmpty}</p>
      )}
    </aside>
  );
}
