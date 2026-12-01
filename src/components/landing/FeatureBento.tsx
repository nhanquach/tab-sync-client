import React, { useEffect, useRef } from "react";
import {
  Archive,
  BarChart3,
  Bookmark,
  Check,
  Command,
  Download,
  Layers,
  Palette,
  Smartphone,
  StickyNote,
  Trash2,
} from "lucide-react";

import { useScrollProgress } from "@/hooks/useScrollProgress";
import "./landing-features.css";

/**
 * The landing page's second half, after SyncStage has shown how a tab travels.
 *   FeatureStage — a pinned app window: ⌘K search, archived tabs, notes, bookmark backups.
 *   FeatureBento — the smaller features as tiles that play once as they scroll in.
 * Both are decoration: the window is aria-hidden and the captions carry the meaning.
 */

/**
 * The install tile draws a QR-shaped mark. A real 21-module QR structure — three 7x7 finder
 * eyes, their separators, the timing row and column — so it reads as a code at 46px instead of
 * looking like dropped pixels. The payload squares are a fixed hash, not random: same mark on
 * every render, and the whole thing is one <path> rather than 441 animated <i> nodes.
 */
const QR_PATH = (() => {
  const N = 21;
  const finders: [number, number][] = [
    [0, 0],
    [N - 7, 0],
    [0, N - 7],
  ];
  const finderAt = (x: number, y: number) =>
    finders.find(([fx, fy]) => x >= fx && x < fx + 7 && y >= fy && y < fy + 7);
  const inSeparator = (x: number, y: number) =>
    !finderAt(x, y) &&
    finders.some(([fx, fy]) => x >= fx - 1 && x < fx + 8 && y >= fy - 1 && y < fy + 8);
  const darkAt = (x: number, y: number) => {
    const f = finderAt(x, y);
    if (f) {
      const lx = x - f[0];
      const ly = y - f[1];
      const ring = lx === 0 || ly === 0 || lx === 6 || ly === 6;
      const core = lx >= 2 && lx <= 4 && ly >= 2 && ly <= 4;
      return ring || core;
    }
    if (inSeparator(x, y)) return false;
    if (x === 6 || y === 6) return (x + y) % 2 === 0;
    return (x * 5 + y * 3 + x * y * 7) % 11 < 5;
  };
  let d = "";
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) if (darkAt(x, y)) d += `M${x} ${y}h1v1h-1z`;
  return d;
})();

const BEATS = [
  {
    ca: 0.02,
    cb: 0.31,
    title: "One field, everything.",
    body: "⌘K searches open tabs on every browser, archived tabs, bookmark backups and notes at once — and jumps straight to the one you meant.",
    icon: Command,
  },
  {
    ca: 0.31,
    cb: 0.56,
    title: "Closed it on the other machine?",
    body: "Archived tabs stay for 90 days, so a tab you closed at work is one search and one Restore away at home.",
    icon: Archive,
  },
  {
    ca: 0.56,
    cb: 0.81,
    title: "Notes that know their browser.",
    body: "Per-browser notes and app-wide ones, written in Markdown with a live preview, archived when the job is done.",
    icon: StickyNote,
  },
  {
    ca: 0.81,
    cb: 1.02,
    title: "Bookmarks, snapshotted.",
    body: "Back up each browser's bookmarks, browse and search every snapshot, and export the lot as an HTML file whenever you want.",
    icon: Bookmark,
  },
];

const asVars = (vars: Record<string, string | number>) => vars as React.CSSProperties;

const NAV = [
  { label: "Open tabs", count: 12, icon: Layers, beat: BEATS[0] },
  { label: "Archived", count: 34, icon: Archive, beat: BEATS[1] },
  { label: "Notes", count: 6, icon: StickyNote, beat: BEATS[2] },
  { label: "Bookmarks", count: 4, icon: Bookmark, beat: BEATS[3] },
];

const beatStyle = (index: number) => asVars({ "--ca": BEATS[index].ca, "--cb": BEATS[index].cb });

