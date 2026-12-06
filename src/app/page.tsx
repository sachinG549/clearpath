import { AppCard } from "@/components/app-card";
import { AppSearch } from "@/components/app-search";
import { ComparisonTable } from "@/components/comparison-table";
import { libraryCatalog, libraryGuides } from "@/data/library";

export default function HomePage() {
  const catalog = libraryCatalog();

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-16">
      <section className="rise max-w-3xl">
        <p className="text-sm font-medium text-primary">OAuth approval, without the scavenger hunt</p>
        <h1 className="mt-3 text-4xl font-medium tracking-tight text-balance sm:text-5xl sm:leading-[1.1]">
          Before an agent can connect an app, someone has to get the OAuth client approved.
        </h1>
        <p className="mt-4 max-w-2xl text-lg leading-8 text-muted-foreground">
          Clearpath tells you where to start, how long the provider&apos;s review actually takes, which scopes trigger it, and which steps an agent can do for you.
        </p>
        <div className="mt-8">
          <AppSearch catalog={catalog} />
        </div>
      </section>

      <section className="mt-16" aria-labelledby="library-heading">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 id="library-heading" className="text-xl font-medium tracking-tight">
              Six guides, researched from the provider&apos;s own docs
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Difficulty and approval wait, at a glance. Last verified 5 December 2026. None of these consoles were clicked through yet.
            </p>
          </div>
        </div>
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {libraryGuides.map((guide) => (
            <AppCard key={guide.slug} guide={guide} />
          ))}
        </div>
      </section>

      <section className="mt-16" aria-labelledby="compare-heading">
        <h2 id="compare-heading" className="text-xl font-medium tracking-tight">
          Effort versus approval wait
        </h2>
        <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
          Sort the library by how hard the path is, how much hands-on work it is, and whether a provider queue sits between you and a public launch. Generated guides are included on the compare page.
        </p>
        <div className="mt-6">
          <ComparisonTable guides={libraryGuides} />
        </div>
      </section>
    </div>
  );
}
