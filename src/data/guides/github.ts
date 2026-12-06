import { documented, uncertain } from "@/data/cite";
import { VERIFIED_ON, type Guide } from "@/lib/schema";

const create = "https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/creating-an-oauth-app";
const auth = "https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/authorizing-oauth-apps";
const scopes = "https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/scopes-for-oauth-apps";
const diff = "https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/differences-between-github-apps-and-oauth-apps";

const guide: Guide = {
  slug: "github",
  normalizedKey: "github",
  origin: "library",
  lastVerified: VERIFIED_ON,
  handsOnTestNotes: "",
  appName: "GitHub",
  aliases: ["github", "github.com", "gh"],
  website: "https://github.com",
  logoDomain: "github.com",
  category: "Developer platform",
  summary:
    "GitHub lets you register an OAuth app and send users through authorization without a marketplace-style approval. The work is the callback URL, the scopes the user must grant, and token expiration — which is on by default when the checkbox is shown, and becomes mandatory for newly registered apps on 5 January 2027.",
  difficulty: "easy",
  difficultyReason:
    "No provider review stands between registration and a user authorizing the app. The sharp edge is expiring tokens, not an approval queue.",
  consoleUrl: "https://github.com/settings/developers",
  consoleLabel: "GitHub Developer settings",
  effortRank: 1,
  time: {
    handsOn: "20–45 minutes",
    handsOnNote:
      "Estimate for registering the app, storing the client secret, and completing one authorization. GitHub does not publish a setup duration.",
    approvalWait: "None to start",
    approvalNote:
      "Creating the app and authorizing users does not wait on GitHub review. Listing in the GitHub Marketplace is a separate, optional process and is not required to use the OAuth app.",
    handsOnEvidence: "uncertain",
    approvalEvidence: "documented",
    approvalWaitBand: "none",
    approvalSourceUrl: create,
    approvalSourceTitle: "Creating an OAuth app",
  },
  canStartWithoutApproval: {
    answer: "yes",
    summary:
      "You can register the OAuth app and run the web application flow immediately. GitHub's create-app guide is a form, not a submission queue. A user or organization can own up to 100 OAuth apps.",
    limits: [
      "The user still has to grant the scopes you request. You only receive the scopes they approve.",
      "From 5 January 2027, newly registered OAuth apps on GitHub.com cannot disable expiring user access tokens.",
      "Until then, the create form enables “Expire user access tokens” by default when that option is shown, and you can deselect it only if your code cannot refresh tokens yet.",
    ],
    ...documented(create, "Creating an OAuth app"),
  },
  prerequisites: [
    {
      name: "GitHub account",
      required: "required",
      detail:
        "The app is owned by your personal account or by an organization you administer. Use only information you are willing to make public: the app name and homepage are shown to users.",
      ...documented(create, "Creating an OAuth app"),
    },
    {
      name: "Homepage URL",
      required: "required",
      detail:
        "The form asks for the full URL of your app's website. GitHub warns against putting internal or sensitive URLs in the OAuth app record.",
      ...documented(create, "Creating an OAuth app"),
    },
    {
      name: "Authorization callback URL",
      required: "required",
      detail:
        "At least one callback URL is required. You can register up to 10. Add the local callback you use in development and the production callback before you send users there.",
      ...documented(create, "Creating an OAuth app"),
    },
    {
      name: "Privacy policy, logo, verified domain",
      required: "not-required",
      detail:
        "The create-app form does not ask for a privacy policy, a logo, or a verified domain. Those show up if you later pursue a Marketplace listing, which this guide does not treat as part of getting a working OAuth client.",
      ...uncertain(),
    },
  ],
  scopeTiers: [
    {
      name: "Ordinary OAuth scopes",
      summary:
        "Scopes such as repo, read:user, and gist are requested at authorize time and granted by the user. GitHub does not run a separate review because you asked for a broader scope.",
      scopes: ["repo", "public_repo", "read:user", "user:email", "gist", "workflow"],
      triggersReview: false,
      ...documented(scopes, "Scopes for OAuth apps"),
    },
    {
      name: "offline_access",
      summary:
        "Requesting offline_access opts that single authorization into an expiring access token plus a refresh token, even if the app is not configured to expire tokens for everyone.",
      scopes: ["offline_access"],
      triggersReview: false,
      ...documented(auth, "Authorizing OAuth apps"),
    },
  ],
  steps: [
    {
      title: "Open OAuth apps and start a new app",
      detail:
        "From your profile, open Settings → Developer settings → OAuth apps → New OAuth App. GitHub also recommends considering a GitHub App instead: OAuth apps only act as a user, while GitHub Apps can act as themselves and use finer permissions.",
      actor: "you",
      url: "https://github.com/settings/developers",
      urlLabel: "Developer settings",
      ...documented(create, "Creating an OAuth app"),
    },
    {
      title: "Set the name, homepage, and callback URLs",
      detail:
        "Enter a public application name, the homepage URL, an optional description, and up to 10 authorization callback URLs. Enable device flow only if you actually need it.",
      actor: "you",
      url: create,
      urlLabel: "Create-app steps",
      ...documented(create, "Creating an OAuth app"),
    },
    {
      title: "Decide whether user tokens expire",
      detail:
        "If “Expire user access tokens” is available, it is enabled by default. Leave it on and build refresh handling. You can turn it off only while your code cannot handle short-lived tokens. Apps registered on or after 5 January 2027 cannot turn it off.",
      actor: "you",
      url: auth,
      urlLabel: "Expiring access tokens",
      ...documented(create, "Creating an OAuth app"),
    },
    {
      title: "Store the client id and generate a client secret",
      detail:
        "Register the application, copy the client id, and generate a client secret. The secret is a credential. Put it in a secret store, not in the repository. An agent can wire the environment variable; a person has to copy the secret out of GitHub.",
      actor: "you",
      url: "https://github.com/settings/developers",
      urlLabel: "OAuth apps",
      ...documented(create, "Creating an OAuth app"),
    },
    {
      title: "Send the user through the web application flow",
      detail:
        "Direct the browser to https://github.com/login/oauth/authorize with your client_id, redirect_uri, scope, and a state value. An agent can implement this request. The user has to sign in and approve the scopes. Exchange the returned code with POST https://github.com/login/oauth/access_token.",
      actor: "agent",
      url: auth,
      urlLabel: "Authorizing OAuth apps",
      ...documented(auth, "Authorizing OAuth apps"),
    },
    {
      title: "Refresh expiring tokens, and rotate on every refresh",
      detail:
        "When tokens expire, the access token lasts 8 hours (expires_in 28800) and the refresh token lasts 6 months (refresh_token_expires_in 15897600). Post grant_type=refresh_token to the same token URL. GitHub returns a new pair and the previous refresh token stops working.",
      actor: "agent",
      url: auth,
      urlLabel: "Refreshing an access token",
      ...documented(auth, "Authorizing OAuth apps"),
    },
  ],
  blockers: [
    {
      problem: "The callback you send is not one you registered",
      why: "The create form is where callback URLs are fixed, and the authorize request sends users back to a redirect_uri. A URL you did not add will not complete the flow.",
      fix: "Add that exact callback on the OAuth app, including a localhost URL while you develop. You have room for 10.",
      ...documented(create, "Creating an OAuth app"),
    },
    {
      problem: "The token response has no refresh_token",
      why: "A non-expiring token omits expires_in and refresh_token. offline_access, or the app-level expiration setting, is what makes GitHub return the pair.",
      fix: "Request the offline_access scope for one sign-in to test refresh, or leave “Expire user access tokens” enabled. Do not assume a refresh token is always present, especially on GitHub Enterprise Server.",
      ...documented(auth, "Authorizing OAuth apps"),
    },
    {
      problem: "A refresh that worked once fails the next time",
      why: "Using a refresh token invalidates that refresh token and the previous access token. Reusing the old refresh token fails.",
      fix: "Persist the new refresh token from every refresh response before you discard the old one.",
      ...documented(auth, "Authorizing OAuth apps"),
    },
    {
      problem: "You built an OAuth app where a GitHub App was the better fit",
      why: "OAuth app tokens act as the user and use coarse scopes. GitHub Apps use fine-grained permissions and short-lived installation tokens (currently 1 hour).",
      fix: "If the product only needs to act on selected repositories, read the differences guide and consider a GitHub App. Both still use OAuth 2.0.",
      ...documented(diff, "Differences between GitHub Apps and OAuth apps"),
    },
  ],
  redirectUri: {
    summary:
      "Register every callback the app will use. GitHub allows up to 10 authorization callback URLs on the OAuth app, and the authorize flow returns the user to your redirect URI with a code.",
    rules: [
      "Include a development callback and the production callback before traffic uses them.",
      "The create-app page is the source of those URLs, not the authorize request alone.",
      "This pass did not re-test whether GitHub ignores a trailing slash. Treat the registered string as the string you send.",
    ],
    ...documented(create, "Creating an OAuth app"),
  },
  tokens: {
    accessToken:
      "With expiration enabled, the access token expires after 8 hours (28,800 seconds). Without expiration, the token response omits expires_in.",
    refreshToken:
      "A refresh token is returned alongside an expiring access token and itself expires after 6 months without use (15,897,600 seconds). Refreshing rotates both tokens.",
    nuances: [
      "offline_access forces an expiring pair for that authorization even if the app is not globally opted in.",
      "The client secret is required to refresh, except for tokens created with the device flow.",
      "Starting 5 January 2027, new OAuth apps on GitHub.com only support expiring user access tokens.",
      "The differences page says OAuth app user access tokens expire after eight hours by default, which matches the create form enabling expiration by default.",
    ],
    ...documented(auth, "Authorizing OAuth apps"),
  },
  sources: [
    { title: "Creating an OAuth app", url: create, usedFor: "Registration steps, callback limit, default token expiration, 100-app cap, January 2027 change" },
    { title: "Authorizing OAuth apps", url: auth, usedFor: "Authorize and refresh flows, 8-hour access tokens, 6-month refresh tokens, offline_access" },
    { title: "Scopes for OAuth apps", url: scopes, usedFor: "offline_access and the scope model" },
    { title: "Differences between GitHub Apps and OAuth apps", url: diff, usedFor: "Why GitHub prefers GitHub Apps, and the default expiry statement" },
  ],
  uncertainties: [
    "Nobody clicked through github.com/settings/developers for this guide. The “Expire user access tokens” checkbox is described by the docs; whether every account sees it on 5 December 2026 was not confirmed in a browser.",
    "How strictly GitHub compares redirect_uri to the registered callback (trailing slash, query string) was not quoted from a worked example in this pass.",
    "Organization-level restrictions on third-party OAuth apps are real operational blockers, but they were not re-read from the organization docs for this version of the guide.",
    "GitHub Marketplace review duration is out of scope here and was not researched.",
  ],
};

export default guide;
