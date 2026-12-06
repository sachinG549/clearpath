"use client";

import { Loader2Icon } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { AppSearch } from "@/components/app-search";
import { Button, buttonVariants } from "@/components/ui/button";
import type { CatalogEntry } from "@/data/library";
import { classifyResearchError, type ResearchErrorCode } from "@/lib/friendly-error";

type Phase = { message: string; state: "done" | "active" };

export function GenerateExperience({ catalog }: { catalog: CatalogEntry[] }) {
  const params = useSearchParams();
  const router = useRouter();
  const query = params.get("q")?.trim() ?? "";
  const force = params.get("force") === "1";
  const retry = params.get("retry") ?? "";
  const [phases, setPhases] = useState<Phase[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [errorCode, setErrorCode] = useState<ResearchErrorCode>("generic");
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!query) return;
    const controller = new AbortController();
    let ignore = false;

    async function run() {
      setRunning(true);
      setError(null);
      setErrorCode("generic");
      setPhases([{ message: "Starting research…", state: "active" }]);
      try {
        const response = await fetch("/api/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ query, force }),
          signal: controller.signal,
        });
        if (!response.ok || !response.body) {
          throw new Error("The research request failed before it could start.");
        }
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const chunks = buffer.split("\n\n");
          buffer = chunks.pop() ?? "";
          for (const chunk of chunks) {
            const eventLine = chunk.split("\n").find((line) => line.startsWith("event:"));
            const dataLine = chunk.split("\n").find((line) => line.startsWith("data:"));
            if (!dataLine) continue;
            const event = eventLine?.slice(6).trim() || "message";
            const data = JSON.parse(dataLine.slice(5).trim()) as {
              message?: string;
              code?: ResearchErrorCode;
              guide?: { slug: string };
            };
            if (ignore) return;
            if (event === "status" && data.message) {
              setPhases((current) => [
                ...current.map((phase) => ({ ...phase, state: "done" as const })),
                { message: data.message as string, state: "active" },
              ]);
            }
            if (event === "guide" && data.guide?.slug) {
              router.push(`/guides/${data.guide.slug}`);
            }
            if (event === "error") {
              const classified = data.code
                ? {
                    code: data.code,
                    message: data.message || "Research stopped before a guide was saved.",
                  }
                : classifyResearchError(data.message || "Research failed.");
              setErrorCode(classified.code);
              setError(classified.message);
              setRunning(false);
              return;
            }
          }
        }
      } catch (caught) {
        if (controller.signal.aborted || ignore) return;
        const classified = classifyResearchError(
          caught instanceof Error ? caught.message : "Research failed.",
        );
        setErrorCode((current) => (current === "generic" ? classified.code : current));
        setError(classified.message);
        setRunning(false);
      }
    }

    void run();
    return () => {
      ignore = true;
      controller.abort();
    };
  }, [query, force, retry, router]);

  if (!query) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6">
        <h1 className="text-3xl font-medium tracking-tight">Generate a guide</h1>
        <p className="mt-3 text-muted-foreground">
          Enter an app name or website. Clearpath looks up the provider&apos;s developer docs and writes a guide in the same shape as the library. Research runs through Vercel AI Gateway, which needs a payment method on the team before free credits will answer.
        </p>
        <div className="mt-6">
          <AppSearch catalog={catalog} />
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6">
      <p className="text-sm text-muted-foreground">Live research</p>
      <h1 className="mt-2 text-3xl font-medium tracking-tight">
        {running || !error ? "Building a guide for " : "Could not finish "}
        <span className="break-words">{query}</span>
      </h1>
      <p className="mt-3 max-w-xl text-sm leading-6 text-muted-foreground">
        This reads the provider&apos;s public docs, then writes the same checklist the library uses. A cached guide opens immediately.
      </p>
      <ol className="mt-8 space-y-3" aria-live="polite">
        {phases.map((phase, index) => (
          <li key={`${phase.message}-${index}`} className="flex items-start gap-3 text-sm">
            {phase.state === "active" && !error ? (
              <Loader2Icon className="mt-0.5 size-4 shrink-0 animate-spin" aria-hidden />
            ) : (
              <span className="mt-1 size-2 shrink-0 rounded-full bg-foreground" aria-hidden />
            )}
            <span>{phase.message}</span>
          </li>
        ))}
      </ol>
      {error ? (
        <div className="mt-8 rounded-2xl border border-border bg-card p-4 ring-1 ring-foreground/10" role="alert">
          <h2 className="font-medium">
            {errorCode === "gateway_billing"
              ? "Live research needs a card on the Vercel team"
              : "This guide was not saved"}
          </h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">{error}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button
              onClick={() => {
                router.replace(`/generate?q=${encodeURIComponent(query)}&force=1&retry=${Date.now()}`);
              }}
            >
              Try again
            </Button>
            <Link href="/" className={buttonVariants({ variant: "outline" })}>
              Back to the library
            </Link>
          </div>
        </div>
      ) : null}
    </div>
  );
}
