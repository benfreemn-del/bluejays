import { NextRequest, NextResponse } from "next/server";
import { constructWebhookEvent, getStripe } from "@/lib/stripe";
import { getProspect, updateProspect } from "@/lib/store";
import { alertProspectPaid, sendOwnerAlert } from "@/lib/alerts";
import { logCost, COST_RATES } from "@/lib/cost-logger";
import { sendEmail } from "@/lib/email-sender";
import {
  getWelcomeEmail,
  getPaymentFailedEmail,
  getPaymentFailedUrgentEmail,
  getReviewBlastWelcomeEmail,
  getExtraPagesWelcomeEmail,
  getGbpSetupWelcomeEmail,
  getMonthlyUpdatesWelcomeEmail,
  getDatabaseReactivationWelcomeEmail,
} from "@/lib/email-templates";
import { queueEmailRetry } from "@/lib/email-retry-queue";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";
import type { Prospect } from "@/lib/types";
import { emitSignal } from "@/lib/agent-signals";
import {
  getUpsellDefinition,
  isUpsellSku,
  type UpsellSku,
} from "@/lib/upsells";
import type { EmailTemplate } from "@/lib/email-templates";
import { blockEmailIfPaused } from "@/lib/email-guard";

/**
 * POST /api/webhooks/stripe
 *
 * Handles Stripe webhook events. This route MUST be publicly accessible
 * (excluded from middleware auth checks).
 *
 * Handles:
 * - checkout.session.completed — marks prospect as 'paid', notifies Ben via email,
 *   and creates a deferred $29/month care plan (1-year trial)
 * - customer.subscription.updated — tracks subscription status changes
 * - customer.subscription.deleted — marks subscription as cancelled
 */

const SENDGRID_API_KEY = process.env.SENDGRID_API_KEY;
// Rule 67 (FROM-address swapped 2026-05-19): hardcoded to alerts@bluejayportfolio.com
// (DMARC-aligned via SendGrid-authenticated bluejayportfolio.com domain).
const FROM_EMAIL = "alerts@bluejayportfolio.com";
const REPLY_TO = "bluejaycontactme@gmail.com";
const OWNER_EMAIL = "bluejaycontactme@gmail.com";

/** Amount (in cents) that identifies a $997 one-time setup payment */
const SETUP_AMOUNT_CENTS_STANDARD = 99700;
/** Amount (in cents) that identifies a $30 free-tier setup payment */
const SETUP_AMOUNT_CENTS_FREE = 3000;

