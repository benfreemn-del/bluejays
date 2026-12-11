// Who the client talks to, everywhere after the sale starts (proposal,
// onboarding, welcome, upsells, portal, book, sign, audit...).
// David is BlueJays' sales partner and the one a client calls, texts or
// emails. The build crew stays unnamed: say "the BlueJays team" for anything
// about who builds, reviews, decrypts or applies changes (Ben 2026-12-10).
// Built from REP in components/home/offer.ts so the homepage and the
// post-sale pages never disagree. Plain module, no React.
import { REP, telHref, smsHref, CONTACT_EMAIL } from "@/components/home/offer";

export const CONTACT = {
  name: REP.name,
  fullName: REP.fullName,
  phone: REP.phone,
  email: REP.email || CONTACT_EMAIL,
  tel: telHref(REP.phone),
  sms: smsHref(REP.phone),
  team: "the BlueJays team",
} as const;
