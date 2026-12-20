import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/server";
import { checkRateLimit, ensureDatabase } from "@/lib/db";
import { canAccessFeature, getSubscriptionStatus } from "@/lib/subscriptions";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const VALID_KEY = /^(chats|moods|journal|goals|practices|practice-favorites|self|relationships|materials|memory|future-letters|day:\d{4}-\d{2}-\d{2})$/;
const MAX_PAYLOAD_BYTES = 3_500_000;

function response(data: unknown, status = 200) {
  return NextResponse.json(data, {
    status,
    headers: { "Cache-Control": "no-store, max-age=0" },
  });
}

async function currentUserId() {
  const { data: session } = await auth.getSession();
  return session?.user?.id ? String(session.user.id) : null;
}

export async function GET(request: NextRequest) {
  try {
    const userId = await currentUserId();
    if (!userId) return response({ error: "Требуется войти в аккаунт." }, 401);

    const key = request.nextUrl.searchParams.get("key") || "";
    if (!VALID_KEY.test(key)) return response({ error: "Неизвестный раздел данных." }, 400);

    const subscription = await getSubscriptionStatus(userId);
    if (!canAccessFeature(subscription, key)) {
      return response({ error: "Эта функция доступна в платной подписке.", requiredPlan: "pro" }, 402);
    }

    const sql = await ensureDatabase();
    const rows = await sql`
      SELECT payload
      FROM ai_user_data
      WHERE user_id = ${userId} AND data_key = ${key}
      LIMIT 1
    `;
    const typedRows = rows as unknown as Array<{ payload: unknown }>;
    return response({ data: typedRows[0]?.payload ?? null });
  } catch (error) {
    console.error("User data read failed", error instanceof Error ? error.message : "Unknown error");
    return response({ error: "Не удалось загрузить данные. Попробуй ещё раз." }, 503);
  }
}

export async function PUT(request: NextRequest) {
  try {
    const userId = await currentUserId();
    if (!userId) return response({ error: "Требуется войти в аккаунт." }, 401);

    const declaredLength = Number(request.headers.get("content-length") || 0);
    if (declaredLength > MAX_PAYLOAD_BYTES) return response({ error: "Запись слишком большая." }, 413);

    const raw = await request.text();
    if (Buffer.byteLength(raw, "utf8") > MAX_PAYLOAD_BYTES) {
      return response({ error: "Запись слишком большая. Уменьши размер вложений." }, 413);
    }

    let body: { key?: unknown; data?: unknown };
    try {
      body = JSON.parse(raw) as { key?: unknown; data?: unknown };
    } catch {
      return response({ error: "Некорректный формат данных." }, 400);
    }
    const key = typeof body.key === "string" ? body.key : "";
    if (!VALID_KEY.test(key) || !Object.prototype.hasOwnProperty.call(body, "data")) {
      return response({ error: "Некорректные данные." }, 400);
    }

    const subscription = await getSubscriptionStatus(userId);
    if (!canAccessFeature(subscription, key)) {
      return response({ error: "Эта функция доступна в платной подписке.", requiredPlan: "pro" }, 402);
    }

    if (key === "memory") {
      const value = body.data as Record<string, unknown> | null;
      if (!value || typeof value !== "object" || typeof value.enabled !== "boolean") {
        return response({ error: "Некорректные настройки памяти." }, 400);
      }
    }

    const allowed = await checkRateLimit(userId, "user-data", { perMinute: 90, perDay: 2500 });
    if (!allowed) return response({ error: "Слишком много сохранений. Подожди немного." }, 429);

    const sql = await ensureDatabase();
    const serialized = JSON.stringify(body.data);
    await sql`
      INSERT INTO ai_user_data (user_id, data_key, payload, updated_at)
      VALUES (${userId}, ${key}, ${serialized}::jsonb, NOW())
      ON CONFLICT (user_id, data_key)
      DO UPDATE SET payload = EXCLUDED.payload, updated_at = NOW()
    `;
    return response({ saved: true });
  } catch (error) {
    console.error("User data write failed", error instanceof Error ? error.message : "Unknown error");
    return response({ error: "Не удалось сохранить данные в облаке." }, 503);
  }
}