export async function POST(request: NextRequest) {
  try {
    const body = await request.text();
    const signature = request.headers.get("stripe-signature");

    if (!signature) {
      return NextResponse.json(
        { error: "Missing stripe-signature header" },
        { status: 400 }
      );
    }

    let event;
    try {
      event = constructWebhookEvent(body, signature);
    } catch (err) {
      console.error("[Stripe Webhook] Signature verification failed:", err);
      return NextResponse.json(
        { error: "Webhook signature verification failed" },
        { status: 400 }
      );
    }

    console.log(`[Stripe Webhook] Received event: ${event.type}`);

    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as {
          id: string;
          metadata?: {
            prospectId?: string;
            businessName?: string;
            pricingTier?: string;
            paymentPlan?: string;
            sku?: string;
            upsell?: string;
            source?: string;
            pay_key?: string;
          };
          customer?: string;
          customer_email?: string;
          amount_total?: number;
          subscription?: string;
          mode?: string;
          payment_intent?: string;
        };

        // ─── Upsell SKU sessions ───
        // Productized add-ons (review_blast / extra_pages / gbp_setup /
        // monthly_updates). Detected via `metadata.upsell === "true"` +
        // `metadata.sku` set. Idempotent log into the `upsells` table,
        // SKU-specific welcome email, SMS Ben. Crucially: short-circuit
        // out of the rest of the handler so we DON'T trigger the $997
        // welcome flow / deferred-mgmt-sub creation for an upsell.
        if (session.metadata?.upsell === "true" && session.metadata?.sku) {
          await handleUpsellSession(session);
          break;
        }

        // Installment-plan checkouts: cap the subscription at 3 payments by
        // patching `cancel_at` ~92 days out. checkout.sessions.create doesn't
        // accept this param inline, so it has to be set post-creation here.
        if (session.metadata?.paymentPlan === "installment" && session.subscription) {
          try {
            const stripe = getStripe();
            const INSTALLMENT_WINDOW_DAYS = 92;
            const cancelAt = Math.floor(Date.now() / 1000) + INSTALLMENT_WINDOW_DAYS * 24 * 60 * 60;
            await stripe.subscriptions.update(session.subscription as string, {
              cancel_at: cancelAt,
            });
            console.log(
              `[Stripe Webhook] Installment subscription ${session.subscription} set to auto-cancel in ${INSTALLMENT_WINDOW_DAYS} days (after 3 monthly payments).`
            );
          } catch (capErr) {
            console.error(
              `[Stripe Webhook] Failed to set cancel_at on installment subscription ${session.subscription}:`,
              capErr
            );
          }
        }

        // ─── /pay Payment Links (2026-12-10) ───
        // Links on /pay carry metadata.source === "pay-page" and no prospect.
        // Alert Ben with the amount, what was bought and the business name
        // (custom field) so it lands in the BlueJays ledger and David's
        // statement, then stop here. Ben 2026-12-11: no "who you worked
        // with" field; David is the only one running the page with Ben.
        if (session.metadata?.source === "pay-page") {
          const cf =
            (session as { custom_fields?: Array<{ key: string; text?: { value?: string | null }; dropdown?: { value?: string | null } }> })
              .custom_fields || [];
          const field = (k: string) => cf.find((f) => f.key === k);
          const biz = field("business_name")?.text?.value || "(no business name)";
          const amount = typeof session.amount_total === "number" ? `$${(session.amount_total / 100).toFixed(2)}` : "?";
          const what = session.metadata?.pay_key || "?";
          await sendOwnerAlert(
            `💵 /pay payment: ${amount} for ${what} from ${biz} (${session.customer_email || "no email"}). Log it in the BlueJays ledger.`
          ).catch((err) => console.error("[Stripe Webhook] /pay owner alert failed:", err));
          break;
        }

        const prospectId = session.metadata?.prospectId;
        const businessName = session.metadata?.businessName || "Unknown";

        if (!prospectId) {
          console.error("[Stripe Webhook] No prospectId in session metadata");
          break;
        }

        console.log(`[Stripe Webhook] Payment completed for ${businessName} (${prospectId})`);

        // Update prospect status to 'paid'
        const prospect = await getProspect(prospectId);
        if (prospect) {
          // For custom-tier sessions, the checkout subscription IS the
          // mgmt sub — record its id on the prospect so the dashboard
          // shows active-subscription tracking correctly.
          const isCustomTierSession = session.metadata?.pricingTier === "custom";
          const mgmtIdFromCustom = isCustomTierSession && session.subscription
            ? (session.subscription as string)
            : undefined;

          // Auto-bump pipeline stage based on the prospect's track:
          //   AI Package (fullsystem)  → stage 4 (purchased · needs delivery)
          //   Website ($997 / standard) → stage 3 (bought + paid)
          // Saves Ben from manually pushing the stage on /dashboard/sales-pipeline
          // every time a payment lands. The pipeline_stage column is text
          // (allows '4a' sub-states) — bare digit '3' / '4' is correct here;
          // operator can add a sub-letter later if needed.
          const isFullSystem =
            prospect.pricingTier === "fullsystem" ||
            session.metadata?.pricingTier === "fullsystem";
          const autoBumpStage = isFullSystem ? "4" : "3";

          await updateProspect(prospectId, {
            status: "paid",
            stripeCustomerId: (session.customer as string) || undefined,
            paidAt: new Date().toISOString(),
            subscriptionStatus: session.subscription ? "active" : "none",
            funnelPaused: true, // Stop all outreach after payment
            pipelineStage: autoBumpStage,
            ...(mgmtIdFromCustom ? { mgmtSubscriptionId: mgmtIdFromCustom } : {}),
          });

          // Emit close signal to the agent_signals bus → daily digest
          // surfaces the win in tomorrow's morning brief AND any future
          // celebrate-cron / Madie-commission-recompute / capability-flip
          // can subscribe instead of polling. Per audit B6 — Stripe
          // webhook was the most-broken handoff in the system.
          const amountUsd = session.amount_total
            ? Math.round(session.amount_total / 100)
            : 0;
          await emitSignal({
            source: "stripe-webhook",
            kind: "close",
            severity: "urgent",
            title: `🎉 ${businessName} just paid ${amountUsd ? `$${amountUsd.toLocaleString()}` : "(amount tbd)"}`,
            detail: `Tier=${isFullSystem ? "fullsystem" : "website"}. Pipeline auto-bumped to stage ${autoBumpStage}. ${isFullSystem ? "AI Package onboarding cron will fire welcome email 1 within 24h." : "Website delivery flow."}`,
            target: "daily-digest",
            metadata: {
              prospectId,
              tier: isFullSystem ? "fullsystem" : "website",
              amount_usd: amountUsd,
              business_name: businessName,
            },
          }).catch((err) =>
            console.error("[stripe-webhook] emitSignal failed (non-blocking):", err),
          );

          // (Capabilities-by-slug seed deferred — per-slug capabilities
          // flip happens during manual onboarding when Ben provisions
          // the client_owners row + portal config. The signal above
          // is the trigger: anyone listening can pick it up to start
          // the onboarding flow.)

          // Alert Ben via SMS
          await alertProspectPaid(prospect);

          // Send payment confirmation email to Ben
          await notifyOwnerPayment(businessName, session.customer_email || prospect.email || "N/A", session.amount_total);

          // ─── Server-side Meta CAPI Purchase event ───
          // Fires from server to bypass ad blockers / iOS privacy /
          // Safari ITP that eat 20–40% of client-side pixel signal.
          // Combined with the client-side event the audit/checkout
          // pages may already fire, Meta dedupes via event_id.
          // Fire-and-forget — never block webhook ack on conversion API.
          try {
            const { fireMetaCapi } = await import("@/lib/server-conversions");
            const valueUsd =
              session.amount_total !== undefined && session.amount_total !== null
                ? session.amount_total / 100
                : undefined;
            void fireMetaCapi({
              eventName: "Purchase",
              eventId: `stripe-${session.id}`,
              eventSourceUrl: `https://bluejayportfolio.com/preview/${prospect.id}`,
              value: valueUsd,
              currency: "USD",
              userData: {
                email: session.customer_email || prospect.email || undefined,
                phone: prospect.phone || undefined,
              },
              customData: {
                content_name: "website_purchase",
                content_category: prospect.category || "uncategorized",
                pricing_tier: session.metadata?.pricingTier || "unknown",
              },
            }).catch((err) => console.error("[stripe-webhook] CAPI Purchase failed:", err));
          } catch (err) {
            console.error("[stripe-webhook] CAPI import failed:", err);
          }

          // Send welcome email to the customer with the onboarding form link.
          // Idempotent via prospect.welcomeEmailSentAt so Stripe retries don't
          // double-send. Customer email can come from Stripe session or the
          // prospect record (pitched via scouted email).
          const customerEmail = session.customer_email || prospect.email;
          if (customerEmail && !prospect.welcomeEmailSentAt) {
            await sendWelcomeEmailToCustomer(prospect, customerEmail);
          }

          // ─── Referral credit ───
          // If this prospect was referred by an existing client, increment that
          // client's referralCount. Each successful referral earns them $50 off
          // their next $29/mo renewal.
          if (prospect.referredBy) {
            try {
              const { getAllProspects: _getAllProspects } = await import("@/lib/store");
              const allProspects = await _getAllProspects();
              const referrer = allProspects.find(
                (p) => p.referralCode === prospect.referredBy
              );
              if (referrer) {
                await updateProspect(referrer.id, {
                  referralCount: (referrer.referralCount || 0) + 1,
                });
                await sendOwnerAlert(
                  `🎉 Referral credit! ${referrer.businessName} referred ${businessName} — they now have ${(referrer.referralCount || 0) + 1} referral(s). Credit $50 off their next renewal.`
                ).catch(() => {});
                console.log(`[Stripe Webhook] Referral credited to ${referrer.businessName} (${referrer.id})`);
              }
            } catch (refErr) {
              console.error("[Stripe Webhook] Referral credit failed:", refErr);
            }
          }

          // ─── Partner / affiliate referral credit ───
          // Stamped onto prospect.scraped_data.partnerCode at audit
          // submit time (90-day cookie). Flat $200 payout per close,
          // recorded as 'owed' until Ben marks paid in
          // /dashboard/partners. Idempotent via unique
          // (partner_id, prospect_id) index — safe on Stripe replays.
          {
            const partnerCode = (
              (prospect.scrapedData as Record<string, unknown> | undefined)?.partnerCode as
                | string
                | undefined
            )?.toLowerCase().trim();
            if (partnerCode) {
              try {
                const { recordPartnerReferral } = await import("@/lib/partners");
                const result = await recordPartnerReferral({
                  partnerCode,
                  prospectId: prospect.id,
                  businessName,
                });
                if (result.ok && !result.alreadyExists) {
                  await sendOwnerAlert(
                    `💸 Partner credit! Code "${partnerCode}" earned $200 on ${businessName}'s close. Mark paid in /dashboard/partners.`,
                  ).catch(() => {});
                  console.log(
                    `[Stripe Webhook] Partner referral recorded for code=${partnerCode}, prospect=${prospect.id}`,
                  );
                } else if (result.alreadyExists) {
                  console.log(
                    `[Stripe Webhook] Partner referral already on file for prospect=${prospect.id} (idempotent replay).`,
                  );
                } else {
                  console.warn(
                    `[Stripe Webhook] Partner referral skipped for code=${partnerCode}:`,
                    result.error,
                  );
                }
              } catch (partnerErr) {
                console.error("[Stripe Webhook] Partner referral failed:", partnerErr);
              }
            }
          }

          // ─── Create deferred $29/month care plan ───
          // For both standard ($997) and free ($30) one-time setup payments.
          // We create a subscription with a 1-year trial so the first
          // $100 charge happens exactly 1 year after the initial purchase and covers domain renewal, hosting, ongoing maintenance, and support.
          //
          // Custom tier is DIFFERENT — the Stripe Checkout already created a
          // $100/yr subscription as the custom tier's sole charge. That
          // subscription IS the management fee. Creating a second deferred
          // mgmt sub here would double-bill the customer starting year 2.
          // See CLAUDE.md "Custom Pricing Tier Rules" for the full spec.
          const isCustomTier = session.metadata?.pricingTier === "custom";
          const isValidSetupPayment =
            !isCustomTier &&
            session.mode === "payment" &&
            session.customer &&
            session.amount_total &&
            (session.amount_total >= SETUP_AMOUNT_CENTS_STANDARD ||
             session.amount_total >= SETUP_AMOUNT_CENTS_FREE);
          if (isValidSetupPayment) {
            try {
              const mgmtSubscription = await createDeferredManagementSubscription(
                session.customer as string,
                prospectId,
                businessName,
                session.payment_intent
              );

              // Store the subscription ID in Supabase for tracking
              await updateProspect(prospectId, {
                mgmtSubscriptionId: mgmtSubscription.id,
                subscriptionStatus: "active", // trialing counts as active
              });

              console.log(
                `[Stripe Webhook] Created deferred maintenance subscription ${mgmtSubscription.id} for ${businessName} (${prospectId}). ` +
                `First charge: ${new Date(mgmtSubscription.trial_end! * 1000).toISOString()}`
              );
            } catch (subErr) {
              // Log but don't fail the webhook — the $997 payment already succeeded.
              // Ben can manually create the subscription from the Stripe dashboard.
              console.error(
                `[Stripe Webhook] Failed to create deferred maintenance subscription for ${prospectId}:`,
                subErr
              );
            }
          }
        }

        break;
      }

      case "customer.subscription.updated": {
        const subscription = event.data.object as {
          id: string;
          status: string;
          metadata?: { prospectId?: string };
        };

        const prospectId = subscription.metadata?.prospectId;
        if (prospectId) {
          const statusMap: Record<string, "active" | "past_due" | "cancelled"> = {
            active: "active",
            trialing: "active",
            past_due: "past_due",
            canceled: "cancelled",
            unpaid: "past_due",
          };
          const subscriptionStatus = statusMap[subscription.status] || "active";
          await updateProspect(prospectId, { subscriptionStatus });
          console.log(`[Stripe Webhook] Subscription ${subscription.id} updated to ${subscription.status}`);
        }
        break;
      }

      case "customer.subscription.deleted": {
        const subscription = event.data.object as {
          id: string;
          customer?: string;
          metadata?: { prospectId?: string; businessName?: string; paymentPlan?: string; type?: string };
        };

        const prospectId = subscription.metadata?.prospectId;
        if (prospectId) {
          await updateProspect(prospectId, { subscriptionStatus: "cancelled" });
          console.log(`[Stripe Webhook] Subscription cancelled for ${prospectId}`);

          // Installment-plan graduation: when the $349x3 sub hits its
          // scheduled cancel_at (after 3 payments), stand up the deferred
          // $29/mo care plan subscription just like we do for full-pay customers.
          // Guard against double-billing by checking that the prospect
          // doesn't already have a mgmtSubscriptionId.
          const isInstallment = subscription.metadata?.paymentPlan === "installment-3x349";
          const isMgmtSub = subscription.metadata?.type === "management_fee";
          if (isInstallment && !isMgmtSub && subscription.customer) {
            try {
              const prospect = await getProspect(prospectId);
              if (prospect && !prospect.mgmtSubscriptionId) {
                const mgmt = await createDeferredManagementSubscription(
                  subscription.customer as string,
                  prospectId,
                  prospect.businessName,
                );
                await updateProspect(prospectId, {
                  mgmtSubscriptionId: mgmt.id,
                  subscriptionStatus: "active",
                });
                console.log(
                  `[Stripe Webhook] Installment graduated — created deferred mgmt sub ${mgmt.id} for ${prospect.businessName}. First charge: ${new Date(mgmt.trial_end! * 1000).toISOString()}`
                );
              }
            } catch (graduateErr) {
              console.error(
                `[Stripe Webhook] Failed to graduate installment customer ${prospectId} to mgmt sub:`,
                graduateErr
              );
            }
          }
        }
        break;
      }

      case "invoice.payment_failed": {
        // Wave-2 LTV protection: card on file failed at renewal (typical
        // year-2 scenario — card expired). Stripe will keep retrying for
        // ~3-4 weeks per the customer's account-level retry settings, but
        // we surface the failure to the customer immediately so they can
        // update their card before the suspension window closes.
        const invoice = event.data.object as {
          id: string;
          subscription?: string | null;
          customer?: string | null;
          attempt_count?: number;
        };

        // We only act on subscription invoices; one-off invoices aren't in
        // scope (the $997 setup fee is `mode: payment` and never triggers
        // this event).
        if (!invoice.subscription) {
          console.log(`[Stripe Webhook] invoice.payment_failed without subscription — skipping`);
          break;
        }

        try {
          const stripe = getStripe();
          const sub = await stripe.subscriptions.retrieve(invoice.subscription as string);
          const prospectId = (sub.metadata as Record<string, string> | null | undefined)?.prospectId;
          if (!prospectId) {
            console.warn(
              `[Stripe Webhook] payment_failed sub ${invoice.subscription} has no prospectId metadata`
            );
            break;
          }

          const prospect = await getProspect(prospectId);
          if (!prospect) {
            console.warn(`[Stripe Webhook] payment_failed: prospect ${prospectId} not found`);
            break;
          }

          await handlePaymentFailed(prospect, invoice.id);
        } catch (err) {
          console.error("[Stripe Webhook] invoice.payment_failed handler errored:", err);
        }
        break;
      }

      case "invoice.payment_succeeded": {
        // A renewal that previously failed has now succeeded — reset the
        // failure counter so future failures restart at attempt 1 and the
        // customer doesn't sit at "at_risk" forever after one bad month.
        const invoice = event.data.object as {
          id: string;
          subscription?: string | null;
        };
        if (!invoice.subscription) break;

        try {
          const stripe = getStripe();
          const sub = await stripe.subscriptions.retrieve(invoice.subscription as string);
          const prospectId = (sub.metadata as Record<string, string> | null | undefined)?.prospectId;
          if (!prospectId) break;

          const prospect = await getProspect(prospectId);
          if (!prospect) break;
          if ((prospect.paymentFailureCount || 0) > 0) {
            await updateProspect(prospectId, {
              paymentFailureCount: 0,
              subscriptionStatus: "active",
            });
            console.log(
              `[Stripe Webhook] Renewal succeeded for ${prospect.businessName} — failure count reset.`
            );
          }
        } catch (err) {
          console.error("[Stripe Webhook] invoice.payment_succeeded handler errored:", err);
        }
        break;
      }

      case "checkout.session.expired": {
        // Prospect started checkout but didn't complete payment
        const session = event.data.object as {
          id: string;
          metadata?: { prospectId?: string; businessName?: string };
          customer_email?: string;
        };

        const prospectId = session.metadata?.prospectId;
        const businessName = session.metadata?.businessName || "Unknown";

        if (!prospectId) break;

        const prospect = await getProspect(prospectId);
        if (!prospect || prospect.status === "paid") break; // already paid, ignore

        console.log(`[Stripe Webhook] Abandoned checkout for ${businessName} (${prospectId})`);

        // Alert Ben — warm lead who was close to buying
        // Hardcoded per CLAUDE.md Rule 16 — Vercel had stale NEXT_PUBLIC_BASE_URL.
const BASE_URL = "https://bluejayportfolio.com";
        const claimUrl = `${BASE_URL}/claim/${prospectId}`;
        await sendOwnerAlert(
          `🛒 Abandoned checkout: ${businessName}\n` +
          `They opened the payment page but didn't finish.\n` +
          `📞 ${prospect.phone || "No phone"}\n` +
          `📧 ${session.customer_email || prospect.email || "No email"}\n` +
          `🔗 Their checkout: ${claimUrl}\n` +
          `📋 ${BASE_URL}/dashboard`
        ).catch(() => {});

        // Send recovery email to the prospect
        const clientEmail = session.customer_email || prospect.email;
        if (clientEmail && SENDGRID_API_KEY) {
          await sendAbandonedCheckoutEmail(clientEmail, prospect.businessName, prospectId).catch(() => {});
        }

        break;
      }

      default:
        console.log(`[Stripe Webhook] Unhandled event type: ${event.type}`);
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    console.error("[Stripe Webhook] Error:", err);
    return NextResponse.json(
      { error: "Webhook processing failed" },
      { status: 500 }
    );
  }
}

