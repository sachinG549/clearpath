import { documented } from "@/data/cite";
import { VERIFIED_ON, type Guide } from "@/lib/schema";

const oauth = "https://developers.google.com/identity/protocols/oauth2";
const web = "https://developers.google.com/identity/protocols/oauth2/web-server";
const sensitive = "https://developers.google.com/identity/protocols/oauth2/production-readiness/sensitive-scope-verification";
const restricted = "https://developers.google.com/identity/protocols/oauth2/production-readiness/restricted-scope-verification";
const audience = "https://support.google.com/cloud/answer/15549945?hl=en";
const gmail = "https://developers.google.com/workspace/gmail/api/auth/scopes";

const guide: Guide = {
  slug: "google",
  normalizedKey: "google",
  origin: "library",
  lastVerified: VERIFIED_ON,
  handsOnTestNotes: "",
  appName: "Google / Gmail",
  aliases: ["google", "gmail", "google mail", "gmail.com", "google.com", "googlemail"],
  website: "https://developers.google.com/workspace/gmail",
  logoDomain: "gmail.com",
  category: "Email and identity",
  summary:
    "You can build a Gmail integration today in Testing, with up to 100 test users, and skip verification while you are still in development. Publishing it so any Google Account can grant Gmail scopes is a different project: those scopes are restricted, brand verification has to be published first, and if a server can see the mail you also complete an annual CASA security assessment. Google says sensitive-scope verification can take up to 10 days, and restricted-scope verification can take several weeks.",
  difficulty: "hard",
  difficultyReason:
    "Testing mode is enough to build. Gmail's restricted scopes, the demo-video review, and CASA are what turn a working prototype into a multi-week launch.",
  consoleUrl: "https://console.cloud.google.com/auth/overview",
  consoleLabel: "Google Auth Platform overview",
  effortRank: 4,
  time: {
    handsOn: "1–2 hours to a testing-mode client",
    handsOnNote:
      "Estimate for a Cloud project, the Gmail API, a Web OAuth client, and one test user. The verification packet — domain, privacy policy, justifications, unlisted YouTube demo — is additional and not timed by Google as a single number.",
    approvalWait: "None while Testing · up to 10 days sensitive · several weeks if restricted",
    approvalNote:
      "Sensitive-scope verification can take up to 10 days. Restricted scopes, which include the Gmail scopes on the Gmail scope page, can take several weeks when a security assessment is required. CASA is repeated at least every 12 months. Branding's automated check usually completes in a few minutes, and a passing result must be published within 7 days.",
    handsOnEvidence: "uncertain",
    approvalEvidence: "documented",
    approvalWaitBand: "weeks",
    approvalSourceUrl: restricted,
    approvalSourceTitle: "Restricted scope verification",
  },
  canStartWithoutApproval: {
    answer: "partial",
    summary:
      "Leave the publishing status at Testing. Verification is not required for development, testing, or staging. Only the Google Accounts you add as test users can grant sensitive or restricted scopes, the consent screen shows a warning, and those grants expire after seven days.",
    limits: [
      "Testing is capped at 100 test users. Adding someone consumes a slot.",
      "A test user's grant, including a refresh token from access_type=offline, expires seven days later, unless the only scopes are openid, userinfo.email, and userinfo.profile.",
      "An unverified app that is not in that narrow profile exception also has a user cap. The sensitive-scope page states the cap exists and does not restate the number next to the personal-use note.",
      "A Google Workspace app set to Internal user type can skip brand verification for people inside that organization, but an admin may still have to allow it. Domain-wide install of sensitive or restricted scopes still requires app verification.",
      "Workspace admins and Advanced Protection accounts can block the consent even for a test user.",
    ],
    ...documented(audience, "Manage App Audience"),
  },
  prerequisites: [
    {
      name: "Google Cloud project and Gmail API",
      required: "required",
      detail:
        "The OAuth client lives in a Cloud project. Enable the Gmail API on that project before you request Gmail scopes. Google recommends a separate project for testing and for production.",
      ...documented(sensitive, "Sensitive scope verification"),
    },
    {
      name: "OAuth client (Web application) and redirect URI",
      required: "required",
      detail:
        "Create a Web application client. Authorized redirect URIs must match exactly, including scheme, case, and trailing slash. For testing, http://localhost:8080 is the example Google uses. A mismatch returns redirect_uri_mismatch.",
      ...documented(web, "Using OAuth 2.0 for Web Server Applications"),
    },
    {
      name: "Test users, while you stay in Testing",
      required: "required",
      detail:
        "Add every Google Account that will grant access, up to 100. They see a warning that the app is unverified. You do not add them if the only scopes are name, email, and profile.",
      ...documented(audience, "Manage App Audience"),
    },
    {
      name: "Verified domain, homepage, and privacy policy",
      required: "required-to-publish",
      detail:
        "Brand verification requires the authorized domains verified in Search Console by an Owner or Editor on the project. The homepage must be public, obviously about the app, and not only a Play Store or Facebook link. The privacy policy must be on that same domain, linked from the homepage and the consent screen, and it must describe how you access, use, store, or share Google user data.",
      ...documented(sensitive, "Sensitive scope verification"),
    },
    {
      name: "Unlisted YouTube demo and scope justifications",
      required: "required-to-publish",
      detail:
        "Sensitive and restricted data-access review asks for a justification of each scope, why a narrower scope is not enough, and a YouTube video set to Unlisted. The video has to show the consent screen, the app name, the OAuth client id in the address bar, and the product feature each scope unlocks. Publish branding before you can request data-access verification.",
      ...documented(sensitive, "Sensitive scope verification"),
    },
    {
      name: "CASA security assessment, if a server can see restricted data",
      required: "required-to-publish",
      detail:
        "If the app accesses restricted-scope data from or through a server, an independent assessor empanelled by Google must complete a Cloud Application Security Assessment (CASA), using the App Defense Alliance framework. Keep the Letter of Assessment current: re-verification and a new assessment are required at least every 12 months, and a new restricted scope can force another assessment.",
      ...documented(restricted, "Restricted scope verification"),
    },
  ],
  scopeTiers: [
    {
      name: "Non-sensitive sign-in",
      summary:
        "openid, userinfo.email, and userinfo.profile are the sign-in set. In Testing they do not force the 7-day expiry or the test-user list, as long as you request nothing else. Brand verification is still the path if you want a published brand, and its automated check usually finishes in a few minutes.",
      scopes: ["openid", "https://www.googleapis.com/auth/userinfo.email", "https://www.googleapis.com/auth/userinfo.profile"],
      triggersReview: false,
      ...documented(audience, "Manage App Audience"),
    },
    {
      name: "Sensitive scopes",
      summary:
        "Google's example of a sensitive scope is reading Calendar events. Sensitive scopes need verification before any Google Account can grant them, outside the testing and internal exceptions. The review can take up to 10 days and includes a demo video. Workspace admins can block sensitive scopes unless the client is trusted.",
      scopes: ["https://www.googleapis.com/auth/calendar", "other scopes the Data Access page classifies as sensitive"],
      triggersReview: true,
      ...documented(sensitive, "Sensitive scope verification"),
    },
    {
      name: "Restricted Gmail scopes",
      summary:
        "The Gmail scope page lists these as restricted. Restricted verification applies before any Google Account can grant them outside the testing exception. Server-side access adds the annual security assessment. Several weeks is the timeline Google gives for that path.",
      scopes: [
        "https://mail.google.com/",
        "https://www.googleapis.com/auth/gmail.readonly",
        "https://www.googleapis.com/auth/gmail.modify",
        "https://www.googleapis.com/auth/gmail.compose",
        "https://www.googleapis.com/auth/gmail.insert",
        "https://www.googleapis.com/auth/gmail.metadata",
        "https://www.googleapis.com/auth/gmail.settings.basic",
        "https://www.googleapis.com/auth/gmail.settings.sharing",
      ],
      triggersReview: true,
      ...documented(gmail, "Choose Gmail API scopes"),
    },
  ],
  steps: [
    {
      title: "Create a Cloud project and enable the Gmail API",
      detail:
        "Use a project you can throw away for testing. Enable the Gmail API in the API library. Do not submit this project for verification until the product is the one you want the public to authorize.",
      actor: "you",
      url: "https://console.cloud.google.com/apis/library/gmail.googleapis.com",
      urlLabel: "Gmail API library",
      ...documented(sensitive, "Sensitive scope verification"),
    },
    {
      title: "Configure branding and leave the app in Testing",
      detail:
        "On the Auth Platform branding and audience pages, set the app name and support email, and keep publishing status at Testing. Add the Google Accounts that will click through consent. They will see the unverified-app warning.",
      actor: "you",
      url: "https://console.cloud.google.com/auth/audience",
      urlLabel: "Audience",
      ...documented(audience, "Manage App Audience"),
    },
    {
      title: "Create a Web OAuth client",
      detail:
        "On the Clients page, create a Web application client and add the redirect URI, for example http://localhost:8080 while you develop. Copy the client id and client secret into a secret store.",
      actor: "you",
      url: "https://console.cloud.google.com/auth/clients",
      urlLabel: "Clients",
      ...documented(web, "Using OAuth 2.0 for Web Server Applications"),
    },
    {
      title: "Declare the narrowest Gmail scope that does the job",
      detail:
        "Add scopes on the Data Access page. Google classifies them for you. https://mail.google.com/ can permanently delete mail and should be avoided when gmail.modify or gmail.readonly is enough. gmail.settings.sharing is for Workspace admins using domain-wide delegation, not a normal user consent.",
      actor: "you",
      url: "https://console.cloud.google.com/auth/scopes",
      urlLabel: "Data access",
      ...documented(gmail, "Choose Gmail API scopes"),
    },
    {
      title: "Run the web-server OAuth flow with a test user",
      detail:
        "Send the browser to https://accounts.google.com/o/oauth2/v2/auth with client_id, redirect_uri, response_type=code, scope, and access_type=offline if you need a refresh token. An agent can write the exchange to https://oauth2.googleapis.com/token. The test user has to approve the warning screen.",
      actor: "agent",
      url: web,
      urlLabel: "Web server OAuth",
      ...documented(web, "Using OAuth 2.0 for Web Server Applications"),
    },
    {
      title: "Verify the domain and publish branding",
      detail:
        "Verify the homepage domain in Search Console. Fill branding, run Verify Branding, and Publish branding within 7 days of a pass. Data-access review will not start until branding is published. You cannot edit branding while verification is in progress without cancelling it.",
      actor: "you",
      url: "https://console.cloud.google.com/auth/branding",
      urlLabel: "Branding",
      ...documented(sensitive, "Sensitive scope verification"),
    },
    {
      title: "Submit the demo, the justifications, and CASA",
      detail:
        "In the Verification Center, justify every sensitive or restricted scope and link the unlisted YouTube demo. If mail is read or stored on a server you run, book a Google-empanelled assessor for CASA. Google's review continues after the assessor's Letter of Assessment. Restricted verification can take several weeks. Watch the project owner and the support-email inbox; the review pauses when Google asks a question.",
      actor: "provider",
      url: restricted,
      urlLabel: "Restricted scope verification",
      ...documented(restricted, "Restricted scope verification"),
    },
  ],
  blockers: [
    {
      problem: "Only the test users can connect, and they get logged out after a week",
      why: "Testing status limits the app to the test-user list. Grants and refresh tokens expire after seven days when any scope beyond openid, email, and profile is included.",
      fix: "This is expected while you build. Add the account on the Audience page. Do not promise customers a durable Gmail connection until the app is verified and out of Testing.",
      ...documented(audience, "Manage App Audience"),
    },
    {
      problem: "redirect_uri_mismatch",
      why: "Google compares the redirect_uri to the authorized list character by character: scheme, host, path, case, and trailing slash.",
      fix: "Copy the URI from the Clients page into the authorize request and the token exchange. Add http://localhost with the port you actually use.",
      ...documented(web, "Using OAuth 2.0 for Web Server Applications"),
    },
    {
      problem: "The token response has no refresh_token",
      why: "The web-server guide says a refresh token is returned only when the authorization request set access_type to offline.",
      fix: "Send access_type=offline on the consent that should mint a refresh token, and store that refresh token when it appears.",
      ...documented(web, "Using OAuth 2.0 for Web Server Applications"),
    },
    {
      problem: "Verification was rejected or is just sitting there",
      why: "Common documented gaps: homepage or privacy policy not on a verified domain you own, privacy policy silent on Google user data, branding not published, demo missing the client id or a scope's feature, a scope wider than the feature. The review also pauses until you answer email.",
      fix: "Fix the branding page, republish within the 7-day window, and reshoot the demo in English showing the consent screen and each scope in the product. Reply from the inbox listed as developer contact.",
      ...documented(sensitive, "Sensitive scope verification"),
    },
    {
      problem: "You skipped CASA because the app “only displays mail”",
      why: "If restricted Gmail data is accessed from or through a server, the security assessment is required. A browser-only exception is narrower than “we have a backend”. The restricted-scope page is the rule to read before you assume you are exempt.",
      fix: "If your server sees message content, schedule CASA with an empanelled assessor and plan for several weeks plus an annual renewal. If you can keep restricted data on the client, re-read the exception before you rely on it.",
      ...documented(restricted, "Restricted scope verification"),
    },
    {
      problem: "A Workspace customer never sees the consent screen",
      why: "Workspace administrators can restrict third-party access to sensitive and restricted scopes. Advanced Protection can block most non-Google apps. Internal apps still need an admin when the organization requires it.",
      fix: "The customer's admin has to trust the OAuth client id. That is their control, not something Google verification replaces.",
      ...documented(sensitive, "Sensitive scope verification"),
    },
  ],
  redirectUri: {
    summary:
      "Authorized redirect URIs are set on the Web application client. The authorize request and the token exchange must use one of those URIs exactly.",
    rules: [
      "Scheme, case, and trailing slash all count. A mismatch is redirect_uri_mismatch.",
      "http://localhost with a port is explicitly allowed for testing. The web-server guide's examples use http://localhost:8080.",
      "The OAuth out-of-band (OOB) redirect is deprecated. Do not use it.",
    ],
    ...documented(web, "Using OAuth 2.0 for Web Server Applications"),
  },
  tokens: {
    accessToken:
      "The token response includes expires_in, the remaining lifetime in seconds. Treat that value as the lifetime. This pass did not quote a single hardcoded duration from the web-server page beyond “short-lived”, so do not bake in a number.",
    refreshToken:
      "Returned when access_type=offline. In an external Testing app it expires seven days after consent, together with the authorization, unless the only scopes are openid, email, and profile. The OAuth guide lists other reasons a refresh token later stops working; read that section rather than assuming a production refresh token is immortal.",
    nuances: [
      "Testing-mode expiry is the one that surprises agent builders: the connection works on Friday and fails the next Friday.",
      "Store the refresh token when the token response includes one. This pass did not re-quote whether later consents omit it.",
      "Gmail scopes are restricted, so a production refresh token still depends on verification and, for server access, a current CASA assessment.",
      "Service accounts are a different flow and do not by themselves grant access to a consumer's Gmail.",
    ],
    ...documented(oauth, "Using OAuth 2.0 to Access Google APIs"),
  },
  sources: [
    { title: "Using OAuth 2.0 to Access Google APIs", url: oauth, usedFor: "Refresh tokens expire in 7 days while Testing" },
    { title: "OAuth 2.0 for Web Server Applications", url: web, usedFor: "Exact redirect match, localhost, access_type=offline, token endpoint" },
    { title: "Sensitive scope verification", url: sensitive, usedFor: "Up to 10 days, branding, demo video, domain and privacy policy, testing exception" },
    { title: "Restricted scope verification", url: restricted, usedFor: "Several weeks, annual CASA, server-side restricted data" },
    { title: "Manage App Audience", url: audience, usedFor: "100 test users, 7-day grants, warning screen, profile-scope exception" },
    { title: "Choose Gmail API scopes", url: gmail, usedFor: "Which Gmail scopes are restricted" },
  ],
  uncertainties: [
    "The access-token lifetime is documented as expires_in seconds. A fixed 3600 was not quoted from the page used here, so it is not stated as a fact.",
    "The production unverified-app user cap is described, but the number next to the personal-use note was not copied. The number 100 in this guide is the Testing test-user quota.",
    "Other revocation reasons for production refresh tokens (unused tokens, password changes, token limits) live on the OAuth guide and were not each re-quoted.",
    "Scope classification changes. The restricted Gmail list is from the Gmail scopes page as read on 5 December 2026. Re-check Data Access before you submit.",
    "No Cloud Console click-through was done. handsOnTestNotes is empty until someone does.",
  ],
};

export default guide;
