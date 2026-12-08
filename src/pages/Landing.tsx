import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  HardDriveDownload,
  KeyRound,
  ShieldCheck,
  Smartphone,
  Trash2,
} from "lucide-react";

import { ROUTES } from "../routes";
import { Button } from "@/components/ui/button";
import Backdrop from "../components/Backdrop";
import SyncStage from "../components/landing/SyncStage";
import { FeatureBento, FeatureStage } from "../components/landing/FeatureBento";
import LogoWithTabSync from "../components/LogoWithTabSync";
import { BROWSERS, BrowserMark } from "../components/BrowserMark";
import { deviceHue, hueStyle } from "../utils/deviceColor";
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
      { title: "Thai green curry, weeknight version", domain: "seriouseats.com", ago: "1h" },
      { title: "Flights to Lisbon — March", domain: "kayak.com", ago: "12m" },
      { title: "Q3 budget spreadsheet", domain: "docs.google.com", ago: "3h" },
      { title: "Standing desk, 140cm", domain: "ikea.com", ago: "4h" },
    ],
  },
  {
    id: "firefox",
    name: "Home Desktop",
    browser: "Firefox",
    tabs: [
      { title: "Train times to see Mum", domain: "thetrainline.com", ago: "5h" },
      { title: "How to prune a fig tree", domain: "rhs.org.uk", ago: "1d" },
      { title: "Flat-pack wardrobe, 2 doors", domain: "ikea.com", ago: "1d" },
    ],
  },
  {
    id: "edge",
    name: "Work PC",
    browser: "Edge",
    tabs: [
      { title: "Expense claim — February", domain: "expensify.com", ago: "20m" },
      { title: "Team offsite, shortlist", domain: "airbnb.com", ago: "2h" },
      { title: "Invoice template", domain: "canva.com", ago: "6h" },
    ],
  },
  {
    id: "phone",
    name: "Phone",
    browser: "Web app",
    tabs: [
      { title: "Shoes for the marathon", domain: "runnersneed.com", ago: "8m" },
      { title: "Read later — a long piece on sleep", domain: "theguardian.com", ago: "9h" },
    ],
  },
];

const FIELD_TABS = PREVIEW_DEVICES.flatMap((device) =>
  device.tabs.map((tab) => ({ ...tab, device: device.name, browser: device.browser }))
);

/** The wall's browser glyph: brand mark for the extensions, a phone for the web app. */
const WallBrowser: React.FC<{ name: string }> = ({ name }) => {
  const browser = BROWSERS.find((b) => name.startsWith(b.label.split(" ").pop() as string));
  return browser ? (
    <BrowserMark browser={browser} className="h-3 w-3" />
  ) : (
    <Smartphone className="h-3 w-3" aria-hidden />
  );
};

const FIELD_ROTATIONS = [-1.2, 0.7, -0.4, 1.1, -0.8, 0.3, 1.2, -0.5, 0.9, -1, 0.4, -0.7];

// The field repeats so it can stream forever: one loop of the tab list is 18s, and each card
// starts its own copy of the loop a little later than the last.
const FIELD_STREAM = [...FIELD_TABS, ...FIELD_TABS];
const STREAM_PERIOD = 18;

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

  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div className="relative isolate min-h-screen text-foreground">
      <Backdrop />

      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-card focus:px-3 focus:py-2 focus:text-sm"
      >
        Skip to content
      </a>

      <header className="glass-bar glass-bar-top sticky top-0 z-40">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-6 px-4 sm:px-6">
          <div className="flex items-center gap-7">
            <Link
              to={ROUTES.LANDING}
              className="inline-flex rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              aria-label="TabSync home"
            >
              <LogoWithTabSync />
            </Link>
            <nav
              aria-label="Primary"
              className="hidden items-center gap-1 text-[13px] text-muted-foreground md:flex"
            >
              {[
                { href: "#how", label: "How it works" },
                { href: "#privacy", label: "Privacy" },
                { href: "#faq", label: "FAQ" },
              ].map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="rounded-lg px-2 py-1.5 transition-colors hover:bg-accent/70 hover:text-foreground"
                >
                  {item.label}
                </a>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-1.5">
            <Button variant="ghost" size="sm" asChild>
              <Link to={ROUTES.SIGN_IN}>Sign in</Link>
            </Button>
            <Button size="sm" asChild className="px-3.5">
              <Link to={ROUTES.SIGN_UP}>Get started</Link>
            </Button>
          </div>
        </div>
      </header>

      <main id="main">
        {/* Hero — the tab field */}
        <section className="hero-scene relative isolate overflow-hidden">
          <div aria-hidden className="pointer-events-none absolute inset-0 select-none">
            <div className="hero-field absolute -top-16 left-1/2 w-[140%] -translate-x-1/2 columns-2 gap-3 px-4 opacity-70 sm:w-[1100px] sm:columns-3 sm:opacity-80 sm:px-6 lg:w-[1500px] lg:columns-4">
              {FIELD_STREAM.map((tab, index) => {
                const delay = `-${
                  index * (STREAM_PERIOD / FIELD_STREAM.length) + (index % 3) * 0.4
                }s`;
                return (
                  <div
                    key={`${index}-${tab.device}-${tab.title}`}
                    className="stream-loop mb-3 break-inside-avoid"
                    style={{ animationDelay: delay }}
                  >
                    <div
                      style={{
                        transform: `rotate(${FIELD_ROTATIONS[index % FIELD_ROTATIONS.length]}deg)`,
                      }}
                    >
                      <div
                        className="tab-drift relative rounded-xl border border-border bg-card p-3 shadow-[0_1px_2px_hsl(var(--shadow-color)/0.06)]"
                        style={{
                          animationDuration: `${7 + (index % 4)}s`,
                          animationDelay: `${(index % 5) * -1.4}s`,
                        }}
                      >
                        {/* Lights up once as the tab "arrives", then settles. */}
                        <span
                          className="stream-ping pointer-events-none absolute -inset-px rounded-xl border border-primary-ink"
                          style={{ animationDelay: delay }}
                        />
                        <div className="flex min-w-0 items-center gap-2">
                          <span
                            className="device-chip h-5 w-5 rounded-md text-[10px] font-semibold uppercase"
                            style={hueStyle(deviceHue(tab.device))}
                          >
                            {tab.domain[0]}
                          </span>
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
                        <div className="mt-2 flex items-center gap-1.5 text-[10px] text-muted-foreground/80">
                          <WallBrowser name={tab.browser} />
                          <span className="min-w-0 flex-1 truncate">{tab.device}</span>
                          <span
                            className="h-1.5 w-1.5 shrink-0 rounded-full"
                            style={{ background: `hsl(${deviceHue(tab.device)} 55% 55%)` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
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

          <div className="hero-copy relative mx-auto max-w-6xl px-4 pb-20 pt-16 sm:px-6 md:pb-28 md:pt-24">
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

        <SyncStage />

        <FeatureStage />
        <FeatureBento />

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
          <div className="cta-slab glass-strong relative rounded-2xl p-6 sm:p-9">
            <span className="cta-ring" aria-hidden>
              <span className="cta-ring-spin" />
            </span>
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
