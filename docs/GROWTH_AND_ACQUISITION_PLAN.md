# TabSync — Product Analysis & User Acquisition Plan

> **Last updated:** 2026-11-30
> **Scope:** `tab-sync-extension` (MV3 browser extension) + `tab-sync-client` (companion web app / PWA)
> **Status:** Working strategy & execution blueprint

---

## 1. Executive Summary & Current Reality Audit

TabSync has **strong underlying sync engineering** (MV3 persistent coalescing outbox, startup drift reconciliation, server-side favicon deduplication, ephemeral on-click optional permissions for bookmarks/history, cross-browser Chromium ↔ Firefox support, and a unified `⌘K` search web client), yet it currently suffers from **near-zero organic discovery** and **severe Day-1 activation leaks**.

### 1.1 The Discoverability Paradox (Verified 2026-11-30)
All three primary surfaces are live (HTTP 200), yet an external researcher searching Chrome Web Store, Firefox AMO, GitHub, and Google for `"TabSync"` and your name could not find them:

| Surface | Live URL | Current State & Problem |
| :--- | :--- | :--- |
| **Chrome Web Store** | `https://chromewebstore.google.com/detail/tabsync/bokjahifgpgcilgpmhmaammkjmhbmjbc` | Live, but buried under exact-name collisions: another **TabSync** (`dghnjheheelhdfkglfcobnjapcbeneff`, 30 users, `tabsync-web.vercel.app`) and **TabSync Pro** (`jdlfehkflgfmniokcligbfdjobgapehn`, 1,000 users, 3.8★). Manifest still has boilerplate `"author": "WebDEV"`. |
| **Firefox Add-ons (AMO)** | `https://addons.mozilla.org/en-US/firefox/addon/tabsync-your-tabs-everywhere/` | Live, but crowded by **TabSync Pro** (124 ADU, 4.63★) and **Tab Sync** (`tabsync.nkson.com`). Committed `master` manifest still has `"id": "tab-sync@test.com"` (real UUID only in uncommitted local edits). |
| **Web Client / PWA** | `https://tab-sync-b16b4.web.app` | Live on a raw Firebase `.web.app` domain. Root `/` renders a bare `<SignIn />` wall with no landing page, no screenshots, no `/privacy` or `/terms`, and no OpenGraph/Twitter meta tags. |
| **Portfolio & GitHub** | `https://nhanquach.site/` / `github.com/qtnkaca1003` | Zero mention of TabSync on your personal site; both repos are private (`README.md` files are still CRA / React-Extension-Boilerplate). Zero external backlinks or community threads. |

### 1.2 Why TabSync Feels "Ambiguous"
1. **Three competing product identities:**
   - *Passive cross-browser tab mirror + mobile viewer* (what `AuthLayout.tsx`, `TipsFooter.tsx`, and `messages.json` currently describe).
   - *"Stress-free browser switcher"* (`docs/PRD.md` North Star) — yet the headline switching features (R-2.1 window/group capture and R-2.2 one-click lazy *"Bring my tabs here"* restore) are **not built yet**.
   - *Personal browsing workspace / scratchpad* (per-browser Markdown Notes, Bookmarks folder viewer + Netscape HTML export, local History JSON export/import, `⌘K` search, Insights).
2. **Direct copy & trust contradictions:**
   - `TipsFooter.tsx` claims *"TabSync only syncs your tabs"* even though Bookmarks backups and Notes sync to Supabase.
   - `AccountDeleteConfirmDialog.tsx` promises *"All your data is permanently deleted within 24 hours"*, while `deleteAccount()` only inserts a feedback row and deletes up to 1,000 open + 1,000 archived tabs (leaving Auth user, `devices`, `bookmarks`, and `notes` intact).
   - Server-side `pg_cron` retention limits (deleting archived tabs >90 days or >2,000/user, and open tabs from devices idle >60 days) are undisclosed in the UI, while `StatsDialog.tsx` still references a removed 200-tab cap.
3. **Asymmetric feature split:**
   - Bookmarks backup/restore, History export/import, Device rename, and Sync status only exist in the **extension**; Archived tabs, Bulk actions, Bookmarks tree/HTML export, Insights, and `⌘K` search only exist in the **web app**.
   - Archived **Notes** can be restored, but Archived **Tabs** are a one-way black hole. Bookmarks and History can be exported, but **Tabs** (the core entity) have no export.

