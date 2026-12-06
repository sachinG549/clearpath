import { documented } from "@/data/cite";
import { VERIFIED_ON, type Guide } from "@/lib/schema";

const dist = "https://docs.slack.dev/app-management/distribution";
const review = "https://docs.slack.dev/slack-marketplace/slack-marketplace-review-guide/";
const rotation = "https://docs.slack.dev/authentication/using-token-rotation/";
const oauth = "https://docs.slack.dev/authentication/installing-with-oauth/";

const guide: Guide = {
  slug: "slack",
  normalizedKey: "slack",
  origin: "library",
  lastVerified: VERIFIED_ON,
  handsOnTestNotes: "",
  appName: "Slack",
  aliases: ["slack", "slack.com"],
  website: "https://slack.com",
  logoDomain: "slack.com",
  category: "Messaging",
  summary:
    "A new Slack app installs on its home workspace with no review. Other workspaces need an OAuth install flow and Activate Public Distribution, which is an unlisted distribution path rather than a Marketplace review. Listing in the Slack Marketplace is the long pole: functional review is documented as generally up to 10 weeks for a new submission.",
  difficulty: "medium",
  difficultyReason:
    "You can build on your own workspace immediately. A listed, commercial app waits on Marketplace review, and some scopes are rejected there outright.",
  consoleUrl: "https://api.slack.com/apps",
  consoleLabel: "Your Apps on api.slack.com",
  effortRank: 3,
  time: {
    handsOn: "1–2 hours",
    handsOnNote:
      "Estimate to create the app, install it on your workspace, and turn on public distribution once the checklist is green. Not a Slack-published number.",
    approvalWait: "None for your workspace · up to 10 weeks to be listed",
    approvalNote:
      "Unlisted distribution is a checklist you complete yourself. Marketplace functional review generally takes up to 10 weeks for new submissions and 6 weeks for a published app resubmitting changes. Small copy or URL edits are described as faster.",
    handsOnEvidence: "uncertain",
    approvalEvidence: "documented",
    approvalWaitBand: "weeks",
    approvalSourceUrl: review,
    approvalSourceTitle: "Slack Marketplace review process",
  },
  canStartWithoutApproval: {
    answer: "partial",
    summary:
      "Install to the workspace you created the app in from the Install App section, with no Marketplace review. Other workspaces require an OAuth flow and Activate Public Distribution. Slack recommends Marketplace submission for apps meant to be distributed commercially. Unlisted apps are not reviewed against the Marketplace guidelines.",
    limits: [
      "Some workspaces only let admins approve installs, and some only allow Marketplace-listed apps.",
      "Deactivate Public Distribution removes the app from every workspace except the original one.",
      "Marketplace submission expects the app already installed on 10 or more active workspaces (used in the past 28 days), with an exception noted for security and compliance partners on the Discovery API.",
      "Token rotation, once enabled, cannot be turned off. Access tokens then expire every 12 hours.",
    ],
    ...documented(dist, "App lifecycle & distribution"),
  },
  prerequisites: [
    {
      name: "Slack workspace",
      required: "required",
      detail:
        "Creating an app associates it with a workspace. That workspace can install it before any distribution setup. The name and workspace can be changed later in the sense that distribution to other workspaces is still available; the token-rotation guide says not to fuss over the initial workspace.",
      ...documented(rotation, "Using token rotation"),
    },
    {
      name: "Redirect URL on HTTPS, once you distribute",
      required: "required-to-publish",
      detail:
        "Apps open to other workspaces must support SSL for OAuth redirect URLs, interaction request URLs, options-load URLs, and Events API request URLs. Your own workspace can be installed before that.",
      ...documented(dist, "App lifecycle & distribution"),
    },
    {
      name: "Distribution checklist",
      required: "required-to-publish",
      detail:
        "Manage Distribution → Share Your App with Other Workspaces lists a checklist. Activate Public Distribution stays unavailable until those items are complete. The page does not reproduce every checklist row in the narrative.",
      ...documented(dist, "App lifecycle & distribution"),
    },
    {
      name: "Ten active installs, for Marketplace",
      required: "required-to-publish",
      detail:
        "Before a Marketplace submission, install and test on 10 or more workspaces that have been used in the past 28 days. Apps that miss this are blocked from submitting, except the Discovery API partner case called out in the review guide.",
      ...documented(review, "Slack Marketplace review process"),
    },
    {
      name: "Privacy policy and listing copy",
      required: "required-to-publish",
      detail:
        "Marketplace review looks at listing information and documentation in a preliminary review, then functionality and scopes. This pass did not copy the full submission form field list.",
      ...documented(review, "Slack Marketplace review process"),
    },
  ],
  scopeTiers: [
    {
      name: "Scopes on your own workspace or an unlisted install",
      summary:
        "Installing on the associated workspace, and unlisted distribution after you enable it, does not put the app through Marketplace scope review. Changing scopes later still requires existing workspaces to reinstall before those scopes are on their tokens.",
      scopes: ["chat:write", "channels:read", "commands", "incoming-webhook", "users:read"],
      triggersReview: false,
      ...documented(dist, "App lifecycle & distribution"),
    },
    {
      name: "Scopes Marketplace review will not approve",
      summary:
        "The review guide says not to request legacy or restricted scopes, very broad workspace access, or coded workflow scopes. Named examples: identity.*, workflow.steps:execute, read, post, client, admin.*, search:read, triggers:*. History-style scopes get closer review. Slack data cannot be used to train LLMs.",
      scopes: ["admin.*", "search:read", "identity.*", "triggers:*", "*:history"],
      triggersReview: true,
      ...documented(review, "Slack Marketplace review process"),
    },
  ],
  steps: [
    {
      title: "Create the app on api.slack.com",
      detail:
        "Create a new app, pick the features path, name it, and choose the workspace where you will build. You can still distribute it later.",
      actor: "you",
      url: "https://api.slack.com/apps",
      urlLabel: "Your Apps",
      ...documented(rotation, "Using token rotation"),
    },
    {
      title: "Install it on that workspace",
      detail:
        "Install App to Workspace in the Install App section. You get a token for that one workspace without writing an OAuth callback. This is enough to develop.",
      actor: "you",
      url: "https://api.slack.com/apps",
      urlLabel: "Install to workspace",
      ...documented(dist, "App lifecycle & distribution"),
    },
    {
      title: "Add the bot scopes you will actually ship",
      detail:
        "Prefer bot token scopes. Use a user token scope only when the action must appear as the user. An agent can edit the manifest; you should be the one who confirms each scope maps to a feature a reviewer could test, if you plan to list the app.",
      actor: "you",
      url: review,
      urlLabel: "How review treats scopes",
      ...documented(review, "Slack Marketplace review process"),
    },
    {
      title: "Implement OAuth before other workspaces install it",
      detail:
        "A distributed app must complete OAuth 2.0 so each workspace gets its own token. An agent can implement the redirect and the oauth.v2.access exchange. You register the redirect URL.",
      actor: "agent",
      url: oauth,
      urlLabel: "Installing with OAuth",
      ...documented(dist, "App lifecycle & distribution"),
    },
    {
      title: "Pass the checklist and activate public distribution",
      detail:
        "In Manage Distribution, finish Share Your App with Other Workspaces, then Activate Public Distribution. You receive a shareable install URL and an Add to Slack button. This is still an unlisted app.",
      actor: "you",
      url: dist,
      urlLabel: "Enabling unlisted distribution",
      ...documented(dist, "App lifecycle & distribution"),
    },
    {
      title: "Submit to the Marketplace only when the product is finished",
      detail:
        "Slack returns submissions that are still in private beta or full of bugs. Functional review generally takes up to 10 weeks for a new app. Resubmitting after you are assigned a reviewer does not reset your place in the queue. Scope justifications have to describe shipped features.",
      actor: "provider",
      url: review,
      urlLabel: "Marketplace review process",
      ...documented(review, "Slack Marketplace review process"),
    },
    {
      title: "Turn on token rotation only after refresh works in a dev app",
      detail:
        "Without rotation, the access token does not expire. With rotation, it expires every 12 hours (expires_in 43200) and the refresh token rotates. The setting cannot be disabled. Marketplace apps enable it under Published App Settings; other apps under OAuth & Permissions.",
      actor: "you",
      url: rotation,
      urlLabel: "Using token rotation",
      ...documented(rotation, "Using token rotation"),
    },
  ],
  blockers: [
    {
      problem: "A customer workspace cannot install the app",
      why: "Until public distribution is on, the app only exists in its associated workspace. Separately, a workspace can require admin approval or allow only Marketplace apps.",
      fix: "Finish the distribution checklist and activate public distribution for a pilot. If the workspace policy requires a listed app, the Marketplace submission is the path, and the wait is the review.",
      ...documented(dist, "App lifecycle & distribution"),
    },
    {
      problem: "Marketplace submission is blocked",
      why: "The review guide says apps not installed on 10 or more active workspaces are blocked from submitting, and apps that are unfinished are returned.",
      fix: "Pilot the unlisted app until you have those installs and a reviewer can complete install, use, and uninstall on a workspace that is not your development workspace.",
      ...documented(review, "Slack Marketplace review process"),
    },
    {
      problem: "Review rejects the scopes",
      why: "Legacy and restricted scopes called out in the review guide are not supported for new Marketplace submissions. Justifications that describe unbuilt features fail. Broad history scopes draw a closer look.",
      fix: "Remove identity.*, admin.*, search:read, triggers:*, and the other listed legacy scopes. Tie every remaining scope to a feature the reviewer can use.",
      ...documented(review, "Slack Marketplace review process"),
    },
    {
      problem: "You enabled token rotation and every install died overnight",
      why: "Rotation cannot be turned off. New access tokens expire in 12 hours. The refresh token you just used is revoked after a short grace period. More than two active tokens and Slack revokes the oldest extra one.",
      fix: "Practice the oauth.v2.access refresh on a development app. Store the newest refresh token every time. Schedule the refresh before expires_in.",
      ...documented(rotation, "Using token rotation"),
    },
    {
      problem: "You added a scope and events stopped arriving",
      why: "Scope changes do not rewrite existing tokens. Event subscriptions update in config immediately, but delivery is filtered by the scopes actually installed. The manifest API sets permissions_updated when OAuth fields change.",
      fix: "Send existing workspaces through install again when you add a scope or an event that needs a new scope.",
      ...documented(dist, "App lifecycle & distribution"),
    },
  ],
  redirectUri: {
    summary:
      "Once the app is distributable, OAuth redirect URLs must support SSL. Redirect URL changes apply to new OAuth flows immediately and do not require a reinstall, though the manifest API can still report permissions_updated.",
    rules: [
      "Use HTTPS for redirect URLs on a distributed app.",
      "A localhost exception is not stated on the distribution page. Confirm it in the OAuth settings before you rely on http://localhost.",
      "Changing the redirect URL does not by itself force every customer to reinstall.",
    ],
    ...documented(dist, "App lifecycle & distribution"),
  },
  tokens: {
    accessToken:
      "Without token rotation, the access token does not expire. With rotation, it expires every 12 hours. The sample oauth.v2.exchange response shows expires_in 43200.",
    refreshToken:
      "Rotation adds a refresh token (xoxe-…). Each refresh returns a new refresh token and revokes the one you used, after a short grace period. There is no refresh token while rotation is off.",
    nuances: [
      "Rotation cannot be disabled after you enable it.",
      "Enabling rotation does not convert tokens that were already issued; it applies to newly issued tokens. The distribution page says settings.token_rotation_enabled takes effect for newly issued tokens.",
      "Bolt frameworks can refresh for you, but you still store the latest refresh token.",
      "A limit of two active tokens applies if you refresh repeatedly inside the 12-hour window.",
    ],
    ...documented(rotation, "Using token rotation"),
  },
  sources: [
    { title: "App lifecycle & distribution", url: dist, usedFor: "Own workspace vs unlisted distribution vs Marketplace, SSL, reinstall rules" },
    { title: "Slack Marketplace review process", url: review, usedFor: "10-week and 6-week review, 10-workspace prerequisite, rejected scopes" },
    { title: "Using token rotation", url: rotation, usedFor: "12-hour expiry, irreversible rotation, refresh rotation" },
    { title: "Installing with OAuth", url: oauth, usedFor: "OAuth install flow for distributed apps" },
  ],
  uncertainties: [
    "The distribution checklist items are described as a checklist in the dashboard, not fully enumerated in the narrative this pass read.",
    "Whether http://localhost is accepted as an OAuth redirect on an undistributed app was not confirmed from a settings screenshot.",
    "The 10-week figure is “generally” and “up to”, not a guaranteed SLA. Slack says they try to handle small changes faster.",
    "No app was created in api.slack.com for this guide.",
  ],
};

export default guide;
