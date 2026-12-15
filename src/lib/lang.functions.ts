import { createServerFn } from "@tanstack/react-start";
import { getRequestHeader } from "@tanstack/react-start/server";
import { langFromCookies } from "@/lib/lang-preference";

/** The language remembered in the visitor's cookie, read while the server prepares the page. */
export const getRememberedLang = createServerFn({ method: "GET" }).handler(
  async () => langFromCookies(getRequestHeader("cookie")) ?? "fr",
);