// ═══════════════════════════════════════════════════════════════
// DEFERRED MAINTENANCE SUBSCRIPTION
// ═══════════════════════════════════════════════════════════════

/**
 * Create the $29/month care plan subscription with a 1-year free trial
 * (Ben, 2026-12-08: "first year included then $29/mo"; was $100/year).
 *
 * The customer pays nothing extra at checkout; the first $29 charge happens
 * automatically 1 year after purchase, then monthly, cancel anytime.
 *
 * Uses STRIPE_PRICE_CARE_ID if set, else the live $29/mo price created
 * 2026-12-08, else an inline $29/mo price_data. Existing $100/yr subs are
 * untouched (grandfathered).
 */
/** Live Stripe price: "Website Care Plan — Monthly", $29/mo (created 2026-12-08). Not a secret. */
const CARE_PLAN_PRICE_ID = "price_1UkdLoRuVfGvONwtm0r2ubik";

async function createDeferredManagementSubscription(
  customerId: string,
  prospectId: string,
  businessName: string,
  paymentIntentId?: string
) {
  const stripe = getStripe();

  // Find the card they just paid with (Ben 2026-12-12: "make sure it will be
  // the same card for the renewal"). Order: the checkout PaymentIntent, the
  // customer's default, then any card saved on the customer (installment
  // path: Checkout saves it to the customer through the 3x$349 sub).
  let paymentMethodId: string | null = null;
  try {
    if (paymentIntentId) {
      const pi = await stripe.paymentIntents.retrieve(paymentIntentId);
      paymentMethodId =
        typeof pi.payment_method === "string" ? pi.payment_method : pi.payment_method?.id ?? null;
    }
    if (!paymentMethodId) {
      const customer = await stripe.customers.retrieve(customerId);
      if (!customer.deleted) {
        const def = customer.invoice_settings?.default_payment_method;
        paymentMethodId = typeof def === "string" ? def : def?.id ?? null;
      }
    }
    if (!paymentMethodId) {
      const cards = await stripe.paymentMethods.list({ customer: customerId, type: "card", limit: 1 });
      paymentMethodId = cards.data[0]?.id ?? null;
    }
    if (paymentMethodId) {
      // Make it the customer's default too, so a future card update in the
      // portal and any other invoice use the same card.
      await stripe.customers.update(customerId, {
        invoice_settings: { default_payment_method: paymentMethodId },
      });
    }
  } catch (pmErr) {
    console.error(`[Stripe Webhook] Could not look up the saved card for ${prospectId}:`, pmErr);
  }
  if (!paymentMethodId) {
    await sendOwnerAlert(
      `⚠️ No card saved for ${businessName}'s care plan. The $29/mo sub was created but has nothing to charge in a year. Get a card on file (prospect ${prospectId}).`
    ).catch(() => {});
  }

  // Calculate trial_end: exactly 1 year from now (Unix timestamp)
  const oneYearFromNow = Math.floor(Date.now() / 1000) + 365 * 24 * 60 * 60;

  const mgmtPriceId = process.env.STRIPE_PRICE_CARE_ID || CARE_PLAN_PRICE_ID;

  // Build subscription params
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const subscriptionParams: any = {
    customer: customerId,
    trial_end: oneYearFromNow,
    metadata: {
      prospectId,
      businessName,
      type: "management_fee",
    },
    // Don't send an invoice email for the $0 trial start
    payment_settings: {
      save_default_payment_method: "on_subscription",
    },
    ...(paymentMethodId ? { default_payment_method: paymentMethodId } : {}),
  };

  if (mgmtPriceId) {
    // Use the pre-created price from Stripe Dashboard
    subscriptionParams.items = [{ price: mgmtPriceId }];
  } else {
    // Create inline recurring price — $29/month
    subscriptionParams.items = [
      {
        price_data: {
          currency: "usd",
          product_data: {
            name: `Website Care Plan — ${businessName}`,
            description:
              "Hosting, domain renewal, security and small updates for the website",
          },
          unit_amount: 2900, // $29.00
          recurring: {
            interval: "month",
          },
        },
      },
    ];
  }

  const subscription = await stripe.subscriptions.create(subscriptionParams);
  return subscription;
}

