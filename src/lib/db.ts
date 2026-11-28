import { neon } from "@neondatabase/serverless";

let client: ReturnType<typeof neon> | undefined;
let schemaReady: Promise<void> | undefined;

export function getSql() {
  const connectionString = process.env.POSTGRES_URL || process.env.DATABASE_URL;
  if (!connectionString) throw new Error("Neon Postgres is not configured.");
  client ??= neon(connectionString);
  return client;
}

export async function ensureDatabase() {
  const sql = getSql();
  schemaReady ??= (async () => {
    await sql`
      CREATE TABLE IF NOT EXISTS ai_user_data (
        user_id TEXT NOT NULL,
        data_key TEXT NOT NULL,
        payload JSONB NOT NULL,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        PRIMARY KEY (user_id, data_key)
      )
    `;
    await sql`
      CREATE TABLE IF NOT EXISTS ai_rate_limits (
        user_id TEXT NOT NULL,
        action TEXT NOT NULL,
        window_type TEXT NOT NULL,
        window_start TIMESTAMPTZ NOT NULL,
        request_count INTEGER NOT NULL DEFAULT 0,
        PRIMARY KEY (user_id, action, window_type)
      )
    `;
  })().catch((error) => {
    schemaReady = undefined;
    throw error;
  });
  await schemaReady;
  return sql;
}

export async function checkRateLimit(
  userId: string,
  action: string,
  limits: { perMinute: number; perDay: number },
) {
  const sql = await ensureDatabase();
  async function increment(windowType: "minute" | "day") {
    const rows = await sql`
      INSERT INTO ai_rate_limits (user_id, action, window_type, window_start, request_count)
      VALUES (
        ${userId},
        ${action},
        ${windowType},
        date_trunc(${windowType}, NOW()),
        1
      )
      ON CONFLICT (user_id, action, window_type)
      DO UPDATE SET
        window_start = CASE
          WHEN ai_rate_limits.window_start < date_trunc(${windowType}, NOW())
          THEN date_trunc(${windowType}, NOW())
          ELSE ai_rate_limits.window_start
        END,
        request_count = CASE
          WHEN ai_rate_limits.window_start < date_trunc(${windowType}, NOW())
          THEN 1
          ELSE ai_rate_limits.request_count + 1
        END
      RETURNING request_count
    `;
    const typedRows = rows as unknown as Array<{ request_count: number }>;
    return Number(typedRows[0]?.request_count ?? 0);
  }

  const minuteCount = await increment("minute");
  if (minuteCount > limits.perMinute) return false;
  const dayCount = await increment("day");
  return dayCount <= limits.perDay;
}
