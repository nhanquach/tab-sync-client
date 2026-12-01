import React from "react";
import { Layers, Archive, Bookmark, StickyNote, Smartphone } from "lucide-react";

import { BROWSERS, BrowserMark } from "../BrowserMark";
import { DevicePill } from "../DeviceIcon";
import { useScrollProgress } from "@/hooks/useScrollProgress";
import "./sync-stage.css";

/**
 * The landing page's "how it works": one tab followed from Chrome, into the account, and out
 * to Firefox and the phone, scrubbed by scroll. `useScrollProgress` sets --p on the root and
 * sync-stage.css maps it to four beats; this file is the cast of shapes only.
 */

const [chrome, firefox, edge, brave, opera] = BROWSERS;

const CAPTIONS = [
  {
    ca: 0.02,
    cb: 0.26,
    title: "Open a tab anywhere.",
    body: "Chrome at work, Firefox at home, the phone in your pocket. The extension reads the tab list and nothing else.",
  },
  {
    ca: 0.28,
    cb: 0.52,
    title: "It lands in your account.",
    body: "Title, URL, device and last-active time. Archived tabs, bookmark snapshots and notes ride along.",
  },
  {
    ca: 0.54,
    cb: 0.79,
    title: "Every device sees it.",
    body: "The other browsers and the installed web app read the same list, grouped by the device the tab came from.",
  },
  {
    ca: 0.81,
    cb: 1.04,
    title: "Find it with ⌘K.",
    body: "One field over open tabs on every device, archived tabs, bookmarks and notes.",
  },
];

const TRAVEL = [
  { item: "Archived", icon: Archive },
  { item: "Bookmarks", icon: Bookmark },
  { item: "Notes", icon: StickyNote },
];

/** A device window: brand mark, name, and a couple of rows of tab-like text. */
const Slab: React.FC<{
  className: string;
  title: string;
  device: string;
  count: number;
  mark?: React.ReactNode;
  rows: string[];
  children?: React.ReactNode;
}> = ({ className, title, device, count, mark, rows, children }) => (
  <div className={`ss-slab ${className}`}>
    <div className="flex items-center gap-1.5 border-b border-border px-2.5 py-1.5">
      {mark}
      <span className="min-w-0 flex-1 truncate text-[11px] font-semibold">{title}</span>
      <DevicePill name={device}>{count}</DevicePill>
    </div>
    <div className="space-y-1 p-2">
      {rows.map((row, i) => (
        <div key={row} className="flex items-center gap-1.5 opacity-[0.55]">
          <span className="h-1 w-1 shrink-0 rounded-full bg-primary-ink/60" aria-hidden />
          <span className="truncate text-[10px] text-muted-foreground">{row}</span>
          {i === 0 ? <span className="ml-auto shrink-0 text-[9px] text-muted-foreground/70">12m</span> : null}
        </div>
      ))}
      {children}
    </div>
  </div>
);

/** The tab being followed: identical copy, so one shape can look like it split in two. */
const TabCard: React.FC<{ className: string }> = ({ className }) => (
  <div className={`ss-card ${className} rounded-xl border bg-card p-2`}>
    <div className="flex items-center gap-1.5">
      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-primary-ink/70" aria-hidden />
      <span className="min-w-0 flex-1 truncate text-[10px] text-muted-foreground">kayak.com</span>
      <span className="shrink-0 text-[9px] text-muted-foreground/70">12m</span>
    </div>
    <p className="mt-1 line-clamp-2 text-[11px] font-medium leading-snug">
      Flights to Lisbon — March
    </p>
  </div>
);

