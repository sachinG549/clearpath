import { Badge } from "@/components/ui/badge";
import type { Actor, Evidence, Guide } from "@/lib/schema";
import { cn } from "cn";

const difficultyClass = {
  easy: "bg-emerald-500/12 text-emerald-800 dark:text-emerald-200",
  medium: "bg-amber-500/15 text-amber-900 dark:text-amber-100",
  hard: "bg-rose-500/12 text-rose-800 dark:text-rose-200",
} as const;

export function DifficultyBadge({
  difficulty,
  className,
}: {
  difficulty: Guide["difficulty"];
  className?: string;
}) {
  const label = difficulty === "easy" ? "Easy" : difficulty === "medium" ? "Medium" : "Hard";
  return (
    <Badge variant="ghost" className={cn("h-6 px-2", difficultyClass[difficulty], className)}>
      {label}
    </Badge>
  );
}

const actorCopy: Record<Actor, { label: string; className: string }> = {
  agent: {
    label: "Agent can do",
    className: "bg-indigo-500/12 text-indigo-800 dark:text-indigo-200",
  },
  you: {
    label: "You must do",
    className: "bg-amber-500/15 text-amber-950 dark:text-amber-100",
  },
  provider: {
    label: "Provider review",
    className: "bg-rose-500/12 text-rose-800 dark:text-rose-200",
  },
};

export function ActorBadge({ actor }: { actor: Actor }) {
  const copy = actorCopy[actor];
  return (
    <Badge variant="ghost" className={cn("h-6 px-2", copy.className)}>
      {copy.label}
    </Badge>
  );
}

export function EvidenceBadge({
  evidence,
  href,
  title,
}: {
  evidence: Evidence;
  href?: string;
  title?: string;
}) {
  const label = evidence === "tested" ? "Tested" : evidence === "documented" ? "Documented" : "Uncertain";
  const className =
    evidence === "tested"
      ? "text-emerald-800 dark:text-emerald-200"
      : evidence === "uncertain"
        ? "text-amber-900 dark:text-amber-100"
        : "text-muted-foreground";

  if (href && evidence === "documented") {
    return (
      <a
        href={href}
        target="_blank"
        rel="noreferrer"
        className={cn("text-xs underline-offset-4 hover:underline", className)}
        title={title}
      >
        {label}
      </a>
    );
  }

  return <span className={cn("text-xs", className)}>{label}</span>;
}