/** Each beat's pane. The carousel stacks all four in one column and slides between them. */
const PANES: { key: string; node: React.ReactNode }[] = [
  {
    key: "search",
    node: (
      <div className="fs-pane">
        <div className="space-y-1">
          {[
            "Flights to Lisbon — March",
            "Team offsite, shortlist",
            "Train times to see Mum",
            "Refund form — order 8812",
            "Sofa measurements",
            "Bike service — March",
            "House insurance renewal",
            "Lisbon — where to eat",
          ].map((title) => (
            <div key={title} className="fs-row flex items-center gap-2 opacity-40">
              <span className="h-1 w-1 rounded-full bg-primary-ink/60" />
              <span className="truncate text-[10px] text-muted-foreground">{title}</span>
            </div>
          ))}
        </div>
        <div className="fs-palette">
          <div className="flex items-center gap-1.5 rounded-md border border-primary-ink/40 px-2 py-1.5">
            <span className="text-[10px] text-muted-foreground">⌘K</span>
            <span className="text-[10px]">lisbon</span>
            <span className="ml-auto h-3 w-px bg-primary-ink" />
          </div>
          <div className="mt-1 space-y-0.5">
            {[
              ["Open tabs", "Flights to Lisbon — March", "Work MacBook"],
              ["Archived", "Lisbon — where to eat", "Home Desktop"],
              ["Notes", "Lisbon: check visas", "Phone"],
            ].map(([group, title, device], i) => (
              <div
                key={title}
                className="fs-result flex items-center gap-1.5 rounded-md px-1.5 py-1"
                style={asVars({ "--i": i * 0.7 })}
              >
                <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${i === 0 ? "bg-primary-ink" : "bg-muted-foreground/40"}`} />
                <span className="shrink-0 text-[9px] text-muted-foreground">{group}</span>
                <span className="truncate text-[10px] font-medium">{title}</span>
                <span className="ml-auto shrink-0 text-[9px] text-muted-foreground/70">{device}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    ),
  },
  {
    key: "archived",
    node: (
      <div className="fs-pane">
        <div className="flex items-baseline justify-between">
          <p className="text-[11px] font-semibold">Archived</p>
          <span className="text-[9px] text-muted-foreground">kept 90 days</span>
        </div>
        <div className="mt-2 space-y-1">
          {[
            ["Refund form — order 8812", "Work PC · 2h"],
            ["Lisbon — where to eat", "Home Desktop · 6h"],
            ["Sofa measurements", "Phone · 1d"],
            ["Bike service — March", "Work MacBook · 3d"],
            ["Train times to see Mum", "Phone · 5d"],
            ["Recycling collection days", "Home Desktop · 6d"],
            ["Passport renewal", "Phone · 1w"],
            ["Offsite: who owes what", "Work PC · 1w"],
          ].map(([title, meta], i) => (
            <div
              key={title}
              className={`fs-row flex items-center gap-2 rounded-md border border-border px-1.5 py-1 ${i === 1 ? "bg-primary/15" : ""}`}
            >
              <span className="h-1 w-1 shrink-0 rounded-full bg-primary-ink/60" />
              <span className="min-w-0 flex-1 truncate text-[10px]">{title}</span>
              <span className="hidden shrink-0 text-[9px] text-muted-foreground sm:inline">{meta}</span>
              <span className={`shrink-0 rounded px-1.5 py-0.5 text-[9px] font-semibold ${i === 1 ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}>
                Restore
              </span>
            </div>
          ))}
        </div>
      </div>
    ),
  },
  {
    key: "notes",
    node: (
      <div className="fs-pane">
        <div className="flex items-baseline justify-between">
          <p className="text-[11px] font-semibold">Notes</p>
          <span className="rounded bg-accent px-1.5 py-0.5 text-[9px] text-muted-foreground">+ New</span>
        </div>
        <div className="mt-2 space-y-1">
          {[
            "Lisbon: check visas",
            "Bike service: which parts",
            "Offsite: who owes what",
            "Standing desk: which model",
          ].map((title, i) => (
            <div key={title} className="fs-row flex items-center gap-1.5 text-[10px] text-muted-foreground">
              <span className={`h-1 w-1 rounded-full ${i === 0 ? "bg-primary-ink" : "bg-muted-foreground/40"}`} />
              <span className="truncate">{title}</span>
            </div>
          ))}
        </div>
        <div className="mt-2 rounded-md border border-primary-ink/40 bg-card p-1.5">
          <p className="text-[10px] font-semibold">Lisbon: check visas</p>
          <div className="fs-typed mt-1 space-y-0.5 text-[10px] leading-relaxed text-muted-foreground">
            <p>## Before booking</p>
            <p>- passport valid to Oct</p>
            <p>- **ETIAS** from next year</p>
            <p>- travel insurance quote</p>
            <p>- plug adapter, type F</p>
            <p>- half-day train to Sintra</p>
            <p>- book the tiles museum</p>
            <p>- print boarding passes</p>
          </div>
        </div>
      </div>
    ),
  },
  {
    key: "bookmarks",
    node: (
      <div className="fs-pane">
        <div className="flex items-baseline justify-between">
          <p className="text-[11px] font-semibold">Bookmark backups</p>
          <span className="fs-press rounded px-1.5 py-0.5 text-[9px] font-semibold text-primary-ink">Export HTML</span>
        </div>
        <div className="mt-2 space-y-1">
          {[
            ["Work MacBook", "Chrome", "312", "2h"],
            ["Home Desktop", "Firefox", "148", "1d"],
            ["Work PC", "Edge", "96", "3d"],
            ["Phone", "Safari", "41", "5d"],
            ["Old laptop", "Brave", "88", "1w"],
            ["Work MacBook", "Opera", "27", "2w"],
          ].map(([device, browser, count, ago]) => (
            <div key={`${device}-${browser}`} className="fs-row flex items-center gap-2 rounded-md border border-border px-1.5 py-1">
              <span className="h-1 w-1 shrink-0 rounded-full bg-primary-ink/60" />
              <span className="min-w-0 flex-1 truncate text-[10px]">{device}</span>
              <span className="hidden shrink-0 text-[9px] text-muted-foreground sm:inline">{browser}</span>
              <span className="shrink-0 text-[9px] tabular-nums text-muted-foreground">{count}</span>
              <span className="shrink-0 text-[9px] text-muted-foreground/70">{ago}</span>
            </div>
          ))}
        </div>
      </div>
    ),
  },
];

