"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { SpaceShell } from "../SpaceShell";

type PlanStatus = {
  plan: "free" | "pro" | "ultimatum" | "trial";
  effectivePlan: "free" | "pro" | "ultimatum";
  trialActive: boolean;
  trialEndsAt: string | null;
  trialExpired: boolean;
  firstDiscountAvailable: boolean;
};

const planDetails = {
  free: {
    title: "Free",
    subtitle: "Только личный разговор с АФЕЕЙ.",
    features: ["Чат с АФЕЕЙ", "До 200 сообщений в день", "История разговоров"],
  },
  pro: {
    title: "Pro",
    subtitle: "Для регулярной работы с собой.",
    features: ["Всё из Free", "Отслеживание настроения", "Личный дневник", "Практики и избранное", "Цели и план дня", "Расширенный обзор"],
  },
  ultimatum: {
    title: "Ultimatum",
    subtitle: "Полный набор инструментов АФЕИ.",
    features: ["Всё из Pro", "Прогресс и динамика", "Разобраться в себе", "Отношения", "Материалы", "Живая память", "Письма себе в будущее"],
  },
};

export default function SubscriptionPage() {
  const [status, setStatus] = useState<PlanStatus | null>(null);
  const [selected, setSelected] = useState<"pro" | "ultimatum">("pro");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetch("/api/subscription", { cache: "no-store" })
      .then((response) => response.ok ? response.json() : Promise.reject())
      .then((data: PlanStatus) => { if (active) setStatus(data); })
      .catch(() => { if (active) setStatus(null); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const chosen = planDetails[selected];
  const currentLabel = status?.trialActive ? "Пробный доступ" : status?.effectivePlan === "ultimatum" ? "Ultimatum" : status?.effectivePlan === "pro" ? "Pro" : "Free";

  return (
    <SpaceShell active="profile" eyebrow="ДОСТУП И ВОЗМОЖНОСТИ" title="Тарифы АФЕИ." description="Выбери объём инструментов, который подходит тебе. Оплата пока не подключена." storageStatus="synced">
      <section className="subscription-status-panel">
        <div><span className="subscription-lock-kicker">ТЕКУЩИЙ ДОСТУП</span><h2>{loading ? "Проверяем тариф…" : currentLabel}</h2><p>{status?.trialActive && status.trialEndsAt ? "Полный доступ действует до " + new Date(status.trialEndsAt).toLocaleString("ru-RU", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" }) + "." : status?.trialExpired ? "Пробный период завершён. Сейчас доступен бесплатный чат." : "Условия доступа к функциям твоего аккаунта."}</p></div>
        <span className="subscription-status-mark">{status?.trialActive ? "24 ЧАСА" : status?.effectivePlan?.toUpperCase() || "—"}</span>
      </section>

      {status?.firstDiscountAvailable && <section className="subscription-discount"><span>ПЕРВАЯ ПОКУПКА</span><strong>−35%</strong><p>Скидка на первую платную подписку. Она будет применена при подключении оплаты.</p></section>}

      <div className="subscription-plan-grid">
        <article className={"subscription-plan-card " + (status?.effectivePlan === "free" && !status.trialActive ? "current" : "")}>
          <span className="subscription-plan-index">01 / БАЗОВЫЙ</span><h3>Free</h3><p>Общение без дополнительных инструментов.</p><ul>{planDetails.free.features.map((feature) => <li key={feature}>{feature}</li>)}</ul><span className="subscription-current-label">{status?.effectivePlan === "free" && !status.trialActive ? "Текущий тариф" : "Всегда бесплатно"}</span>
        </article>
        <article className={"subscription-plan-card " + (selected === "pro" ? "selected" : "")}>
          <span className="subscription-plan-index">02 / РАСШИРЕННЫЙ</span><h3>Pro</h3><p>{planDetails.pro.subtitle}</p><ul>{planDetails.pro.features.map((feature) => <li key={feature}>{feature}</li>)}</ul><button type="button" onClick={() => setSelected("pro")}>Посмотреть возможности <span>↗</span></button>
        </article>
        <article className={"subscription-plan-card " + (selected === "ultimatum" ? "selected" : "")}>
          <span className="subscription-plan-index">03 / ПОЛНЫЙ</span><h3>Ultimatum</h3><p>{planDetails.ultimatum.subtitle}</p><ul>{planDetails.ultimatum.features.map((feature) => <li key={feature}>{feature}</li>)}</ul><button type="button" onClick={() => setSelected("ultimatum")}>Посмотреть возможности <span>↗</span></button>
        </article>
      </div>

      <section className="subscription-preview">
        <div><span className="subscription-lock-kicker">ПРЕЗЕНТАЦИЯ ТАРИФА</span><h2>{chosen.title}: что откроется</h2><p>{chosen.subtitle}</p></div>
        <ul>{chosen.features.map((feature) => <li key={feature}>{feature}</li>)}</ul>
        <div className="subscription-preview-footer"><span>{status?.firstDiscountAvailable ? "−35% на первую покупку будет учтено при запуске оплаты." : "Скидка на первую покупку уже использована."}</span><button type="button" disabled>Подключение оплаты — следующий этап</button></div>
      </section>
      <p className="subscription-footnote">Пробный период предоставляется один раз на аккаунт и длится 24 часа с момента первого входа после регистрации. После его окончания аккаунт автоматически переходит на Free. Автоматического списания денег нет.</p>
      <Link href="/space" className="subscription-back-link">← Вернуться в пространство</Link>
    </SpaceShell>
  );
}
