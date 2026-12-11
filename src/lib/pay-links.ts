// Stripe Payment Links for /pay (created 2026-12-10 on the live BlueJays
// Stripe account via the API). Each link carries metadata.source = "pay-page"
// and metadata.pay_key, asks for the business name only (the "who you worked
// with" dropdown was removed 2026-12-11 per Ben), and the Stripe webhook
// alerts Ben on payment.
// Prices match src/components/home/offer.ts. Public URLs, not secrets.
export type PayLink = { key: string; name: string; price: string; note: string; url: string };

export const PAY_LINKS: PayLink[] = [
  { key: "website", name: "Custom website", price: "$997", note: "one-time. Includes domain registration and hosting setup. $29/month care plan after year one.", url: "https://buy.stripe.com/9B6aEZ2Sfdt09Blgyc04804" },
  { key: "logo", name: "Logo + brand kit", price: "$297", note: "one-time. Three concepts, two rounds of edits, every file is yours.", url: "https://buy.stripe.com/fZu14peAXbkS8xheq404805" },
  { key: "licensing", name: "Business licensing", price: "$197", note: "one-time, plus state filing fees billed separately at cost.", url: "https://buy.stripe.com/8x26oJgJ51KicNx0ze04806" },
  { key: "bundle", name: "Open for Business bundle", price: "$1,297", note: "one-time. License, logo and website together. State fees at cost.", url: "https://buy.stripe.com/00w8wR8cz0GebJtfu804807" },
  { key: "care", name: "Website care plan", price: "$29/month", note: "hosting, domain renewal, small updates and support. Cancel any time.", url: "https://buy.stripe.com/bJe14p3WjcoWbJt0ze04809" },
];
