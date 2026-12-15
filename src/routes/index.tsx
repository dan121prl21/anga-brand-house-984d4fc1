import { createFileRoute, redirect } from "@tanstack/react-router";
import { langFromCookies } from "@/lib/lang-preference";
import { getRememberedLang } from "@/lib/lang.functions";

// The bare address opens the home page in the language the visitor last used; French by default.
export const Route = createFileRoute("/")({
  beforeLoad: async () => {
    const lang =
      typeof document === "undefined"
        ? await getRememberedLang()
        : (langFromCookies(document.cookie) ?? "fr");
    throw redirect({ to: "/$lang", params: { lang } });
  },
});