### 1.3 Why Sending Traffic Today Would Burn Users
- **Broken Sign-Up in both apps:**
  - `tab-sync-client`: `signUp()` (`src/clients/supabaseClient.ts:103-114`) never persists the session or calls `setUser()`. `SignUp.tsx` navigates to `ROUTES.HOME`, which immediately redirects back to `ROUTES.SIGN_IN` with zero feedback.
  - `tab-sync-extension`: `signUp()` (`src/clients/supabaseClient.ts:96-101`) has the same bug. `SignUp.tsx` forces `Home`, which errors loading tabs, and opening Settings crashes reading `user.email` on `undefined` (`src/ui/Settings.tsx:209`).
- **Scary, unnecessary install permissions:** All 4 manifests declare `host_permissions: ["http://*/*", "https://*/*"]` (triggering *"Read and change all your data on all websites"*) and broad `web_accessible_resources` for `<all_urls>`, even though no real content script exists (`src/content/index.tsx` is dead `"Hello world"` boilerplate).
- **Silent session & UX friction:** `checkTokenExpired()` omits `await` in the extension (`src/clients/supabaseClient.ts:498-503`) and checks `token.expires_in <= 100` (static duration, never true) in the web app (`src/clients/supabaseClient.ts:450-459`). New devices default to empty names (falling back to raw integer `windowId`s). Web app never resolves `favicon_hash` from `public.favicons`. PWA `share_target: /share` hits a 404 redirect.

---

## 2. Positioning, Brand & Target Audience

### 2.1 Recommended Positioning Statement
Stop marketing TabSync as a generic "tab manager" (crowded commodity) or promising unbuilt workspace features. Own the sharpest unoccupied wedge in the market:

> **For people who work across multiple browsers and devices (Chrome/Edge/Brave ↔ Firefox ↔ Phone), TabSync is the privacy-first cross-browser tab & context sync tool that keeps your open tabs, bookmarks, and quick browser notes in sync without 60-tab paywalls, New Tab hijacks, or browser lock-in.**

### 2.2 Unfair Advantages to Lead With
1. **True browser-engine neutrality:** Chrome/Edge/Brave/Opera ↔ Firefox + companion web app / PWA — native browser sync cannot cross engines.
2. **Ephemeral, privacy-first permissions:** Optional `bookmarks` and `history` permissions are requested strictly on click and revoked immediately after each job; history never leaves your device.
3. **Browser-scoped Markdown Notes + `⌘K` universal search:** Capture *"where I left off"* context alongside live tabs, archived tabs, and bookmark backups in one command palette.
4. **Reliable MV3 architecture:** Persistent coalescing outbox + startup reconciliation (no silent IndexedDB data wipes like legacy tools).

### 2.3 Brand Disambiguation Decision
Because `"TabSync"` is already occupied on CWS (`tabsync-web.vercel.app`), AMO (`TabSync Pro`, `tabsync.nkson.com`), and Vercel, pick one of two paths **before** launching SEO or PR:
- **Option A (Fastest — Keep name + strong qualifier):** Use **`TabSync — Cross-Browser Tab & Session Sync`** everywhere (store titles, domain like `tabsync.app` / `gettabsync.com`, OG tags) and differentiate visually with a bold, recognizable icon + custom domain.
- **Option B (Cleanest long-term SEO — Rebrand):** Pick a distinctive, uncollided name (e.g., *TabBridge*, *TabDrift*, *TabLoom*, *SyncLoom*, etc. — verify CWS, AMO, `.com`/`.app`, and GitHub availability first) so every search for your brand returns 100% you.

### 2.4 Target ICPs (Ideal Customer Profiles)
1. **Primary ICP — Cross-Browser Developers & Power Users:** Use Firefox at home / Chrome or Edge at work (or vice versa), test across browsers, or split personal vs work browsers. High sensitivity to permissions, RAM bloat, and data portability.
2. **Secondary ICP — Frustrated Incumbent Refugees:** Users actively searching for alternatives to **Toby** (hit the 60-tab free cap or hate New Tab hijack), **Session Buddy** (burned by V3→V4 MV3 data loss, want cloud sync), or **Workona** (hit the 5-space cap or hate heavy SaaS bloat).
3. **Tertiary ICP — Desktop-to-Phone Readers:** People who want to grab an open desktop tab on their phone via PWA/QR without emailing links to themselves.

### 2.5 Competitive Matrix & Counter-Angles

