import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { keepPreviousData, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useCallback, useState, type FormEvent } from "react";
import { LogOut, Search } from "lucide-react";
import { AdminShell } from "@/components/admin/admin-shell";
import { QuoteDetail, formatDate, serviceLines } from "@/components/admin/quote-detail";
import { serviceCategories, type ServiceCategory } from "@/data/services";
import { admin, quoteStatuses, type QuoteStatus } from "@/i18n/admin";
import { details } from "@/i18n/details";
import { supabase } from "@/integrations/supabase/client";
import { ADMIN_PAGE_SIZE, getAdminOverview, listAdminQuotes } from "@/lib/admin.functions";
import { usePreferredLang } from "@/lib/lang-preference";

type AdminSearch = {
  q?: string;
  status?: QuoteStatus;
  service?: ServiceCategory;
  sort?: "oldest";
  page?: number;
  quote?: string;
};

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Keeps only valid filters; an empty or unknown value simply drops out of the address. */
function parseSearch(search: Record<string, unknown>): AdminSearch {
  const q = typeof search["q"] === "string" ? search["q"].trim().slice(0, 80) : "";
  const status = quoteStatuses.find((item) => item === search["status"]);
  const service = serviceCategories.find((item) => item === search["service"]);
  const page = Number(search["page"]);
  const quote = search["quote"];
  return {
    ...(q ? { q } : {}),
    ...(status ? { status } : {}),
    ...(service ? { service } : {}),
    ...(search["sort"] === "oldest" ? { sort: "oldest" as const } : {}),
    ...(Number.isInteger(page) && page > 1 ? { page } : {}),
    ...(typeof quote === "string" && uuidPattern.test(quote) ? { quote } : {}),
  };
}

