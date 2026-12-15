import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { StepIndicator } from "@/components/site/flow";
import { QuoteForm } from "@/components/site/quote-form";
import { SiteShell } from "@/components/site/site-shell";
import { brand, toLang } from "@/data/brand";
import { legacyCategoryFor, legacyServiceFor } from "@/data/services";
import { content } from "@/i18n/content";
import { flow } from "@/i18n/flow";
import { trackEvent } from "@/lib/analytics";
import { announceScreenChange } from "@/lib/screen-cover";
import { useSelection } from "@/lib/selection-store";
import { useExtras } from "@/lib/extras-store";
import { extras as extrasCopy } from "@/i18n/extras";
import { specific } from "@/i18n/specific";
import { serviceLines } from "@/lib/labels";
import { specificLabel } from "@/lib/specific-labels";
import { pageMeta } from "@/lib/seo";
import type { Lang } from "@/lib/types";

const meta: Record<Lang, { title: string; description: string }> = {
  fr: {
    title: "Demander un devis | ANGA",
    description: "Préparez une demande de devis pour les services sélectionnés.",
  },
  en: {
    title: "Request a quote | ANGA",
    description: "Prepare a quote request for your selected services.",
  },
  es: {
    title: "Solicitar cotización | ANGA",
    description: "Prepara una solicitud de cotización para los servicios elegidos.",
  },
};

export const Route = createFileRoute("/$lang/quote")({
  head: ({ params }) => {
    const page = meta[toLang(params.lang)];
    return { meta: pageMeta(page.title, page.description) };
  },
  component: QuotePage,
});

const RESTART_SECONDS = 60;

