import { getLibraryGuide, libraryGuides } from "@/data/library";
import type { Guide } from "@/lib/schema";
import { getStoredGuide, listStoredGuides } from "@/lib/store";

export async function resolveGuide(slug: string): Promise<Guide | null> {
  const library = getLibraryGuide(slug);
  if (library) return library;
  return getStoredGuide(slug);
}

export async function guidesForComparison(): Promise<Guide[]> {
  const stored = await listStoredGuides();
  const librarySlugs = new Set(libraryGuides.map((guide) => guide.slug));
  const extras = stored.filter((guide) => !librarySlugs.has(guide.slug));
  return [...libraryGuides, ...extras];
}

export { libraryGuides };
