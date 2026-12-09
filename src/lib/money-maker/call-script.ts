/**
 * The BlueJays cold call (Ben 2026-12-08: "an original call script... use
 * psychology and leading sales tactics... tips on how to speak, when to
 * pause, answers for objections").
 *
 * Built on what we actually have that agencies don't:
 *   1. Local. We're a real person on the Peninsula, not a call center.
 *   2. Specific. We already looked at THEIR site and found one real thing.
 *   3. Free first. The audit is theirs whether they hire us or not.
 *   4. Zero risk. We build it first. They see it finished before they pay.
 *   5. No monthly trap. One price, they own it. Care plan is optional.
 *   6. We take trades, and we can do the license + logo too.
 *
 * Psychology used, on purpose:
 *   - Pattern interrupt: an honest, slightly funny opener beats "how are you today".
 *   - Permission: asking for 30 seconds lowers the guard (people say yes to a small ask).
 *   - Specificity = credibility: one real thing we noticed about THEIR business.
 *   - Reciprocity: give the audit free, no strings, before asking for anything.
 *   - Loss framing: the calls they're missing, not the features we sell.
 *   - Risk reversal: they see it finished before they pay a dime.
 *   - Labeling + mirroring for objections (Chris Voss): name the feeling, repeat their last words.
 *   - Small yes: the only ask is "want me to send it?"
 *
 * Tokens: {ME} = caller's first name, {INTRO} = who they are (Ben vs a partner),
 * {BIZ} = business name, {NOTICED} = the hook, {PHONE} = callback number.
 */

export type ScriptStep = { title: string; say: string; how: string };
export type Objection = { they: string; you: string; why: string };

export const SCRIPT_STEPS: ScriptStep[] = [
  {
    title: "1. Open (first 7 seconds)",
    say: "Hey, is this {BIZ}? ... Hey, this is {ME}{INTRO} I'll be honest, this is a cold call. Want to hang up now, or give me 30 seconds and then hang up?",
    how: "Smile while you say it, they can hear it. Slow down on your name. After the question, STOP talking. Let the silence work, even if it feels long. Most people laugh and say \"go ahead.\"",
  },
  {
    title: "2. The one thing you noticed",
    say: "So I was looking you up, because I'm always checking out local businesses around here. And I noticed {NOTICED}",
    how: "Use the yellow \"What we noticed\" box on each card, in your own words. Say it like you're telling a buddy, not reading a report. Then pause 2 seconds. Don't explain it yet. Let them react. If they say \"really?\" you've got them.",
  },
  {
    title: "3. Why it matters (their loss, not our features)",
    say: "And the reason I'm calling is, that's probably costing you calls. Somebody pulls you up on their phone, doesn't see what they need in 5 seconds, and calls the next guy on Google.",
    how: "Lower your voice a little here, this is the serious part. Never say \"SEO\", \"optimize\" or \"digital presence\". Say calls, jobs, customers.",
  },
  {
    title: "4. Give it away free",
    say: "So I wrote up a short audit on your site. It's yours, free, no strings, whether we ever talk again or not. Want me to send it over?",
    how: "This is the only ask on a first call. A small yes. Then shut up and wait for the answer. Get the email or a cell to text it to.",
  },
  {
    title: "5. If they're warm, the zero-risk offer",
    say: "And if you ever want it fixed, here's how I work. I build the new site first. You see the whole thing finished before you pay a dime. If you don't love it, you don't owe me anything. Honestly, the worst case is you get a free look at what your site could be.",
    how: "Only go here if they're asking questions or sound interested. Say \"you don't owe me anything\" slowly and clearly. That line does the selling.",
  },
  {
    title: "6. The light close (with a little fun)",
    say: "I'll make you something so good the homeowners around here will be fighting over your phone number. Want me to put one together for you this week?",
    how: "Grin on the joke. If they laugh, ask the question right after. If they say yes, tap YES on the page and get their email and what they want on it.",
  },
  {
    title: "7. Always end friendly",
    say: "Either way, really appreciate you giving me a minute. I'll send that audit over today. Have a good one!",
    how: "End warm even on a no. They'll remember you were the nice one, and \"not now\" comes back around in three months.",
  },
];

