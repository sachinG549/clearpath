"use client";

import { CheckIcon, CopyIcon, DownloadIcon } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { toMarkdown } from "@/lib/markdown";
import type { Guide } from "@/lib/schema";

export function GuideActions({ guide }: { guide: Guide }) {
  const [copied, setCopied] = useState(false);

  async function copyLink() {
    const url = `${window.location.origin}/guides/${guide.slug}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast.success("Link copied");
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      toast.error("Could not copy the link");
    }
  }

  function download() {
    const markdown = toMarkdown(guide);
    const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${guide.slug}-oauth-guide.md`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="flex flex-wrap gap-2">
      <Button variant="outline" onClick={copyLink}>
        {copied ? <CheckIcon /> : <CopyIcon />}
        Copy link
      </Button>
      <Button variant="outline" onClick={download}>
        <DownloadIcon />
        Export Markdown
      </Button>
    </div>
  );
}