| Competitor | Scale & Rating | Free Tier / Pricing | Top User Pain Points | TabSync Counter-Angle |
| :--- | :--- | :--- | :--- | :--- |
| **OneTab** | 2M+ users · 3.8★ | Free local; Sync **$39.99/yr** | Update/IndexedDB wipes; dated flat list; no free sync | Reliable cloud outbox + cross-browser sync + `⌘K` search |
| **Session Buddy** | 1M+ users · **3.3★** | Free local-only | Notorious V3→V4 data wipes; no native cloud sync | Cloud-backed sync + 1-click JSON/HTML export (never trapped) |
| **Raindrop.io** | 400K+ · 4.2★ | Free unlimited; Pro **$28–29/yr** | Bookmark archive, not live open-tab sync; folder click friction | Automatic live open-tab mirroring + browser-scoped notes |
| **Toby** | 300K+ · 3.8★ | Capped at **60 tabs**; **$4.50–$6/mo** | Backlash over 60-tab paywall; mandatory New Tab takeover | No 60-tab hostage cap; stays out of your New Tab page |
| **Workona** | 200K+ · 4.3★ | Capped at **5 spaces**; **$7–$8/mo** | 5-space cap; heavy RAM/UI; cloud desyncs; team-SaaS lock-in | Lightweight MV3 extension + clean web dashboard |
| **Tabox** | 30K+ · 3.7★ | Free local; Pro **$59.99/yr** | Sync & sharing paywalled; Google Drive dependency | Built-in cross-browser sync without $60/yr Google Drive gate |
| **Native Sync** (Chrome/Arc/Firefox) | Built-in | Free | Single-browser lock-in; Firefox lacks reliable Tab Group sync; Arc sync bugs | Works **across** Chrome, Edge, Brave, Opera, Firefox & mobile web |

---

## 3. Phase 0 — Plug the Leaky Bucket (Week 1, Pre-Marketing)

> **Rule:** Do **not** run Product Hunt, Show HN, Reddit, or paid/organic pushes until every P0 item below is shipped and verified end-to-end on a fresh incognito profile.

### 3.1 Fix Broken Sign-Up & Auth Session Reliability
- **`tab-sync-client`:**
  - Fix `signUp()` (`src/clients/supabaseClient.ts:103-114`) and `SignUp.tsx`:
    - If Supabase returns a live `session` (email confirmation disabled): persist `tabSyncSettings`, call `setUser()`, and navigate to `ROUTES.HOME`.
    - If Supabase returns `user` with `session: null` (email confirmation enabled): display a clear *"Check your email to confirm your account"* state with a "Resend confirmation email" button instead of silently bouncing to Sign In.
  - Fix `checkTokenExpired()` (`src/clients/supabaseClient.ts:450-459`): compare `expires_at` (epoch seconds) against `Date.now() / 1000`, `await` token refresh, and prefer Supabase's native session refresh over manual expiry math.
- **`tab-sync-extension`:**
  - Fix `signUp()` (`src/clients/supabaseClient.ts:96-101`) and `src/ui/SignUp.tsx` with the same session-persistence / email-confirmation UX.
  - Guard `src/ui/Settings.tsx:209` against null `user`.
  - Add `"Forgot password?"` link on `src/ui/SignIn.tsx` (deep-linking to web reset flow) and confirm-password / password-visibility toggle on `src/ui/SignUp.tsx`.
  - Fix `checkTokenExpired()` (`src/clients/supabaseClient.ts:498-503`) to `await getNewToken()`.

### 3.2 Strip Scary Permissions & Boilerplate (Extension)
- Remove `"host_permissions": ["http://*/*", "https://*/*"]` from all 4 manifests (`src/baseManifest_{chrome,firefox,edge,opera}.json`).
- Remove dead `src/content/index.tsx` (`"Hello world"`) and its webpack entry (`webpack.config.utils.ts:133`).
- Remove or tightly scope `web_accessible_resources` (if nothing is injected into web pages, remove `web_accessible_resources` completely).
- Replace `"author": "WebDEV"` with your real publisher name.
- Cleanly commit Firefox v3.4 manifest changes (real Gecko UUID `{697bc5be-242d-4609-ac4e-39713719fe50}` + `data_collection_permissions`) and ship updated builds to both CWS and AMO.
- Remove dead `firebase` dependencies and unused `src/clients/firebaseClient.ts` / `database.rules.json`.