/** Hides the window on narrow screens and lists the beats instead (CSS, not JS). */
const Captions: React.FC = () => (
  <div className="fs-caps">
    <div className="fs-captrack">
      {BEATS.map((beat, i) => (
      <div key={beat.title} className="fs-cap lf-beat" style={beatStyle(i)}>
        <div className="flex items-center gap-2">
          <span className="icon-tile" style={asVars({ "--hue": 172 })} aria-hidden>
            <beat.icon className="h-3.5 w-3.5" />
          </span>
          <p className="text-sm font-semibold leading-tight tracking-[-0.01em] sm:text-xl lg:text-2xl">{beat.title}</p>
        </div>
        <p className="mt-2 max-w-[42ch] text-xs leading-relaxed text-muted-foreground sm:text-[15px]">
          {beat.body}
        </p>
      </div>
      ))}
    </div>
  </div>
);

const WindowMock: React.FC = () => (
  <div className="fs-window" aria-hidden>
    <div className="fs-side">
      <div className="mb-2 flex items-center justify-between px-1">
        <span className="text-[11px] font-semibold">TabSync</span>
        <span className="kbd">⌘K</span>
      </div>
      {NAV.map((row, i) => (
        <div key={row.label} className="fs-navrow lf-beat" style={beatStyle(i)}>
          <row.icon className="relative z-10 h-3 w-3 shrink-0" />
          <span className="relative z-10 min-w-0 flex-1 truncate">{row.label}</span>
          <span className="relative z-10 tabular-nums opacity-70">{row.count}</span>
        </div>
      ))}
      <p className="section-label mt-3 px-1 text-[9px]">Devices</p>
      <div className="mt-1 space-y-0.5">
        {["Work MacBook", "Home Desktop", "Phone"].map((name) => (
          <div key={name} className="flex items-center gap-1.5 px-1 text-[10px] text-muted-foreground">
            <span className="h-1 w-1 rounded-full bg-primary-ink/60" />
            <span className="truncate">{name}</span>
          </div>
        ))}
      </div>
    </div>
    <div className="fs-pane-wrap">
      <div className="fs-track">
        {PANES.map(({ key, node }) => (
          <div key={key} className="fs-slide" aria-hidden={key !== "search"}>
            {node}
          </div>
        ))}
      </div>
    </div>
  </div>
);


export const FeatureStage: React.FC = () => {
  const ref = useScrollProgress<HTMLDivElement>();

  return (
    <section id="features" className="scroll-mt-16">
      <h2 className="sr-only">What else TabSync does</h2>
      <div ref={ref} className="fs-root">
        <div className="fs-pin">
          <div className="fs-grid">
            <Captions />
            <WindowMock />
          </div>
        </div>
      </div>
    </section>
  );
};

/** Runs the tile animations once, the first time the grid is on screen. */
const useInView = <T extends HTMLElement>() => {
  const ref = useRef<T>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        el.dataset.in = "true";
        observer.disconnect();
      },
      { rootMargin: "-15% 0px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return ref;
};

const TILE_DELAY = 90;

