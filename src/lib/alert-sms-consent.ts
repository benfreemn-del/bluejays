/**
 * Lead-alert SMS program (A2P 10DLC "Account Notification" use case).
 *
 * BlueJays clients (business owners) opt in at /alerts to get a text when a
 * customer sends a request through their BlueJays website. The consent text
 * lives here so the checkbox label and the stored consent record can never
 * drift apart. Change it only together with the Twilio campaign + the
 * privacy/terms "Lead alert texts" sections.
 */
export const ALERT_SMS_CONSENT =
  "I agree to receive text messages from BlueJay Business Solutions at the mobile number above when a customer sends a request through my BlueJays website. Up to 10 messages per day. Message and data rates may apply. Reply STOP to opt out, HELP for help. Consent is not a condition of buying any product or service.";

export const ALERT_SMS_CONFIRMATION =
  "BlueJay Business Solutions: you're signed up for lead alerts. We'll text you when a customer sends a request through your website. Up to 10 msgs/day. Msg & data rates may apply. Reply HELP for help, STOP to opt out.";