// ═══════════════════════════════════════════════════════════════
// NOTIFICATION HELPERS
// ═══════════════════════════════════════════════════════════════

/**
 * Send the post-purchase welcome email to the customer. Points them at the
 * onboarding form so we can collect their real logo, brand colors, services,
 * photos, etc. Flips `welcomeEmailSentAt` on the prospect for idempotency.
 *
 * Wave-2 LTV protection: on send failure (SendGrid 429 / transient outage),
 * we now enqueue the email into `email_retry_queue` so the daily
 * `/api/billing/retry-failed-sends` cron picks it up. Previously the catch
 * block logged + swallowed and `welcomeEmailSentAt` stayed null forever.
 */
async function sendWelcomeEmailToCustomer(
  prospect: Prospect,
  customerEmail: string
): Promise<void> {
  const template = getWelcomeEmail(prospect);
  try {
    // sequence=100 is reserved for post-purchase welcome — kept distinct from
    // outreach sequences (1-3) so email_events reporting stays clean.
    await sendEmail(prospect.id, customerEmail, template.subject, template.body, template.sequence);
    await updateProspect(prospect.id, {
      welcomeEmailSentAt: new Date().toISOString(),
    });
    console.log(`[Stripe Webhook] Welcome email sent to ${customerEmail} for ${prospect.businessName}`);
  } catch (err) {
    const errMsg = err instanceof Error ? err.message : String(err);
    console.error(
      `[Stripe Webhook] Failed to send welcome email to ${customerEmail} for ${prospect.id}:`,
      err
    );
    // Queue retry — the cron will replay the cached payload up to 3 times
    // with exponential backoff. After the 3rd failure, Ben gets an SMS.
    await queueEmailRetry({
      prospectId: prospect.id,
      emailType: "welcome",
      payload: {
        to: customerEmail,
        subject: template.subject,
        body: template.body,
        sequence: template.sequence,
      },
      initialError: errMsg,
    }).catch((queueErr) => {
      console.error("[Stripe Webhook] Failed to queue welcome-email retry:", queueErr);
    });
  }
}

