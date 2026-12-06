import { Suspense } from "react";
import { GenerateExperience } from "@/components/generate-experience";
import { libraryCatalog } from "@/data/library";

export const metadata = {
  title: "Generate a guide",
  description: "Research any app's OAuth setup and approval path.",
};

export default function GeneratePage() {
  return (
    <Suspense fallback={<p className="px-6 py-16 text-sm text-muted-foreground">Preparing research…</p>}>
      <GenerateExperience catalog={libraryCatalog()} />
    </Suspense>
  );
}