const SyncStage: React.FC = () => {
  const ref = useScrollProgress<HTMLDivElement>();

  return (
    <section id="how" className="scroll-mt-16 py-10 md:py-14">
      <h2 className="sr-only">How TabSync works</h2>

      <div ref={ref} className="ss-root">
        <div className="ss-pin">
          <p className="section-label hidden sm:block">How it works</p>

          {[
            ["Thai green curry, weeknight version", "-left-24 top-[18%]", "4s", "-70px"],
            ["Read later — a long piece on sleep", "-right-20 top-[30%]", "6s", "50px"],
            ["Q3 budget spreadsheet", "-left-16 bottom-[14%]", "5s", "-40px"],
            ["Standing desk, 140cm", "-right-24 bottom-[20%]", "7s", "60px"],
          ].map(([title, position, drift, parallax]) => (
            <div
              key={title}
              className={`ss-ghost tab-drift ${position}`}
              style={{ animationDuration: drift, "--gs": parallax } as React.CSSProperties}
            >
              <div className="rounded-xl border border-border bg-card p-2.5">
                <p className="line-clamp-2 text-[11px] font-medium leading-snug text-foreground/80">
                  {title}
                </p>
              </div>
            </div>
          ))}

          <div className="ss-captions">
            {CAPTIONS.map((caption) => (
              <div
                key={caption.title}
                className="ss-cap"
                style={{ "--ca": caption.ca, "--cb": caption.cb } as React.CSSProperties}
              >
                <p className="text-balance text-xl font-semibold leading-tight tracking-[-0.02em] sm:text-2xl">
                  {caption.title}
                </p>
                <p className="mx-auto mt-1.5 max-w-[40ch] text-xs leading-relaxed text-muted-foreground sm:text-sm">
                  {caption.body}
                </p>
              </div>
            ))}
          </div>

          <div className="ss-dots flex gap-1.5" aria-hidden>
            {CAPTIONS.map((caption) => (
              <span
                key={caption.title}
                className="ss-dot"
                style={{ "--ca": caption.ca, "--cb": caption.cb } as React.CSSProperties}
              />
            ))}
          </div>

          <div className="ss-persp">
            <div className="ss-world" aria-hidden>
              <div className="ss-floor" />

              {/* Two more browsers peeking from behind the source window. */}
              <Slab
                className="ss-slab ss-behind ss-behind-2"
                title="Opera"
                device="Work MacBook"
                count={2}
                mark={<BrowserMark browser={opera} className="h-3 w-3" />}
                rows={[]}
              />
              <Slab
                className="ss-slab ss-behind ss-behind-1"
                title="Brave"
                device="Work MacBook"
                count={3}
                mark={<BrowserMark browser={brave} className="h-3 w-3" />}
                rows={[]}
              />
              <Slab
                className="ss-source"
                title="Chrome"
                device="Work MacBook"
                count={4}
                mark={<BrowserMark browser={chrome} className="h-3 w-3" />}
                rows={["Standing desk, 140cm", "Q3 budget spreadsheet"]}
              />

              <div className="ss-slab ss-acct flex flex-col px-2.5 py-2">
                <div className="flex items-center gap-1.5">
                  <Layers className="h-3 w-3 text-primary-ink" aria-hidden />
                  <span className="text-[11px] font-semibold">Your account</span>
                  <span className="ml-auto inline-flex items-center gap-1 text-[9px] text-muted-foreground">
                    <span className="h-1 w-1 rounded-full bg-primary-ink" aria-hidden />
                    synced
                  </span>
                </div>
                <div className="ss-ring" />

                <div className="mt-2 flex flex-wrap gap-1">
                  {TRAVEL.map((row, i) => (
                    <span
                      key={row.item}
                      className="ss-chip inline-flex items-center gap-1 rounded-md bg-accent px-1.5 py-0.5 text-[9px] text-muted-foreground"
                      style={{ "--i": i * 0.8 } as React.CSSProperties}
                    >
                      <row.icon className="h-2.5 w-2.5" aria-hidden />
                      {row.item}
                    </span>
                  ))}
                </div>
              </div>

              <Slab
                className="ss-ff"
                title="Firefox"
                device="Home Desktop"
                count={5}
                mark={<BrowserMark browser={firefox} className="h-3 w-3" />}
                rows={["Train times to see Mum", "How to prune a fig tree"]}
              />

              <Slab
                className="ss-edge"
                title="Edge"
                device="Work PC"
                count={3}
                mark={<BrowserMark browser={edge} className="h-3 w-3" />}
                rows={["Expense claim — February"]}
              />

              <Slab
                className="ss-phone"
                title="Phone"
                device="Phone"
                count={4}
                mark={<Smartphone className="h-3 w-3 text-muted-foreground" aria-hidden />}
                rows={["Shoes for the marathon", "A long piece on sleep"]}
              />

              <svg className="ss-lines ss-lines-m" viewBox="0 0 320 460" aria-hidden>
                <path className="ss-track" d="M83 96 L83 160" />
                <path className="ss-track" d="M120 282 C120 322 50 322 44 350" />
                <path className="ss-track" d="M160 282 C160 322 250 322 250 350" />
                <path className="ss-line ss-line-1" pathLength={1} d="M83 96 L83 160" />
                <path className="ss-line ss-line-2" pathLength={1} d="M120 282 C120 322 50 322 44 350" />
                <path className="ss-line ss-line-2" pathLength={1} d="M160 282 C160 322 250 322 250 350" />
              </svg>

              <svg className="ss-lines ss-lines-d" viewBox="0 0 960 440" aria-hidden>
                <path className="ss-track" d="M266 190 L355 190" />
                <path className="ss-track" d="M605 175 C660 175 655 70 710 70" />
                <path className="ss-track" d="M605 195 C660 195 655 218 710 218" />
                <path className="ss-track" d="M605 215 C660 235 655 368 710 368" />
                <path className="ss-line ss-line-1" pathLength={1} d="M266 190 L355 190" />
                <path className="ss-line ss-line-2" pathLength={1} d="M605 175 C660 175 655 70 710 70" />
                <path className="ss-line ss-line-2" pathLength={1} d="M605 195 C660 195 655 218 710 218" />
                <path className="ss-line ss-line-2" pathLength={1} d="M605 215 C660 235 655 368 710 368" />
              </svg>

              <TabCard className="ss-card-a" />
              <TabCard className="ss-card-b" />
              <TabCard className="ss-card-c" />

              <div className="ss-palette glass-strong rounded-xl p-1.5">
                <div className="flex items-center gap-1.5 rounded-lg border border-primary-ink/40 bg-card px-2 py-1.5">
                  <span className="text-[10px] text-muted-foreground">⌘K</span>
                  <span className="text-[10px] text-muted-foreground/70">lisbon</span>
                </div>
                <div className="mt-1 space-y-0.5">
                  {[
                    ["Work MacBook", "Flights to Lisbon — March"],
                    ["Work PC", "Expense claim — February"],
                    ["Phone", "Shoes for the marathon"],
                  ].map(([device, title], i) => (
                    <div
                      key={title}
                      className={`flex items-center gap-1.5 rounded-md px-1.5 py-1 ${
                        i === 0 ? "bg-primary/30" : "ss-pal-late"
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                          i === 0 ? "bg-primary-ink" : "bg-muted-foreground/50"
                        }`}
                        aria-hidden
                      />
                      <span className="truncate text-[10px] text-muted-foreground">{device}</span>
                      <span className="ml-auto shrink-0 truncate text-[10px] font-medium">{title}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <p className="ss-late mt-1 hidden max-w-[46ch] xs:block text-center text-[11px] leading-relaxed text-muted-foreground sm:block sm:text-xs">
            Cookies, passwords and page contents never leave the browser that owns them.
          </p>

          <div className="ss-foot items-center gap-2 text-[11px] text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              {BROWSERS.map((browser) => (
                <span
                  key={browser.id}
                  title={browser.label}
                  className="glass inline-flex h-5 w-5 items-center justify-center rounded-[6px]"
                >
                  <BrowserMark browser={browser} className="h-3 w-3" />
                </span>
              ))}
            </span>
            <span>plus any phone, through the web app</span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default SyncStage;
