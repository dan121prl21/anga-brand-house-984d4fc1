import { QueryClient } from "@tanstack/react-query";
import { createMemoryHistory, createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { routeTree } from "@/routeTree.gen";

function routerAt(path: string) {
  return createRouter({
    routeTree,
    context: { queryClient: new QueryClient() },
    history: createMemoryHistory({ initialEntries: [path] }),
  });
}

// Match routes without rendering: jsdom never loads the stylesheets React waits on.
describe("App routing", () => {
  it("matches a page for / instead of falling back to not found", () => {
    const matches = routerAt("/").matchRoutes("/");

    expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
  });

  // The home page is the entry point of the site, in French by default.
  it.each(["/", "/index"])("opens the French home page from %s", async (path) => {
    const router = routerAt(path);

    await router.load();

    expect(router.state.location.pathname).toBe("/fr");
  });

  it.each(["/fr", "/en", "/es"])("keeps the home page of %s when it is reloaded", async (path) => {
    const router = routerAt(path);

    await router.load();

    expect(router.state.location.pathname).toBe(path);
    expect(router.state.matches.at(-1)?.routeId).toBe("/$lang/");
  });
});
