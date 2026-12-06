export function documented(url: string, title: string) {
  return {
    evidence: "documented" as const,
    sourceUrl: url,
    sourceTitle: title,
  };
}

export function uncertain() {
  return { evidence: "uncertain" as const };
}
