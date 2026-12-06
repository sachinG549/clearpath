const LIBRARY_ALIASES: Record<string, string> = {
  github: "github",
  "github.com": "github",
  gh: "github",
  notion: "notion",
  "notion.so": "notion",
  "notion.com": "notion",
  slack: "slack",
  "slack.com": "slack",
  zoom: "zoom",
  "zoom.us": "zoom",
  "zoom.com": "zoom",
  linkedin: "linkedin",
  "linkedin.com": "linkedin",
  google: "google",
  "google.com": "google",
  gmail: "google",
  "gmail.com": "google",
  "mail.google.com": "google",
  "google mail": "google",
  googlemail: "google",
};

export type InterpretedQuery = {
  raw: string;
  key: string;
  slugHint: string;
  librarySlug?: string;
};

export function interpretQuery(input: string): InterpretedQuery {
  const raw = input.trim().replace(/\s+/g, " ");
  if (!raw) {
    throw new Error("Enter an app name or a website.");
  }
  if (raw.length > 180) {
    throw new Error("Use a short app name or website, not a paragraph.");
  }

  let host = "";
  const looksLikeUrl =
    /^https?:\/\//i.test(raw) || /^[\w.-]+\.[a-z]{2,}(\/|$)/i.test(raw);
  if (looksLikeUrl) {
    try {
      const url = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
      host = url.hostname.toLowerCase().replace(/^www\./, "");
    } catch {
      host = "";
    }
  }

  const phrase = raw
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .split(/[/?#]/)[0]
    .replace(/[_]+/g, " ")
    .trim();

  let slugHint = "";
  if (host.endsWith(".google.com") && host !== "mail.google.com") {
    const sub = host.replace(/\.google\.com$/, "").replace(/\./g, "-");
    slugHint = sub ? `${sub}-google` : "google";
  } else if (host) {
    const parts = host.split(".");
    slugHint = parts.length >= 2 ? parts[parts.length - 2] : parts[0];
  } else {
    slugHint = phrase
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  }

  const compact = phrase.replace(/[^a-z0-9]+/g, "");
  const spaced = phrase.replace(/[^a-z0-9]+/g, " ").trim();
  const librarySlug =
    LIBRARY_ALIASES[host] ||
    LIBRARY_ALIASES[phrase] ||
    LIBRARY_ALIASES[spaced] ||
    LIBRARY_ALIASES[compact] ||
    LIBRARY_ALIASES[slugHint];

  const key = librarySlug ?? slugHint;
  if (!key) {
    throw new Error("Could not read an app name from that.");
  }

  return { raw, key, slugHint: librarySlug ?? slugHint, librarySlug };
}
