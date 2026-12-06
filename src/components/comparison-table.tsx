"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { DifficultyBadge } from "@/components/badges";
import { ProviderMark } from "@/components/provider-mark";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { Guide } from "@/lib/schema";

type SortKey = "app" | "difficulty" | "effort" | "wait" | "start";

const difficultyRank = { easy: 0, medium: 1, hard: 2 };
const waitRank = { none: 0, days: 1, weeks: 2, unspecified: 3 };
const startLabel = { yes: "Yes", partial: "Partly", no: "No" };

export function ComparisonTable({ guides }: { guides: Guide[] }) {
  const [sort, setSort] = useState<SortKey>("difficulty");
  const [direction, setDirection] = useState<"asc" | "desc">("asc");

  function toggle(next: SortKey) {
    if (sort === next) {
      setDirection((current) => (current === "asc" ? "desc" : "asc"));
      return;
    }
    setSort(next);
    setDirection("asc");
  }

  const rows = useMemo(() => {
    const copy = [...guides];
    copy.sort((a, b) => {
      const factor = direction === "asc" ? 1 : -1;
      if (sort === "app") return a.appName.localeCompare(b.appName) * factor;
      if (sort === "difficulty") {
        return (difficultyRank[a.difficulty] - difficultyRank[b.difficulty]) * factor;
      }
      if (sort === "effort") return (a.effortRank - b.effortRank) * factor;
      if (sort === "wait") {
        return (waitRank[a.time.approvalWaitBand] - waitRank[b.time.approvalWaitBand]) * factor;
      }
      return a.canStartWithoutApproval.answer.localeCompare(b.canStartWithoutApproval.answer) * factor;
    });
    return copy;
  }, [guides, sort, direction]);

  function ariaSort(key: SortKey): "ascending" | "descending" | "none" {
    if (sort !== key) return "none";
    return direction === "asc" ? "ascending" : "descending";
  }

  return (
    <div className="max-w-full overflow-x-auto rounded-2xl ring-1 ring-foreground/10">
      <Table>
        <TableHeader>
          <TableRow>
            <SortHead label="App" sort={ariaSort("app")} onClick={() => toggle("app")} />
            <SortHead label="Difficulty" sort={ariaSort("difficulty")} onClick={() => toggle("difficulty")} />
            <SortHead label="Hands-on" sort={ariaSort("effort")} onClick={() => toggle("effort")} />
            <SortHead label="Approval wait" sort={ariaSort("wait")} onClick={() => toggle("wait")} />
            <SortHead label="Start without approval" sort={ariaSort("start")} onClick={() => toggle("start")} />
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((guide) => (
            <TableRow key={guide.slug}>
              <TableCell className="whitespace-normal">
                <Link href={`/guides/${guide.slug}`} className="flex items-center gap-2 font-medium hover:underline">
                  <ProviderMark domain={guide.logoDomain} name={guide.appName} className="size-6" />
                  {guide.appName}
                </Link>
              </TableCell>
              <TableCell className="whitespace-normal">
                <DifficultyBadge difficulty={guide.difficulty} />
              </TableCell>
              <TableCell className="whitespace-normal text-muted-foreground">{guide.time.handsOn}</TableCell>
              <TableCell className="whitespace-normal">{guide.time.approvalWait}</TableCell>
              <TableCell className="whitespace-normal">{startLabel[guide.canStartWithoutApproval.answer]}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

function SortHead({
  label,
  sort,
  onClick,
}: {
  label: string;
  sort: "ascending" | "descending" | "none";
  onClick: () => void;
}) {
  return (
    <TableHead aria-sort={sort}>
      <button type="button" className="inline-flex items-center gap-1 text-left font-medium" onClick={onClick}>
        {label}
        <span className="text-muted-foreground" aria-hidden>
          {sort === "ascending" ? "↑" : sort === "descending" ? "↓" : ""}
        </span>
      </button>
    </TableHead>
  );
}
