import React from "react";
import { Link } from "react-router-dom";
import { ShieldCheck } from "lucide-react";

import { ROUTES } from "../routes";

/** Privacy reassurance, kept to one quiet line. */
const TipsFooter: React.FC = () => {
  return (
    <div className="mt-6 flex flex-col items-center gap-1.5 px-2 text-center text-xs text-muted-foreground">
      <p className="flex items-start justify-center gap-1.5">
        <ShieldCheck className="mt-px h-3.5 w-3.5 shrink-0" aria-hidden />
        <span>
          TabSync syncs your tabs, optional bookmark backups, and notes. It never syncs or stores cookies, passwords, or browsing history.
        </span>
      </p>
      <div className="flex items-center gap-3">
        <Link to={ROUTES.PRIVACY} className="underline-offset-4 hover:text-foreground hover:underline">
          Privacy
        </Link>
        <span aria-hidden>·</span>
        <Link to={ROUTES.TERMS} className="underline-offset-4 hover:text-foreground hover:underline">
          Terms
        </Link>
      </div>
    </div>
  );
};

export default TipsFooter;
