import React, { useEffect, useState } from "react";
import { Globe } from "lucide-react";

import { cn } from "@/lib/utils";
import { getCachedFavicon, resolveFavicon } from "@/clients/faviconResolver";

interface IFaviconProps {
  src?: string | null;
  faviconHash?: string | null;
  className?: string;
}

/** 16px favicon with hash resolution and a neutral globe fallback. */
const Favicon: React.FC<IFaviconProps> = ({ src, faviconHash, className }) => {
  const directSrc = src && !src.startsWith("chrome://") ? src : undefined;
  const [resolvedSrc, setResolvedSrc] = useState<string | undefined>(() =>
    !directSrc && faviconHash ? getCachedFavicon(faviconHash) : undefined
  );
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  useEffect(() => {
    if (directSrc || !faviconHash) {
      setResolvedSrc(undefined);
      return;
    }

    const cached = getCachedFavicon(faviconHash);
    if (cached) {
      setResolvedSrc(cached);
      return;
    }

    let cancelled = false;
    setResolvedSrc(undefined);
    resolveFavicon(faviconHash).then((data) => {
      if (!cancelled && data) {
        setResolvedSrc(data);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [directSrc, faviconHash]);

  const effectiveSrc = directSrc || resolvedSrc;

  if (!effectiveSrc || failedSrc === effectiveSrc) {
    return <Globe className={cn("h-4 w-4 shrink-0 text-muted-foreground", className)} aria-hidden />;
  }

  return (
    <img
      src={effectiveSrc}
      alt=""
      width={16}
      height={16}
      className={cn("h-4 w-4 shrink-0 rounded-sm object-contain", className)}
      onError={() => setFailedSrc(effectiveSrc)}
    />
  );
};

export default Favicon;