function QuotePage() {
  const lang = toLang(Route.useParams().lang);
  const copy = content[lang];
  const navigate = useNavigate();
  const { selection, setSelection, ready } = useSelection();
  const submitted = useRef(false);
  // Set only after the server accepted the request; a failed send keeps the form on screen.
  const [confirmed, setConfirmed] = useState<{ reference: string | null; services: string[] } | null>(null);
  const { extras, setExtras } = useExtras();
  const confirmationRef = useRef<HTMLHeadingElement>(null);
  const first = selection[0];

  useEffect(() => {
    if (!confirmed) return;
    window.scrollTo({ top: 0 });
    confirmationRef.current?.focus({ preventScroll: true });
  }, [confirmed]);

  // After a sent request the flow restarts by itself, ready for the next client.
  const [countdown, setCountdown] = useState(RESTART_SECONDS);
  useEffect(() => {
    if (!confirmed) return;
    if (countdown <= 0) {
      void navigate({ to: "/$lang/services", params: { lang } });
      return;
    }
    const timer = window.setTimeout(() => setCountdown((n) => n - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [confirmed, countdown, lang, navigate]);

  // The quote starts from a selection: without one, the visitor begins at the categories.
  useEffect(() => {
    if (ready && selection.length + extras.length === 0 && !submitted.current) {
      void navigate({ to: "/$lang/services", params: { lang }, replace: true });
    }
  }, [lang, navigate, ready, selection.length, extras.length]);

  const backLink = first ? (
    <Link
      className="form-back-link"
      to="/$lang/services/$category/$space"
      params={{
        lang,
        category: legacyCategoryFor[first.category],
        space: legacyServiceFor[first.id],
      }}
    >
      <ArrowRight aria-hidden="true" />
      {copy.quoteBackToSelection}
    </Link>
  ) : extras.length > 0 ? (
    <Link className="form-back-link" to="/$lang/services/specific" params={{ lang }}>
      <ArrowRight aria-hidden="true" />
      {copy.quoteBackToSelection}
    </Link>
  ) : (
    <Link className="form-back-link" to="/$lang/services" params={{ lang }}>
      <ArrowRight aria-hidden="true" />
      {copy.quoteBackToSelection}
    </Link>
  );

  if (confirmed) {
    const text = flow[lang];
    return (
      <SiteShell lang={lang} screen="quote">
        <section
          className="quote-section section-pad ambient-background"
          aria-labelledby="quote-confirmation-heading"
        >
          <div className="site-container">
            <div className="quote-confirmation" role="status">
              <img
                className="quote-confirmation-logo"
                src={brand.loadingLogo}
                alt="ANGA"
                width={527}
                height={563}
              />
              <svg className="quote-confirmation-check" viewBox="0 0 56 56" aria-hidden="true">
                <circle cx="28" cy="28" r="26" />
                <path d="M17 29l8 8 15-17" />
              </svg>
              <h1 id="quote-confirmation-heading" tabIndex={-1} ref={confirmationRef}>
                {text.confirmTitle}
              </h1>
              <p>{text.confirmText}</p>
              {confirmed.reference && (
                <div className="quote-reference" data-testid="quote-reference">
                  <span>{extrasCopy[lang].reference}</span>
                  <strong>{confirmed.reference}</strong>
                  <small>{extrasCopy[lang].referenceHelp}</small>
                </div>
              )}
              {confirmed.services.length > 0 && (
                <div className="quote-reference-summary">
                  <h2>{extrasCopy[lang].summary}</h2>
                  <ul>
                    {confirmed.services.map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                  </ul>
                </div>
              )}
              <div className="quote-confirmation-actions">
                <Link className="button button-primary" to="/$lang/services" params={{ lang }}>
                  {text.newQuote}
                  <ArrowRight aria-hidden="true" />
                </Link>
                <Link className="button button-outline" to="/$lang/contact" params={{ lang }}>
                  {text.successContact}
                </Link>
                <Link className="button button-outline" to="/$lang" params={{ lang }}>
                  {text.backHome}
                </Link>
              </div>
              <p className="quote-restart-note" aria-live="off">
                {text.restartIn.replace("{n}", String(countdown))}
              </p>
            </div>
          </div>
        </section>
      </SiteShell>
    );
  }

  return (
    <SiteShell lang={lang} screen="quote">
      <section
        className="quote-section section-pad ambient-background"
        aria-labelledby="quote-heading"
      >
        <div className="site-container quote-grid">
          <div className="quote-intro">
            <StepIndicator lang={lang} step={4} />
            <p className="eyebrow">
              <span className="eyebrow-line" />
              {copy.quoteKicker}
            </p>
            <h1 id="quote-heading" tabIndex={-1}>
              {copy.quoteHeading}
            </h1>
            <p>{copy.quoteIntro}</p>
            {backLink}
          </div>
          <div className="quote-panel">
            <QuoteForm
              lang={lang}
              copy={copy}
              selectedServices={selection}
              onSelectionChange={setSelection}
              extras={extras}
              onExtrasChange={setExtras}
              onBackToSelection={() => {
                if (first) {
                  void navigate({
                    to: "/$lang/services/$category/$space",
                    params: {
                      lang,
                      category: legacyCategoryFor[first.category],
                      space: legacyServiceFor[first.id],
                    },
                  });
                } else if (extras.length > 0) {
                  void navigate({ to: "/$lang/services/specific", params: { lang } });
                } else {
                  void navigate({ to: "/$lang/services", params: { lang } });
                }
              }}
              onStart={() => trackEvent("quote_form_started", { lang })}
              onSuccess={(result) => {
                submitted.current = true;
                announceScreenChange();
                setConfirmed({
                  reference: result.reference,
                  services: [
                    ...serviceLines(lang, selection).map((line) => `${line.title}: ${line.items}`),
                    ...extras.map((id) => `${specific[lang].category}: ${specificLabel(lang, id)}`),
                  ],
                });
                setExtras([]);
                // The request is saved: an emptied selection cannot be sent a second time.
                setSelection([]);
                trackEvent("quote_submitted", {
                  lang,
                  ...(first ? { service: first.id, category: first.category } : {}),
                });
              }}
            />
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
