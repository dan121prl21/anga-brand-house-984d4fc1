import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link, useLocation, useNavigate, useRouter } from "@tanstack/react-router";
import { ArrowRight, MapPin, Menu, X } from "lucide-react";
import { CurrentYear } from "@/components/site/img";
import { LanguageMenu, ThemeMenu } from "@/components/site/header-tools";
import { brand } from "@/data/brand";
import { content } from "@/i18n/content";
import { flow } from "@/i18n/flow";
import { rememberLang } from "@/lib/lang-preference";
import { readSelection } from "@/lib/selection-store";
import { readExtras } from "@/lib/extras-store";
import type { Lang } from "@/lib/types";

export type SiteScreen = "home" | "services" | "quote" | "contact";

export function LogoLockup({ lang, compact = false }: { lang: Lang; compact?: boolean }) {
  const logoAlt =
    lang === "fr"
      ? "ANGA Entretien Ménager"
      : lang === "en"
        ? "ANGA Entretien Ménager – cleaning services"
        : "ANGA Entretien Ménager – servicios de limpieza";
  return (
    <span className={`brand-lockup${compact ? " brand-lockup-compact" : ""}`}>
      <img className="brand-logo-image" src={brand.logo} alt={logoAlt} width={1591} height={767} />
      <img
        className="brand-wordmark-image"
        src={brand.wordmarkLogo}
        alt="Groupe Services Entretien Anga"
        width={454}
        height={159}
      />
    </span>
  );
}

/** The same page in another language: only the first path segment changes. */
function useLanguagePath(lang: Lang) {
  const pathname = useLocation({ select: (location) => location.pathname });
  const rest = pathname.startsWith(`/${lang}`) ? pathname.slice(lang.length + 1) : "";
  return (option: Lang) => `/${option}${rest}`;
}

/** The language and theme selectors, side by side but separate, shown at every screen size. */
export function SiteTools({ lang, onNavigate }: { lang: Lang; onNavigate?: () => void }) {
  const router = useRouter();
  const pathFor = useLanguagePath(lang);
  // Remembered so the bare address and the admin area open in the visitor's language.
  useEffect(() => rememberLang(lang), [lang]);
  return (
    <div className="header-tools">
      <LanguageMenu
        lang={lang}
        onSelect={(option) => {
          onNavigate?.();
          rememberLang(option);
          // Client-side navigation: the selection and what was typed in the form stay in place.
          router.history.push(pathFor(option));
        }}
      />
      <ThemeMenu lang={lang} />
    </div>
  );
}

export function SiteShell({
  lang,
  screen,
  children,
}: {
  lang: Lang;
  screen: SiteScreen;
  children: ReactNode;
}) {
  const copy = content[lang];
  const text = flow[lang];
  const navigate = useNavigate();
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const closeNav = () => setMenuOpen(false);
  const current = (item: SiteScreen) => (screen === item ? ("page" as const) : undefined);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setMenuOpen(false);
      menuButtonRef.current?.focus();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  return (
    <>
      <div className="topline">
        <div className="site-container topline-inner">
          <span>
            <MapPin aria-hidden="true" />
            {copy.contactLocation}
          </span>
        </div>
      </div>

      <header className="site-header">
        <div className="site-container header-inner">
          <Link
            className="brand-link"
            to="/$lang"
            params={{ lang }}
            aria-label={text.home}
            onClick={closeNav}
          >
            <LogoLockup lang={lang} />
          </Link>
          <nav
            className={`main-nav${menuOpen ? " nav-open" : ""}`}
            id="main-nav"
            aria-label={text.mainNav}
          >
            <Link to="/$lang" params={{ lang }} aria-current={current("home")} onClick={closeNav}>
              {copy.nav[0]}
            </Link>
            <Link
              to="/$lang/services"
              params={{ lang }}
              aria-current={current("services")}
              onClick={closeNav}
            >
              {copy.nav[1]}
            </Link>
            <Link
              to="/$lang/quote"
              params={{ lang }}
              aria-current={current("quote")}
              onClick={(event) => {
                closeNav();
                // The quote needs a selection first: without one, start at the categories.
                if (readSelection().length + readExtras().length === 0) {
                  event.preventDefault();
                  void navigate({ to: "/$lang/services", params: { lang } });
                }
              }}
            >
              {copy.nav[2]}
            </Link>
            <Link
              to="/$lang/contact"
              params={{ lang }}
              aria-current={current("contact")}
              onClick={closeNav}
            >
              {copy.nav[3]}
            </Link>
          </nav>
          <SiteTools lang={lang} onNavigate={closeNav} />
          <Link
            className="button button-primary header-cta"
            to="/$lang/services"
            params={{ lang }}
            onClick={closeNav}
          >
            <span>{copy.discoverServices}</span>
            <ArrowRight aria-hidden="true" />
          </Link>
          <button
            ref={menuButtonRef}
            className="menu-toggle"
            type="button"
            aria-label={menuOpen ? text.closeMenu : text.openMenu}
            aria-expanded={menuOpen}
            aria-controls="main-nav"
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </button>
        </div>
      </header>

      <main id="main-content">{children}</main>

      <footer className="site-footer">
        <div className="site-container footer-main">
          <Link
            className="brand-link footer-brand"
            to="/$lang"
            params={{ lang }}
            aria-label={text.home}
          >
            <LogoLockup lang={lang} compact />
          </Link>
          <p>{copy.footerText}</p>
          <nav className="footer-links" aria-label={text.footerNav}>
            <Link to="/$lang" params={{ lang }}>
              {copy.nav[0]}
            </Link>
            <Link to="/$lang/services" params={{ lang }}>
              {copy.nav[1]}
            </Link>
            <Link to="/$lang/contact" params={{ lang }}>
              {copy.nav[3]}
            </Link>
            <Link to="/$lang/privacy" params={{ lang }}>
              {copy.privacy}
            </Link>
            <Link to="/$lang/terms" params={{ lang }}>
              {copy.terms}
            </Link>
          </nav>
        </div>
        <div className="site-container footer-bottom">
          <span>
            © <CurrentYear /> {brand.name}
          </span>
        </div>
      </footer>
    </>
  );
}
