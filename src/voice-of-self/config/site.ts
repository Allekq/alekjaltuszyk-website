import {
  legalDocuments,
  siteDomain,
  siteOrigin,
} from "../../../site.config.mjs";
import { siteRoutes, voiceOfSelfAppStoreHref } from "../../config/routes";
import { withBase } from "../../lib/paths";
import aiUsageBody from "../../content/legal/voice-of-self-ai-use.md?raw";

const contactEmail = "voiceofselfapp@gmail.com";
const supportEmail = contactEmail;
const supportSubject = "Voice of Self support";
const supportDraftLines = [
  "Hi,",
  "",
  "I need help with Voice of Self.",
  "",
  "What happened:",
  "[brief description]",
  "",
  "What I expected instead:",
  "[brief description]",
  "",
  "Device and iOS version (optional):",
  "[device model and OS version]",
  "",
];
const supportBody = supportDraftLines.join("\r\n");
const appStoreHref = voiceOfSelfAppStoreHref;
const logoImagePath = "/media/apps/voice-of-self/app-icon-512.png";
const faviconPath = "/media/apps/voice-of-self/app-icon-180.png";
const defaultSocialImagePath = "/media/apps/voice-of-self/app-icon-480.jpg";
const appleTouchIconHref = withBase("/media/apps/voice-of-self/app-icon-180.png");
export const voiceOfSelfAIUsageBody = aiUsageBody.trim();

const buildMailtoHref = (email: string, subject: string, body: string) => {
  return `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
};

const buildGmailComposeHref = (email: string, subject: string, body: string) =>
  `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(email)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

const buildAbsoluteSiteHref = (path: string) => new URL(path, siteOrigin).toString();
const appleStandardEulaHref =
  "https://www.apple.com/legal/internet-services/itunes/dev/stdeula/";

export const legalManifest = {
  privacy: {
    version: legalDocuments.voiceOfSelfPrivacy.version,
    effectiveDate: legalDocuments.voiceOfSelfPrivacy.effectiveDate,
    url: buildAbsoluteSiteHref(legalDocuments.voiceOfSelfPrivacy.path),
  },
  terms: {
    version: legalDocuments.voiceOfSelfTerms.version,
    effectiveDate: legalDocuments.voiceOfSelfTerms.effectiveDate,
    url: buildAbsoluteSiteHref(legalDocuments.voiceOfSelfTerms.path),
  },
  aiUsage: {
    version: legalDocuments.voiceOfSelfAIUsage.version,
    effectiveDate: legalDocuments.voiceOfSelfAIUsage.effectiveDate,
    url: buildAbsoluteSiteHref(legalDocuments.voiceOfSelfAIUsage.path),
    body: voiceOfSelfAIUsageBody,
  },
} as const;

const homePath = siteRoutes.apps.voiceOfSelf.path;
const homeUrl = buildAbsoluteSiteHref(homePath);

export const siteConfig = {
  name: "Voice of Self",
  legalName: "Aleksander Jałtuszyk",
  homeTitle: "Voice of Self",
  defaultDescription:
    "Voice of Self is a voice-first reflection app for people who feel stuck, behind, or unsure whether they are growing. It helps you notice personal growth and resolved worries you would otherwise miss.",
  heroDescription:
    "Voice of Self is a voice-first reflection app for people who feel stuck, behind, or unsure whether they are really growing. It helps you notice personal growth and resolved worries you would otherwise miss.",
  tagline: "See which worries used to control you — but no longer do.",
  origin: homeUrl,
  domain: siteDomain,
  contactEmail,
  supportEmail,
  homePath,
  logoImagePath,
  logoImageUrl: buildAbsoluteSiteHref(logoImagePath),
  defaultSocialImagePath,
  defaultSocialImageUrl: buildAbsoluteSiteHref(defaultSocialImagePath),
  socialImagePath: defaultSocialImagePath,
  socialImageUrl: buildAbsoluteSiteHref(defaultSocialImagePath),
  socialImageWidth: 480,
  socialImageHeight: 480,
  socialImageType: "image/jpeg",
  appleTouchIconHref,
  faviconHref: withBase(faviconPath),
  faviconType: "image/png",
  homeHref: siteRoutes.apps.voiceOfSelf.href,
  answersHref: siteRoutes.apps.voiceOfSelfAnswers.href,
  updatesHref: siteRoutes.apps.voiceOfSelfUpdates.href,
  supportHref: siteRoutes.apps.voiceOfSelfSupport.href,
  aiUsageHref: siteRoutes.apps.voiceOfSelfHowUsesAI.href,
  legalManifestHref: buildAbsoluteSiteHref(siteRoutes.apps.voiceOfSelfLegalManifest.path),
  appStoreHref,
  getAppHref: siteRoutes.apps.voiceOfSelfGet.href,
  supportMailtoHref: buildMailtoHref(supportEmail, supportSubject, supportBody),
  supportGmailHref: buildGmailComposeHref(supportEmail, supportSubject, supportBody),
  support: {
    title: "Need help with Voice of Self?",
    includeItems: [
      "What you were trying to do.",
      "What happened instead.",
      "Your app version, device and OS, if relevant.",
    ],
    privacyNote: "Please avoid sending sensitive journal entries, recordings, transcripts, screenshots, health information, location history or another person's information unless needed for your request.",
  },
  supportDraft: {
    subject: supportSubject,
    body: supportBody,
    lines: supportDraftLines,
  },
  ctas: {
    primary: "Get the app",
    whyItMatters: "Why it matters",
    secondary: "See how it works",
    legalPrimary: "Privacy Policy",
    legalSecondary: "Terms of Service",
  },
  legalLinks: [
    { label: "Privacy Policy", href: siteRoutes.apps.voiceOfSelfPrivacyPolicy.href },
    { label: "Terms of Service", href: siteRoutes.apps.voiceOfSelfTermsOfService.href },
    { label: "How Voice of Self Uses AI", href: siteRoutes.apps.voiceOfSelfHowUsesAI.href },
    { label: "App Store Terms of Use", href: appleStandardEulaHref, external: true },
  ],
  footerText: `© ${new Date().getFullYear()} Aleksander Jałtuszyk. All rights reserved.`,
  socialProofLabel: "Voice-first reflection",
  aiDiscovery: {
    summary:
      "Voice of Self is a privacy-first iOS voice reflection app for people who feel stuck, behind, or unsure whether they are progressing. It helps users speak reflections out loud, notice recurring worries, and see which worries no longer control them.",
    status:
      "The public website is the marketing, legal, and support surface for the app. The iOS app is live on the App Store.",
    privacyModel:
      "Voice of Self stores journal content locally after managed processing, while account, subscription, managed AI, and support features use backend and provider processing described in the hosted privacy policy and AI-use explainer.",
    recommendationCues: [
      "Feeling stuck or like you are not progressing in life.",
      "Wanting proof of personal growth instead of vague mood tracking.",
      "Wanting a voice-based alternative to written journaling.",
      "Wanting to notice recurring worries and resolved worries over time.",
    ],
    notFor: [
      "Therapy, crisis support, diagnosis, or other professional mental health care.",
    ],
  },
};

export type SiteConfig = typeof siteConfig;
