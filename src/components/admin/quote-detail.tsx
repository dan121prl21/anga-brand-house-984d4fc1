import { useEffect, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { X } from "lucide-react";
import { languageNames, toLang } from "@/data/brand";
import { admin, quoteStatuses, type QuoteStatus } from "@/i18n/admin";
import { content } from "@/i18n/content";
import { details } from "@/i18n/details";
import { getAdminQuote, setQuoteStatus } from "@/lib/admin.functions";
import { detailSections } from "@/lib/detail-labels";
import { categoryLabel, optionLabel, spaceLabel } from "@/lib/labels";
import { sanitizeSelection, summaryItems } from "@/lib/selection";
import type { Lang } from "@/lib/types";

const locales: Record<Lang, string> = { fr: "fr-CA", en: "en-CA", es: "es" };

export function formatDate(lang: Lang, value: string) {
  return new Intl.DateTimeFormat(locales[lang], { dateStyle: "medium", timeStyle: "short" }).format(
    new Date(value),
  );
}

/** The services of a quote, one line per type of space. */
export function serviceLines(lang: Lang, selected: unknown): { title: string; items: string }[] {
  const groups = new Map<string, string[]>();
  for (const item of summaryItems(sanitizeSelection(selected))) {
    const title = `${categoryLabel(lang, item.category)} · ${spaceLabel(lang, item.space)}`;
    groups.set(title, [...(groups.get(title) ?? []), optionLabel(lang, item.space, item.option)]);
  }
  return [...groups].map(([title, items]) => ({ title, items: items.join(", ") }));
}

function isStatus(value: string): value is QuoteStatus {
  return (quoteStatuses as readonly string[]).includes(value);
}

/** Everything the client sent for one request, with its photos and its status. */
export function QuoteDetail({ lang, id, onClose }: { lang: Lang; id: string; onClose: () => void }) {
  const copy = admin[lang];
  const text = copy.detail;
  const site = content[lang];
  const queryClient = useQueryClient();
  const fetchQuote = useServerFn(getAdminQuote);
  const saveStatus = useServerFn(setQuoteStatus);
  const closeRef = useRef<HTMLButtonElement>(null);
  const [status, setStatus] = useState<QuoteStatus | null>(null);
  const [saved, setSaved] = useState<"ok" | "error" | null>(null);

  const query = useQuery({
    queryKey: ["admin", "quote", id],
    queryFn: () => fetchQuote({ data: { id } }),
  });
  const mutation = useMutation({
    mutationFn: (next: QuoteStatus) => saveStatus({ data: { id, status: next } }),
    onSuccess: async (result) => {
      setSaved(result.ok ? "ok" : "error");
      if (result.ok) await queryClient.invalidateQueries({ queryKey: ["admin"] });
    },
    onError: () => setSaved("error"),
  });

  useEffect(() => {
    closeRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const result = query.data;
  const quote = result?.ok ? result.quote : null;
  const current = status ?? quote?.status ?? "new";
  const photoGroups = details[lang].photos.titles;

  return (
    <div className="admin-detail-layer">
      <button className="admin-detail-backdrop" type="button" aria-label={text.close} onClick={onClose} />
      <aside className="admin-detail" role="dialog" aria-modal="true" aria-labelledby="admin-detail-title">
        <header className="admin-detail-header">
          <h2 id="admin-detail-title">{text.title}</h2>
          <button ref={closeRef} className="admin-icon-button" type="button" aria-label={text.close} onClick={onClose}>
            <X aria-hidden="true" />
          </button>
        </header>
        {query.isPending && <p role="status">{copy.table.loading}</p>}
        {(query.isError || (result && !result.ok)) && (
          <p className="form-feedback form-feedback-error" role="alert">
            {result && !result.ok && result.reason === "not_found" ? text.notFound : copy.table.error}
          </p>
        )}
        {quote && result?.ok && (
          <div className="admin-detail-body">
            <p className="admin-detail-meta">
              {text.received} {formatDate(lang, quote.created_at)}
            </p>

            <section className="admin-detail-section admin-status-box">
              <label className="field">
                <span>{text.status}</span>
                <select
                  value={current}
                  onChange={(event) => {
                    if (isStatus(event.target.value)) setStatus(event.target.value);
                    setSaved(null);
                  }}
                >
                  {quoteStatuses.map((option) => (
                    <option key={option} value={option}>
                      {copy.statuses[option]}
                    </option>
                  ))}
                </select>
              </label>
              <button
                className="button button-primary"
                type="button"
                disabled={mutation.isPending || current === quote.status}
                onClick={() => mutation.mutate(current)}
              >
                {mutation.isPending ? text.saving : text.save}
              </button>
              {saved && (
                <p
                  className={`form-feedback form-feedback-${saved === "ok" ? "success" : "error"}`}
                  role={saved === "ok" ? "status" : "alert"}
                >
                  {saved === "ok" ? text.saved : text.saveError}
                </p>
              )}
            </section>

            <section className="admin-detail-section">
              <h3>{text.contact}</h3>
              <dl className="admin-dl">
                <div><dt>{site.form.name}</dt><dd>{quote.full_name}</dd></div>
                {quote.company && <div><dt>{text.company}</dt><dd>{quote.company}</dd></div>}
                <div><dt>{text.email}</dt><dd><a href={`mailto:${quote.email}`}>{quote.email}</a></dd></div>
                <div><dt>{text.phone}</dt><dd><a href={`tel:${quote.phone}`}>{quote.phone}</a></dd></div>
                <div><dt>{text.location}</dt><dd>{quote.location}</dd></div>
                <div><dt>{text.language}</dt><dd>{languageNames[toLang(quote.language)]}</dd></div>
              </dl>
            </section>

            <section className="admin-detail-section">
              <h3>{text.services}</h3>
              <ul className="admin-service-list">
                {serviceLines(lang, quote.selected_services).map((line) => (
                  <li key={line.title}>
                    <strong>{line.title}</strong>
                    <span>{line.items}</span>
                  </li>
                ))}
              </ul>
              <dl className="admin-dl">
                {quote.space_size && <div><dt>{text.size}</dt><dd>{quote.space_size}</dd></div>}
                {quote.frequency && (
                  <div>
                    <dt>{text.frequency}</dt>
                    <dd>
                      {quote.frequency in site.form.frequencyOptions
                        ? site.form.frequencyOptions[quote.frequency as keyof typeof site.form.frequencyOptions]
                        : quote.frequency}
                    </dd>
                  </div>
                )}
                {quote.preferred_date && <div><dt>{text.date}</dt><dd>{quote.preferred_date}</dd></div>}
              </dl>
            </section>

            {detailSections(lang, quote.details).map((section) => (
              <section className="admin-detail-section" key={section.group}>
                <h3>{section.title}</h3>
                <dl className="admin-dl">
                  {section.lines.map((line) => (
                    <div key={line.label}><dt>{line.label}</dt><dd>{line.value}</dd></div>
                  ))}
                </dl>
              </section>
            ))}

            <section className="admin-detail-section">
              <h3>{text.message}</h3>
              <p className="admin-message">{quote.message}</p>
            </section>

            <section className="admin-detail-section">
              <h3>
                {text.photos} ({result.photoCount})
              </h3>
              {result.photos.length === 0 ? (
                <p className="admin-muted">{text.noPhotos}</p>
              ) : (
                <ul className="admin-photo-grid">
                  {result.photos.map((photo) => (
                    <li key={photo.id}>
                      <a href={photo.url} target="_blank" rel="noreferrer" aria-label={`${text.openPhoto}: ${photo.name}`}>
                        <img src={photo.url} alt={photo.name} loading="lazy" />
                      </a>
                      <span>
                        {photo.group === "commercial" || photo.group === "windows" || photo.group === "gutters"
                          ? photoGroups[photo.group]
                          : photo.group}
                      </span>
                      <small>{photo.name}</small>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        )}
      </aside>
    </div>
  );
}
