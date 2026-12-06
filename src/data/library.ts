import github from "@/data/guides/github";
import google from "@/data/guides/google";
import linkedin from "@/data/guides/linkedin";
import notion from "@/data/guides/notion";
import slack from "@/data/guides/slack";
import zoom from "@/data/guides/zoom";
import { guideSchema, type Guide } from "@/lib/schema";

const raw = [github, notion, slack, zoom, linkedin, google];

export const libraryGuides: Guide[] = raw.map((guide) => guideSchema.parse(guide));

const bySlug = new Map(libraryGuides.map((guide) => [guide.slug, guide]));
const byKey = new Map(libraryGuides.map((guide) => [guide.normalizedKey, guide]));

export function getLibraryGuide(slugOrKey: string): Guide | undefined {
  return bySlug.get(slugOrKey) ?? byKey.get(slugOrKey);
}

export function libraryCatalog() {
  return libraryGuides.map((guide) => ({
    slug: guide.slug,
    appName: guide.appName,
    aliases: guide.aliases,
    website: guide.website,
    logoDomain: guide.logoDomain,
    difficulty: guide.difficulty,
    difficultyReason: guide.difficultyReason,
    summary: guide.summary,
    handsOn: guide.time.handsOn,
    approvalWait: guide.time.approvalWait,
    effortRank: guide.effortRank,
    approvalWaitBand: guide.time.approvalWaitBand,
    canStart: guide.canStartWithoutApproval.answer,
    category: guide.category,
  }));
}

export type CatalogEntry = ReturnType<typeof libraryCatalog>[number];
