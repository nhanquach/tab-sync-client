import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Archive,
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  ChevronDown,
  Command,
  HardDriveDownload,
  KeyRound,
  Layers,
  Laptop,
  Search,
  Settings,
  ShieldCheck,
  Smartphone,
  StickyNote,
  Trash2,
  X,
} from "lucide-react";

import { ROUTES } from "../routes";
import { Button } from "@/components/ui/button";
import Backdrop from "../components/Backdrop";
import LogoWithTabSync from "../components/LogoWithTabSync";
import { BROWSERS, BrowserMark } from "../components/BrowserMark";
import { DeviceChip, DevicePill } from "../components/DeviceIcon";
import { cn } from "@/lib/utils";

const CHROME_STORE_URL =
  "https://chromewebstore.google.com/detail/tabsync/bokjahifgpgcilgpmhmaammkjmhbmjbc";
const FIREFOX_STORE_URL =
  "https://addons.mozilla.org/en-US/firefox/addon/tabsync-your-tabs-everywhere/";

type PreviewTab = { title: string; domain: string; ago: string };

type PreviewDevice = {
  id: string;
  name: string;
  browser: string;
  tabs: PreviewTab[];
};

const PREVIEW_DEVICES: PreviewDevice[] = [
  {
    id: "chrome",
    name: "Work MacBook",
    browser: "Chrome",
    tabs: [
      { title: "Supabase Row Level Security Guide", domain: "supabase.com", ago: "12m" },
      { title: "PR #142 — Cross-browser sync queue", domain: "github.com", ago: "1h" },
      { title: "Q4 Architecture RFC", domain: "notion.so", ago: "3h" },
      { title: "Figma — Landing v3", domain: "figma.com", ago: "4h" },
    ],
  },
  {
    id: "firefox",
    name: "Home Desktop",
    browser: "Firefox",
    tabs: [
      { title: "MDN WebExtensions Permissions API", domain: "developer.mozilla.org", ago: "5h" },
      { title: "Tailwind CSS Glassmorphism Patterns", domain: "tailwindcss.com", ago: "1d" },
      { title: "Firefox Add-ons review queue", domain: "addons.mozilla.org", ago: "1d" },
    ],
  },
  {
    id: "edge",
    name: "Work PC",
    browser: "Edge",
    tabs: [
      { title: "Vercel deployment logs", domain: "vercel.com", ago: "20m" },
      { title: "Linear — Sync queue RFC", domain: "linear.app", ago: "2h" },
      { title: "Edge extension policies", domain: "learn.microsoft.com", ago: "6h" },
    ],
  },
  {
    id: "phone",
    name: "iPhone",
    browser: "Web app",
    tabs: [
      { title: "Stripe pricing update", domain: "stripe.com", ago: "8m" },
      { title: "Read later — CSS :has()", domain: "web.dev", ago: "9h" },
    ],
  },
];

const FIELD_TABS = PREVIEW_DEVICES.flatMap((device) =>
  device.tabs.map((tab) => ({ ...tab, device: device.name, browser: device.browser }))
);

const FIELD_ROTATIONS = [-1.2, 0.7, -0.4, 1.1, -0.8, 0.3, 1.2, -0.5, 0.9, -1, 0.4, -0.7];

// The field repeats so it can stream forever: one loop of the tab list is 18s, and each card
// starts its own copy of the loop a little later than the last.
const FIELD_STREAM = [...FIELD_TABS, ...FIELD_TABS];
const STREAM_PERIOD = 18;

const PREVIEW_VIEWS = [
  { id: "open", label: "Open tabs", icon: Layers },
  { id: "archived", label: "Archived", icon: Archive },
  { id: "notes", label: "Notes", icon: StickyNote },
  { id: "bookmarks", label: "Bookmarks", icon: Bookmark },
  { id: "settings", label: "Settings", icon: Settings },
];

const HOW_IT_WORKS = [
  {
    title: "Install the extension, sign in once",
    icon: Laptop,
    body: "Manifest V3 on Chrome, Edge, Brave and Opera, Firefox Add-ons on Firefox. It reads tab titles and URLs, nothing else, and writes them to your account.",
  },
  {
    title: "Open the same account anywhere else",
    icon: Smartphone,
    body: "Another browser, or the web app installed as a PWA on iOS and Android. Every device's tabs land in one list, grouped by the device they came from.",
  },
  {
    title: "Search all of it with ⌘K",
    icon: Command,
    body: "Open tabs on every device, archived tabs, bookmark backups, notes and app commands from one field — so you stop retracing your steps.",
  },
];