### 3.3 Fix Core First-Run & UX Bugs
- **Auto-name devices on first login (`tab-sync-extension`):** Pre-populate a friendly default name like `"Chrome on macOS"` / `"Firefox on Windows"` (using browser + OS detection) and show a 1-step inline confirm/rename banner on first open — never fall back to raw integer `windowId`.
- **Resolve `favicon_hash` on web (`tab-sync-client`):** Update `src/clients/supabaseClient.ts` and `src/components/Favicon.tsx` to resolve `favicon_hash` from `public.favicons` (matching `tab-sync-extension/src/sync/faviconResolver.ts`) so synced tabs show real icons instead of blank globes.
- **Fix Realtime channel collision (`tab-sync-client`):** Give `onOpenTabChange` and `onArchivedTabChange` (`src/clients/supabaseClient.ts:370-414`) distinct channel names (e.g., `"open-tabs-channel"` and `"archived-tabs-channel"`).
- **Fix PWA Share Target & manifest typo (`tab-sync-client`):** Register `/share` in `src/App.tsx` (or remove `share_target` until implemented) and fix `"Accross"` → `"Across"` in `public/manifest.json:2` and `vite.config.ts:22`.
- **Clean repo clutter:** Remove tracked debug screenshots (`before_selection.png`, `debug_login.png`) from `tab-sync-client` root and replace boilerplate `README.md` files in both repos.

### 3.4 Ship a Public Landing Page, Custom Domain & Trust Pages (`tab-sync-client`)
- **Move `<SignIn />` to `/login`** and build a high-converting public landing page at `/` (redirect logged-in users to `/app` or `/home`):
  - **Above the fold:** Clear headline (*"Sync open tabs across Chrome, Firefox, Edge & Phone"*), 1-line subheadline (*"No 60-tab paywalls. No browser lock-in. Privacy-first optional permissions."*), browser-aware primary CTA (*"Install for Chrome/Firefox — Free"*), secondary CTA (*"Open Web App"*), and a crisp side-by-side product visual (Extension + Web Dashboard).
  - **3-step "How it works":** Install on Browser A → Install on Browser B (or open on Phone) → Search, resume, and leave notes anywhere with `⌘K`.
  - **Trust & Privacy block:** Explicitly explain why you request zero `<all_urls>` host permissions, how `bookmarks`/`history` permissions are granted on-click and immediately revoked, and how history stays 100% local.
  - **FAQ block:** Browser support, free limits/retention, data export, how it differs from native Chrome/Firefox sync.
- **Custom domain + SEO:** Connect a custom domain (e.g., `tabsync.app` or chosen brand domain) to Firebase Hosting, add full `<title>`, `<meta name="description">`, `og:*`, `twitter:card`, `canonical`, `robots.txt`, `sitemap.xml`, and a `1200×630` OG preview image. Link it prominently from `https://nhanquach.site/`.
- **Legal & trust alignment:**
  - Add `/privacy` and `/terms` routes (and link `/privacy` in both CWS and AMO dashboards).
  - Fix `deleteAccount()` via a Supabase Edge Function or RPC so account deletion actually wipes `auth.users`, `devices`, `open_tabs`, `archived_tabs`, `bookmarks`, `bookmark_snapshots`, and `notes`.
  - Update `TipsFooter.tsx` (remove false *"only syncs your tabs"* copy) and document retention windows (90-day / 2,000 archived tab rolling cleanup, 60-day idle device cleanup) clearly in Settings + Privacy Policy.

---

## 4. Phase 1 — Store ASO & Conversion Optimization (Week 2)

### 4.1 Chrome Web Store (2026 Algorithm & Policy Alignment)
Google sunset the CWS **Featured badge** self-nomination program in 2026 and shifted ranking/trust weight to:
1. **Established Publisher badge** (verify publisher identity + clean compliance record).
2. **Recent ratings** (heavily weighted over stale lifetime averages).
3. **Weekly Active Users (WAU) & Day-1 retention** (install-to-uninstall ratio).

