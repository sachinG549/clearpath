"use client";

import { ArrowRightIcon, SearchIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { ProviderMark } from "@/components/provider-mark";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { CatalogEntry } from "@/data/library";
import { interpretQuery } from "@/lib/normalize";

export function AppSearch({ catalog }: { catalog: CatalogEntry[] }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const trimmed = query.trim();

  const matches = useMemo(() => {
    if (!trimmed) return [];
    const parts = trimmed.toLowerCase().split(/\s+/);
    return catalog
      .filter((entry) => {
        const haystack = [entry.appName, entry.slug, entry.website, ...entry.aliases]
          .join(" ")
          .toLowerCase();
        return parts.every((part) => haystack.includes(part));
      })
      .slice(0, 5);
  }, [catalog, trimmed]);

  function go(raw: string) {
    const value = raw.trim();
    if (!value) return;
    try {
      const interpreted = interpretQuery(value);
      if (interpreted.librarySlug) {
        router.push(`/guides/${interpreted.librarySlug}`);
        return;
      }
    } catch {
      return;
    }
    router.push(`/generate?q=${encodeURIComponent(value)}`);
  }

  return (
    <form
      className="relative"
      onSubmit={(event) => {
        event.preventDefault();
        go(query);
      }}
    >
      <label htmlFor="app-query" className="sr-only">
        App name or website
      </label>
      <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        id="app-query"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="App name or website — try Asana, Dropbox, or gmail"
        className="h-12 pr-28 pl-9 text-base md:text-base"
        autoComplete="off"
      />
      <Button type="submit" className="absolute top-1.5 right-1.5 h-9" disabled={!trimmed}>
        Look up
        <ArrowRightIcon />
      </Button>
      {trimmed ? (
        <div className="absolute z-20 mt-2 w-full overflow-hidden rounded-xl border border-border bg-popover text-sm shadow-lg">
          {matches.map((entry) => (
            <button
              key={entry.slug}
              type="button"
              className="flex w-full items-center gap-3 px-3 py-2.5 text-left hover:bg-muted"
              onClick={() => router.push(`/guides/${entry.slug}`)}
            >
              <ProviderMark domain={entry.logoDomain} name={entry.appName} className="size-7" />
              <span className="min-w-0">
                <span className="block font-medium">{entry.appName}</span>
                <span className="block truncate text-muted-foreground">In the library · {entry.approvalWait}</span>
              </span>
            </button>
          ))}
          <button
            type="submit"
            className="flex w-full items-center justify-between gap-3 border-t border-border px-3 py-2.5 text-left hover:bg-muted"
          >
            <span>
              Generate a guide for <span className="font-medium">{trimmed}</span>
            </span>
            <ArrowRightIcon className="size-4 shrink-0" />
          </button>
        </div>
      ) : null}
    </form>
  );
}
