import Link from "next/link";
import { DifficultyBadge } from "@/components/badges";
import { ProviderMark } from "@/components/provider-mark";
import type { Guide } from "@/lib/schema";

export function AppCard({ guide }: { guide: Guide }) {
  return (
    <Link
      href={`/guides/${guide.slug}`}
      className="group flex h-full flex-col rounded-2xl bg-card p-4 ring-1 ring-foreground/10 transition-colors hover:ring-foreground/25"
    >
      <div className="flex items-start justify-between gap-3">
        <ProviderMark domain={guide.logoDomain} name={guide.appName} className="size-10" />
        <DifficultyBadge difficulty={guide.difficulty} />
      </div>
      <h3 className="mt-4 text-base font-medium tracking-tight">{guide.appName}</h3>
      <p className="mt-1 line-clamp-3 text-sm leading-6 text-muted-foreground">{guide.difficultyReason}</p>
      <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-border pt-3 text-sm">
        <div>
          <dt className="text-xs text-muted-foreground">Hands-on</dt>
          <dd className="mt-0.5 font-medium">{guide.time.handsOn}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">Approval wait</dt>
          <dd className="mt-0.5 font-medium">{guide.time.approvalWait}</dd>
        </div>
      </dl>
    </Link>
  );
}
