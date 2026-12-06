import { documented, uncertain } from "@/data/cite";
import { VERIFIED_ON, type Guide } from "@/lib/schema";

const oauth = "https://developers.zoom.us/docs/integrations/oauth/";
const review = "https://developers.zoom.us/docs/distribute/app-review-process/";
const share = "https://developers.zoom.us/docs/distribute/sharing-private-and-beta-apps/";
const before = "https://developers.zoom.us/docs/build-flow/before-you-build/";
const creds = "https://developers.zoom.us/docs/build-flow/basic-info/app-credentials/";
const security = "https://developers.zoom.us/docs/distribute/security-requirements/";

const guide: Guide = {
  slug: "zoom",
  normalizedKey: "zoom",
  origin: "library",
  lastVerified: VERIFIED_ON,
  handsOnTestNotes: "",
  appName: "Zoom",
  aliases: ["zoom", "zoom.us", "zoom.com"],
  website: "https://zoom.us",
  logoDomain: "zoom.us",
  category: "Meetings",
  summary:
    "You can build a Zoom General app and authorize it from Local Test with development credentials before any Marketplace review. Private apps stay inside your Zoom account. Publishing a listed or unlisted app is a Marketplace review that includes a security review. Zoom's review-process page does not publish how long that review takes.",
  difficulty: "medium",
  difficultyReason:
    "Development and private use do not wait on Marketplace review. Publishing, even as an unlisted app, does — and the security review is part of that submission.",
  consoleUrl: "https://marketplace.zoom.us/develop/create",
  consoleLabel: "Zoom Marketplace build flow",
  effortRank: 3,
  time: {
    handsOn: "1–3 hours",
    handsOnNote:
      "Estimate to create a General app, add a redirect URL and scopes, and complete Add App Now on Local Test. Zoom does not publish this number.",
    approvalWait: "None for local or private use · review required to publish",
    approvalNote:
      "Public and unlisted apps go through Marketplace review. Private apps do not. Sharing a beta app outside your account needs a separate authorization-URL approval, documented as a response in no longer than 3–4 business days, and the URL is then shareable for 4 weeks. The duration of the full publish review is not stated on the review-process page.",
    handsOnEvidence: "uncertain",
    approvalEvidence: "documented",
    approvalWaitBand: "unspecified",
    approvalSourceUrl: review,
    approvalSourceTitle: "App Review Process",
  },
  canStartWithoutApproval: {
    answer: "partial",
    summary:
      "From Local Test, choose Add App Now and authorize with the development client id and secret. Private apps are shared only with people on your Zoom account, via an authorization URL, and are not Marketplace-reviewed. Beta apps that leave your account need Zoom to approve the share link.",
    limits: [
      "Private apps cannot be published to the Marketplace. Access is your Zoom account only.",
      "A beta share outside your account requires Request to Share. Zoom documents a response in no longer than 3–4 business days, then a 4-week window for new users.",
      "That beta request asks for a privacy policy, SSDLC documentation, and SAST and DAST evidence. It is not a substitute for Marketplace publication.",
      "A published app, listed or unlisted, goes through Marketplace review. Private distribution does not.",
    ],
    ...documented(share, "Sharing Private and Beta Apps"),
  },
  prerequisites: [
    {
      name: "Zoom developer account and a build-flow app",
      required: "required",
      detail:
        "Create the app in the Zoom Marketplace build flow. You get development and production credentials. Use development credentials before the app is published and when you submit an update. Use the production client id for the first publish request.",
      ...documented(creds, "App Credentials"),
    },
    {
      name: "OAuth redirect URL",
      required: "required",
      detail:
        "The user-authorization flow redirects to the OAuth Redirect URL configured on the app, with ?code=. For a Marketplace submission, the allow list must be HTTPS on a fully qualified domain. Localhost, unowned ngrok domains, and default herokuapp.com domains are called out as problems.",
      ...documented(security, "Security requirements for Zoom Marketplace apps"),
    },
    {
      name: "Scopes declared on the app",
      required: "required",
      detail:
        "The token response echoes the scopes that were granted. Security review checks that you requested the minimum. Adding scopes or webhook settings prompts the user to authorize again.",
      ...documented(review, "App Review Process"),
    },
    {
      name: "Privacy policy, technical design, and security docs to publish",
      required: "required-to-publish",
      detail:
        "Submission completeness checks metadata, technical design documentation, and security information. Deauthorization of a production app must be handled by deleting that user's data. Beta external sharing has its own packet: privacy policy, SSDLC, SAST, DAST, plus three of five extra security artifacts.",
      ...documented(review, "App Review Process"),
    },
    {
      name: "Paid Zoom plan",
      required: "sometimes",
      detail:
        "The pages read for this guide do not say a paid plan is required to create an OAuth app or to run Local Test. Some Zoom APIs are account-type specific. Treat a paid-plan requirement as unconfirmed here.",
      ...uncertain(),
    },
  ],
  scopeTiers: [
    {
      name: "Scopes while you are still in development or private",
      summary:
        "Local Test and private distribution do not go through the Marketplace security review. You still only receive the scopes on the token, and changing scopes forces a new authorization.",
      scopes: ["user:read:user", "meeting scopes you add on the app"],
      triggersReview: false,
      ...documented(before, "Before you start"),
    },
    {
      name: "Scopes on a published app",
      summary:
        "The Marketplace security review checks least privilege and can ask you to remove unused scopes. This pass did not find a separate public list of “sensitive Zoom scopes” analogous to Google's restricted list, so individual scope names should be checked in the build flow.",
      scopes: ["whatever you submit with the publish request"],
      triggersReview: true,
      ...documented(review, "App Review Process"),
    },
  ],
  steps: [
    {
      title: "Create a General app in the build flow",
      detail:
        "Use the Marketplace develop flow and choose how the app will be distributed. Internal, private, and beta are the ways to avoid a full publish review. Published listed and published unlisted both require review.",
      actor: "you",
      url: "https://marketplace.zoom.us/develop/create",
      urlLabel: "Create an app",
      ...documented(before, "Before you start"),
    },
    {
      title: "Add the redirect URL and the scopes you will call",
      detail:
        "Put the OAuth redirect URL on the app and add only the scopes the calls need. Use the development client id and secret until you are publishing for the first time.",
      actor: "you",
      url: creds,
      urlLabel: "Development vs production credentials",
      ...documented(creds, "App Credentials"),
    },
    {
      title: "Authorize from Local Test",
      detail:
        "Open Local Test and choose Add App Now, or send the browser to https://zoom.us/oauth/authorize?response_type=code&client_id=…&redirect_uri=…. An agent can build that URL. You have to be the Zoom user who approves it.",
      actor: "you",
      url: oauth,
      urlLabel: "OAuth 2.0",
      ...documented(oauth, "OAuth 2.0"),
    },
    {
      title: "Exchange the code on your server and cache the token",
      detail:
        "POST https://zoom.us/oauth/token with Basic client_id:client_secret, grant_type=authorization_code, the code, and the same redirect_uri. Call this from a server unless you are using PKCE with a public client. Cache the access token until it expires instead of minting one before every API call.",
      actor: "agent",
      url: oauth,
      urlLabel: "Exchange the authorization code",
      ...documented(oauth, "OAuth 2.0"),
    },
    {
      title: "Refresh with the latest refresh token",
      detail:
        "POST grant_type=refresh_token with the newest refresh_token. General-app access tokens expire after one hour. Refresh tokens expire after 90 days. Always keep the refresh token from the latest response.",
      actor: "agent",
      url: oauth,
      urlLabel: "Refresh an access token",
      ...documented(oauth, "OAuth 2.0"),
    },
    {
      title: "Share privately, or ask before a beta leaves your account",
      detail:
        "A private app's authorization URL is only for members of your Zoom account. To let outside testers in, use Beta Test → Request to Share and wait for the approval email. Do not publish Zoom branding while you are in that window.",
      actor: "you",
      url: share,
      urlLabel: "Sharing private and beta apps",
      ...documented(share, "Sharing Private and Beta Apps"),
    },
    {
      title: "Submit production credentials when you want it published",
      detail:
        "Public and unlisted apps are reviewed for completeness, functionality, usability, compliance, and security, including OWASP-oriented testing and scope minimization. Use the production client id on the first publish submission. The review page does not give a calendar SLA.",
      actor: "provider",
      url: review,
      urlLabel: "App review process",
      ...documented(review, "App Review Process"),
    },
  ],
  blockers: [
    {
      problem: "The first publish submission is tested against the wrong client",
      why: "Zoom says to use the production client id for the initial publish request, and the development client id for update submissions and for pre-publish testing.",
      fix: "Swap to the production client id and secret before the first Create submission. Keep using development credentials for the update you send later.",
      ...documented(creds, "App Credentials"),
    },
    {
      problem: "Review flags the app for requesting a token on every API call",
      why: "The security requirements say to cache authentication responses and reuse the access token until it expires, then refresh. An access token lasts one hour.",
      fix: "Store expires_in and the refresh token. Do not call /oauth/token ahead of every Zoom API request.",
      ...documented(security, "Security requirements for Zoom Marketplace apps"),
    },
    {
      problem: "The redirect allow list has localhost, ngrok, or a default Heroku hostname",
      why: "Marketplace URL rules require HTTPS and a fully qualified domain. Localhost is called out as something to avoid. ngrok is only acceptable if you can prove ownership. Default herokuapp.com domains should be replaced with a custom domain.",
      fix: "Submit the production redirect only. Keep localhost on the development credential if you still need it there, not on the publish allow list.",
      ...documented(security, "Security requirements for Zoom Marketplace apps"),
    },
    {
      problem: "A beta link was shared outside the account and Zoom rejected it",
      why: "External beta sharing is an approval, not a free URL. The packet includes a privacy policy, SSDLC docs, and real SAST and DAST output, not a written summary. The approved URL lasts 4 weeks for new users.",
      fix: "Stay on a private app, limited to your own account, until that packet is ready. Users who already added the app are not removed when the URL expires.",
      ...documented(share, "Sharing Private and Beta Apps"),
    },
    {
      problem: "Users removed the app and their data is still in your database",
      why: "When a user deauthorizes a production app, Zoom POSTs app_deauthorized to the endpoint on your listing. Apps must delete the associated user data. Verify the webhook or the endpoint is easy to abuse.",
      fix: "Implement the deauthorization handler before you publish, and delete that user's Zoom data when the event arrives.",
      ...documented(oauth, "OAuth 2.0"),
    },
  ],
  redirectUri: {
    summary:
      "The authorize URL's redirect_uri must be the OAuth Redirect URL on the app. The token exchange sends that same redirect_uri. Published apps also fill an allow list, and Zoom tells you to keep it aligned with the redirect field.",
    rules: [
      "Development can use the redirect you configured for Local Test.",
      "A publish submission should use HTTPS on a domain you control. The security page says to avoid localhost, unproven ngrok hosts, and default Heroku app domains.",
      "Include state on the authorize URL if you need to match the response to the request.",
    ],
    ...documented(security, "Security requirements for Zoom Marketplace apps"),
  },
  tokens: {
    accessToken:
      "For a General app's user OAuth flow, the access token expires after one hour. The sample responses show expires_in of 3600 or 3599. Server-to-Server and chatbot client-credentials tokens also expire after one hour and do not use a refresh token.",
    refreshToken:
      "User OAuth and device-flow responses include a refresh token. Refresh tokens expire after 90 days. Use the newest refresh token on the next refresh. If it expires, send the user through authorize again.",
    nuances: [
      "Call the token endpoint from your server for a confidential client. A browser call exposes the secret and fails CORS. PKCE is the path with no client secret.",
      "Multiple-auth token mode, so older access tokens keep working, is requested from Zoom Support. Turning on a public client does not enable it by itself.",
      "Scopes or webhook changes cause Zoom to prompt for authorization again before a new code is issued.",
    ],
    ...documented(oauth, "OAuth 2.0"),
  },
  sources: [
    { title: "OAuth 2.0", url: oauth, usedFor: "Authorize, token, refresh, 1-hour access tokens, 90-day refresh tokens, deauthorization" },
    { title: "App Review Process", url: review, usedFor: "Public and unlisted apps are reviewed; private and beta are not; security review contents" },
    { title: "Sharing Private and Beta Apps", url: share, usedFor: "Account-only private apps, 3–4 business day beta approval, 4-week URL" },
    { title: "Before you start", url: before, usedFor: "Internal, private, beta, listed, and unlisted distribution" },
    { title: "App Credentials", url: creds, usedFor: "Development vs production client ids" },
    { title: "Security requirements for Zoom Marketplace apps", url: security, usedFor: "Redirect allow list, HTTPS, cache tokens" },
  ],
  uncertainties: [
    "The Marketplace publish review has no duration on the review-process page. The 3–4 business days figure is only for beta authorization-URL approval.",
    "A single published list of which Zoom scopes are treated as sensitive was not found in the pages read here.",
    "Whether Local Test works on a free Zoom account was not stated.",
    "No app was created in the Zoom Marketplace for this guide.",
  ],
};

export default guide;
