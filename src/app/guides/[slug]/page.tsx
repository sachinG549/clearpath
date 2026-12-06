import type { Metadata } from "next";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { GuideView } from "@/components/guide-view";
import { getLibraryGuide, libraryGuides } from "@/data/library";
import { resolveGuide } from "@/lib/guides";

export function generateStaticParams() {
  return libraryGuides.map((guide) => ({ slug: guide.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const guide = getLibraryGuide(slug);
  if (!guide) {
    return { title: "OAuth guide" };
  }
  return {
    title: `${guide.appName} OAuth guide`,
    description: guide.summary,
  };
}

export default function GuidePage({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <Suspense fallback={<GuideFallback />}>
      <GuideBody params={params} />
    </Suspense>
  );
}

async function GuideBody({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const library = getLibraryGuide(slug);
  if (library) return <GuideView guide={library} />;
  await connection();
  const guide = await resolveGuide(slug);
  if (!guide) notFound();
  return <GuideView guide={guide} />;
}

function GuideFallback() {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-16">
      <div className="h-8 w-48 rounded-md bg-muted" />
      <div className="mt-4 h-4 w-full rounded-md bg-muted" />
      <div className="mt-2 h-4 w-2/3 rounded-md bg-muted" />
      <p className="mt-6 text-sm text-muted-foreground">Loading the guide…</p>
    </div>
  );
}
