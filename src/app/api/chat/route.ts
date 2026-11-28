import { NextRequest, NextResponse } from "next/server";
import { PSYCHOLOGY_SYSTEM_PROMPT } from "@/lib/prompts";
import { auth } from "@/lib/auth/server";
import { checkRateLimit } from "@/lib/db";

export const runtime = "nodejs";
const MAX_MESSAGES = 24;
const MAX_MESSAGE_LENGTH = 6000;
const MODE_GUIDANCE: Record<string, string> = {
  listen: "Режим «Выслушать»: сначала внимательно выслушай, отражай чувства и задавай бережные уточняющие вопросы. Не спеши давать советы, пока пользователь сам их не попросит.",
  advice: "Режим «Нужен совет»: помоги разобраться в ситуации и предложи конкретные, реалистичные следующие шаги. Не навязывай решение.",
  honest: "Режим «Честный разговор»: говори прямо и уважительно, отмечай противоречия и возможные последствия, не унижай и не осуждай.",
  flexible: "Режим «Гибкий»: самостоятельно подбирай баланс поддержки, вопросов и практических советов по контексту."
};
type ChatMessage = { role: "user" | "assistant"; content: string };

export async function POST(request: NextRequest) {
  try {
    const { data: session } = await auth.getSession();
    if (!session?.user) {
      return NextResponse.json({ error: "Войди в аккаунт, чтобы продолжить разговор." }, { status: 401 });
    }

    try {
      const allowed = await checkRateLimit(String(session.user.id), "ai-chat", { perMinute: 8, perDay: 120 });
      if (!allowed) {
        return NextResponse.json(
          { error: "Ты отправляешь сообщения слишком часто. Сделай небольшую паузу и попробуй снова." },
          { status: 429 },
        );
      }
    } catch (rateLimitError) {
      // Keep the assistant available if the rate-limit table is temporarily unavailable.
      console.error("Chat rate limit check failed", rateLimitError instanceof Error ? rateLimitError.message : "Unknown error");
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: "На сервере не настроен GEMINI_API_KEY." }, { status: 503 });
    }

    const body = await request.json();
    const mode = typeof body?.mode === "string" && MODE_GUIDANCE[body.mode] ? body.mode : "flexible";
    if (!Array.isArray(body?.messages) || body.messages.length === 0) {
      return NextResponse.json({ error: "Добавь сообщение, чтобы начать разговор." }, { status: 400 });
    }

    const messages: ChatMessage[] = body.messages
      .slice(-MAX_MESSAGES)
      .filter((item: unknown): item is ChatMessage => {
        if (!item || typeof item !== "object") return false;
        const value = item as Record<string, unknown>;
        return (value.role === "user" || value.role === "assistant") && typeof value.content === "string";
      })
      .map((item: ChatMessage) => ({
        role: item.role,
        content: item.content.trim().slice(0, MAX_MESSAGE_LENGTH),
      }))
      .filter((item: ChatMessage) => item.content.length > 0);

    if (!messages.length || messages[messages.length - 1].role !== "user") {
      return NextResponse.json({ error: "Последнее сообщение должно быть сообщением пользователя." }, { status: 400 });
    }

    const model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: PSYCHOLOGY_SYSTEM_PROMPT + "\n\nТЕКУЩИЙ РЕЖИМ ОБЩЕНИЯ:\n" + MODE_GUIDANCE[mode] }],
          },
          contents: messages.map((message) => ({
            role: message.role === "assistant" ? "model" : "user",
            parts: [{ text: message.content }],
          })),
          generationConfig: {
            maxOutputTokens: 1100,
            temperature: 0.8,
          },
        }),
        cache: "no-store",
      },
    );

    if (!response.ok) {
      const providerError = await response.json().catch(() => null);
      const providerMessage =
        typeof providerError?.error?.message === "string" ? providerError.error.message : "";
      console.error("Gemini API request failed", {
        status: response.status,
        statusText: response.statusText,
        reason: providerError?.error?.status,
      });
      const safeMessage = response.status === 429
        ? "Бесплатный лимит запросов временно исчерпан. Попробуй позже."
        : response.status === 400 || response.status === 403 || response.status === 404
          ? "Google Gemini отклонил запрос. Проверь API-ключ, доступ к модели и настройки проекта."
          : "Сервис ИИ временно недоступен. Попробуй ещё раз позже.";
      return NextResponse.json({ error: safeMessage }, { status: 502 });
    }

    const data = await response.json();
    const reply = data?.candidates?.[0]?.content?.parts
      ?.map((part: { text?: string }) => part.text || "")
      .join("")
      .trim();

    return NextResponse.json({
      reply: reply || "Я здесь. Можешь рассказать немного подробнее?",
    });
  } catch (error) {
    console.error("Chat API error", error instanceof Error ? error.message : "Unknown error");
    return NextResponse.json(
      { error: "Не удалось получить ответ. Попробуй ещё раз." },
      { status: 500 },
    );
  }
}