/**
 * Handle a Stripe `invoice.payment_failed` event. Bumps the failure
 * counter on the prospect, sends the appropriate dunning email
 * (friendly first / second failure → urgent on the 3rd), and SMSes
 * Ben so he can intervene if needed.
 *
 * Note: `customer.subscription.updated` already flips the prospect's
 * subscriptionStatus to "past_due" on a failed invoice — we don't
 * re-fire that here. After 3 failures we escalate to "at_risk" which
 * is a wave-2-only state.
 */
async function handlePaymentFailed(
  prospect: Prospect,
  invoiceId: string,
): Promise<void> {
  const prevCount = prospect.paymentFailureCount || 0;
  const newCount = prevCount + 1;
  const isEscalation = newCount >= 3;

  // Persist counter + most-recent timestamp. Subscription-status escalation
  // happens only on the 3rd+ failure — first two stay at "past_due" (set by
  // customer.subscription.updated).
  await updateProspect(prospect.id, {
    paymentFailureCount: newCount,
    lastPaymentFailureAt: new Date().toISOString(),
    ...(isEscalation ? { subscriptionStatus: "at_risk" as const } : {}),
  });

  // Log a row in prospect_status_changes so the dashboard's daily-drain
  // view shows the LTV-impacting moment. We log via a synthetic status
  // (the real status field doesn't change) so future analytics can sum
  // payment_failed events across the customer base. The supabase insert
  // is best-effort — never crash the webhook.
  if (isSupabaseConfigured()) {
    try {
      await supabase.from("prospect_status_changes").insert({
        prospect_id: prospect.id,
        business_name: prospect.businessName,
        from_status: prospect.status,
        to_status: prospect.status,
        source: isEscalation ? "payment_failed_escalation" : "payment_failed",
      });
    } catch (logErr) {
      console.error("[Stripe Webhook] Failed to log payment_failed status change:", logErr);
    }
  }

  // Send the appropriate dunning email to the customer. Use the same
  // retry-queue infrastructure as the welcome email so a SendGrid blip
  // doesn't drop the only notice the customer ever gets.
  const customerEmail = prospect.email;
  if (customerEmail) {
    const template = isEscalation
      ? getPaymentFailedUrgentEmail(prospect)
      : getPaymentFailedEmail(prospect);
    try {
      await sendEmail(
        prospect.id,
        customerEmail,
        template.subject,
        template.body,
        template.sequence,
      );
      console.log(
        `[Stripe Webhook] Sent ${isEscalation ? "URGENT " : ""}payment-failed email to ${customerEmail} ` +
          `for ${prospect.businessName} (attempt ${newCount}, invoice ${invoiceId})`,
      );
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : String(err);
      console.error(
        `[Stripe Webhook] Failed to send payment-failed email to ${customerEmail}:`,
        err,
      );
      await queueEmailRetry({
        prospectId: prospect.id,
        emailType: isEscalation ? "payment_failed_urgent" : "payment_failed",
        payload: {
          to: customerEmail,
          subject: template.subject,
          body: template.body,
          sequence: template.sequence,
        },
        initialError: errMsg,
      }).catch(() => {});
    }
  } else {
    console.warn(
      `[Stripe Webhook] No email on file for ${prospect.businessName} (${prospect.id}) — ` +
        `skipping dunning email.`,
    );
  }

  // Always SMS Ben on every payment_failed event. Invoice failures are rare
  // enough that he needs to know each one — text spam isn't a concern at
  // this volume. Escalation gets louder formatting.
  const benMessage = isEscalation
    ? `URGENT: ${prospect.businessName} ${newCount} card-failures in a row.\n` +
      `Status flipped to AT_RISK. Customer emailed urgent. Reach out.\n` +
      `Invoice: ${invoiceId}`
    : `Card failed for ${prospect.businessName} (attempt ${newCount}/3).\n` +
      `Friendly email sent. Stripe will keep retrying.\n` +
      `Invoice: ${invoiceId}`;

  await sendOwnerAlert(benMessage).catch((err) => {
    console.error("[Stripe Webhook] Failed to SMS Ben on payment failure:", err);
  });
}

