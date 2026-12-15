import { Outlet, createFileRoute, notFound, redirect } from "@tanstack/react-router";
import { isLang } from "@/data/brand";

// Every page lives under its language (/fr, /en, /es). Each page renders its own shell.
export const Route = createFileRoute("/$lang")({
  beforeLoad: ({ params }) => {
    // Some links and previews open the site at /index: that is the home page, not a missing one.
    if (params.lang === "index") throw redirect({ to: "/$lang", params: { lang: "fr" } });
    if (!isLang(params.lang)) throw notFound();
  },
  component: () => <Outlet />,
});
