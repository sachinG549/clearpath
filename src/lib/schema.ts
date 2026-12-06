import { z } from "zod";

const evidence = z.preprocess((value) => {
  if (typeof value !== "string") return value;
  const normalized = value.toLowerCase().trim();
  if (normalized === "documented (with source link)") return "documented";
  if (normalized.startsWith("document")) return "documented";
  if (normalized.startsWith("test")) return "tested";
  if (normalized.startsWith("uncert")) return "uncertain";
  return normalized;
}, z.enum(["tested", "documented", "uncertain"]));

const optionalUrl = z.preprocess((value) => {
  if (value === null || value === undefined) return undefined;
  if (typeof value !== "string") return value;
  const trimmed = value.trim();
  return trimmed.length === 0 ? undefined : trimmed;
}, z.string().url().optional());

const optionalText = z.preprocess((value) => {
  if (value === null || value === undefined) return undefined;
  if (typeof value !== "string") return value;
  const trimmed = value.trim();
  return trimmed.length === 0 ? undefined : trimmed;
}, z.string().optional());

export const citationSchema = z.object({
  evidence,
  sourceUrl: optionalUrl,
  sourceTitle: optionalText,
});

const actor = z.preprocess((value) => {
  if (typeof value !== "string") return value;
  const normalized = value.toLowerCase();
  if (normalized.includes("agent")) return "agent";
  if (normalized.includes("provider") || normalized.includes("review")) return "provider";
  if (
    normalized.includes("you") ||
    normalized.includes("human") ||
    normalized.includes("developer") ||
    normalized.includes("must")
  ) {
    return "you";
  }
  return normalized;
}, z.enum(["agent", "you", "provider"]));

const requirement = z.preprocess((value) => {
  if (typeof value !== "string") return value;
  const normalized = value.toLowerCase().trim().replace(/[_\s]+/g, "-");
  if (normalized.includes("publish") || normalized.includes("review") || normalized.includes("list")) {
    return "required-to-publish";
  }
  if (normalized.includes("not")) return "not-required";
  if (normalized.includes("sometimes") || normalized.includes("optional")) return "sometimes";
  if (normalized.includes("required")) return "required";
  return normalized;
}, z.enum(["required", "required-to-publish", "sometimes", "not-required"]));

const difficulty = z.preprocess((value) => {
  if (typeof value !== "string") return value;
  return value.toLowerCase().trim();
}, z.enum(["easy", "medium", "hard"]));

const startAnswer = z.preprocess((value) => {
  if (typeof value !== "string") return value;
  const normalized = value.toLowerCase().trim();
  if (normalized.startsWith("part") || normalized === "limited") return "partial";
  if (normalized.startsWith("y")) return "yes";
  if (normalized.startsWith("n")) return "no";
  return normalized;
}, z.enum(["yes", "partial", "no"]));

const waitBand = z.preprocess((value) => {
  if (typeof value !== "string") return value;
  return value.toLowerCase().trim();
}, z.enum(["none", "days", "weeks", "unspecified"]));

export const guideBodySchema = z.object({
  appName: z.string().min(1),
  aliases: z.array(z.string()).min(1).max(12),
  website: z.string().url(),
  logoDomain: z.string().min(1),
  category: z.string().min(1),
  summary: z.string().min(40),
  difficulty,
  difficultyReason: z.string().min(20),
  consoleUrl: z.string().url(),
  consoleLabel: z.string().min(1),
  time: z.object({
    handsOn: z.string().min(1),
    handsOnNote: z.string().min(10),
    approvalWait: z.string().min(1),
    approvalNote: z.string().min(10),
    handsOnEvidence: evidence,
    approvalEvidence: evidence,
    approvalWaitBand: waitBand,
    approvalSourceUrl: optionalUrl,
    approvalSourceTitle: optionalText,
  }),
  canStartWithoutApproval: z
    .object({
      answer: startAnswer,
      summary: z.string().min(20),
      limits: z.array(z.string().min(5)).min(1).max(8),
    })
    .extend(citationSchema.shape),
  prerequisites: z
    .array(
      z
        .object({
          name: z.string().min(1),
          required: requirement,
          detail: z.string().min(10),
        })
        .extend(citationSchema.shape),
    )
    .min(3)
    .max(10),
  scopeTiers: z
    .array(
      z
        .object({
          name: z.string().min(1),
          summary: z.string().min(10),
          scopes: z.array(z.string().min(1)).min(1).max(16),
          triggersReview: z.boolean(),
        })
        .extend(citationSchema.shape),
    )
    .min(2)
    .max(6),
  steps: z
    .array(
      z
        .object({
          title: z.string().min(3),
          detail: z.string().min(20),
          actor: actor,
          url: optionalUrl,
          urlLabel: optionalText,
        })
        .extend(citationSchema.shape),
    )
    .min(4)
    .max(12),
  blockers: z
    .array(
      z
        .object({
          problem: z.string().min(5),
          why: z.string().min(10),
          fix: z.string().min(10),
        })
        .extend(citationSchema.shape),
    )
    .min(3)
    .max(8),
  redirectUri: z
    .object({
      summary: z.string().min(20),
      rules: z.array(z.string().min(5)).min(1).max(8),
    })
    .extend(citationSchema.shape),
  tokens: z
    .object({
      accessToken: z.string().min(10),
      refreshToken: z.string().min(10),
      nuances: z.array(z.string().min(10)).min(1).max(8),
    })
    .extend(citationSchema.shape),
  sources: z
    .array(
      z.object({
        title: z.string().min(1),
        url: z.string().url(),
        usedFor: z.string().min(3),
        opened: z.boolean().optional(),
      }),
    )
    .min(2)
    .max(12),
  uncertainties: z.array(z.string().min(10)).min(1).max(8),
  effortRank: z.number().int().min(1).max(5),
});

export const guideSchema = guideBodySchema.extend({
  slug: z.string().min(1),
  normalizedKey: z.string().min(1),
  origin: z.enum(["library", "generated"]),
  lastVerified: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  /**
   * Reserved for a human who has clicked through the provider console.
   * Leave empty until that pass exists. Library claims stay "documented"
   * or "uncertain" until someone writes a note here and upgrades evidence.
   */
  handsOnTestNotes: z.string(),
  researchedAt: z.string().optional(),
  query: z.string().optional(),
});

export type Guide = z.infer<typeof guideSchema>;
export type GuideBody = z.infer<typeof guideBodySchema>;
export type Evidence = Guide["time"]["handsOnEvidence"];
export type Actor = Guide["steps"][number]["actor"];

export const VERIFIED_ON = "2026-12-05";
