"use client";

import { Button } from "@/components/ui/button";

export default function Error({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div className="mx-auto max-w-lg px-4 py-24" role="alert">
      <h1 className="text-2xl font-medium tracking-tight">Something broke while loading this page</h1>
      <p className="mt-3 text-sm leading-6 text-muted-foreground">{error.message}</p>
      <Button className="mt-6" onClick={reset}>
        Try again
      </Button>
    </div>
  );
}
