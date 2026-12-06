import type { Actor, Evidence, Guide } from "@/lib/schema";

const actorLabel: Record<Actor, string> = {
  agent: "Agent can do",
  you: "You must do",
  provider: "Provider review",
};

const evidenceLabel: Record<Evidence, string> = {
  tested: "Tested",
  documented: "Documented",
  uncertain: "Uncertain",
};

function cite(evidence: Evidence, url?: string, title?: string) {
  const label = evidenceLabel[evidence];
  if (url) return `${label}: [${title || url}](${url})`;
  return label;
}

export function toMarkdown(guide: Guide): string {
  const lines: string[] = [];
  lines.push(`# ${guide.appName} OAuth app guide`);
  lines.push("");
  lines.push(guide.summary);
  lines.push("");
  lines.push(`- Difficulty: **${guide.difficulty}** — ${guide.difficultyReason}`);
  lines.push(`- Hands-on: ${guide.time.handsOn} _(${cite(guide.time.handsOnEvidence)})_`);
  lines.push(
    `- Approval wait: ${guide.time.approvalWait} _(${cite(guide.time.approvalEvidence, guide.time.approvalSourceUrl, guide.time.approvalSourceTitle)})_`,
  );
  lines.push(`- Start without approval: **${guide.canStartWithoutApproval.answer}**`);
  lines.push(`- Last verified: ${guide.lastVerified}`);
  lines.push(`- Console: [${guide.consoleLabel}](${guide.consoleUrl})`);
  lines.push(`- Website: ${guide.website}`);
  lines.push("");
  lines.push("## Can I start without approval?");
  lines.push("");
  lines.push(guide.canStartWithoutApproval.summary);
  lines.push("");
  for (const limit of guide.canStartWithoutApproval.limits) lines.push(`- ${limit}`);
  lines.push("");
  lines.push(
    `_${cite(guide.canStartWithoutApproval.evidence, guide.canStartWithoutApproval.sourceUrl, guide.canStartWithoutApproval.sourceTitle)}_`,
  );
  lines.push("");
  lines.push("## Prerequisites");
  lines.push("");
  for (const item of guide.prerequisites) {
    lines.push(`### ${item.name}`);
    lines.push("");
    lines.push(`Required: ${item.required}`);
    lines.push("");
    lines.push(item.detail);
    lines.push("");
    lines.push(`_${cite(item.evidence, item.sourceUrl, item.sourceTitle)}_`);
    lines.push("");
  }
  lines.push("## Scopes and what triggers review");
  lines.push("");
  for (const tier of guide.scopeTiers) {
    lines.push(`### ${tier.name}`);
    lines.push("");
    lines.push(tier.summary);
    lines.push("");
    lines.push(tier.triggersReview ? "Triggers a provider review." : "Does not, by itself, trigger a provider review.");
    lines.push("");
    for (const scope of tier.scopes) lines.push(`- \`${scope}\``);
    lines.push("");
    lines.push(`_${cite(tier.evidence, tier.sourceUrl, tier.sourceTitle)}_`);
    lines.push("");
  }
  lines.push("## Checklist");
  lines.push("");
  guide.steps.forEach((step, index) => {
    lines.push(`### ${index + 1}. ${step.title}`);
    lines.push("");
    lines.push(`**${actorLabel[step.actor]}**`);
    lines.push("");
    lines.push(step.detail);
    lines.push("");
    if (step.url) lines.push(`Link: [${step.urlLabel || step.url}](${step.url})`);
    lines.push("");
    lines.push(`_${cite(step.evidence, step.sourceUrl, step.sourceTitle)}_`);
    lines.push("");
  });
  lines.push("## Blockers");
  lines.push("");
  for (const blocker of guide.blockers) {
    lines.push(`### ${blocker.problem}`);
    lines.push("");
    lines.push(blocker.why);
    lines.push("");
    lines.push(`Fix: ${blocker.fix}`);
    lines.push("");
    lines.push(`_${cite(blocker.evidence, blocker.sourceUrl, blocker.sourceTitle)}_`);
    lines.push("");
  }
  lines.push("## Redirect URI");
  lines.push("");
  lines.push(guide.redirectUri.summary);
  lines.push("");
  for (const rule of guide.redirectUri.rules) lines.push(`- ${rule}`);
  lines.push("");
  lines.push(`_${cite(guide.redirectUri.evidence, guide.redirectUri.sourceUrl, guide.redirectUri.sourceTitle)}_`);
  lines.push("");
  lines.push("## Tokens");
  lines.push("");
  lines.push(`- Access token: ${guide.tokens.accessToken}`);
  lines.push(`- Refresh token: ${guide.tokens.refreshToken}`);
  for (const note of guide.tokens.nuances) lines.push(`- ${note}`);
  lines.push("");
  lines.push(`_${cite(guide.tokens.evidence, guide.tokens.sourceUrl, guide.tokens.sourceTitle)}_`);
  lines.push("");
  lines.push("## What is still uncertain");
  lines.push("");
  for (const item of guide.uncertainties) lines.push(`- ${item}`);
  lines.push("");
  lines.push("## Hands-on test notes");
  lines.push("");
  lines.push(
    guide.handsOnTestNotes.trim() ||
      "None yet. This field is reserved for notes from a person who has clicked through the provider console. Edit `handsOnTestNotes` on the guide record after that pass.",
  );
  lines.push("");
  lines.push("## Sources");
  lines.push("");
  for (const source of guide.sources) {
    const opened = source.opened === false ? " (cited, page not opened)" : "";
    lines.push(`- [${source.title}](${source.url}) — ${source.usedFor}${opened}`);
  }
  lines.push("");
  return lines.join("\n");
}