**Action items:**
- **Title:** `[Brand] — Cross-Browser Tab Sync & Manager` (front-load core search terms: *Cross-Browser*, *Tab Sync*, *Tab Manager*).
- **Short description (≤132 chars):** *"Sync open tabs, bookmarks & quick notes across Chrome, Firefox, Edge & phone. No 60-tab paywall, no New Tab hijack."*
- **5-Slide Screenshot Storyboard (`1280×800`):**
  1. **Hero (2-second test):** Extension sidebar + Web Dashboard side-by-side with ≤5 bold words: *"Your tabs, every browser."*
  2. **Cross-Browser Switch:** Chrome + Firefox logos with live device-grouped tabs: *"Chrome ↔ Firefox ↔ Edge ↔ Phone."*
  3. **Instant `⌘K` Search:** Command palette searching tabs + bookmarks + notes: *"Find any tab or note in 1 second."*
  4. **Privacy-First Permissions:** Callout showing minimal permissions + on-click revoke: *"Zero website-reading permissions."*
  5. **Browser Notes & Bookmarks:** Markdown note attached to a tab + 1-click bookmark backup: *"Save context, not just URLs."*
- **Promo Tiles:** Upload all 3 sizes (`440×280`, `920×680`, `1400×560`) so the listing remains eligible for CWS editorial collections.

### 4.2 Firefox Add-ons (AMO) & Recommended Program
Unlike CWS, Mozilla's **Recommended Extensions** program is active and merit-based. Firefox users are also an underserved high-intent audience because native Firefox Sync does not reliably sync Tab Groups across devices.
- Follow Mozilla's listing guide: clean Markdown description, localized strings, high-res screenshots, active release cadence.
- Ensure strict security hygiene (no remote code execution, minimal permissions, clean `data_collection_permissions` declaration).
- Once v3.4+ is stable with clean reviews, submit a concise nomination rationale to `amo-featured@mozilla.org` highlighting cross-browser utility and ephemeral optional permissions.

### 4.3 Post-Aha Review Prompt & Auth Friction Reduction
- **Review prompt:** Trigger a single, dismissible inline banner in the extension *only* after a user completes their **first successful cross-browser or multi-device sync** (or after 3+ active days with >10 synced tabs). Link directly to CWS or AMO based on browser. Never nag again if dismissed.
- **One-click Auth:** Add **Google OAuth** (and/or **GitHub OAuth** / Magic Link) in Supabase Auth so users don't type email + password across 3 browsers.
- **Extension ↔ Web session handoff:** Support a one-click *"Connect Extension"* handoff from the web app (or vice versa) so signing into one signs into the other seamlessly.

---

## 5. Phase 2 — Product-Led Growth & Switching Wedges (Weeks 3–4)

Because TabSync has a companion web app (`tab-sync-client`), you can run **web-native PLG and SEO loops** that local-only extensions cannot.

### 5.1 1-Click Migration Importers + High-Intent Switching SEO Pages (Highest Immediate ROI)
Build client-side parsers with **Import Preview + Undo** inside `tab-sync-client`:
- **Toby importer:** Parse Toby JSON / HTML export into synced tabs or collections.
- **OneTab importer:** Parse OneTab `URL | Title` plain text or HTML export.
- **Session Buddy importer:** Parse Session Buddy JSON / CSV export.
- **1-Click Tab Export (JSON & Netscape HTML):** Close `COMPLAINS.md` #3 / PRD R-1.4 so users trust they can leave anytime.

Pair each importer with a dedicated, indexable landing page targeting active switching intent:
- `/migrate/from-toby` (*"Escape Toby's 60-tab cap in 30 seconds"*)
- `/migrate/from-session-buddy` (*"Back up & cloud-sync your Session Buddy sessions across browsers"*)
- `/migrate/from-onetab` (*"Upgrade from OneTab to live cross-browser sync"*)
- `/alternatives/toby-alternative` and `/alternatives/workona-alternative` (honest comparison tables)

### 5.2 Complete the Browser-Switching Promise (Close Top PRD Gaps)
- **One-click "Bring my tabs here" (PRD R-2.2):** Open another device's tabs in the current browser as **lazy/discarded tabs** (`chrome.tabs.create({ url, active: false })` + discard where supported) so switching from work Chrome to home Firefox takes one click without blowing up RAM.
- **Unarchive / Restore archived tabs (PRD R-1.3):** Let users move archived tabs back to active or open them in one click.
- **Device Management UI (PRD R-1.5):** Surface `devices.retired_at` in Settings so users can rename or retire old/ghost browsers cleanly.

