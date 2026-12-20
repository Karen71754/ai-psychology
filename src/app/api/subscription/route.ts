import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/server";
import { getSubscriptionStatus } from "@/lib/subscriptions";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const { data: session } = await auth.getSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Требуется войти в аккаунт." }, { status: 401 });
    }
    const subscription = await getSubscriptionStatus(String(session.user.id));
    return NextResponse.json(subscription, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Subscription status failed", error instanceof Error ? error.message : "Unknown error");
    return NextResponse.json({ error: "Не удалось загрузить тариф." }, { status: 503 });
  }
}
