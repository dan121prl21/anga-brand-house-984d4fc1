<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- Every public page lives under `/$lang` (fr, en, es); each route renders `SiteShell` itself (legal pages use their own shell), so `$lang.tsx` only validates the language. Why: legal pages have a different header.
- The admin area has no language in its address (`/admin`, `/admin/login`, `/admin/set-password`); it uses the remembered language (`usePreferredLang`, cookie `anga-lang`). Why: the owner asked for those exact addresses.
- The visitor's selection is the `SelectedService[]` the database stores; all rules for it are pure functions in `src/lib/selection.ts` (tested in `src/test/selection.test.ts`) and it is shared through `useSelection()` (sessionStorage). Why: steps, form and server must agree on one shape.
- Questions that depend on the services chosen are defined once in `src/data/quote-details.ts` (choices, required answers, what is stored) and tested in `src/test/quote-details.test.ts`; form, email and admin render them through `detailSections()`. Why: one definition for client, server and admin.
- Quote photos go to the private `quote-photos` bucket through single-use upload addresses from `createPhotoUploads`, in a folder named after the request id, which is also the quote id. Admins see them through short-lived signed links only. Why: client photos must never be public.
- Site styles are the original project's plain CSS classes in `src/styles.css`; reuse those classes instead of Tailwind utilities on site pages. Why: the owner wants the existing look kept unchanged.
- Dark theme: `html[data-theme]` is set by `src/lib/theme.ts`. New CSS uses the tokens of the "ANGA additions" block (they have dark values). The dark version of the original styles is generated: after changing colours above the "ANGA additions" marker run `python3 scripts/gen-dark-css.py`, never edit `src/anga-dark.css` by hand. Why: the light styles stay byte-for-byte as designed.
- One loading cover (`ScreenCover` in `src/routes/__root.tsx`): it shows on a change of screen (the address without its language) and when a screen calls `announceScreenChange()` from `src/lib/screen-cover.ts`; it is the only source of control for the cover; its look is the same in every theme (the brand's own colours, the loading logo untouched with no plate, drops and bubbles only), styled in the `.screen-cover` block of `src/styles.css`. Why: the owner wants one branded cover between real screens only, never on form input, a theme change or a language change.
- UI texts: `src/i18n/content.ts` (original), `flow.ts` (steps), `details.ts` (conditional questions, photos), `ui.ts` (language and theme selectors), `admin.ts` (admin area); every new text needs fr, en and es.
- Images are Lovable assets referenced from `src/data/brand.ts`. Why: binaries stay out of the repo.
- Brand images are transparent PNGs used as delivered (`brand.logo` oval, `brand.wordmarkLogo` main name logo, `brand.loadingLogo` house symbol): never a blend mode or filter on them. In the dark theme every bar is dark like the page and the logos sit on a small light rounded plate (`.brand-lockup` rule in the dark block of `src/styles.css`); a new place for the logo uses `LogoLockup` or joins that rule. Why: the owner chose a fully dark theme with the logo colours kept faithful.
- Quotes are saved by `submitQuote` (`src/lib/quotes.functions.ts`) with the service-role client. Admin reads and status changes run as the signed-in caller under RLS, after a `has_role` check, in `src/lib/admin.functions.ts`. Notification: Resend when its secrets exist, otherwise `notifyOwner`.
- Administrators are the emails in `public.admin_emails`; a database trigger gives the admin role to a confirmed account with such an email. Public sign-up is off; access links come from `requestAdminAccess`. Why: no public registration and no credentials in code.
- No automatic prices or rates anywhere. Why: ANGA evaluates each request itself.
- Admin modules (customers, estimates, agenda): rules are pure functions in `src/lib/estimate-math.ts`, `src/lib/schedule.ts`, `src/lib/customer-match.ts` (tested in `src/test/admin-rules.test.ts`); shared admin helpers (`isAdmin`, `logActivity`) live in `src/lib/admin.server.ts`. Why: server and screens must compute the same totals, conflicts and duplicate suggestions.
- Customers are never merged or linked automatically: matches by email, phone or name are suggestions the administrator confirms. Why: owner's rule against automatic fusion.
- The twelve specific services (`src/data/extras.ts`) are normal services, not optional add-ons: they are chosen at `/$lang/services/specific`, kept in `useExtras()` (`src/lib/extras-store.ts`), stored in `quotes.extras`, and their required questions are defined once in `src/data/specific-details.ts` (answers in `quotes.extras_details`). A request needs at least one main or specific service. Why: the owner's master prompt forbids presenting them as extras.
- Migrations are applied through Lovable's migration tool; the imported SQL files kept under `.lovable/migrate-external-project/sql/` are the byte-for-byte sources of 0000-0003. Why: the schema must match the imported project exactly.
- The client portal reads only through the `portal_*` database functions (matched on the signed-in email); clients get no table policies. Why: internal notes on customers, jobs and estimates must never reach a client.
