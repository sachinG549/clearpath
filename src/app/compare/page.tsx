import { Suspense } from "react";
import { ComparisonTable } from "@/components/comparison-table";
import { guidesForComparison } from "@/lib/guides";

export const metadata = {
  title: "Compare OAuth paths",
  description: "Sort apps by difficulty, hands-on effort, and approval wait.",
};

export default function ComparePage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <h1 className="text-3xl font-medium tracking-tight">Compare the path</h1>
      <p className="mt-3 max-w-2xl text-muted-foreground">
        The six researched apps, plus any guide generated in this workspace. Approval wait sorts by the longest documented pole: none, days, weeks, or a review whose duration the provider does not publish.
      </p>
      <div className="mt-8">
        <Suspense fallback={<p className="text-sm text-muted-foreground">Loading guides…</p>}>
          <CompareBody />
        </Suspense>
      </div>
    </div>
  );
}

async function CompareBody() {
  const guides = await guidesForComparison();
  if (guides.length === 0) {
    return <p className="text-sm text-muted-foreground">No guides yet.</p>;
  }
  return <ComparisonTable guides={guides} />;
}
