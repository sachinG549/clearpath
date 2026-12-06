import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Methodology",
  description: "How Clearpath researches OAuth approval, what was verified, and what was not.",
};

export default function AboutPage() {
  return (
    <article className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
      <p className="text-sm font-medium text-primary">Draft for Sachin Gautam to edit</p>
      <h1 className="mt-3 text-4xl font-medium tracking-tight">How this guide was built</h1>
      <p className="mt-4 text-lg leading-8 text-muted-foreground">
        I&apos;m Sachin Gautam. This note is the methodology for the Composio APM — Integrations take-home. It is a draft. The product decisions below are the ones I would defend in a review; the sentences are mine to tighten.
      </p>

      <Section title="What an OAuth app is">
        <p>
          An OAuth app is a registration with a provider — a client id, a secret, a redirect URL, and a list of scopes — that lets your product ask a user for permission and then call the provider&apos;s API as that user. The user sees a consent screen. Your server exchanges a short-lived code for a token. That token is the connection.
        </p>
        <p>
          A concrete case: a developer wants their agent to read a customer&apos;s Gmail. They create a Google Cloud OAuth client, request a Gmail scope, and send the user to Google&apos;s consent screen. In Testing, only the accounts they listed can approve it, and the refresh token dies after seven days. To let any Google user connect, Google has to verify the app, and because Gmail scopes are restricted, a server that sees that mail also needs a CASA security assessment. The agent can write the token exchange. It cannot sit through Google&apos;s review.
        </p>
      </Section>

      <Section title="The problem, in one line">
        <p>
          Before an agent can connect an app, someone has to create that OAuth client and, often, get it approved — and today that person is piecing together docs, consoles, and inboxes with no idea whether the wait is an hour or a quarter.
        </p>
        <p>
          Composio&apos;s managed OAuth directory is a useful map of which apps exist and can be connected. It does not, by itself, tell a developer whether Slack will install on a customer workspace this afternoon or whether Gmail will be stuck in verification for weeks. Clearpath is that missing layer: a guide you can read, share, and act on.
        </p>
      </Section>

      <Section title="What I chose to build, and what I left out">
        <p>
          The assignment asks for a library that can grow to about 100 apps, plus a way to generate a guide for an app that is not in it. For the take-home I researched six apps that actually span the difficulty, instead of generating a hundred and pretending they were checked.
        </p>
        <ul>
          <li>GitHub is easy: register the app and authorize. No marketplace review to start.</li>
          <li>Notion is the easy end of medium: OAuth works before any Marketplace listing, but the page picker and refresh tokens are easy to get wrong.</li>
          <li>Slack is medium: your own workspace is immediate; a Marketplace listing is documented as generally up to 10 weeks.</li>
          <li>Zoom is medium for a different reason: local and private use skip Marketplace review; publishing, including unlisted, does not.</li>
          <li>LinkedIn is hard because most useful products are partner programs, while sign-in and member sharing are self-serve.</li>
          <li>Google / Gmail is hard because restricted scopes and CASA sit on top of a testing mode that feels like it works until the 7-day tokens expire.</li>
        </ul>
        <p>
          I did not build auth, billing, or a full connector runtime. The user of this product is the developer setting up the OAuth app, not the end user connecting their account. I also did not try to replace the provider consoles. Several steps are tagged &quot;You must do&quot; because a logged-in human has to create the client, record the demo, or answer the reviewer&apos;s email. An agent can draft the OAuth code, the scope list, and the checklist. It cannot be the legal entity on a CASA assessment.
        </p>
      </Section>

      <Section title="How a guide is researched">
        <p>
          Library guides were written from the provider&apos;s official docs on 5 December 2026. Each factual claim is labeled. Generated guides use the same schema so the page does not fork.
        </p>
        <p>
          Live generation runs on the server through the Vercel AI SDK and Vercel AI Gateway. Perplexity Sonar searches the web. The server then opens the documentation URLs from that search and passes the page text to a second model, which must return JSON matching the guide schema. Claims marked Documented are kept only when their source URL is one of the pages that actually opened. Everything else is downgraded to Uncertain. Generated guides are never marked Tested. Results are stored in Neon, keyed by a normalized app name, so the same request the next day is a lookup.
        </p>
      </Section>

      <Section title="Evidence labels">
        <ul>
          <li>
            <strong>Tested</strong> means someone completed the step in the provider&apos;s console and wrote what happened. Nothing in this submission is Tested. The handsOnTestNotes field on every guide is empty on purpose.
          </li>
          <li>
            <strong>Documented</strong> means the sentence is tied to a provider page that was read. Library claims use this when the docs say it. Generated claims use it only after the page was fetched.
          </li>
          <li>
            <strong>Uncertain</strong> means the docs conflict, do not give a number, or were not opened. Hands-on time estimates are Uncertain because the providers do not publish &quot;this form takes 40 minutes.&quot; Approval waits are Documented only when the provider states one, such as Google&apos;s &quot;up to 10 days&quot; or Slack&apos;s &quot;generally up to 10 weeks.&quot;
          </li>
        </ul>
      </Section>

      <Section title="What was not verified">
        <p>
          I did not create OAuth clients in GitHub, Notion, Slack, Zoom, LinkedIn, or Google for this pass. Console URLs are the ones the docs point at, not a recording of the click path. Where two official pages could be read differently — Notion&apos;s token lifetime is the clearest example, with an eight-hour figure on the MCP guide and no duration in the REST overview — the guide says so instead of picking a number.
        </p>
        <p>
          A reviewer who submits an unfamiliar app should expect a guide with citations and a visible uncertain list, not a guarantee that every sentence survived a console pass. That is the honest state of a generated guide. The human loop below is how it becomes something you would ship to a customer.
        </p>
      </Section>

      <Section title="How this scales to 100 apps">
        <p>
          The generator is the way the library grows. A batch job can walk a directory — Composio&apos;s managed OAuth catalog is the obvious seed list — and write a guide per app into the same table, skipping any normalized name that already exists. Each guide lands as Documented or Uncertain, never Tested.
        </p>
        <p>
          A person then takes a queue of guides, follows the checklist in the real console, and edits handsOnTestNotes. Where the console matches the doc, they upgrade the claim to Tested. Where it does not, the note is the correction and the claim stays Uncertain until the doc or the guide changes. Re-running generation with refresh compares a new draft to the tested notes instead of overwriting them. That is the whole operating model: generate broadly, verify narrowly, and do not let an unverified sentence look finished.
        </p>
      </Section>

      <Section title="Limits I would say out loud">
        <ul>
          <li>Live research calls Vercel AI Gateway. On a team that has not added a payment method, Gateway refuses free credits and the page shows that error instead of a guide. OIDC on a verified Vercel project is the deployment path; locally the key is AI_GATEWAY_API_KEY.</li>
          <li>Search quality depends on the provider publishing docs Sonar can find and the server can fetch. A login wall becomes an Uncertain guide, not a silent invention.</li>
          <li>Review times move. The &quot;last verified&quot; date is the date the sources were read, not a promise that Slack&apos;s queue is still 10 weeks.</li>
          <li>Scope lists go stale. The Gmail restricted list is from the scopes page as read on 5 December 2026.</li>
          <li>This does not file the OAuth app, reply to the reviewer, or store the customer&apos;s tokens. It tells you the path and the handoff.</li>
        </ul>
      </Section>
    </article>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-10">
      <h2 className="text-xl font-medium tracking-tight">{title}</h2>
      <div className="mt-3 space-y-3 text-[15px] leading-7 text-muted-foreground [&_li]:ml-5 [&_li]:list-disc [&_strong]:font-medium [&_strong]:text-foreground [&_ul]:space-y-2">
        {children}
      </div>
    </section>
  );
}
