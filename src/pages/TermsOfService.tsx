import React from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

import { ROUTES } from "../routes";
import Backdrop from "../components/Backdrop";
import LogoWithTabSync from "../components/LogoWithTabSync";
import { Button } from "@/components/ui/button";

const TermsOfService: React.FC = () => {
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
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Terms of Service</h1>
            <p className="text-xs text-muted-foreground">Last updated: November 30, 2026</p>
          </header>

          <section className="space-y-3 text-sm leading-relaxed text-muted-foreground">
            <h2 className="text-base font-semibold text-foreground">1. Service Overview</h2>
            <p>
              TabSync provides a free browser extension and companion web application for syncing open tabs, archived tabs, optional bookmark backups, and browser-scoped notes across your personal browsers and devices. By creating an account or using TabSync, you agree to these terms.
            </p>
          </section>

          <section className="space-y-3 text-sm leading-relaxed text-muted-foreground">
            <h2 className="text-base font-semibold text-foreground">2. Acceptable Use</h2>
            <p>You agree to use TabSync only for lawful personal or professional tab management and not to:</p>
            <ul className="list-disc space-y-1.5 pl-5">
              <li>Abuse, overload, or attempt to disrupt the sync service or APIs.</li>
              <li>Attempt to access another user&apos;s account or synced data.</li>
              <li>Use automated scraping or bulk storage outside normal browser usage.</li>
            </ul>
          </section>

          <section className="space-y-3 text-sm leading-relaxed text-muted-foreground">
            <h2 className="text-base font-semibold text-foreground">3. Retention Limits</h2>
            <p>
              To keep the free service reliable for everyone, TabSync applies automatic rolling retention limits: archived tabs older than 90 days or exceeding 2,000 items per account are automatically pruned, and open tabs from devices idle for more than 60 days are automatically removed.
            </p>
          </section>

          <section className="space-y-3 text-sm leading-relaxed text-muted-foreground">
            <h2 className="text-base font-semibold text-foreground">4. Account Deletion</h2>
            <p>
              You retain ownership of the tabs, bookmarks, and notes you sync. You may delete your account at any time from Settings, which immediately and permanently erases your account and associated data as described in our{" "}
              <Link to={ROUTES.PRIVACY} className="font-medium text-primary-ink underline-offset-4 hover:underline">
                Privacy Policy
              </Link>
              .
            </p>
          </section>

          <section className="space-y-3 text-sm leading-relaxed text-muted-foreground">
            <h2 className="text-base font-semibold text-foreground">5. Disclaimer &amp; Limitation of Liability</h2>
            <p>
              TabSync is provided &ldquo;as is&rdquo; and &ldquo;as available&rdquo; without warranties of any kind, express or implied. We do not guarantee uninterrupted availability or that synced data will never be lost. To the fullest extent permitted by law, TabSync and its maintainers shall not be liable for any indirect, incidental, or consequential damages arising from your use of the service.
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
            <Link to={ROUTES.PRIVACY} className="hover:text-foreground">
              Privacy Policy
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

export default TermsOfService;