### 5.3 Built-In Viral Loop: Shareable Tab Collections ("Starter Packs")
- Allow users to publish any selected set of tabs (or a saved snapshot) as a clean, read-only public URL: `https://<domain>/s/<slug>`.
- Each public page shows the collection title, optional Markdown note, clean favicon + domain list, a **"Open all tabs"** button, and a subtle footer CTA: *"Synced & shared with TabSync — Sync your tabs across Chrome & Firefox for free."*
- **Seed 5–10 high-value public collections** yourself before launch (e.g., *"Frontend Performance Toolkit 2026"*, *"Indie Browser Extension Launch Checklist"*, *"Switching from Chrome to Firefox Starter Pack"*) to drive initial SEO + social shares.

### 5.4 Free Client-Side Web Utilities (Zero-Signup Top-of-Funnel)
Host 1–2 free, no-login tools on your domain that rank for high-pain queries and convert directly into extension installs:
- **Session Buddy / OneTab JSON Backup Viewer & Cleaner** (drag-and-drop a backup file, search/dedupe links, export clean HTML — with a soft CTA *"Never manually back up tabs again — sync automatically with TabSync"*).

---

## 6. Phase 3 — Multi-Wave Launch & Distribution Playbook (Weeks 5–6+)

### Wave 1 — Evergreen Directories (Compounding Long-Tail Traffic)
- **AlternativeTo:** Create a rich profile and explicitly tag TabSync as an alternative to **Toby**, **OneTab**, **Session Buddy**, **Workona**, and **Tabox**.
- **DevHunt** & **BetaList:** Submit with crisp cross-browser positioning and demo GIF.

### Wave 2 — Developer & Privacy Communities
- **Hacker News (`Show HN`):**
  - *Title:* `Show HN: TabSync – Cross-browser tab & note sync (Chrome, Firefox, Edge, Web)` (plain, zero hype).
  - *Prerequisite:* Provide either a **no-signup interactive demo / local-only mode** or an **open-source extension repo** (HN heavily rewards inspectable extension code).
  - *First maker comment:* Explain the architecture (MV3 coalescing outbox, startup reconciliation, zero `<all_urls>` host permissions, ephemeral on-click bookmarks/history permissions, 100% local history export) and ask for technical feedback.
- **Reddit (Launch-friendly subs):**
  - `r/SideProject`: Founder story — why you built a two-part extension + web app to bridge Chrome and Firefox without Toby's 60-tab paywall or Session Buddy's local-only fragility.
  - `r/chrome_extensions` & `r/browserextensions`: Technical deep-dive on MV3 outbox reliability + ephemeral optional permissions; invite critique.

### Wave 3 — Organic Pain-Point Capture, Video & Creators
- **Reddit (Strict anti-spam subs — comments only, NEVER self-promo launch posts):**
  - Monitor `r/firefox`, `r/browsers`, `r/chrome`, `r/ProductivityApps` for recurring threads (*"Toby 60 tab limit alternatives?"*, *"Session Buddy lost all my tabs"*, *"How to sync tabs between Chrome and Firefox?"*). Reply helpfully with full disclosure (*"I built TabSync for this exact use case..."*). Avoid self-promotion in `r/productivity`.
- **Short-form Search & Social Video (YouTube Shorts / X):**
  - 30–60s demos targeting exact search intent:
    1. *"How to sync tabs between Chrome and Firefox in 30 seconds"*
    2. *"How to migrate from Toby's 60-tab paywall (1-click import)"*
    3. *"How to access your desktop Chrome/Firefox tabs on iPhone/Android"*
- **Micro-Creators & Newsletters:**
  - Pitch 10–15 mid/micro YouTube productivity & browser-setup creators (*"Best Chrome/Firefox Extensions"*, *"Leaving Arc"*) with a 2-sentence pitch + 30s GIF.
  - Submit crisp problem/solution pitches to developer & indie newsletters (**Console.dev**, **TLDR**, **Bytes / This Week in React** if highlighting the MV3/React architecture).

### Wave 4 — Product Hunt Launch (Once Social Proof Exists)
- **Trigger:** Wait until you have **50–100+ active users**, fresh CWS/AMO ratings, and a polished 30-second video showing Chrome → Firefox → Phone live sync.
- **Positioning:** Frame as a *cross-device browsing companion* (not "just another Chrome extension").
- **Execution:** Consider a Friday/weekend launch for a lower Top-5 bar; share with your early user cohort (from Waves 1–3) for genuine feedback in the first 6 hours PT; avoid upvote rings.

---

## 7. Metrics, Instrumentation & Capacity Guardrails

