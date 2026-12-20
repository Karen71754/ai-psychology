import { ensureDatabase } from "@/lib/db";

export type Plan = "free" | "pro" | "ultimatum" | "trial";
export type SubscriptionStatus = {
  plan: Plan;
  effectivePlan: "free" | "pro" | "ultimatum";
  trialActive: boolean;
  trialEndsAt: string | null;
  trialExpired: boolean;
  firstDiscountAvailable: boolean;
};

export const PRO_FEATURES = new Set([
  "moods", "journal", "goals", "practices", "practice-favorites", "day",
]);

export const ULTIMATUM_FEATURES = new Set([
  "progress", "self", "relationships", "materials", "memory", "future-letters",
]);

export async function getSubscriptionStatus(userId: string): Promise<SubscriptionStatus> {
  const sql = await ensureDatabase();
  await sql`
    CREATE TABLE IF NOT EXISTS apheya_subscriptions (
      user_id TEXT PRIMARY KEY,
      plan TEXT NOT NULL DEFAULT 'trial',
      trial_started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      trial_ends_at TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '24 hours'),
      paid_until TIMESTAMPTZ,
      first_discount_used BOOLEAN NOT NULL DEFAULT FALSE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
  await sql`
    INSERT INTO apheya_subscriptions (user_id)
    VALUES (${userId})
    ON CONFLICT (user_id) DO NOTHING
  `;
  const rows = await sql`
    SELECT plan, trial_ends_at, paid_until, first_discount_used,
      (trial_ends_at > NOW()) AS trial_active,
      (paid_until IS NOT NULL AND paid_until > NOW()) AS paid_active
    FROM apheya_subscriptions
    WHERE user_id = ${userId}
    LIMIT 1
  `;
  const row = (rows as unknown as Array<{
    plan: string;
    trial_ends_at: Date | string;
    paid_until: Date | string | null;
    first_discount_used: boolean;
    trial_active: boolean;
    paid_active: boolean;
  }>)[0];
  const trialActive = row?.trial_active === true;
  const paidPlan = row?.plan === "pro" || row?.plan === "ultimatum";
  const paidActive = paidPlan && row?.paid_active === true;
  const effectivePlan = trialActive ? "ultimatum" : paidActive ? row.plan as "pro" | "ultimatum" : "free";
  const trialEndsAt = row?.trial_ends_at ? new Date(row.trial_ends_at).toISOString() : null;
  return {
    plan: paidActive ? row.plan as Plan : trialActive ? "trial" : "free",
    effectivePlan,
    trialActive,
    trialEndsAt,
    trialExpired: !!trialEndsAt && !trialActive && !paidActive,
    firstDiscountAvailable: row?.first_discount_used !== true,
  };
}

export function canAccessFeature(status: SubscriptionStatus, key: string): boolean {
  if (key === "chats" || key === "profile" || key === "subscription") return true;
  const featureKey = key.startsWith("day:") ? "day" : key;
  if (status.effectivePlan === "ultimatum") return true;
  if (status.effectivePlan === "pro") return PRO_FEATURES.has(featureKey);
  return false;
}
