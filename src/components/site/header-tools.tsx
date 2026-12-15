import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Check, ChevronDown, Monitor, Moon, Sun } from "lucide-react";
import { languageNames, languages } from "@/data/brand";
import { ui } from "@/i18n/ui";
import { setThemePreference, useTheme, type ThemePreference } from "@/lib/theme";
import type { Lang } from "@/lib/types";

/** Small flags drawn in code, so the language selector needs no image files. */
function Flag({ lang }: { lang: Lang }) {
  if (lang === "fr") {
    return (
      <svg className="flag" viewBox="0 0 3 2" aria-hidden="true">
        <rect width="1" height="2" fill="#1f3f95" />
        <rect x="1" width="1" height="2" fill="#fff" />
        <rect x="2" width="1" height="2" fill="#d6283b" />
      </svg>
    );
  }
  if (lang === "es") {
    return (
      <svg className="flag" viewBox="0 0 3 2" aria-hidden="true">
        <rect width="3" height="2" fill="#c8102e" />
        <rect y="0.5" width="3" height="1" fill="#f6c400" />
      </svg>
    );
  }
  return (
    <svg className="flag" viewBox="0 0 60 40" aria-hidden="true">
      <rect width="60" height="40" fill="#1b2f6e" />
      <path d="M0 0l60 40M60 0L0 40" stroke="#fff" strokeWidth="8" />
      <path d="M0 0l60 40M60 0L0 40" stroke="#c8102e" strokeWidth="3" />
      <path d="M30 0v40M0 20h60" stroke="#fff" strokeWidth="13" />
      <path d="M30 0v40M0 20h60" stroke="#c8102e" strokeWidth="7" />
    </svg>
  );
}

/** A header button that opens a small list; closes on Escape or a click elsewhere. */
function HeaderMenu({
  label,
  className,
  button,
  children,
}: {
  label: string;
  className: string;
  button: ReactNode;
  children: (close: () => void) => ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listId = useId();

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!(event.target instanceof Node) || !rootRef.current?.contains(event.target)) {
        setOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      buttonRef.current?.focus();
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div className={`header-menu ${className}`} ref={rootRef}>
      <button
        ref={buttonRef}
        type="button"
        className="header-menu-button"
        aria-haspopup="true"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={label}
        onClick={() => setOpen((value) => !value)}
      >
        {button}
        <ChevronDown aria-hidden="true" className={`header-menu-chevron${open ? " is-open" : ""}`} />
      </button>
      <div className="header-menu-list" id={listId} hidden={!open}>
        {children(() => setOpen(false))}
      </div>
    </div>
  );
}

/** The one language selector of the site. Choosing a language keeps the page and what was entered. */
export function LanguageMenu({ lang, onSelect }: { lang: Lang; onSelect: (lang: Lang) => void }) {
  return (
    <HeaderMenu
      className="language-select"
      label={`${ui[lang].language}: ${languageNames[lang]}`}
      button={
        <>
          <Flag lang={lang} />
          <span className="header-menu-value header-menu-value-long">{languageNames[lang]}</span>
          <span className="header-menu-value header-menu-value-short">{lang.toUpperCase()}</span>
        </>
      }
    >
      {(close) => (
        <>
          <p className="header-menu-title">{ui[lang].language}</p>
          <ul>
            {languages.map((option) => (
              <li key={option}>
                <button
                  type="button"
                  lang={option}
                  aria-current={option === lang ? "true" : undefined}
                  onClick={() => {
                    close();
                    if (option !== lang) onSelect(option);
                  }}
                >
                  <Flag lang={option} />
                  <span>{languageNames[option]}</span>
                  {option === lang && <Check aria-hidden="true" className="header-menu-check" />}
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </HeaderMenu>
  );
}

const themeIcons = { auto: Monitor, light: Sun, dark: Moon } as const;
const themeChoices: ThemePreference[] = ["auto", "light", "dark"];

/** Automatic, light or dark. Separate from the language selector, and shows the mode in use. */
export function ThemeMenu({ lang }: { lang: Lang }) {
  const text = ui[lang].theme;
  const { preference, resolved } = useTheme();
  const Icon = themeIcons[preference];
  const active = resolved === "dark" ? text.noticeDark : text.noticeLight;
  return (
    <HeaderMenu
      className="theme-select"
      label={`${text.label}: ${text[preference]} – ${active}`}
      button={
        <>
          <Icon aria-hidden="true" className="header-menu-icon" />
          <span className="header-menu-value header-menu-value-long">{text[preference]}</span>
        </>
      }
    >
      {(close) => (
        <>
          <p className="header-menu-title">{text.label}</p>
          <ul>
            {themeChoices.map((choice) => {
              const ChoiceIcon = themeIcons[choice];
              return (
                <li key={choice}>
                  <button
                    type="button"
                    aria-current={choice === preference ? "true" : undefined}
                    onClick={() => {
                      close();
                      setThemePreference(choice);
                    }}
                  >
                    <ChoiceIcon aria-hidden="true" className="header-menu-icon" />
                    <span>
                      {text[choice]}
                      {choice === "auto" && <small>{text.autoHint}</small>}
                    </span>
                    {choice === preference && (
                      <Check aria-hidden="true" className="header-menu-check" />
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
          <p className="header-menu-status" data-testid="theme-active">
            <span className="header-menu-status-dot" aria-hidden="true" />
            {active}
          </p>
        </>
      )}
    </HeaderMenu>
  );
}

/** A short, discreet message each time the theme changes, also when the device changes it. */
export function ThemeNotice({ lang }: { lang: Lang }) {
  const text = ui[lang].theme;
  const { notice } = useTheme();
  const [shown, setShown] = useState<number | null>(null);

  useEffect(() => {
    if (!notice) return;
    setShown(notice.id);
    const timer = window.setTimeout(() => setShown(null), 3200);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const visible = notice !== null && shown === notice.id;
  const message = !notice
    ? ""
    : notice.kind === "auto"
      ? text.noticeAuto
      : notice.kind === "dark"
        ? text.noticeDark
        : text.noticeLight;
  const Icon = notice ? themeIcons[notice.kind] : Monitor;
  return (
    <div className={`theme-notice${visible ? " is-visible" : ""}`} role="status" aria-live="polite">
      {visible && (
        <>
          <Icon aria-hidden="true" />
          {message}
        </>
      )}
    </div>
  );
}
