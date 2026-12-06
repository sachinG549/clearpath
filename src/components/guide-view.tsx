import Link from "next/link";
import { ActorBadge, DifficultyBadge, EvidenceBadge } from "@/components/badges";
import { GuideActions } from "@/components/guide-actions";
import { ProviderMark } from "@/components/provider-mark";
import type { Guide } from "@/lib/schema";

const sections = [
  ["start", "Start without approval"],
  ["prerequisites", "Prerequisites"],
  ["scopes", "Scopes"],
  ["steps", "Checklist"],
  ["blockers", "Blockers"],
  ["redirect", "Redirect URI"],
  ["tokens", "Tokens"],
  ["uncertain", "Uncertain"],
  ["notes", "Hands-on notes"],
  ["sources", "Sources"],
] as const;

const requiredLabel = {
  required: "Required to start",
  "required-to-publish": "Required to publish",
  sometimes: "Sometimes",
  "not-required": "Not required to start",
} as const;

const startLabel = { yes: "Yes", partial: "Partly", no: "No" } as const;

export function GuideView({ guide }: { guide: Guide }) {
  return (
    <article className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <p className="text-sm text-muted-foreground">
        <Link href="/" className="hover:text-foreground">
          Library
        </Link>
        <span aria-hidden> / </span>
        {guide.origin === "generated" ? "Generated" : "Researched"}
      </p>
      <header className="mt-4 flex flex-col gap-6 border-b border-border pb-8 lg:flex-row lg:items-end lg:justify-between">
        <div className="flex min-w-0 gap-4">
          <ProviderMark domain={guide.logoDomain} name={guide.appName} className="size-14" />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-3xl font-medium tracking-tight sm:text-4xl">{guide.appName}</h1>
              <DifficultyBadge difficulty={guide.difficulty} />
            </div>
            <p className="mt-2 max-w-2xl text-base leading-7 text-muted-foreground">{guide.summary}</p>
            <p className="mt-3 text-sm text-muted-foreground">
              Last verified {guide.lastVerified}
              {guide.origin === "generated" ? " · generated from provider docs" : " · library guide"}
            </p>
          </div>
        </div>
        <GuideActions guide={guide} />
      </header>

      <dl className="mt-6 grid gap-3 sm:grid-cols-3">
        <Stat label="Hands-on" value={guide.time.handsOn} note={guide.time.handsOnNote} evidence={guide.time.handsOnEvidence} />
        <Stat
          label="Approval wait"
          value={guide.time.approvalWait}
          note={guide.time.approvalNote}
          evidence={guide.time.approvalEvidence}
          href={guide.time.approvalSourceUrl}
          sourceTitle={guide.time.approvalSourceTitle}
        />
        <Stat
          label="Start without approval"
          value={startLabel[guide.canStartWithoutApproval.answer]}
          note={guide.canStartWithoutApproval.summary}
          evidence={guide.canStartWithoutApproval.evidence}
          href={guide.canStartWithoutApproval.sourceUrl}
          sourceTitle={guide.canStartWithoutApproval.sourceTitle}
        />
      </dl>

      <div className="mt-10 grid gap-10 lg:grid-cols-[220px_minmax(0,1fr)]">
        <nav className="lg:sticky lg:top-20 lg:self-start" aria-label="On this guide">
          <ol className="flex gap-2 overflow-x-auto pb-1 text-sm lg:block lg:space-y-1">
            {sections.map(([id, label]) => (
              <li key={id}>
                <a href={`#${id}`} className="inline-block rounded-md px-2 py-1 whitespace-nowrap text-muted-foreground hover:bg-muted hover:text-foreground">
                  {label}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <div className="min-w-0 space-y-12">
          <section id="start" className="scroll-mt-24">
            <h2 className="text-xl font-medium tracking-tight">Can I start without approval?</h2>
            <p className="mt-3 leading-7 text-muted-foreground">{guide.canStartWithoutApproval.summary}</p>
            <ul className="mt-4 space-y-2 text-sm leading-6">
              {guide.canStartWithoutApproval.limits.map((limit) => (
                <li key={limit} className="rounded-xl bg-muted/60 px-3 py-2">
                  {limit}
                </li>
              ))}
            </ul>
            <p className="mt-3 text-sm text-muted-foreground">{guide.difficultyReason}</p>
          </section>

          <section id="prerequisites" className="scroll-mt-24">
            <h2 className="text-xl font-medium tracking-tight">Prerequisites</h2>
            <ul className="mt-4 divide-y divide-border rounded-2xl ring-1 ring-foreground/10">
              {guide.prerequisites.map((item) => (
                <li key={item.name} className="px-4 py-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-medium">{item.name}</h3>
                    <span className="text-xs text-muted-foreground">{requiredLabel[item.required]}</span>
                  </div>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">{item.detail}</p>
                  <p className="mt-2">
                    <EvidenceBadge evidence={item.evidence} href={item.sourceUrl} title={item.sourceTitle} />
                  </p>
                </li>
              ))}
            </ul>
          </section>

          <section id="scopes" className="scroll-mt-24">
            <h2 className="text-xl font-medium tracking-tight">Scopes and what triggers review</h2>
            <div className="mt-4 space-y-3">
              {guide.scopeTiers.map((tier) => (
                <section key={tier.name} className="rounded-2xl p-4 ring-1 ring-foreground/10">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-medium">{tier.name}</h3>
                    <span className="text-xs text-muted-foreground">
                      {tier.triggersReview ? "Triggers review" : "Does not trigger review"}
                    </span>
                  </div>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">{tier.summary}</p>
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {tier.scopes.map((scope) => (
                      <li key={scope} className="rounded-md bg-muted px-2 py-1 font-mono text-xs">
                        {scope}
                      </li>
                    ))}
                  </ul>
                  <p className="mt-3">
                    <EvidenceBadge evidence={tier.evidence} href={tier.sourceUrl} title={tier.sourceTitle} />
                  </p>
                </section>
              ))}
            </div>
          </section>

          <section id="steps" className="scroll-mt-24">
            <h2 className="text-xl font-medium tracking-tight">Checklist</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Console:{" "}
              <a className="underline-offset-4 hover:underline" href={guide.consoleUrl} target="_blank" rel="noreferrer">
                {guide.consoleLabel}
              </a>
            </p>
            <ol className="mt-4 space-y-3">
              {guide.steps.map((step, index) => (
                <li key={step.title} className="rounded-2xl p-4 ring-1 ring-foreground/10">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs text-muted-foreground">{String(index + 1).padStart(2, "0")}</span>
                    <h3 className="font-medium">{step.title}</h3>
                    <ActorBadge actor={step.actor} />
                  </div>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">{step.detail}</p>
                  {step.url ? (
                    <a className="mt-2 inline-block text-sm underline-offset-4 hover:underline" href={step.url} target="_blank" rel="noreferrer">
                      {step.urlLabel || step.url}
                    </a>
                  ) : null}
                  <p className="mt-2">
                    <EvidenceBadge evidence={step.evidence} href={step.sourceUrl} title={step.sourceTitle} />
                  </p>
                </li>
              ))}
            </ol>
          </section>

          <section id="blockers" className="scroll-mt-24">
            <h2 className="text-xl font-medium tracking-tight">Blockers and how to get past them</h2>
            <div className="mt-4 space-y-3">
              {guide.blockers.map((blocker) => (
                <section key={blocker.problem} className="rounded-2xl p-4 ring-1 ring-foreground/10">
                  <h3 className="font-medium">{blocker.problem}</h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">{blocker.why}</p>
                  <p className="mt-2 text-sm leading-6">
                    <span className="font-medium">What to do. </span>
                    {blocker.fix}
                  </p>
                  <p className="mt-2">
                    <EvidenceBadge evidence={blocker.evidence} href={blocker.sourceUrl} title={blocker.sourceTitle} />
                  </p>
                </section>
              ))}
            </div>
          </section>

          <section id="redirect" className="scroll-mt-24">
            <h2 className="text-xl font-medium tracking-tight">Redirect URI</h2>
            <p className="mt-3 leading-7 text-muted-foreground">{guide.redirectUri.summary}</p>
            <ul className="mt-3 list-disc space-y-1 pl-5 text-sm leading-6">
              {guide.redirectUri.rules.map((rule) => (
                <li key={rule}>{rule}</li>
              ))}
            </ul>
            <p className="mt-3">
              <EvidenceBadge evidence={guide.redirectUri.evidence} href={guide.redirectUri.sourceUrl} title={guide.redirectUri.sourceTitle} />
            </p>
          </section>

          <section id="tokens" className="scroll-mt-24">
            <h2 className="text-xl font-medium tracking-tight">Tokens</h2>
            <dl className="mt-4 space-y-3 text-sm leading-6">
              <div>
                <dt className="font-medium">Access token</dt>
                <dd className="text-muted-foreground">{guide.tokens.accessToken}</dd>
              </div>
              <div>
                <dt className="font-medium">Refresh token</dt>
                <dd className="text-muted-foreground">{guide.tokens.refreshToken}</dd>
              </div>
            </dl>
            <ul className="mt-3 list-disc space-y-1 pl-5 text-sm leading-6 text-muted-foreground">
              {guide.tokens.nuances.map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>
            <p className="mt-3">
              <EvidenceBadge evidence={guide.tokens.evidence} href={guide.tokens.sourceUrl} title={guide.tokens.sourceTitle} />
            </p>
          </section>

          <section id="uncertain" className="scroll-mt-24">
            <h2 className="text-xl font-medium tracking-tight">What is still uncertain</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-muted-foreground">
              {guide.uncertainties.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>

          <section id="notes" className="scroll-mt-24 rounded-2xl bg-muted/50 p-4">
            <h2 className="text-xl font-medium tracking-tight">Hands-on test notes</h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              {guide.handsOnTestNotes.trim() ||
                "None yet. Library claims stay Documented or Uncertain until someone clicks through the provider console and writes what differed. For a library guide, edit handsOnTestNotes in src/data/guides. For a generated guide, the same field is stored with the record."}
            </p>
            {guide.origin === "generated" ? (
              <p className="mt-3 text-sm">
                <Link className="underline-offset-4 hover:underline" href={`/generate?q=${encodeURIComponent(guide.query || guide.appName)}&force=1`}>
                  Research this app again
                </Link>
              </p>
            ) : null}
          </section>

          <section id="sources" className="scroll-mt-24">
            <h2 className="text-xl font-medium tracking-tight">Sources</h2>
            <ul className="mt-3 space-y-2 text-sm leading-6">
              {guide.sources.map((source) => (
                <li key={source.url}>
                  <a className="underline-offset-4 hover:underline" href={source.url} target="_blank" rel="noreferrer">
                    {source.title}
                  </a>
                  <span className="text-muted-foreground"> — {source.usedFor}</span>
                  {source.opened === false ? (
                    <span className="text-muted-foreground"> (cited, page not opened)</span>
                  ) : null}
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </article>
  );
}

function Stat({
  label,
  value,
  note,
  evidence,
  href,
  sourceTitle,
}: {
  label: string;
  value: string;
  note: string;
  evidence: Guide["time"]["handsOnEvidence"];
  href?: string;
  sourceTitle?: string;
}) {
  return (
    <div className="rounded-2xl bg-card p-4 ring-1 ring-foreground/10">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="mt-1 font-medium">{value}</dd>
      <p className="mt-2 text-xs leading-5 text-muted-foreground">{note}</p>
      <p className="mt-2">
        <EvidenceBadge evidence={evidence} href={href} title={sourceTitle} />
      </p>
    </div>
  );
}