/**
 * Send a payment notification email to Ben.
 */
async function notifyOwnerPayment(
  businessName: string,
  customerEmail: string,
  amountTotal?: number
) {
  if (!SENDGRID_API_KEY) {
    console.log(`[Stripe Webhook] SendGrid not configured — skipping payment email`);
    return;
  }
  // Internal — payment alert to Ben. Only blocked when
  // BLUEJAYS_EMAILS_PAUSED=all.
  if (blockEmailIfPaused("internal")) return;


  const amount = amountTotal ? `$${(amountTotal / 100).toFixed(2)}` : "$997+";

  try {
    await fetch("https://api.sendgrid.com/v3/mail/send", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${SENDGRID_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        personalizations: [{ to: [{ email: OWNER_EMAIL }] }],
        from: { email: FROM_EMAIL, name: "BlueJays Payments" },
        reply_to: { email: REPLY_TO, name: "BlueJays" },
        subject: `PAYMENT RECEIVED: ${businessName} just paid ${amount}!`,
        content: [
          {
            type: "text/html",
            value: `
              <h2>Payment Received!</h2>
              <table style="border-collapse:collapse;font-family:sans-serif;">
                <tr><td style="padding:4px 12px;font-weight:bold;">Business:</td><td style="padding:4px 12px;">${businessName}</td></tr>
                <tr><td style="padding:4px 12px;font-weight:bold;">Email:</td><td style="padding:4px 12px;">${customerEmail}</td></tr>
                <tr><td style="padding:4px 12px;font-weight:bold;">Amount:</td><td style="padding:4px 12px;">${amount}</td></tr>
                <tr><td style="padding:4px 12px;font-weight:bold;">Time:</td><td style="padding:4px 12px;">${new Date().toLocaleString("en-US", { timeZone: "America/Los_Angeles" })}</td></tr>
              </table>
              <p style="margin-top:16px;">The prospect has been moved to <strong>paid</strong> status and their automated funnel has been paused.</p>
              <p>A <strong>$29/month care plan</strong> has been created with a 1-year free trial (first charge in 12 months). It covers domain renewal, hosting, ongoing maintenance, and support.</p>
              <p>Check the dashboard to begin onboarding.</p>
            `,
          },
        ],
      }),
    });
    console.log(`[Stripe Webhook] Payment notification email sent to ${OWNER_EMAIL}`);

    await logCost({
      service: "sendgrid_email",
      action: "owner_payment_notification",
      costUsd: COST_RATES.sendgrid_email,
      metadata: { businessName, customerEmail, type: "payment_notification" },
    });
  } catch (err) {
    console.error("[Stripe Webhook] Failed to send payment notification:", err);
  }
}