### 7.1 Funnel Instrumentation (Privacy-Friendly)
Add **Plausible** or **PostHog** (cookieless / minimal PII; disclose in `/privacy`) tracking the core funnel:
1. `landing_view` → `store_cta_click` (by browser: Chrome vs Firefox)
2. `extension_installed` → `signup_completed` (watch for drop-off here!)
3. `first_sync_success` (Device #1 synced ≥1 tab)
4. `second_browser_connected` (**Aha moment:** ≥2 distinct devices/browsers active on one account)
5. `import_completed` (by source: Toby / OneTab / Session Buddy)
6. `collection_shared` → `shared_page_cta_click` (viral K-factor)
7. `review_prompt_shown` → `review_prompt_clicked`

### 7.2 North Star Metric & 30/60/90-Day Targets
- **North Star Metric:** **Weekly Active Cross-Browser Syncers (WACS)** — users with ≥2 connected devices/browsers syncing tabs in the last 7 days.
- **Day 30 (Post Phase 0 + Phase 1):** Broken sign-up fixed, `<all_urls>` removed, landing page + custom domain live, CWS & AMO refreshed, **100+ installs**, **≥5 fresh 5★ reviews**, Day-1 retention >40%.
- **Day 60 (Post Phase 2 + Waves 1–2):** Importers + switching pages + shareable collections live, Show HN & AlternativeTo launched, **500–1,000+ installs**, **150+ WACS**.
- **Day 90 (Post Waves 3–4):** Product Hunt + creator demos live, **2,000+ installs**, **400+ WACS**, organic CWS/AMO + SEO driving >50% of new installs.

### 7.3 Supabase Capacity & Future Monetization
- **Monitor DB size proactively:** Migration `20261023_free_tier_cleanup.sql` noted the DB had already reached ~253 MB / 500 MB on Supabase Free. Before scaling past 500+ active users, verify actual production DB size and budget for Supabase Pro ($25/mo) so growth doesn't hit a hard storage wall.
- **Monetization principle (learn from Toby's backlash):** Keep **core cross-browser tab sync generous and free** (never impose a 60-tab wall). Monetize power/storage features later via an optional, transparent Pro tier ($2.99–$3.99/mo or $25–$29/yr): unlimited archive history (>90 days), automated scheduled bookmark snapshots, full-text page search, custom-slug public collections, or end-to-end encryption.

---

## 8. Prioritized Execution Backlog & Owner Decisions

### Decisions Needed Before Starting
1. **Brand Name:** Keep **`TabSync`** (with strong subtitle + custom domain) or rebrand to a unique, uncollided name before updating store listings and buying a domain?
2. **Domain:** Which custom domain will host `tab-sync-client` (replacing `tab-sync-b16b4.web.app`)?
3. **Open Source / Trust Anchor:** Are you open to making `tab-sync-extension` public on GitHub (huge trust boost for Show HN, Reddit, and Firefox AMO Recommended)?
4. **Auth Providers:** Should we enable Google OAuth (and/or GitHub OAuth) in Supabase Auth during Phase 0/1?

### Quick-Reference Execution Checklist
- [ ] **P0 (`tab-sync-extension` + `tab-sync-client`):** Fix `signUp()` session/confirmation flow & `checkTokenExpired()` in both repos
- [ ] **P0 (`tab-sync-extension`):** Remove `host_permissions` (`<all_urls>`), dead `"Hello world"` content script, broad `web_accessible_resources`, `"WebDEV"` author; commit Firefox v3.4 manifest
- [ ] **P0 (`tab-sync-extension` + `tab-sync-client`):** Friendly default device naming, web `favicon_hash` resolution, fix Realtime channel collision, fix `/share` & `"Accross"` typo
- [ ] **P0 (`tab-sync-client`):** Build `/` landing page (move login to `/login`), `/privacy`, `/terms`, real full `deleteAccount()`, OG/SEO tags, custom domain, link from `nhanquach.site`
- [ ] **P1 (Stores):** Refresh CWS & AMO titles, descriptions, 5-slide screenshots, CWS promo tiles; add post-aha review prompt & OAuth
- [ ] **P2 (PLG):** Ship Toby/OneTab/Session Buddy importers + 1-click tab export + `/migrate/*` SEO pages + 1-click lazy *"Bring my tabs here"* + shareable `/s/<slug>` collections
- [ ] **P3 (Distribution):** AlternativeTo → Show HN / `r/SideProject` → Organic Reddit/YouTube/X → Product Hunt
