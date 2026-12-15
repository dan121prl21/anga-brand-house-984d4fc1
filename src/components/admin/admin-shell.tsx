import type { ReactNode } from "react";
import { LanguageMenu, ThemeMenu } from "@/components/site/header-tools";
import { LogoLockup } from "@/components/site/site-shell";
import { admin } from "@/i18n/admin";
import { rememberLang } from "@/lib/lang-preference";
import type { Lang } from "@/lib/types";

/** Header and frame shared by the private pages; they have no language in their address. */
export function AdminShell({
  lang,
  actions,
  narrow = false,
  children,
}: {
  lang: Lang;
  actions?: ReactNode;
  narrow?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="admin-shell">
      <header className="admin-header">
        <div className="admin-header-inner">
          <a className="brand-link" href={`/${lang}`} aria-label="ANGA">
            <LogoLockup lang={lang} compact />
          </a>
          <span className="admin-header-title">{admin[lang].title}</span>
          <div className="admin-header-actions">
            <div className="header-tools">
              <LanguageMenu lang={lang} onSelect={rememberLang} />
              <ThemeMenu lang={lang} />
            </div>
            {actions}
          </div>
        </div>
      </header>
      <main id="main-content" className={`admin-main${narrow ? " admin-main-narrow" : ""}`}>
        {children}
      </main>
    </div>
  );
}