export const FeatureBento: React.FC = () => {
  const ref = useInView<HTMLDivElement>();

  return (
    <section className="mx-auto max-w-[80rem] px-4 pb-4 pt-2 sm:px-6 lg:px-8">
      <div ref={ref} className="fb-grid">
        <div className="fb-tile fb-wide" style={asVars({ "--d": "0ms" })}>
          <div className="flex items-center gap-2">
            <BarChart3 className="h-3.5 w-3.5 text-primary-ink" aria-hidden />
            <h3 className="text-xs font-semibold">Insights</h3>
          </div>
          <p className="text-[11px] leading-relaxed text-muted-foreground">
            Where your tabs pile up, by device and by domain.
          </p>
          <div className="fb-anim mt-auto space-y-1.5">
            {[
              ["Work MacBook", "78%", 172],
              ["Home Desktop", "54%", 212],
              ["Phone", "32%", 142],
            ].map(([name, width, hue]) => (
              <div key={name as string} className="flex items-center gap-2">
                <span className="w-20 shrink-0 truncate text-[10px] text-muted-foreground">{name}</span>
                <span className="fb-bar flex-1">
                  <span
                    style={asVars({ "--w": width as string, "--hue": hue as number })}
                  />
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="fb-tile" style={asVars({ "--d": `${TILE_DELAY}ms` })}>
          <div className="flex items-center gap-2">
            <Check className="h-3.5 w-3.5 text-primary-ink" aria-hidden />
            <h3 className="text-xs font-semibold">Bulk actions</h3>
          </div>
          <p className="text-[11px] leading-relaxed text-muted-foreground">
            Select a run of tabs and act on all of them at once.
          </p>
          <div className="fb-anim mt-auto space-y-1">
            {["Flights to Lisbon", "Team offsite", "Expense claim"].map((title) => (
              <div key={title} className="fb-check">
                <span className="fb-box">
                  <Check className="h-2.5 w-2.5" aria-hidden />
                </span>
                <span className="truncate">{title}</span>
              </div>
            ))}
            <div className="fb-check pt-1 text-primary-ink">
              <Trash2 className="h-2.5 w-2.5" aria-hidden />
              <span>Close 3 tabs everywhere</span>
            </div>
          </div>
        </div>

        <div className="fb-tile" style={asVars({ "--d": `${TILE_DELAY * 2}ms` })}>
          <div className="flex items-center gap-2">
            <Smartphone className="h-3.5 w-3.5 text-primary-ink" aria-hidden />
            <h3 className="text-xs font-semibold">Open on your phone</h3>
          </div>
          <p className="text-[11px] leading-relaxed text-muted-foreground">
            Scan once and the web app opens, no store round-trip.
          </p>
          <div className="mt-auto flex items-end gap-3">
            <span className="fb-qr">
              <svg viewBox="-1 -1 23 23" width="46" height="46" aria-hidden shapeRendering="crispEdges">
                <rect x="-1" y="-1" width="23" height="23" fill="#ffffff" />
                <path d={QR_PATH} fill="#111318" />
              </svg>
            </span>
            <span className="text-[10px] text-muted-foreground">iOS · Android</span>
          </div>
        </div>

        <div className="fb-tile" style={asVars({ "--d": "0ms" })}>
          <div className="flex items-center gap-2">
            <Palette className="h-3.5 w-3.5 text-primary-ink" aria-hidden />
            <h3 className="text-xs font-semibold">Light, dark, accents</h3>
          </div>
          <p className="text-[11px] leading-relaxed text-muted-foreground">
            Follow the system or pin a mode, and pick the accent.
          </p>
          <div className="fb-anim mt-auto">
            <div className="fb-split" />
            <div className="fb-hues mt-2 flex gap-1.5">
              {[172, 212, 252, 32, 336].map((hue) => (
                <span
                  key={hue}
                  className="h-3 w-3 rounded-full"
                  style={asVars({ "--hue": hue, background: `hsl(${hue} 50% 62%)` })}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="fb-tile" style={asVars({ "--d": `${TILE_DELAY}ms` })}>
          <div className="flex items-center gap-2">
            <Download className="h-3.5 w-3.5 text-primary-ink" aria-hidden />
            <h3 className="text-xs font-semibold">Take it with you</h3>
          </div>
          <p className="text-[11px] leading-relaxed text-muted-foreground">
            Delete the account in one click, export your bookmarks first.
          </p>
          <div className="fb-anim mt-auto space-y-1 text-[10px] text-muted-foreground">
            <p className="flex items-center gap-1.5">
              <span className="h-1 w-1 rounded-full bg-primary-ink/60" />
              bookmarks.html
            </p>
            <p className="flex items-center gap-1.5">
              <span className="h-1 w-1 rounded-full bg-primary-ink/60" />
              history.csv — on your device
            </p>
          </div>
        </div>

        <div className="fb-tile fb-wide" style={asVars({ "--d": `${TILE_DELAY * 2}ms` })}>
          <div className="flex items-center gap-2">
            <Layers className="h-3.5 w-3.5 text-primary-ink" aria-hidden />
            <h3 className="text-xs font-semibold">Installs like an app</h3>
          </div>
          <p className="text-[11px] leading-relaxed text-muted-foreground">
            Add the web app to your home screen or dock and it behaves like a native one. The
            extension is Manifest V3 with no blanket host permissions.
          </p>
          <div className="fb-anim mt-auto flex flex-wrap gap-1.5">
            {["Chrome", "Edge", "Brave", "Opera", "Firefox", "iOS", "Android"].map((label) => (
              <span
                key={label}
                className="rounded-full border border-border px-2 py-0.5 text-[10px] text-muted-foreground"
              >
                {label}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