/**
 * Send a recovery email when a prospect starts checkout but doesn't complete.
 * Warm lead — they were close. Keep it short and remove friction.
 */
async function sendAbandonedCheckoutEmail(
  clientEmail: string,
  businessName: string,
  prospectId: string
) {
  // Hardcoded per CLAUDE.md Rule 16 — Vercel had stale NEXT_PUBLIC_BASE_URL.
  const BASE_URL = "https://bluejayportfolio.com";
  const claimUrl = `${BASE_URL}/claim/${prospectId}`;

  // Recovery email to someone who abandoned checkout — marketing, not a
  // receipt. Blocked by the default pause.
  if (blockEmailIfPaused("marketing", { to: clientEmail })) return;

  await fetch("https://api.sendgrid.com/v3/mail/send", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${SENDGRID_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      personalizations: [{ to: [{ email: clientEmail }] }],
      from: { email: FROM_EMAIL, name: "Ben @ BlueJays" },
      reply_to: { email: REPLY_TO, name: "Ben @ BlueJays" },
      subject: `Did something go wrong with your ${businessName} site?`,
      content: [{
        type: "text/plain",
        value: `Hey — I noticed you started the checkout for your ${businessName} website but it looks like something may have interrupted it.

No worries if you changed your mind — zero pressure. But if it was a technical issue or a question popped up, I'm here.

Your site is still reserved and ready to go live:
${claimUrl}

A few things that sometimes cause hiccups:
- Card declined: try a different card or use the 3-payment plan ($349 × 3)
- Questions about what's included: just reply and I'll answer directly
- Timing: the link above stays active — come back whenever works

If you're still in, just click the link above and you'll be taken right back to where you left off.

— Ben @ BlueJays
bluejaycontactme@gmail.com`,
      }],
    }),
  });

  console.log(`[Stripe Webhook] Abandoned checkout recovery email sent to ${clientEmail}`);

  await logCost({
    service: "sendgrid_email",
    action: "abandoned_checkout_recovery",
    costUsd: COST_RATES.sendgrid_email,
    metadata: { businessName, clientEmail, type: "abandoned_checkout" },
  });
}