export const Route = createFileRoute("/_authenticated/admin")({
  validateSearch: parseSearch,
  head: () => ({
    meta: [
      { title: "Administration | ANGA" },
      { name: "description", content: "Gestion des demandes de soumission ANGA." },
      { name: "robots", content: "noindex, nofollow" },
      { property: "og:title", content: "Administration | ANGA" },
      { property: "og:description", content: "Gestion des demandes de soumission ANGA." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AdminPage,
});

function AdminPage() {
  const lang = usePreferredLang();
  const copy = admin[lang];
  const search = Route.useSearch();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const fetchOverview = useServerFn(getAdminOverview);
  const fetchQuotes = useServerFn(listAdminQuotes);
  const [term, setTerm] = useState(search.q ?? "");

  const setSearch = useCallback(
    (patch: Record<string, unknown>) => {
      void navigate({
        to: "/admin",
        search: (previous) => parseSearch({ ...previous, ...patch }),
        replace: true,
      });
    },
    [navigate],
  );
  const closeDetail = useCallback(() => setSearch({ quote: "" }), [setSearch]);

  const overview = useQuery({
    queryKey: ["admin", "overview"],
    queryFn: () => fetchOverview(),
  });
  const filters = {
    q: search.q ?? "",
    status: search.status ?? "",
    service: search.service ?? "",
    sort: search.sort ?? "newest",
    page: search.page ?? 1,
  } as const;
  const list = useQuery({
    queryKey: ["admin", "quotes", filters],
    queryFn: () => fetchQuotes({ data: filters }),
    placeholderData: keepPreviousData,
  });

  async function signOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    void navigate({ to: "/admin/login", replace: true });
  }

  const signOutButton = (
    <button className="button button-outline admin-signout" type="button" aria-label={copy.signOut} onClick={() => void signOut()}>
      <LogOut aria-hidden="true" />
      <span>{copy.signOut}</span>
    </button>
  );

  // A signed-in account that is not an administrator sees nothing of the requests.
  const denied =
    (overview.data && !overview.data.ok && overview.data.reason === "forbidden") ||
    (list.data && !list.data.ok && list.data.reason === "forbidden");
  if (denied) {
    return (
      <AdminShell lang={lang} actions={signOutButton} narrow>
        <section className="admin-card admin-auth-card" role="alert">
          <h1>{copy.forbidden.title}</h1>
          <p>{copy.forbidden.text}</p>
        </section>
      </AdminShell>
    );
  }

  const counts = overview.data?.ok ? overview.data.counts : null;
  const rows = list.data?.ok ? list.data.rows : [];
  const total = list.data?.ok ? list.data.total : 0;
  const pages = Math.max(1, Math.ceil(total / ADMIN_PAGE_SIZE));
  const failed = list.isError || (list.data && !list.data.ok);
  const hasFilters = Boolean(search.q || search.status || search.service || search.sort);
  const groupTitles = details[lang].groupTitles;

  function submitSearch(event: FormEvent) {
    event.preventDefault();
    setSearch({ q: term, page: 1 });
  }

  return (
    <AdminShell lang={lang} actions={signOutButton}>
      <div className="admin-heading">
        <h1>{copy.subtitle}</h1>
      </div>

      <ul className="admin-stats" aria-label={copy.subtitle}>
        {(["total", ...quoteStatuses] as const).map((key) => {
          const active = key === "total" ? !search.status : search.status === key;
          return (
            <li key={key}>
              <button
                type="button"
                className={`admin-stat admin-stat-${key}${active ? " is-active" : ""}`}
                aria-pressed={active}
                onClick={() => setSearch({ status: key === "total" ? "" : key, page: 1 })}
              >
                <strong data-testid={`stat-${key}`}>{counts ? (counts[key] ?? 0) : "–"}</strong>
                <span>{copy.stats[key]}</span>
              </button>
            </li>
          );
        })}
      </ul>

      <section className="admin-card" aria-label={copy.filters.search}>
        <form className="admin-filters" onSubmit={submitSearch}>
          <label className="field admin-filter-search">
            <span>{copy.filters.search}</span>
            <span className="admin-search-row">
              <input
                type="search"
                value={term}
                maxLength={80}
                placeholder={copy.filters.searchPlaceholder}
                onChange={(event) => setTerm(event.target.value)}
              />
              <button className="button button-primary" type="submit">
                <Search aria-hidden="true" />
                <span>{copy.filters.searchButton}</span>
              </button>
            </span>
          </label>
          <label className="field">
            <span>{copy.filters.status}</span>
            <select
              value={search.status ?? ""}
              onChange={(event) => setSearch({ status: event.target.value, page: 1 })}
            >
              <option value="">{copy.filters.all}</option>
              {quoteStatuses.map((status) => (
                <option key={status} value={status}>
                  {copy.statuses[status]}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>{copy.filters.service}</span>
            <select
              value={search.service ?? ""}
              onChange={(event) => setSearch({ service: event.target.value, page: 1 })}
            >
              <option value="">{copy.filters.all}</option>
              {serviceCategories.map((service) => (
                <option key={service} value={service}>
                  {groupTitles[service]}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>{copy.filters.sort}</span>
            <select
              value={search.sort ?? "newest"}
              onChange={(event) => setSearch({ sort: event.target.value, page: 1 })}
            >
              <option value="newest">{copy.filters.newest}</option>
              <option value="oldest">{copy.filters.oldest}</option>
            </select>
          </label>
          {hasFilters && (
            <button
              className="admin-link-button"
              type="button"
              onClick={() => {
                setTerm("");
                setSearch({ q: "", status: "", service: "", sort: "", page: 1 });
              }}
            >
              {copy.filters.clear}
            </button>
          )}
        </form>

        <p className="admin-results" role="status">
          {list.isPending
            ? copy.table.loading
            : copy.table.results.replace("{count}", String(total))}
        </p>
        {failed && (
          <p className="form-feedback form-feedback-error" role="alert">
            {copy.table.error}{" "}
            <button className="admin-link-button" type="button" onClick={() => void list.refetch()}>
              {copy.table.retry}
            </button>
          </p>
        )}
        {!failed && !list.isPending && rows.length === 0 && (
          <p className="admin-empty">{copy.table.empty}</p>
        )}
        {rows.length > 0 && (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th scope="col">{copy.table.date}</th>
                  <th scope="col">{copy.table.client}</th>
                  <th scope="col">{copy.table.contact}</th>
                  <th scope="col">{copy.table.services}</th>
                  <th scope="col">{copy.table.status}</th>
                  <th scope="col">
                    <span className="admin-sr-only">{copy.table.open}</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.id} className={search.quote === row.id ? "is-open" : undefined}>
                    <td data-label={copy.table.date}>{formatDate(lang, row.created_at)}</td>
                    <td data-label={copy.table.client}>
                      <strong>{row.full_name}</strong>
                      {row.company && <small>{row.company}</small>}
                      <small>{row.location}</small>
                    </td>
                    <td data-label={copy.table.contact}>
                      <a href={`mailto:${row.email}`}>{row.email}</a>
                      <a href={`tel:${row.phone}`}>{row.phone}</a>
                    </td>
                    <td data-label={copy.table.services}>
                      {serviceLines(lang, row.selected_services)
                        .map((line) => line.title)
                        .join(" / ")}
                    </td>
                    <td data-label={copy.table.status}>
                      <span className={`admin-status admin-status-${row.status}`}>
                        {copy.statuses[row.status]}
                      </span>
                    </td>
                    <td>
                      <button
                        className="button button-outline admin-open"
                        type="button"
                        onClick={() => setSearch({ quote: row.id })}
                      >
                        {copy.table.open}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {pages > 1 && (
          <nav className="admin-pagination" aria-label={copy.table.page.replace("{page}", String(filters.page)).replace("{pages}", String(pages))}>
            <button
              className="button button-outline"
              type="button"
              disabled={filters.page <= 1}
              onClick={() => setSearch({ page: filters.page - 1 })}
            >
              {copy.table.previous}
            </button>
            <span>
              {copy.table.page.replace("{page}", String(filters.page)).replace("{pages}", String(pages))}
            </span>
            <button
              className="button button-outline"
              type="button"
              disabled={filters.page >= pages}
              onClick={() => setSearch({ page: filters.page + 1 })}
            >
              {copy.table.next}
            </button>
          </nav>
        )}
      </section>

      {search.quote && <QuoteDetail key={search.quote} lang={lang} id={search.quote} onClose={closeDetail} />}
    </AdminShell>
  );
}