const SYNC_ROWS = [
  {
    item: "Open tabs",
    detail: "Title, URL, device, last active",
    where: "live",
    icon: Layers,
  },
  {
    item: "Archived tabs",
    detail: "Tabs closed somewhere you can't get back to",
    where: "90 days",
    icon: Archive,
  },
  {
    item: "Bookmark backups",
    detail: "Snapshots you trigger per browser",
    where: "your account",
    icon: Bookmark,
  },
  {
    item: "Notes",
    detail: "One per browser, plus app-wide notes",
    where: "your account",
    icon: StickyNote,
  },
  {
    item: "Browser history",
    detail: "Full export, run on your machine",
    where: "local file",
    icon: HardDriveDownload,
  },
];

const PRIVACY_ROWS = [
  {
    item: "Host permissions",
    detail: "No <all_urls>, no blanket access, nothing injected into your pages",
    where: "none",
    icon: ShieldCheck,
  },
  {
    item: "Optional permissions",
    detail: "Bookmarks and history, requested per job and revoked when it finishes",
    where: "per job",
    icon: KeyRound,
  },
  {
    item: "History export",
    detail: "Written to a file on your device, never uploaded",
    where: "local",
    icon: HardDriveDownload,
  },
  {
    item: "Account deletion",
    detail: "Devices, opened and archived tabs, bookmarks and notes, wiped at once",
    where: "1 click",
    icon: Trash2,
  },
];

const FAQ_ITEMS = [
  {
    question: "Which browsers and devices are supported?",
    answer:
      "Chrome, Firefox, Microsoft Edge, Opera and Brave through the Manifest V3 extension, plus any phone or tablet through the web app, installable as a PWA on iOS and Android.",
  },
  {
    question: "What are the free limits and retention policy?",
    answer:
      "Free, with no 60-tab paywall. Archived tabs follow a rolling window of 90 days or 2,000 archived tabs per user, and open tabs from devices idle for more than 60 days are cleaned up automatically.",
  },
  {
    question: "Can I export my data and take it with me?",
    answer:
      "Yes. Bookmark backups can be browsed and downloaded at any time, and browser history exports run entirely in your browser without ever uploading your history.",
  },
  {
    question: "How is TabSync different from native Chrome or Firefox Sync?",
    answer:
      "Native sync keeps you inside one vendor. TabSync crosses browser engines — Chrome at work, Firefox at home, the PWA on your phone — with one ⌘K search, archived tab history, bookmark snapshots and per-browser notes.",
  },
];

const SUPPORTED = "Chrome · Edge · Brave · Opera · Firefox · iOS · Android";

const highlightMatch = (text: string, query: string): React.ReactNode => {
  if (!query) return text;
  const index = text.toLowerCase().indexOf(query);
  if (index === -1) return text;

  return (
    <>
      {text.slice(0, index)}
      <mark className="rounded-sm bg-primary px-0.5 text-primary-foreground">
        {text.slice(index, index + query.length)}
      </mark>
      {text.slice(index + query.length)}
    </>
  );
};

/** Neutral icon tile: same 28px shape as .icon-tile, without the per-item hue. */
const IconTile: React.FC<{ icon: React.ElementType; className?: string }> = ({ icon: Icon, className }) => (
  <span
    className={cn(
      "inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-accent text-muted-foreground",
      className
    )}
    aria-hidden
  >
    <Icon className="h-4 w-4" />
  </span>
);

