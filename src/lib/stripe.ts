import Stripe from "stripe";
import { prisma } from "@/lib/prisma";

let stripeClient: Stripe | undefined;

export function getStripe() {
  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey) {
    throw new Error("STRIPE_SECRET_KEY is required to use billing.");
  }

  stripeClient ??= new Stripe(secretKey);
  return stripeClient;
}

export async function createWorkspaceCheckoutSession({
  organizationId,
  customerEmail,
  successUrl,
  cancelUrl,
}: {
  organizationId: string;
  customerEmail: string;
  successUrl: string;
  cancelUrl: string;
}) {
  const priceId = process.env.STRIPE_PRICE_PRO_MONTHLY;
  if (!priceId) {
    throw new Error("STRIPE_PRICE_PRO_MONTHLY is required to start a subscription.");
  }

  const organization = await prisma.organization.findUnique({
    where: { id: organizationId },
    select: { name: true, subscription: { select: { stripeCustomerId: true } } },
  });

  if (!organization) {
    throw new Error("Workspace not found.");
  }

  return getStripe().checkout.sessions.create({
    mode: "subscription",
    line_items: [{ price: priceId, quantity: 1 }],
    customer: organization.subscription?.stripeCustomerId ?? undefined,
    customer_email: organization.subscription?.stripeCustomerId ? undefined : customerEmail,
    client_reference_id: organizationId,
    metadata: { organizationId },
    subscription_data: { metadata: { organizationId } },
    success_url: successUrl,
    cancel_url: cancelUrl,
  });
}

export async function createWorkspaceBillingPortalSession({
  organizationId,
  returnUrl,
}: {
  organizationId: string;
  returnUrl: string;
}) {
  const subscription = await prisma.subscription.findUnique({
    where: { organizationId },
    select: { stripeCustomerId: true },
  });

  if (!subscription?.stripeCustomerId) {
    throw new Error("This workspace does not have a Stripe customer yet.");
  }

  return getStripe().billingPortal.sessions.create({
    customer: subscription.stripeCustomerId,
    return_url: returnUrl,
  });
}
