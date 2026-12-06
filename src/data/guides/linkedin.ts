import { documented, uncertain } from "@/data/cite";
import { VERIFIED_ON, type Guide } from "@/lib/schema";

const access = "https://learn.microsoft.com/en-us/linkedin/shared/authentication/getting-access";
const oidc = "https://learn.microsoft.com/en-us/linkedin/consumer/integrations/self-serve/sign-in-with-linkedin-v2";
const flow = "https://learn.microsoft.com/en-us/linkedin/shared/authentication/authorization-code-flow";
const refresh = "https://learn.microsoft.com/en-us/linkedin/shared/authentication/programmatic-refresh-tokens";
const cma = "https://learn.microsoft.com/en-us/linkedin/marketing/community-management/community-management-api-migration-guide?view=li-lms-2026-03";

const guide: Guide = {
  slug: "linkedin",
  normalizedKey: "linkedin",
  origin: "library",
  lastVerified: VERIFIED_ON,
  handsOnTestNotes: "",
  appName: "LinkedIn",
  aliases: ["linkedin", "linkedin.com"],
  website: "https://www.linkedin.com",
  logoDomain: "linkedin.com",
  category: "Professional network",
  summary:
    "LinkedIn splits OAuth into open permissions and partner programs. Sign In with LinkedIn using OpenID Connect, and Share on LinkedIn (w_member_social), can be added in the Developer Portal without a special approval. Advertising, Sales Navigator, talent products, and the Community Management API are reviewed. Most of what an agent wants beyond “sign in” or “post as the member” sits in that second bucket, and LinkedIn does not publish an SLA for it.",
  difficulty: "hard",
  difficultyReason:
    "The sign-in and member-share products are self-serve. Page management, ads, sales, and talent APIs wait on a partner review LinkedIn does not timebox in the docs.",
  consoleUrl: "https://www.linkedin.com/developers/apps",
  consoleLabel: "LinkedIn Developer Portal",
  effortRank: 3,
  time: {
    handsOn: "30–90 minutes for open products",
    handsOnNote:
      "Estimate to create an app and enable Sign In with LinkedIn or Share on LinkedIn. A Community Management or Advertising application is a longer form, and LinkedIn does not publish how long the form takes.",
    approvalWait: "None for open products · partner review, no published SLA",
    approvalNote:
      "Getting Access says open permissions are the only ones available without special approval. Community Management has a Development tier review and a later Standard tier review. The migration guide does not give a number of days. Advertising API, Sales Navigator, and talent programs are separate applications.",
    handsOnEvidence: "uncertain",
    approvalEvidence: "documented",
    approvalWaitBand: "unspecified",
    approvalSourceUrl: access,
    approvalSourceTitle: "Getting Access to LinkedIn APIs",
  },
  canStartWithoutApproval: {
    answer: "partial",
    summary:
      "Create an app and, under Products, enable Sign In with LinkedIn using OpenID Connect and Share on LinkedIn yourself. Anything else in the Getting Access catalog — Advertising API, SNAP, Recruiter System Connect, Apply Connect, and the closed Compliance APIs — requires LinkedIn to approve a program. Community Management is requested from the same Products tab and is reviewed.",
    limits: [
      "openid, profile, and email are the sign-in scopes. profile is name, headline, and photo, not a full member profile.",
      "w_member_social posts, comments, and likes as the member. It does not administer a Company Page.",
      "Community Management Development tier, if approved, is restricted and you are expected to build the core use case within 12 months. Standard tier is a second review.",
      "A rejected Development-tier Community Management request cannot be resubmitted on the same app.",
      "Compliance permissions are closed and may not be requested.",
    ],
    ...documented(access, "Getting Access to LinkedIn APIs"),
  },
  prerequisites: [
    {
      name: "LinkedIn Developer app",
      required: "required",
      detail:
        "Apps are created in the Developer Portal. Products are enabled from the Products tab after the app exists. This pass did not re-read the create-app form field by field, so logo and redirect fields are only described where a later page states them.",
      ...uncertain(),
    },
    {
      name: "Sign-in or Share product",
      required: "required",
      detail:
        "For the open path, request Sign In with LinkedIn using OpenID Connect and, if you post as the member, Share on LinkedIn. If the app does not have the OIDC permissions provisioned, request that product from the Products tab.",
      ...documented(oidc, "Sign In with LinkedIn using OpenID Connect"),
    },
    {
      name: "Verified company, for Community Management",
      required: "required-to-publish",
      detail:
        "Community Management access asks for an approved use case, a verified business email, a verified organization, a verified organization website and domain, and an app verified against the LinkedIn Page of that same organization. Use the same company page if you already have Marketing Developer Platform access.",
      ...documented(cma, "Community Management API migration guide"),
    },
    {
      name: "Privacy policy and a screen recording, for Standard tier",
      required: "required-to-publish",
      detail:
        "Standard tier Community Management review looks for an approved use case, a valid privacy policy, compliance with LinkedIn's terms and data storage rules, and a screen recording of the core functionality.",
      ...documented(cma, "Community Management API migration guide"),
    },
    {
      name: "Authorized redirect URLs",
      required: "required",
      detail:
        "The 3-legged flow sends redirect_uri and expects it to be one of the app's registered redirect URLs. The exact allow-list rules (localhost, https-only, trailing slash) were not copied from a dedicated settings page in this pass.",
      ...uncertain(),
    },
  ],
  scopeTiers: [
    {
      name: "Open permissions",
      summary:
        "Available to all developers from the Products tab, with no special approval. These are the only permissions Getting Access describes that way.",
      scopes: ["openid", "profile", "email", "w_member_social"],
      triggersReview: false,
      ...documented(access, "Getting Access to LinkedIn APIs"),
    },
    {
      name: "Community Management API",
      summary:
        "Requested from Additional available products. Development tier is the default after approval and limits how you can call the APIs. Standard tier is a later vetting step. Page admin uses rw_organization_admin. Content uses w_organization_social, r_organization_social, and w_member_social.",
      scopes: ["rw_organization_admin", "w_organization_social", "r_organization_social", "w_member_social"],
      triggersReview: true,
      ...documented(cma, "Community Management API migration guide"),
    },
    {
      name: "Advertising, sales, and talent programs",
      summary:
        "Advertising API access is an application. Audiences permissions come after you are already an approved Advertising partner. Sales Navigator is the SNAP partner program. Talent products (Recruiter System Connect, Apply Connect, Apply with LinkedIn, Premium Job Posting) are separate applications. Compliance APIs are closed.",
      scopes: ["Advertising API", "r_sales_nav_*", "talent partner programs"],
      triggersReview: true,
      ...documented(access, "Getting Access to LinkedIn APIs"),
    },
  ],
  steps: [
    {
      title: "Create an app in the Developer Portal",
      detail:
        "Sign in at the LinkedIn Developer Portal and create an application. You will land on My Apps, which is where products are requested.",
      actor: "you",
      url: "https://www.linkedin.com/developers/apps",
      urlLabel: "Developer Portal",
      ...documented(access, "Getting Access to LinkedIn APIs"),
    },
    {
      title: "Add the open products you can enable yourself",
      detail:
        "On the Products tab, add Sign In with LinkedIn using OpenID Connect. Add Share on LinkedIn only if you need w_member_social. An agent cannot click this approval on your behalf; the portal is signed in as you.",
      actor: "you",
      url: oidc,
      urlLabel: "Sign In with LinkedIn",
      ...documented(oidc, "Sign In with LinkedIn using OpenID Connect"),
    },
    {
      title: "Register redirect URLs and implement the 3-legged flow",
      detail:
        "Send the member to the authorization endpoint with client_id, redirect_uri, the scopes, and state, then exchange the code at the access-token endpoint. An agent can write this. You have to own the app's client secret.",
      actor: "agent",
      url: flow,
      urlLabel: "3-legged OAuth flow",
      ...documented(flow, "LinkedIn 3-legged OAuth flow"),
    },
    {
      title: "Read the member from the ID token when you only need sign-in",
      detail:
        "OIDC returns an access token and an ID token. The ID token carries iss, sub, aud, iat, and exp. Sign-in does not verify a legal identity, and LinkedIn says not to market it as if it does. profile is the lite profile: id, name, and picture.",
      actor: "agent",
      url: oidc,
      urlLabel: "OpenID Connect",
      ...documented(oidc, "Sign In with LinkedIn using OpenID Connect"),
    },
    {
      title: "If you need a Company Page, request Community Management",
      detail:
        "From Products, Request Access on Community Management API. LinkedIn reviews the use case and the verified company, email, and domain. If they reject Development tier, create a new app to apply again. Do not plan on the same app.",
      actor: "provider",
      url: cma,
      urlLabel: "Community Management access",
      ...documented(cma, "Community Management API migration guide"),
    },
    {
      title: "Move to Standard tier only with a recording and a privacy policy",
      detail:
        "After Development tier, the Standard tier form asks for a screen recording of the real product and checks the privacy policy and data rules. Standard tier is what lifts the Development-tier call restrictions. Applying the approval to a different app means another form.",
      actor: "you",
      url: cma,
      urlLabel: "Standard tier review",
      ...documented(cma, "Community Management API migration guide"),
    },
  ],
  blockers: [
    {
      problem: "The API returns a permissions error for a scope you put in the authorize URL",
      why: "A scope is usable when the matching product is provisioned on the app. Open products are self-serve. Partner products stay unauthorized until LinkedIn approves them.",
      fix: "Check the Products tab. If the product is not listed as added, the scope will not work, regardless of what the authorize URL requested.",
      ...documented(access, "Getting Access to LinkedIn APIs"),
    },
    {
      problem: "Community Management was rejected and the same app cannot reapply",
      why: "The migration guide says a rejected Development-tier request cannot be re-applied on the existing app.",
      fix: "Read the qualifications, create a new app, and submit a new Development-tier request. Keep the company page consistent with any Marketing Developer Platform app you already have.",
      ...documented(cma, "Community Management API migration guide"),
    },
    {
      problem: "Changing scopes logged everyone out",
      why: "The 3-legged flow says that if you request a different scope than the one previously granted, all previous access tokens are invalidated. You can hold multiple tokens only when the scope stays the same.",
      fix: "Ask for the full scope set you need on the first consent, or plan a fresh authorization when the set changes. Do not assume old tokens survive a scope upgrade.",
      ...documented(flow, "LinkedIn 3-legged OAuth flow"),
    },
    {
      problem: "You stored the token in a column that is too short",
      why: "Access tokens are described as about 500 characters today. LinkedIn tells you to plan for at least 1,000 characters for access tokens and refresh tokens.",
      fix: "Use a text column, not a short varchar, for both token fields.",
      ...documented(flow, "LinkedIn 3-legged OAuth flow"),
    },
    {
      problem: "You needed recruiter or compliance data",
      why: "Talent products are partner applications. Compliance permissions are closed and may not be requested.",
      fix: "Do not design the agent around r_compliance or w_compliance. For talent, start at the partner application LinkedIn links from Getting Access, and expect a review with no published clock.",
      ...documented(access, "Getting Access to LinkedIn APIs"),
    },
  ],
  redirectUri: {
    summary:
      "The authorization-code flow sends redirect_uri and the token exchange uses the same value. Register that URL on the app before you send members through consent.",
    rules: [
      "Use the redirect URI saved on the Developer Portal app.",
      "This pass did not confirm whether LinkedIn allows http://localhost or how it treats a trailing slash. Match the registered value exactly until you have tested it.",
      "Keep state so you can reject a callback you did not start.",
    ],
    ...uncertain(),
  },
  tokens: {
    accessToken:
      "The 3-legged token response includes expires_in. LinkedIn says all access tokens are currently issued with a 60-day lifespan. The token stays valid until that expires_in elapses.",
    refreshToken:
      "The same response includes refresh_token and refresh_token_expires_in. The programmatic refresh-token guide says access tokens are valid for 60 days by default and programmatic refresh tokens are valid for a year. When the refresh token expires, the member must authorize again.",
    nuances: [
      "Requesting a different scope invalidates previously issued access tokens.",
      "Plan for tokens of at least 1,000 characters.",
      "The ID token's exp is the ID token's expiry, separate from the 60-day access token.",
      "Development-tier Community Management tokens can be called only within that tier's restrictions. Approval of the product is not the same as Standard-tier quota.",
    ],
    ...documented(flow, "LinkedIn 3-legged OAuth flow"),
  },
  sources: [
    { title: "Getting Access to LinkedIn APIs", url: access, usedFor: "Open permissions vs partner programs, closed Compliance APIs" },
    { title: "Sign In with LinkedIn using OpenID Connect", url: oidc, usedFor: "openid, profile, email, self-serve product, ID token" },
    { title: "Authorization code flow (3-legged OAuth)", url: flow, usedFor: "60-day access tokens, refresh token fields, scope changes invalidate tokens" },
    { title: "Refresh tokens", url: refresh, usedFor: "Programmatic refresh tokens valid for a year" },
    { title: "Community Management API migration guide", url: cma, usedFor: "Development and Standard tier review, company verification, no reapply on the same app" },
  ],
  uncertainties: [
    "LinkedIn does not publish how many days a Community Management, Advertising, SNAP, or talent review takes.",
    "The create-app form's required logo, privacy-policy URL, and company-page fields were not re-read on a dedicated “create an app” page. Company-page verification is documented for Community Management, not proven here as a requirement for a sign-in-only app.",
    "Redirect URI matching rules, including localhost, are marked uncertain.",
    "Whether every 3-legged app receives a one-year refresh token, or only apps in certain programs, is stated as the default on the refresh-token page. This pass did not find a contradictory restriction, but it also did not obtain a token.",
    "No Developer Portal click-through was done.",
  ],
};

export default guide;