const Landing: React.FC = () => {
  const isFirefox = useMemo(
    () => typeof navigator !== "undefined" && /firefox/i.test(navigator.userAgent),
    []
  );

  const primaryStore = isFirefox
    ? { label: "Add to Firefox", href: FIREFOX_STORE_URL, otherLabel: "Chrome, Edge, Brave & Opera", otherHref: CHROME_STORE_URL }
    : { label: "Add to Chrome", href: CHROME_STORE_URL, otherLabel: "Firefox Add-ons", otherHref: FIREFOX_STORE_URL };

  const [previewQuery, setPreviewQuery] = useState("");
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const normalizedQuery = previewQuery.trim().toLowerCase();

  const filteredDevices = useMemo(() => {
    if (!normalizedQuery) return PREVIEW_DEVICES;
    return PREVIEW_DEVICES.map((device) => ({
      ...device,
      tabs: device.tabs.filter(
        (tab) =>
          tab.title.toLowerCase().includes(normalizedQuery) ||
          tab.domain.toLowerCase().includes(normalizedQuery) ||
          device.name.toLowerCase().includes(normalizedQuery)
      ),
    })).filter((device) => device.tabs.length > 0);
  }, [normalizedQuery]);

  const tabTotal = filteredDevices.reduce((sum, device) => sum + device.tabs.length, 0);

  return (
    <div className="relative isolate min-h-screen text-foreground">
      <Backdrop />

      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-card focus:px-3 focus:py-2 focus:text-sm"
      >
        Skip to content
      </a>

      <header className="sticky top-0 z-40 px-4 py-3 sm:px-6">
        <div className="relative mx-auto flex h-10 max-w-6xl items-center justify-between gap-2">
          <Link
            to={ROUTES.LANDING}
            className="glass inline-flex h-10 shrink-0 items-center rounded-full px-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:px-3"
            aria-label="TabSync home"
          >
            <LogoWithTabSync className="text-[13px]" markClassName="h-6 w-6 rounded-lg" />
          </Link>

          <nav
            aria-label="Primary"
            className="glass-bar absolute left-1/2 flex h-10 -translate-x-1/2 items-center gap-0.5 rounded-full px-1.5"
          >
            {[
              { href: "#how", label: "How it works" },
              { href: "#syncs", label: "What syncs" },
              { href: "#privacy", label: "Privacy" },
              { href: "#faq", label: "FAQ" },
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="hidden whitespace-nowrap rounded-full px-3 text-xs text-muted-foreground transition-colors hover:bg-accent/70 hover:text-foreground md:inline-block"
              >
                {item.label}
              </a>
            ))}
            <Button size="sm" asChild className="h-8 rounded-full px-3.5 text-xs">
              <Link to={ROUTES.SIGN_UP}>Get started</Link>
            </Button>
          </nav>

          <Link
            to={ROUTES.SIGN_IN}
            className="glass inline-flex h-10 shrink-0 items-center rounded-full px-3.5 text-xs text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Sign in
          </Link>
        </div>
      </header>

      <main id="main">
        {/* Hero — the tab field */}
        <section className="relative isolate overflow-hidden">
          <div aria-hidden className="pointer-events-none absolute inset-0 select-none">
            <div className="absolute -top-16 left-1/2 w-[140%] -translate-x-1/2 columns-2 gap-3 px-4 opacity-70 sm:w-[1100px] sm:columns-3 sm:opacity-80 sm:px-6 lg:w-[1500px] lg:columns-4">
              {FIELD_STREAM.map((tab, index) => (
                <div
                  key={`${index}-${tab.device}-${tab.title}`}
                  className="stream-loop mb-3 break-inside-avoid"
                  style={{
                    animationDelay: `-${
                      index * (STREAM_PERIOD / FIELD_STREAM.length) + (index % 3) * 0.4
                    }s`,
                  }}
                >
                  <div
                    style={{
                      transform: `rotate(${FIELD_ROTATIONS[index % FIELD_ROTATIONS.length]}deg)`,
                    }}
                  >
                    <div
                      className="tab-drift rounded-xl border border-border bg-card p-3 shadow-[0_1px_2px_hsl(var(--shadow-color)/0.06)]"
                      style={{
                        animationDuration: `${7 + (index % 4)}s`,
                        animationDelay: `${(index % 5) * -1.4}s`,
                      }}
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-primary-ink/60" />
                        <span className="min-w-0 flex-1 truncate text-[11px] text-muted-foreground">
                          {tab.domain}
                        </span>
                        <span className="shrink-0 text-[10px] text-muted-foreground">
                          {tab.ago}
                        </span>
                      </div>
                      <p className="mt-1.5 line-clamp-2 text-xs font-medium leading-snug text-foreground/80">
                        {tab.title}
                      </p>
                      <div className="mt-2 flex items-center justify-between gap-2 text-[10px] text-muted-foreground/80">
                        <span className="truncate">{tab.device}</span>
                        <span className="shrink-0">{tab.browser}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div
              className="absolute inset-0"
              style={{
                background:
                  "radial-gradient(120% 90% at 20% 36%, hsl(var(--background)) 24%, transparent 74%)",
              }}
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(180deg, transparent 48%, hsl(var(--background)) 96%)",
              }}
            />
          </div>

          <div className="relative mx-auto max-w-6xl px-4 pb-20 pt-16 sm:px-6 md:pb-28 md:pt-24">
            <div className="max-w-3xl">
              <p
                className="rise-in text-[11px] font-semibold uppercase tracking-wide text-primary-ink"
                style={{ animationDelay: "40ms" }}
              >
                Cross-browser tab sync
              </p>
              <h1
                className="rise-in mt-3 text-balance text-[clamp(2.3rem,5.4vw,4.2rem)] font-semibold leading-[0.98] tracking-[-0.04em]"
                style={{ animationDelay: "120ms" }}
              >
                Every tab you have open, on every browser, in one place.
              </h1>
              <p
                className="rise-in mt-5 max-w-[46ch] text-sm leading-relaxed text-muted-foreground sm:text-base"
                style={{ animationDelay: "220ms" }}
              >
                Chrome, Firefox, Edge, Brave, Opera and your phone read the same list. One ⌘K
                search over every open tab, archived tab and note.
              </p>

              <div
                className="rise-in mt-7 flex flex-wrap gap-2"
                style={{ animationDelay: "300ms" }}
              >
                <Button asChild className="h-10 gap-2 px-4">
                  <a href={primaryStore.href} target="_blank" rel="noopener noreferrer">
                    {primaryStore.label}
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                  </a>
                </Button>
                <Button variant="outline" asChild className="h-10 gap-2 px-4">
                  <Link to={ROUTES.SIGN_IN}>
                    Open the web app
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                  </Link>
                </Button>
              </div>

              <div
                className="rise-in mt-5 flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-muted-foreground"
                style={{ animationDelay: "380ms" }}
              >
                <span className="inline-flex items-center gap-1.5">
                  {BROWSERS.map((browser) => (
                    <span
                      key={browser.id}
                      title={browser.label}
                      className="glass inline-flex h-6 w-6 items-center justify-center rounded-[7px]"
                    >
                      <BrowserMark browser={browser} className="h-3.5 w-3.5" />
                    </span>
                  ))}
                </span>
                <span>plus iOS and Android</span>
                <span aria-hidden>·</span>
                <span>Free, no 60-tab paywall</span>
              </div>

              <p className="rise-in mt-3 text-xs text-muted-foreground" style={{ animationDelay: "440ms" }}>
                <a
                  href={primaryStore.otherHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-primary-ink underline-offset-4 transition-colors hover:underline"
                >
                  Also on {primaryStore.otherLabel}
                </a>
                .
              </p>
            </div>
          </div>
        </section>

        {/* The app, at landing scale */}
        <section className="mx-auto max-w-6xl px-4 pb-10 pt-6 sm:px-6 md:pt-10">
          <div className="grid gap-6 md:grid-cols-12 md:items-end">
            <div className="md:col-span-7">
              <p className="section-label">The app</p>
              <h2 className="mt-2 text-balance text-2xl font-semibold leading-tight tracking-[-0.025em] sm:text-3xl">
                One search field for every tab you own.
              </h2>
            </div>
            <p className="max-w-[42ch] text-sm leading-relaxed text-muted-foreground md:col-span-5">
              The web app reads what the extension writes. Type below to filter by tab, domain or
              device.
            </p>
          </div>

          <div className="glass-strong mt-6 overflow-hidden rounded-2xl">
            <div className="grid lg:grid-cols-[216px_minmax(0,1fr)]">
              {/* Sidebar, same language as Home */}
              <aside className="border-b border-border p-3 lg:border-b-0 lg:border-r">
                <div className="hidden items-center justify-between px-1 pb-3 lg:flex">
                  <LogoWithTabSync className="text-sm" markClassName="h-6 w-6 rounded-[7px]" />
                  <span className="kbd" aria-hidden>⌘K</span>
                </div>

                <div className="hidden space-y-0.5 lg:block">
                  {PREVIEW_VIEWS.map((view, index) => {
                    const Icon = view.icon;
                    const active = index === 0;
                    return (
                      <div key={view.id} className={cn("nav-item", active && "nav-item-active")}>
                        <Icon className="h-4 w-4 shrink-0" aria-hidden />
                        <span className="min-w-0 flex-1 truncate">{view.label}</span>
                        {active && (
                          <span className="rounded-md bg-primary px-1.5 py-0.5 text-[11px] font-semibold tabular-nums text-primary-foreground">
                            {tabTotal}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>

                <p className="section-label px-1 lg:mt-4">Devices</p>
                <div className="mt-1 space-y-0.5">
                  {PREVIEW_DEVICES.map((device) => {
                    const dim = normalizedQuery !== "" && !filteredDevices.some((d) => d.id === device.id);
                    return (
                      <div
                        key={device.id}
                        className={cn("row h-8 text-xs transition-opacity", dim && "opacity-40")}
                      >
                        <DeviceChip name={device.name} size="sm" />
                        <span className="min-w-0 flex-1 truncate">{device.name}</span>
                        <DevicePill name={device.name}>
                          {filteredDevices.find((d) => d.id === device.id)?.tabs.length ?? 0}
                        </DevicePill>
                      </div>
                    );
                  })}
                </div>
              </aside>

              {/* Tabs view */}
              <div className="min-w-0 p-3 sm:p-4">
                <div className="flex items-center gap-2">
                  <div className="focus-ring flex h-9 min-w-0 flex-1 items-center gap-2 rounded-lg border border-border bg-card/80 px-2.5">
                    <Search className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
                    <input
                      type="text"
                      value={previewQuery}
                      onChange={(event) => setPreviewQuery(event.target.value)}
                      placeholder="Search tabs, domains and notes"
                      aria-label="Filter preview tabs and notes"
                      className="min-w-0 flex-1 bg-transparent text-xs text-foreground placeholder:text-muted-foreground focus:outline-none"
                    />
                    {previewQuery ? (
                      <button
                        type="button"
                        onClick={() => setPreviewQuery("")}
                        aria-label="Clear preview search"
                        className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded text-muted-foreground transition-colors hover:text-foreground"
                      >
                        <X className="h-3.5 w-3.5" aria-hidden />
                      </button>
                    ) : null}
                  </div>
                  <span className="hidden shrink-0 items-center gap-1.5 text-[11px] text-muted-foreground sm:inline-flex">
                    <span className="h-1.5 w-1.5 rounded-full bg-primary-ink" aria-hidden />
                    synced just now
                  </span>
                </div>

                {filteredDevices.length === 0 ? (
                  <div className="mt-3 rounded-xl border border-dashed border-border px-4 py-10 text-center">
                    <p className="text-xs text-muted-foreground">
                      Nothing matches &ldquo;{previewQuery}&rdquo;.
                    </p>
                    <button
                      type="button"
                      onClick={() => setPreviewQuery("")}
                      className="mt-2 text-xs font-medium text-primary-ink underline-offset-4 hover:underline"
                    >
                      Clear search
                    </button>
                  </div>
                ) : (
                  filteredDevices.map((device) => (
                    <div key={device.id} className="mt-4">
                      <div className="mb-2 flex items-center gap-2 px-0.5">
                        <DeviceChip name={device.name} />
                        <span className="min-w-0 flex-1 truncate text-xs font-semibold">
                          {highlightMatch(device.name, normalizedQuery)}
                        </span>
                        <span className="shrink-0 text-[11px] text-muted-foreground">
                          {device.browser}
                        </span>
                        <DevicePill name={device.name}>{device.tabs.length}</DevicePill>
                      </div>

                      <div className="grid gap-2 sm:grid-cols-2">
                        {device.tabs.map((tab) => (
                          <div
                            key={tab.title}
                            className="glass flex min-w-0 flex-col gap-1.5 rounded-xl p-3 transition-colors hover:bg-accent/60"
                          >
                            <div className="flex min-w-0 items-center gap-2">
                              <span
                                className="h-1.5 w-1.5 shrink-0 rounded-full bg-primary-ink/70"
                                aria-hidden
                              />
                              <span className="min-w-0 flex-1 truncate text-xs text-muted-foreground">
                                {highlightMatch(tab.domain, normalizedQuery)}
                              </span>
                              <span className="shrink-0 text-[11px] text-muted-foreground">
                                {tab.ago}
                              </span>
                            </div>
                            <p className="line-clamp-2 min-w-0 text-sm font-medium leading-snug">
                              {highlightMatch(tab.title, normalizedQuery)}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          <div className="mt-3 flex flex-col gap-1 text-[11px] text-muted-foreground sm:flex-row sm:items-baseline sm:justify-between">
            <p>The web app, reading the same data the extension writes. Type above to filter.</p>
            <p className="shrink-0">{SUPPORTED}</p>
          </div>
        </section>

        {/* How it works */}
        <section id="how" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-12 sm:px-6 md:py-16">
          <div className="grid gap-8 md:grid-cols-12 md:gap-10">
            <div className="md:col-span-4">
              <h2 className="text-balance text-2xl font-semibold leading-tight tracking-[-0.02em] sm:text-3xl">
                How it works
              </h2>
              <p className="mt-3 max-w-[34ch] text-sm leading-relaxed text-muted-foreground">
                Three steps, once per device. After that you stop thinking about tabs.
              </p>
            </div>

            <div className="settings-group md:col-span-8">
              {HOW_IT_WORKS.map((item) => (
                <div key={item.title} className="settings-row items-start gap-3 py-3.5">
                  <IconTile icon={item.icon} className="mt-0.5" />
                  <div className="min-w-0">
                    <h3 className="text-sm font-medium">{item.title}</h3>
                    <p className="mt-0.5 max-w-[58ch] text-xs leading-relaxed text-muted-foreground">
                      {item.body}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* What syncs */}
        <section id="syncs" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-12 sm:px-6 md:py-16">
          <div className="grid gap-8 md:grid-cols-12 md:gap-10">
            <div className="md:col-span-4">
              <h2 className="text-balance text-2xl font-semibold leading-tight tracking-[-0.02em] sm:text-3xl">
                What syncs, and where it lives
              </h2>
              <p className="mt-3 max-w-[34ch] text-sm leading-relaxed text-muted-foreground">
                Five things cross devices. Cookies, passwords and page contents never leave the
                browser that owns them.
              </p>
            </div>

            <div className="settings-group md:col-span-8">
              {SYNC_ROWS.map((row) => (
                <div key={row.item} className="settings-row gap-3">
                  <IconTile icon={row.icon} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm">{row.item}</p>
                    <p className="truncate text-xs text-muted-foreground">{row.detail}</p>
                  </div>
                  <span className="shrink-0 text-[11px] text-muted-foreground">{row.where}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Privacy */}
        <section id="privacy" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-12 sm:px-6 md:py-16">
          <div className="grid gap-8 md:grid-cols-12 md:gap-10">
            <div className="md:col-span-4">
              <h2 className="text-balance text-2xl font-semibold leading-tight tracking-[-0.02em] sm:text-3xl">
                Permissions, spelled out
              </h2>
              <p className="mt-3 max-w-[34ch] text-sm leading-relaxed text-muted-foreground">
                Tab sync needs less access than a password manager. Here is the whole list.
              </p>
              <Button variant="outline" size="sm" asChild className="mt-5 gap-2">
                <Link to={ROUTES.PRIVACY}>
                  Read the Privacy Policy
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                </Link>
              </Button>
            </div>

            <div className="settings-group md:col-span-8">
              {PRIVACY_ROWS.map((row) => (
                <div key={row.item} className="settings-row items-start gap-3 py-3">
                  <IconTile icon={row.icon} className="mt-0.5" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm">{row.item}</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                      {row.detail}
                    </p>
                  </div>
                  <span className="shrink-0 pt-1 text-[11px] font-medium text-primary-ink">
                    {row.where}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-12 sm:px-6 md:py-16">
          <div className="grid gap-8 md:grid-cols-12 md:gap-10">
            <div className="md:col-span-4">
              <h2 className="text-2xl font-semibold leading-tight tracking-[-0.02em] sm:text-3xl">FAQ</h2>
              <p className="mt-3 max-w-[34ch] text-sm leading-relaxed text-muted-foreground">
                Still curious? The{" "}
                <Link
                  to={ROUTES.PRIVACY}
                  className="font-medium text-primary-ink underline-offset-4 hover:underline"
                >
                  Privacy Policy
                </Link>{" "}
                and{" "}
                <Link
                  to={ROUTES.TERMS}
                  className="font-medium text-primary-ink underline-offset-4 hover:underline"
                >
                  Terms
                </Link>{" "}
                cover the rest.
              </p>
            </div>

            <div className="settings-group md:col-span-8">
              {FAQ_ITEMS.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={item.question}>
                    <h3>
                      <button
                        type="button"
                        onClick={() => setOpenFaq(isOpen ? null : idx)}
                        aria-expanded={isOpen}
                        aria-controls={`faq-answer-${idx}`}
                        className="flex w-full items-center justify-between gap-4 px-3 py-3.5 text-left text-sm font-medium transition-colors hover:bg-accent/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <span className="min-w-0">{item.question}</span>
                        <ChevronDown
                          className={cn(
                            "h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200",
                            isOpen && "rotate-180 text-primary-ink"
                          )}
                          aria-hidden
                        />
                      </button>
                    </h3>
                    {isOpen && (
                      <p
                        id={`faq-answer-${idx}`}
                        className="animate-in fade-in slide-in-from-top-1 max-w-[64ch] px-3 pb-4 text-xs leading-relaxed text-muted-foreground duration-200"
                      >
                        {item.answer}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6 md:pb-20">
          <div className="glass-strong rounded-2xl p-6 sm:p-9">
            <div className="grid items-end gap-7 md:grid-cols-12">
              <div className="md:col-span-7">
                <h2 className="text-balance text-2xl font-semibold leading-tight tracking-[-0.025em] sm:text-[2rem]">
                  Stop emailing links to yourself.
                </h2>
                <p className="mt-2.5 max-w-[46ch] text-sm leading-relaxed text-muted-foreground">
                  Install TabSync on your browsers and pick up where you left off, in one search.
                </p>
              </div>
              <div className="flex flex-col gap-2 sm:flex-row md:col-span-5 md:justify-end">
                <Button asChild className="h-10 gap-2 px-4">
                  <a href={primaryStore.href} target="_blank" rel="noopener noreferrer">
                    {primaryStore.label}
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                  </a>
                </Button>
                <Button variant="outline" asChild className="h-10 gap-2 px-4">
                  <Link to={ROUTES.SIGN_IN}>
                    Open the web app
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="glass-bar glass-bar-bottom">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
          <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
            <div className="max-w-xs">
              <LogoWithTabSync />
              <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
                Cross-browser tab sync, built on minimal permissions. Manifest V3 extension and a
                web app.
              </p>
            </div>

            <nav aria-label="Footer" className="grid grid-cols-2 gap-x-10 gap-y-6 text-xs sm:grid-cols-3">
              <div className="flex flex-col items-start gap-2">
                <p className="font-semibold text-foreground">Product</p>
                <a href="#how" className="text-muted-foreground transition-colors hover:text-primary-ink">
                  How it works
                </a>
                <a href="#syncs" className="text-muted-foreground transition-colors hover:text-primary-ink">
                  What syncs
                </a>
                <a href="#privacy" className="text-muted-foreground transition-colors hover:text-primary-ink">
                  Privacy
                </a>
                <a href="#faq" className="text-muted-foreground transition-colors hover:text-primary-ink">
                  FAQ
                </a>
              </div>
              <div className="flex flex-col items-start gap-2">
                <p className="font-semibold text-foreground">Install</p>
                <a
                  href={CHROME_STORE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-muted-foreground transition-colors hover:text-primary-ink"
                >
                  Chrome Web Store
                </a>
                <a
                  href={FIREFOX_STORE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-muted-foreground transition-colors hover:text-primary-ink"
                >
                  Firefox Add-ons
                </a>
                <Link to={ROUTES.SIGN_IN} className="text-muted-foreground transition-colors hover:text-primary-ink">
                  Web app
                </Link>
              </div>
              <div className="flex flex-col items-start gap-2">
                <p className="font-semibold text-foreground">Account</p>
                <Link to={ROUTES.SIGN_IN} className="text-muted-foreground transition-colors hover:text-primary-ink">
                  Sign in
                </Link>
                <Link to={ROUTES.SIGN_UP} className="text-muted-foreground transition-colors hover:text-primary-ink">
                  Sign up
                </Link>
                <Link to={ROUTES.PRIVACY} className="text-muted-foreground transition-colors hover:text-primary-ink">
                  Privacy Policy
                </Link>
                <Link to={ROUTES.TERMS} className="text-muted-foreground transition-colors hover:text-primary-ink">
                  Terms
                </Link>
              </div>
            </nav>
          </div>

          <div className="mt-8 flex flex-col gap-2 border-t border-border pt-5 text-[11px] text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
            <span>© {new Date().getFullYear()} TabSync</span>
            <span>{SUPPORTED}</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
