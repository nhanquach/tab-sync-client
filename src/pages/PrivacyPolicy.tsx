import React from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

import { ROUTES } from "../routes";
import Backdrop from "../components/Backdrop";
import LogoWithTabSync from "../components/LogoWithTabSync";
import { Button } from "@/components/ui/button";

const PrivacyPolicy: React.FC = () => {
  return (
    <div className="relative isolate min-h-screen text-foreground">
      <Backdrop />

      <header className="glass-bar glass-bar-top sticky top-0 z-40">
        <div className="mx-auto flex h-14 max-w-4xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link
            to={ROUTES.LANDING}
            className="inline-flex rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <LogoWithTabSync />
          </Link>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" asChild>
              <Link to={ROUTES.LANDING} className="gap-1.5">
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
                Home
              </Link>
            </Button>
            <Button size="sm" asChild>
              <Link to={ROUTES.SIGN_IN}>Sign In</Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <article className="glass-strong space-y-8 rounded-2xl p-6 sm:p-10">
          <header className="space-y-2 border-b border-border pb-6">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-primary-ink">
              Legal &amp; Trust
            </p>
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Privacy Policy</h1>
            <p className="text-xs text-muted-foreground">Last updated: November 30, 2026</p>
          </header>

          <section className="space-y-3 text-sm leading-relaxed text-muted-foreground">
            <h2 className="text-base font-semibold text-foreground">1. What TabSync Syncs</h2>
            <p>
              When you sign in to TabSync, we store only the data required to sync your browsing workspace across your devices:
            </p>
            <ul className="list-disc space-y-1.5 pl-5">
              <li>
                <strong className="text-foreground">Open &amp; archived tabs:</strong> page titles, URLs, window/tab ordering metadata, timestamps, and deduplicated favicons.
              </li>
              <li>
                <strong className="text-foreground">Device labels:</strong> your chosen device name, browser type, OS label, and last-seen timestamp.
              </li>
              <li>
                <strong className="text-foreground">Optional bookmark snapshots:</strong> if you explicitly trigger a bookmark backup from the extension, we store your bookmark folder structure and links.
              </li>
              <li>
                <strong className="text-foreground">Browser-scoped notes:</strong> notes and optional attached links that you explicitly create.
              </li>
              <li>
                <strong className="text-foreground">Account credentials:</strong> your email address and authentication metadata managed by Supabase Auth.
              </li>
            </ul>
          </section>

          <section className="space-y-3 text-sm leading-relaxed text-muted-foreground">
            <h2 className="text-base font-semibold text-foreground">2. What TabSync Never Syncs</h2>
            <p>TabSync is designed so sensitive browser state stays strictly on your device. We never read, collect, or transmit:</p>
            <ul className="list-disc space-y-1.5 pl-5">
              <li>Cookies, session tokens, or website login credentials / passwords.</li>
              <li>Webpage contents, form inputs, screenshots, or DOM data.</li>
              <li>
                Browsing history — if you use the optional history export tool in the extension, the export runs 100% locally in your browser and is never uploaded to our servers.
              </li>
            </ul>
          </section>

          <section className="space-y-3 text-sm leading-relaxed text-muted-foreground">
            <h2 className="text-base font-semibold text-foreground">3. Ephemeral Optional Permissions</h2>
            <p>
              The TabSync extension does not request <code className="rounded bg-muted px-1 py-0.5 text-xs text-foreground">&lt;all_urls&gt;</code> website-reading host permissions. Optional browser permissions (<code className="rounded bg-muted px-1 py-0.5 text-xs text-foreground">bookmarks</code> and <code className="rounded bg-muted px-1 py-0.5 text-xs text-foreground">history</code>) are requested only when you click a backup or export button and are revoked immediately after the job completes.
            </p>
          </section>

          <section className="space-y-3 text-sm leading-relaxed text-muted-foreground">
            <h2 className="text-base font-semibold text-foreground">4. Data Retention &amp; Automatic Cleanup</h2>
            <p>To keep your workspace fast and minimize stored data, TabSync enforces automatic rolling cleanup:</p>
            <ul className="list-disc space-y-1.5 pl-5">
              <li>Archived tabs older than 90 days, or beyond the 2,000 most recent archived tabs per user, are automatically deleted.</li>
              <li>Open tabs belonging to devices that have been idle for more than 60 days are automatically cleaned up.</li>
            </ul>
          </section>

          <section className="space-y-3 text-sm leading-relaxed text-muted-foreground">
            <h2 className="text-base font-semibold text-foreground">5. Infrastructure &amp; Subprocessors</h2>
            <p>
              TabSync uses <strong className="text-foreground">Supabase</strong> (PostgreSQL with Row-Level Security and Auth) to store and isolate per-user synced data, and <strong className="text-foreground">Firebase Hosting</strong> to serve the companion web application. We do not sell your data or share it with advertisers.
            </p>
          </section>

          <section className="space-y-3 text-sm leading-relaxed text-muted-foreground">
            <h2 className="text-base font-semibold text-foreground">6. Immediate Full Account Deletion</h2>
            <p>
              You can delete your account at any time from <strong className="text-foreground">Settings → Danger zone → Delete account</strong>. Deletion is immediate and permanently removes your authentication account, registered devices, open and archived tabs, bookmark snapshots, and notes.
            </p>
          </section>
        </article>
      </main>

      <footer className="glass-bar glass-bar-bottom mt-10">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-4 px-4 py-6 text-xs text-muted-foreground sm:px-6">
          <span>TabSync</span>
          <div className="flex items-center gap-4">
            <Link to={ROUTES.LANDING} className="hover:text-foreground">
              Home
            </Link>
            <Link to={ROUTES.TERMS} className="hover:text-foreground">
              Terms of Service
            </Link>
            <Link to={ROUTES.SIGN_IN} className="hover:text-foreground">
              Sign In
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default PrivacyPolicy;
