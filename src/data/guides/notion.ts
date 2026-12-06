import { documented, uncertain } from "@/data/cite";
import { VERIFIED_ON, type Guide } from "@/lib/schema";

const auth = "https://developers.notion.com/guides/authorization/overview";
const pub = "https://developers.notion.com/guides/connections-and-tokens/public-integrations/overview";
const oauth = "https://developers.notion.com/guides/connections-and-tokens/oauth-integrations/overview";
const token = "https://developers.notion.com/reference/create-a-token";
const refresh = "https://developers.notion.com/reference/refresh-a-token";
const mcp = "https://developers.notion.com/guides/mcp/build-mcp-client";
const internal = "https://developers.notion.com/guides/connections-and-tokens/rotate-internal-connection-tokens";

const guide: Guide = {
  slug: "notion",
  normalizedKey: "notion",
  origin: "library",
  lastVerified: VERIFIED_ON,
  handsOnTestNotes: "",
  appName: "Notion",
  aliases: ["notion", "notion.so", "notion.com"],
  website: "https://www.notion.so",
  logoDomain: "notion.so",
  category: "Workspace",
  summary:
    "A public Notion connection uses OAuth and can be authorized as soon as the redirect URI is saved. Marketplace review is not required to start. What makes it more than a trivial setup is the page picker — the token only sees pages the user shares — and a refresh token you have to store and rotate.",
  difficulty: "medium",
  difficultyReason:
    "There is no approval wait to run OAuth, but installation scope is permanent and access is limited to pages the user picks. That is the easy end of medium.",
  consoleUrl: "https://www.notion.so/my-integrations",
  consoleLabel: "Notion Developer portal",
  effortRank: 2,
  time: {
    handsOn: "30–60 minutes",
    handsOnNote:
      "Estimate for creating a public connection, implementing the code exchange, and one successful page-picker grant. Notion does not publish a duration.",
    approvalWait: "None to start OAuth",
    approvalNote:
      "Authorization can start as soon as client credentials and the redirect URI are set. Marketplace submission is optional and is a separate review if you want to be listed.",
    handsOnEvidence: "uncertain",
    approvalEvidence: "documented",
    approvalWaitBand: "none",
    approvalSourceUrl: auth,
    approvalSourceTitle: "Authorization",
  },
  canStartWithoutApproval: {
    answer: "yes",
    summary:
      "Notion's authorization guide says you can start authorization as soon as the integration's client credentials and redirect URI are configured. Marketplace submission or review is not required. Choose “Any workspace” if strangers should be able to install it; that choice cannot be changed later.",
    limits: [
      "The user only shares pages and databases they have full access to. Parent pages include their children.",
      "Each member of a workspace authorizes separately. One person's grant does not cover their teammates.",
      "If the user cancels, Notion redirects to your URI with error=access_denied.",
      "An internal connection or personal access token is a different credential and will not become a public OAuth install.",
    ],
    ...documented(auth, "Authorization"),
  },
  prerequisites: [
    {
      name: "Notion account and Developer portal",
      required: "required",
      detail:
        "Create the connection from Developer connections in the Developer portal. The workspace you are in becomes the development workspace and cannot be changed later. Internal connections additionally require you to be a workspace owner; the public-integration pages do not repeat that sentence for OAuth.",
      ...documented(pub, "Public integrations"),
    },
    {
      name: "Redirect URI",
      required: "required",
      detail:
        "Add one or more redirect URIs when you create the OAuth connection. The authorize URL must send redirect_uri, and the token request must repeat it when you supplied it on the authorize URL or when more than one URI is configured.",
      ...documented(auth, "Authorization"),
    },
    {
      name: "OAuth client id and secret",
      required: "required",
      detail:
        "Copy both from the Configuration tab. Token requests use HTTP Basic auth with base64(client_id:client_secret). Do not commit them.",
      ...documented(auth, "Authorization"),
    },
    {
      name: "Capabilities",
      required: "required",
      detail:
        "On the Configuration tab, choose the capabilities the connection needs. The consent screen describes those capabilities to the user. A separate scope-by-scope review tier for starting OAuth is not described.",
      ...documented(oauth, "OAuth integrations"),
    },
    {
      name: "Privacy policy and Marketplace assets",
      required: "required-to-publish",
      detail:
        "Listing details (description, category, images) are managed in the Listings section and are not part of starting OAuth. This pass did not read the Marketplace submission checklist, so treat extra listing requirements as not yet verified here.",
      ...uncertain(),
    },
  ],
  scopeTiers: [
    {
      name: "OAuth connection, any capabilities you select",
      summary:
        "Public OAuth does not have a Google-style sensitive/restricted split in the pages read for this guide. The user sees the connection's capabilities and then picks pages. Marketplace review is about being listed, not about the first install.",
      scopes: ["capabilities selected on the Configuration tab", "page access chosen in the picker"],
      triggersReview: false,
      ...documented(auth, "Authorization"),
    },
    {
      name: "Marketplace listing",
      summary:
        "Choosing “Any workspace” makes the integration eligible for Marketplace listing, subject to review. Listing is optional. Installation scope cannot be widened later; if you chose specific workspaces, you create a new connection to list it.",
      scopes: ["Marketplace listing (distribution, not an API scope)"],
      triggersReview: true,
      ...documented(pub, "Public integrations"),
    },
  ],
  steps: [
    {
      title: "Create an OAuth connection",
      detail:
        "In the Developer portal, select New connection. Name it, choose OAuth, add redirect URIs, and set Installable in to Any workspace if it should be public. The installation scope is permanent.",
      actor: "you",
      url: "https://www.notion.so/my-integrations",
      urlLabel: "Developer portal",
      ...documented(pub, "Public integrations"),
    },
    {
      title: "Select capabilities and copy the credentials",
      detail:
        "On Configuration, choose capabilities, then copy the OAuth client id, client secret, and the authorization URL Notion shows you. An agent should read these from the environment, not from the repo.",
      actor: "you",
      url: oauth,
      urlLabel: "OAuth integrations",
      ...documented(oauth, "OAuth integrations"),
    },
    {
      title: "Send the user to the authorize URL",
      detail:
        "The URL starts at https://api.notion.com/v1/oauth/authorize with client_id, redirect_uri, response_type=code, and owner=user. Add state. The user either picks pages or cancels.",
      actor: "agent",
      url: auth,
      urlLabel: "Authorization overview",
      ...documented(auth, "Authorization"),
    },
    {
      title: "Exchange the code for tokens",
      detail:
        "POST https://api.notion.com/v1/oauth/token with Basic auth and JSON grant_type=authorization_code, the code, and the same redirect_uri when it is required. Store access_token, refresh_token, bot_id, and workspace_id from the response.",
      actor: "agent",
      url: token,
      urlLabel: "Create a token",
      ...documented(auth, "Authorization"),
    },
    {
      title: "Call the API with the version header",
      detail:
        "Send Authorization: Bearer and Notion-Version on REST calls. The authorization guide's example uses Notion-Version 2026-12-01. Use the version you built against, and expect empty results if the user never shared a page.",
      actor: "agent",
      url: auth,
      urlLabel: "Authorization",
      ...documented(auth, "Authorization"),
    },
    {
      title: "Refresh before the access token dies",
      detail:
        "POST the same token endpoint with grant_type=refresh_token and the refresh token. Notion returns a new access token and a new refresh token. Persist the new pair. The create/refresh reference schema includes expires_in; do not hard-code a lifetime.",
      actor: "agent",
      url: refresh,
      urlLabel: "Refresh a token",
      ...documented(refresh, "Refresh a token"),
    },
  ],
  blockers: [
    {
      problem: "The integration returns nothing, or 404s on pages you expected",
      why: "OAuth access is the pages the user selected. The picker only lists pages they can fully share. Sharing a parent includes children; not sharing a page means the API cannot see it.",
      fix: "Send the user through the picker again and select the parent page. Do not confuse this with an internal connection, which is added from a page's Add connections menu.",
      ...documented(auth, "Authorization"),
    },
    {
      problem: "You needed every workspace, but the connection is locked to a few",
      why: "Installation scope is chosen at creation and cannot be changed. “Any workspace” is what makes a public install, and a Marketplace listing, possible.",
      fix: "Create a new connection with Any workspace. The old one stays scoped.",
      ...documented(pub, "Public integrations"),
    },
    {
      problem: "Token exchange says the redirect URI is wrong",
      why: "If the authorize URL included redirect_uri, or the connection has more than one redirect URI, the token request must send that same redirect_uri. Otherwise the field is not allowed.",
      fix: "Send the identical redirect URI on the authorize URL and the token request whenever more than one is configured.",
      ...documented(auth, "Authorization"),
    },
    {
      problem: "Refresh works once, then the stored refresh token is dead",
      why: "Refreshing issues a new refresh token. The authorization guide tells you to store the pair from every successful authorization, including re-authorization.",
      fix: "Write the new refresh token in the same transaction as the new access token.",
      ...documented(auth, "Authorization"),
    },
    {
      problem: "You treated an internal token as if it never expires, and used that rule for OAuth",
      why: "Internal connection tokens can be set to “No expiration”, and that token-exchange flow does not return a refresh token. Public OAuth is a different response: it returns a refresh token, and the reference schema includes expires_in.",
      fix: "Keep the two credentials apart. For OAuth, read expires_in from the token response.",
      ...documented(internal, "Rotate an internal connection's API token"),
    },
  ],
  redirectUri: {
    summary:
      "Redirect URIs are saved on the connection. The sample authorize link uses a URL-encoded redirect_uri, and Notion returns ?code= or ?error=access_denied to it.",
    rules: [
      "Register every redirect URI before you send it.",
      "Repeat redirect_uri on the token request when the authorize step sent one, or when several URIs are configured.",
      "The pages read here do not spell out a localhost exception or a trailing-slash rule. Match the string you saved.",
    ],
    ...documented(auth, "Authorization"),
  },
  tokens: {
    accessToken:
      "The OAuth token response includes access_token. The create-token reference schema includes expires_in (integer). The MCP client guide says access tokens currently last about eight hours, that this can change, and that you should use expires_in rather than a constant.",
    refreshToken:
      "refresh_token is required in the OAuth response described by the authorization guide. Refreshing returns a new pair. The MCP client guide says refresh tokens have a maximum lifetime of 180 days. The REST authorization narrative does not repeat that number.",
    nuances: [
      "Do not hard-code eight hours. Read expires_in when it is present.",
      "bot_id identifies the authorization. Re-authorization can return a new pair; store each one.",
      "Internal tokens with “No expiration” are not this flow.",
      "The eight-hour and 180-day figures are published on the MCP client guide. Whether every public REST token uses those exact numbers is not stated on the authorization overview.",
    ],
    ...documented(mcp, "Build an MCP client"),
  },
  sources: [
    { title: "Authorization", url: auth, usedFor: "OAuth steps, page picker, no Marketplace review required to start, token fields" },
    { title: "Public integrations", url: pub, usedFor: "Any workspace, listing is optional, per-user authorization" },
    { title: "OAuth integrations", url: oauth, usedFor: "Create flow and capabilities on the Configuration tab" },
    { title: "Create a token", url: token, usedFor: "Token endpoint and expires_in in the schema" },
    { title: "Refresh a token", url: refresh, usedFor: "Refresh grant and rotated refresh tokens" },
    { title: "Build an MCP client", url: mcp, usedFor: "About eight hours, 180-day refresh maximum, use expires_in" },
    { title: "Rotate an internal connection's API token", url: internal, usedFor: "Internal tokens can be set to no expiration; that is not public OAuth" },
  ],
  uncertainties: [
    "The ~8 hour access-token lifetime and 180-day refresh maximum are written on the MCP client guide. The REST authorization overview lists refresh_token but does not state a duration. Treat the numbers as documented for that MCP page and uncertain as a universal REST constant.",
    "Whether a non-owner can create a public OAuth connection is not stated. Workspace owner is explicit for internal connections.",
    "Marketplace review time and the full listing checklist were not read.",
    "Redirect URI matching rules (https-only, localhost, trailing slash) were not quoted from a dedicated redirect-URI page.",
    "No console click-through was done. handsOnTestNotes is empty on purpose.",
  ],
};

export default guide;
