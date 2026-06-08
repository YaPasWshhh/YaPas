import { Router } from "express";
import { logger } from "../lib/logger";

const router = Router();

const PLANS = [
  {
    id: "free",
    name: "Gratuit",
    tier: "free",
    priceMonthly: 0,
    priceYearly: null,
    features: [
      "Accès aux actualités",
      "Commentaires et communauté",
      "Guides standards",
      "Outils de base",
    ],
    stripePriceId: null,
  },
  {
    id: "premium",
    name: "Premium",
    tier: "premium",
    priceMonthly: 4.99,
    priceYearly: 49.99,
    features: [
      "Tout le plan Gratuit",
      "Articles exclusifs",
      "Simulateur FPS avancé",
      "Guides avancés",
      "Comparateurs avancés",
      "Téléchargements exclusifs",
      "Expérience sans publicité",
      "Badge Premium",
    ],
    stripePriceId: process.env.STRIPE_PREMIUM_PRICE_ID ?? null,
  },
  {
    id: "vip",
    name: "VIP",
    tier: "vip",
    priceMonthly: 9.99,
    priceYearly: 99.99,
    features: [
      "Tout le plan Premium",
      "Accès anticipé aux nouveautés",
      "Assistant Yapas AI avancé",
      "Analyses approfondies",
      "Badge VIP",
      "Support prioritaire",
    ],
    stripePriceId: process.env.STRIPE_VIP_PRICE_ID ?? null,
  },
];

router.get("/plans", (_req, res) => {
  res.json(PLANS);
});

router.post("/checkout", async (req, res) => {
  try {
    const { planId } = req.body;
    const plan = PLANS.find(p => p.id === planId);
    if (!plan) { res.status(400).json({ error: "Invalid plan" }); return; }
    if (planId === "free") { res.status(400).json({ error: "Free plan doesn't require checkout" }); return; }

    const stripeKey = process.env.STRIPE_SECRET_KEY;
    if (!stripeKey) {
      res.status(503).json({ error: "Stripe not configured. Please add STRIPE_SECRET_KEY." });
      return;
    }

    const { default: Stripe } = await import("stripe");
    const stripe = new Stripe(stripeKey, { apiVersion: "2024-06-20" as any });

    const host = req.headers.host ?? "localhost";
    const protocol = req.headers["x-forwarded-proto"] ?? "https";
    const baseUrl = `${protocol}://${host}`;

    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      payment_method_types: ["card"],
      line_items: plan.stripePriceId ? [{ price: plan.stripePriceId, quantity: 1 }] : [],
      success_url: `${baseUrl}/?subscription=success`,
      cancel_url: `${baseUrl}/premium`,
      metadata: { planId },
    });

    res.json({ url: session.url });
  } catch (err) {
    logger.error({ err }, "createCheckoutSession error");
    res.status(500).json({ error: "Failed to create checkout session" });
  }
});

router.post("/portal", async (req, res) => {
  try {
    const stripeKey = process.env.STRIPE_SECRET_KEY;
    if (!stripeKey) {
      res.status(503).json({ error: "Stripe not configured" });
      return;
    }

    const { default: Stripe } = await import("stripe");
    const stripe = new Stripe(stripeKey, { apiVersion: "2024-06-20" as any });

    const host = req.headers.host ?? "localhost";
    const protocol = req.headers["x-forwarded-proto"] ?? "https";
    const baseUrl = `${protocol}://${host}`;

    const session = await stripe.billingPortal.sessions.create({
      customer: "placeholder",
      return_url: `${baseUrl}/profil`,
    });

    res.json({ url: session.url });
  } catch (err) {
    logger.error({ err }, "createPortalSession error");
    res.status(500).json({ error: "Failed to create portal session" });
  }
});

router.post("/webhook", async (req, res) => {
  try {
    const stripeKey = process.env.STRIPE_SECRET_KEY;
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
    if (!stripeKey || !webhookSecret) {
      res.status(200).json({ received: true });
      return;
    }
    res.json({ received: true });
  } catch (err) {
    logger.error({ err }, "stripeWebhook error");
    res.status(400).json({ error: "Webhook error" });
  }
});

export default router;