// ═══════════════════════════════════════════════════════════════
// UPSELL SKU HANDLING
//
// Fires on `checkout.session.completed` events whose metadata carries
// `upsell=true` + `sku=<one-of-four>`. Logs a row in the `upsells` table
// (idempotent via UNIQUE(stripe_session_id)), sends the SKU-specific
// welcome email, and SMSes Ben. Doesn't touch the existing $997/mgmt-sub
// flows — those branches are short-circuited up in the main handler.
// ═══════════════════════════════════════════════════════════════

interface UpsellSessionShape {
  id: string;
  metadata?: {
    prospectId?: string;
    businessName?: string;
    sku?: string;
    upsell?: string;
  };
  customer?: string;
  customer_email?: string;
  amount_total?: number;
  subscription?: string;
  mode?: string;
}

async function handleUpsellSession(session: UpsellSessionShape): Promise<void> {
  const prospectId = session.metadata?.prospectId;
  const skuRaw = session.metadata?.sku;
  const businessName = session.metadata?.businessName || "Unknown";

  if (!prospectId || !skuRaw || !isUpsellSku(skuRaw)) {
    console.error(
      `[Stripe Webhook] Upsell session ${session.id} missing prospectId/sku — metadata:`,
      session.metadata,
    );
    return;
  }
  const sku: UpsellSku = skuRaw;

  const prospect = await getProspect(prospectId);
  if (!prospect) {
    console.error(`[Stripe Webhook] Upsell session ${session.id}: prospect ${prospectId} not found`);
    return;
  }

  const definition = getUpsellDefinition(sku);
  const amountCents = session.amount_total ?? definition.priceCents;

  // Idempotent insert into upsells table. UNIQUE(stripe_session_id) makes
  // Stripe webhook retries safe — duplicate inserts just no-op.
  let upsellRowId: string | undefined;
  if (isSupabaseConfigured()) {
    try {
      const { error } = await supabase.from("upsells").insert({
        prospect_id: prospectId,
        sku,
        amount_cents: amountCents,
        currency: "usd",
        stripe_session_id: session.id,
        stripe_subscription_id: session.subscription || null,
        status: "paid",
        metadata: {
          businessName,
          stripeCustomerId: session.customer || null,
          mode: session.mode || definition.mode,
        },
      });
      if (error && !/duplicate key|unique constraint/i.test(error.message)) {
        console.error(`[Stripe Webhook] Failed to insert upsells row for ${prospectId}:`, error);
      } else if (!error) {
        console.log(
          `[Stripe Webhook] Logged upsell row: ${businessName} sku=${sku} amount=${amountCents}c session=${session.id}`,
        );
      }
      // Look up the row's ID — works whether we just inserted it OR it
      // already existed from a prior webhook retry. The ID is needed
      // for the Review Blast magic-link welcome email (#1A in the
      // Wave-1 spec).
      const { data: row } = await supabase
        .from("upsells")
        .select("id")
        .eq("stripe_session_id", session.id)
        .maybeSingle();
      upsellRowId = (row?.id as string | undefined) || undefined;
    } catch (insertErr) {
      console.error(`[Stripe Webhook] upsells insert errored for ${prospectId}:`, insertErr);
    }
  }

  // SKU-specific welcome email — payload mirrors the post-purchase welcome
  // email idempotency pattern (queue retry on send failure). Idempotency
  // here piggybacks on UNIQUE(stripe_session_id) for the row + the natural
  // dedup of "Ben sent this email manually first" → re-send is harmless.
  const customerEmail = session.customer_email || prospect.email;
  if (customerEmail) {
    const template = pickUpsellWelcomeTemplate(sku, prospect, upsellRowId);
    try {
      await sendEmail(prospect.id, customerEmail, template.subject, template.body, template.sequence);
      console.log(
        `[Stripe Webhook] Upsell welcome email sent to ${customerEmail} (${businessName}, sku=${sku})`,
      );
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : String(err);
      console.error(`[Stripe Webhook] Failed to send upsell welcome to ${customerEmail}:`, err);
      await queueEmailRetry({
        prospectId: prospect.id,
        emailType: `upsell_${sku}`,
        payload: {
          to: customerEmail,
          subject: template.subject,
          body: template.body,
          sequence: template.sequence,
        },
        initialError: errMsg,
      }).catch(() => {});
    }
  } else {
    console.warn(
      `[Stripe Webhook] No email on file for upsell ${sku} on ${businessName} (${prospect.id})`,
    );
  }

  // SMS Ben — short and cash-positive. Uses the existing alert helper so
  // the message lands in the same channel as the $997 paid alerts.
  const amountUsd = (amountCents / 100).toFixed(amountCents % 100 === 0 ? 0 : 2);
  await sendOwnerAlert(
    `${businessName} just bought ${definition.displayName} — $${amountUsd}`,
  ).catch((err) => {
    console.error("[Stripe Webhook] Failed to SMS Ben on upsell purchase:", err);
  });
}

function pickUpsellWelcomeTemplate(
  sku: UpsellSku,
  prospect: Prospect,
  upsellId?: string,
): EmailTemplate {
  switch (sku) {
    case "review_blast":
      return getReviewBlastWelcomeEmail(prospect, upsellId);
    case "extra_pages":
      return getExtraPagesWelcomeEmail(prospect);
    case "gbp_setup":
      return getGbpSetupWelcomeEmail(prospect);
    case "monthly_updates":
      return getMonthlyUpdatesWelcomeEmail(prospect);
    case "database_reactivation":
      return getDatabaseReactivationWelcomeEmail(prospect);
  }
}
