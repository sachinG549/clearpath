"use client";

import { useState } from "react";
import { cn } from "cn";

export function ProviderMark({
  domain,
  name,
  className,
}: {
  domain: string;
  name: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  const initials = name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  if (failed) {
    return (
      <span
        className={cn(
          "inline-flex items-center justify-center rounded-lg bg-muted font-medium text-foreground",
          className,
        )}
        aria-hidden
      >
        {initials}
      </span>
    );
  }

  return (
    // Favicons are served by Google's public favicon endpoint. next/image would need a remote allow-list for every generated domain.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=128`}
      alt=""
      width={32}
      height={32}
      className={cn("rounded-lg bg-white object-contain p-1 ring-1 ring-foreground/10", className)}
      onError={() => setFailed(true)}
    />
  );
}
