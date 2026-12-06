export type ResearchErrorCode = "gateway_billing" | "gateway_auth" | "generic";

export function classifyResearchError(error: unknown): {
  code: ResearchErrorCode;
  message: string;
} {
  const raw = collectErrorText(error);
  const lower = raw.toLowerCase();

  if (
    lower.includes("credit card") ||
    lower.includes("customer_verification") ||
    lower.includes("payment method") ||
    lower.includes("add a card")
  ) {
    return {
      code: "gateway_billing",
      message:
        "Live research needs AI Gateway credits. This Vercel team still needs a card on file before those credits will run. The six library guides work without it. Add a payment method in the team’s AI Gateway settings, then try this app again.",
    };
  }

  if (
    lower.includes("insufficient") ||
    lower.includes("quota_for_entity") ||
    lower.includes("no positive") ||
    (lower.includes("credit") && (lower.includes("balance") || lower.includes("budget")))
  ) {
    return {
      code: "gateway_billing",
      message:
        "AI Gateway refused this request because the team has no credits left. Library guides are unaffected. Check AI Gateway billing, then try again.",
    };
  }

  if (
    lower.includes("ai_gateway_api_key") ||
    lower.includes("oidc") ||
    lower.includes("unauthorized") ||
    /\b401\b/.test(lower)
  ) {
    return {
      code: "gateway_auth",
      message:
        "Live research could not sign in to AI Gateway. On Vercel that sign-in is the deployment’s OIDC token, so no API key is required. The library is still available.",
    };
  }

  const concise = raw.replace(/\s+/g, " ").trim();
  if (!concise || concise.length > 320) {
    return {
      code: "generic",
      message:
        "Research stopped before a guide was saved. Nothing was changed in the library. Try the app name again, or open one of the six guides.",
    };
  }

  return { code: "generic", message: concise };
}

function collectErrorText(error: unknown): string {
  if (error instanceof Error) {
    const cause = error.cause instanceof Error ? error.cause.message : "";
    return `${error.message}\n${cause}`;
  }
  if (typeof error === "string") return error;
  return "Research failed.";
}