export const OBJECTIONS: Objection[] = [
  {
    they: "\"We're not interested.\"",
    you: "Totally fair, most people aren't on a cold call. Can I still send you the free audit? Takes 2 minutes to read and you keep it either way.",
    why: "Don't fight the no. Shrink the ask back down to the free thing.",
  },
  {
    they: "\"We already have a website.\"",
    you: "Yeah, I saw it, that's why I called. {NOTICED_SHORT} I'm not saying throw it out, I'm saying it might be leaving calls on the table. Want the audit so you can see for yourself?",
    why: "Agree, then point back to the specific thing. Specific beats general every time.",
  },
  {
    they: "\"How much does it cost?\"",
    you: "One price, $997, and that includes your domain registration and hosting setup. No monthly contract unless you want one. And you see it finished before you pay a dime.",
    why: "Answer straight, never dodge price. Then repeat the risk reversal right behind it.",
  },
  {
    they: "\"That's too expensive.\" / \"We don't have the budget.\"",
    you: "Sounds like money's tight right now, and I get that. One job from the site pays for it. And I take trades, equipment, trailers, that kind of thing. Want me to build it anyway so you can see it, no pressure?",
    why: "Label the feeling first (\"sounds like...\"). Then the trade option, which agencies never offer.",
  },
  {
    they: "\"Send me an email.\"",
    you: "Happy to. What's the best email? And so I send the right thing, what's the one thing you'd want your site to do better?",
    why: "Get the email, then one question so the follow-up is about them, not a brush-off.",
  },
  {
    they: "\"I need to talk to my partner / spouse.\"",
    you: "Of course. How about I build a preview you can both look at together? Costs you nothing. When's a good time to call back after you've talked?",
    why: "Give them something to show the other person. Set the callback time on the page.",
  },
  {
    they: "\"We get all our work from word of mouth.\"",
    you: "That's the best kind. Here's the thing though, when somebody hears your name, the first thing they do is look you up. The site is where word of mouth either turns into a call or doesn't.",
    why: "Respect their pride, then reframe: the site supports word of mouth.",
  },
  {
    they: "\"Is this a scam?\" / \"Who is this?\"",
    you: "Fair question, you get a lot of these. I'm {ME} with BlueJays, a local shop over in Quilcene. You don't pay anything until you see it finished. Look up BlueJays Portfolio, you'll see our work.",
    why: "Calm, slow voice. The no-pay-until-finished line kills scam fear.",
  },
  {
    they: "\"An agency already handles it.\"",
    you: "Got it. Are they getting you the calls you want? ... If you ever want a second opinion, the audit's free. No hard feelings either way.",
    why: "Ask, then pause. Let them complain about the agency. Mirror their last few words to keep them talking.",
  },
  {
    they: "\"Call me later.\" / \"I'm busy.\"",
    you: "No problem at all. Is tomorrow morning or afternoon better?",
    why: "Give two choices, not \"when works?\" Log the callback with the exact time.",
  },
  {
    they: "\"Take me off your list.\"",
    you: "Done, you won't hear from us again. Sorry to bother you, have a good one.",
    why: "No pushback, ever. Tap Do not call right away. It's the law and it's the right thing.",
  },
];

export const VOICE_TIPS: string[] = [
  "Stand up and smile when you dial. It changes your voice.",
  "Talk about 20% slower than feels normal. Nerves speed you up.",
  "Use their name once or twice, not every sentence.",
  "After every question, stop. Count to 3 in your head. Whoever talks next after a question is usually the one who gives in.",
  "Mirror: repeat their last 2 or 3 words as a question (\"too busy right now?\") and they'll keep explaining.",
  "Label feelings: \"sounds like you've been burned before.\" It disarms people fast.",
  "Down-tone at the end of statements, like you're sure. Up-tone sounds like asking permission.",
  "Never argue. Agree first (\"totally fair\"), then redirect.",
  "Say \"I\" and \"we\" like a person. Never \"our company offers solutions\".",
  "A no is a not now. Stay friendly, log it, move to the next one.",
  "Calls only 8 AM to 8 PM, you dial it yourself, say who you are and that you're with BlueJays in the first few seconds.",
];

export const VOICEMAIL =
  "Hey, this is {ME} with BlueJays over in Quilcene. I was looking at the {BIZ} website and noticed something that's probably costing you calls. I wrote up a short free audit, it's yours either way. Call or text me back at {PHONE}. Again, {PHONE}. Have a good one.";

export function fillScript(
  text: string,
  v: { me: string; partner: boolean; biz?: string; noticed?: string | null; phone?: string },
) {
  const noticed = (v.noticed || "").trim();
  const short = noticed.split(/(?<=[.!?])\s/)[0] || noticed;
  return text
    .replace(/{ME}/g, v.me)
    .replace(/{INTRO}/g, v.partner ? ". I work with Ben Freeman at BlueJays, a local web shop over in Quilcene." : ", a local web guy over in Quilcene.")
    .replace(/{BIZ}/g, v.biz || "[business name]")
    .replace(/{NOTICED_SHORT}/g, short || "There's one thing on it that's probably costing you calls.")
    .replace(/{NOTICED}/g, noticed || "one thing that's probably costing you calls.")
    .replace(/{PHONE}/g, v.phone || "my cell");
}
