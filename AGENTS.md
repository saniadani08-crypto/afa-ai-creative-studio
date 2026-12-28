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

## AFA Tech
- Desktop branding lives in AppShell's content header; sidebar toggles stay at the top and active links use sidebar-primary contrast tokens in both widths so navigation remains clear.
- The API route is documentation-only until the owner provides connection instructions; never fabricate keys or connection endpoints.
- ReferenceCards provides opt-in previews; Video Generator sorts attachments stably by image/video/audio before numbering each kind, so later images precede videos. Asset picker thumbnails use fixed aspect-ratio containers with positioned media to prevent intrinsic image heights overlapping mobile grid rows.
- Reference link imports use the shared client-safe adapter in src/lib/reference-import.ts; the configurable public endpoint must never contain downloader secrets, and both VPS metadata and actual playable media must pass each tool's duration limit.
- Settings renders tool controls and video model controls within one shared maintenance section and grid, because they serve the same owner ON/OFF purpose.
- Tool maintenance flags and Motion Control model flags live in the studio store; global maintenance overrides model availability without resetting individual flags, so reopening a tool preserves owner choices.
- Video duration availability is keyed by model, resolution, and duration; both owner controls and generator selection must use that pair so disabling one resolution's duration never disables another's.
- Keep DEPLOY-CLOUDFLARE.md as the standalone migration handoff; documenting future Cloudflare deployment must not alter the active Lovable configuration or the approved UI.
- Model list and capabilities live only in src/lib/studio.ts (VIDEO_MODELS) so new models need no page rewrites.
- Additional server cards are derived from each base model in VIDEO_MODELS with independent IDs and localized videoModelLabel; separate control keys preserve manual maintenance and resolution/duration choices without duplicating capabilities.
- Studio data is in-memory (src/components/studio/store.tsx) until Lovable Cloud is added; swap the store, not the pages.
- All interface text lives in src/lib/i18n.tsx (DICT); each key is a tuple in LANGS order (id, en, ms, ar, zh) and every screen reads it with useI18n().t — no hardcoded visible text, so a new language is one more tuple slot.
- The chosen language is a module-level store read with useSyncExternalStore (not React context) so error and not-found screens can translate too.
- Use logical direction classes (ms-/me-, ps-/pe-, start-/end-, border-s/e, text-start) instead of left/right ones, because Arabic renders right-to-left.
- Genjutsu limits (video length, image count, prompt length, resolutions, credits) live only in GENJUTSU in src/lib/studio.ts, so changing a limit never touches the page.
- Per-language model descriptions sit on each model in src/lib/studio.ts; time-left text is returned as a key + number by expiry() and translated by the screen.
- Motion Control models, limits and credits live only in MOTION_CONTROL in src/lib/studio.ts, so adding a model or changing a price never touches the page.
- Helpers shared by generator pages (probeVideo, References, PromptBox) live in src/components/studio/generator.tsx, never in a route file, because every file in src/routes is a route.

- Video Generator reference rules live on VIDEO_MODELS in src/lib/studio.ts; checkRefs is shared by uploads, asset selection, and generation readiness so model changes cannot bypass validation.
- Reference counters use current attachments and the selected model's VIDEO_MODELS limits; omit unknown maxima rather than inventing limits, keeping counts localized in References.
- Model artwork is optional `icon` and `cover` on each model in VIDEO_MODELS (src/lib/studio.ts); ModelGlyph shows `icon` unboxed and falls back to the drawn glyph, and model cards on the dashboard and in Video Generator use `cover` as the card background, so adding artwork to another model never touches a page.
- Model cards show only the icon, name and description, plus the Maintenance status when the owner turned the model off; no prompt-limit or API-status line.
- Dashboard model cards use equal fractional grid rows and a shared vertical content layout so every model has the same card dimensions at each viewport without truncating descriptions.
- Video Generator cards expose selection with aria-pressed, a localized check badge, and semantic highlight tokens; optional videoCoverPosition on VIDEO_MODELS controls compact artwork framing without changing the dashboard.
- Motion Control model cards use the same localized selection badge and highlight as Video Generator; show pricing only in the existing estimate, not on individual cards.
- Top-up packs live only in CREDIT_PACKS in src/lib/studio.ts as base credits + bonus; totals, saving percent and price per credit are derived by helpers, so a price change never touches the page.
- The dashboard lists base video models only; server cards appear in Video Generator and Settings, because the dashboard is an overview.
- Settings is the account menu; owner maintenance controls render only through AdminPanel on /admin, gated by isAdmin(user.email) from the studio store, so a real sign-in only has to fill the store's user. The client gate is not security: any server that stores flags must re-check the admin itself.
