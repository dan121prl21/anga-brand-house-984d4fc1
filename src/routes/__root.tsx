import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useParams,
  useRouter,
  useRouterState,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { Droplet, Droplets, Sparkles } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { ThemeNotice } from "@/components/site/header-tools";
import { brand, toLang } from "../data/brand";
import { flow } from "../i18n/flow";
import { supabase } from "@/integrations/supabase/client";
import { usePreferredLang } from "@/lib/lang-preference";
import { useScreenChanges } from "@/lib/screen-cover";
import { startTheme, themeBootScript } from "@/lib/theme";

function NotFoundComponent() {
  const params = useParams({ strict: false });
  const lang = toLang(params.lang);
  return (
    <main className="not-found">
      <div className="not-found-card">
        <img src={brand.logo} alt="ANGA Entretien Ménager" width={1591} height={767} />
        <p className="eyebrow">ANGA · 404</p>
        <h1>{flow[lang].notFoundTitle}</h1>
        <Link className="button button-primary" to="/$lang" params={{ lang }}>
          {flow[lang].backHome}
        </Link>
      </div>
    </main>
  );
}

const errorText = {
  fr: {
    title: "Cette page ne s’est pas chargée",
    text: "Un problème est survenu de notre côté. Réessayez ou revenez à l’accueil.",
    retry: "Réessayer",
  },
  en: {
    title: "This page didn’t load",
    text: "Something went wrong on our end. Try again or go back to the home page.",
    retry: "Try again",
  },
  es: {
    title: "Esta página no se cargó",
    text: "Ocurrió un problema de nuestro lado. Inténtalo de nuevo o vuelve al inicio.",
    retry: "Reintentar",
  },
};

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  const params = useParams({ strict: false });
  const remembered = usePreferredLang();
  const lang = params.lang ? toLang(params.lang) : remembered;
  const text = errorText[lang];
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <main className="not-found">
      <p className="eyebrow">ANGA</p>
      <h1>{text.title}</h1>
      <p>{text.text}</p>
      <div className="quote-confirmation-actions">
        <button
          className="button button-primary"
          type="button"
          onClick={() => {
            void router.invalidate();
            reset();
          }}
        >
          {text.retry}
        </button>
        <a className="button button-outline" href={`/${lang}`}>
          {flow[lang].backHome}
        </a>
      </div>
    </main>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    // Site-wide defaults. Each page sets its own title and description in its head().
    // Never add og:image or twitter:image here: every page would inherit it.
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "ANGA | Services de nettoyage à Blainville" },
      {
        name: "description",
        content:
          "Services résidentiels et commerciaux, fenêtres et gouttières à Blainville, Québec.",
      },
      { name: "author", content: "Groupe Services Entretien ANGA" },
      { name: "theme-color", content: "#102b55" },
      { property: "og:title", content: "ANGA | Services de nettoyage à Blainville" },
      {
        property: "og:description",
        content:
          "Services résidentiels et commerciaux, fenêtres et gouttières à Blainville, Québec.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Sora:wght@500;600;700;800&display=swap",
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  // French is the default; /en and /es pages declare their own language.
  const params = useParams({ strict: false });
  return (
    // The theme is set on <html> before the first paint, so React must not compare that attribute.
    <html lang={toLang(params.lang)} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootScript }} />
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

const loadingLabel = {
  fr: "Chargement du site ANGA",
  en: "Loading the ANGA website",
  es: "Cargando el sitio de ANGA",
};

// Covers the site while it opens and each time the visitor moves to another screen. It leaves
// as soon as the next screen is ready, after a short minimum so it never flashes; a change of
// language or a choice inside a screen keeps the same screen and does not show it.
const COVER_MIN_MS = 650;
const COVER_MAX_MS = 5000;

function useScreenCover() {
  const pending = useRouterState({ select: (state) => state.status === "pending" });
  const path = useRouterState({
    select: (state) => state.location.pathname.replace(/^\/(fr|en|es)(?=\/|$)/, "") || "/",
  });
  const screen = `${path}#${useScreenChanges()}`;
  const [ready, setReady] = useState(false);
  const [shownScreen, setShownScreen] = useState(screen);
  const since = useRef(0);

  useEffect(() => setReady(true), []);
  // One start time per screen change, however many redirects it takes.
  const covering = shownScreen !== screen;
  useEffect(() => {
    if (covering) since.current = performance.now();
  }, [covering]);
  useEffect(() => {
    if (shownScreen === screen) return;
    const elapsed = performance.now() - (since.current || performance.now());
    const wait = pending ? COVER_MAX_MS - elapsed : COVER_MIN_MS - elapsed;
    const timer = window.setTimeout(() => setShownScreen(screen), Math.max(0, wait));
    return () => window.clearTimeout(timer);
  }, [screen, shownScreen, pending]);

  return { ready, covering: ready && covering };
}

function ScreenCover({ ready, covering }: { ready: boolean; covering: boolean }) {
  const params = useParams({ strict: false });
  // Until the page's code runs, screen-cover-auto hides it with CSS alone so it can never stay stuck.
  const state = !ready ? " screen-cover-auto" : covering ? "" : " screen-cover-off";
  // A logo file that cannot be loaded leaves the mint cover clean instead of a broken frame.
  const logoRef = useRef<HTMLImageElement>(null);
  const [logoMissing, setLogoMissing] = useState(false);
  useEffect(() => {
    const logo = logoRef.current;
    if (logo?.complete && logo.naturalWidth === 0) setLogoMissing(true);
  }, []);
  return (
    <div
      className={`screen-cover${state}`}
      role="status"
      aria-hidden={!ready || covering ? undefined : true}
      aria-label={loadingLabel[toLang(params.lang)]}
    >
      <div className="screen-cover-decor" aria-hidden="true">
        <Droplet className="cover-drop cover-drop-1" />
        <Droplet className="cover-drop cover-drop-2" />
        <Droplets className="cover-drop cover-drop-3" />
        <Droplet className="cover-drop cover-drop-4" />
        <Droplet className="cover-drop cover-drop-5" />
        <Sparkles className="cover-drop cover-sparkle" />
        <span className="cover-bubble cover-bubble-1" />
        <span className="cover-bubble cover-bubble-2" />
        <span className="cover-bubble cover-bubble-3" />
        <span className="cover-bubble cover-bubble-4" />
        <span className="cover-bubble cover-bubble-5" />
        <span className="cover-bubble cover-bubble-6" />
      </div>
      <div className="screen-cover-logo">
        <img
          ref={logoRef}
          src={brand.loadingLogo}
          alt=""
          width={527}
          height={563}
          hidden={logoMissing}
          onError={() => setLogoMissing(true)}
        />
      </div>
    </div>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const router = useRouter();
  const params = useParams({ strict: false });
  const remembered = usePreferredLang();
  // Pages without a language in their address (the admin area) use the remembered one.
  const lang = params.lang ? toLang(params.lang) : remembered;
  const cover = useScreenCover();

  useEffect(() => startTheme(), []);
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);
  // One listener for the whole app: the admin area reacts to sign-in and sign-out.
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
      void router.invalidate();
      if (event !== "SIGNED_OUT") void queryClient.invalidateQueries();
    });
    return () => data.subscription.unsubscribe();
  }, [router, queryClient]);

  return (
    <QueryClientProvider client={queryClient}>
      <ScreenCover {...cover} />
      <ThemeNotice lang={lang} />
      <div className={cover.covering ? "screen-stage screen-stage-covered" : "screen-stage"}>
        {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
        <Outlet />
      </div>
    </QueryClientProvider>
  );
}
