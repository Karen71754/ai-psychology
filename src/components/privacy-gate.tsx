"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const CONSENT_VERSION = "2026-12-19-v2";
const STORAGE_KEY = "apheya_privacy_acknowledgement";

type SavedConsent = { version: string; acceptedAt: string };

export function PrivacyGate() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      const saved = raw ? (JSON.parse(raw) as SavedConsent) : null;
      if (!saved || saved.version !== CONSENT_VERSION) setVisible(true);
    } catch {
      setVisible(true);
    }
    setReady(true);
  }, []);

  function acceptAndContinue() {
    const saved: SavedConsent = {
      version: CONSENT_VERSION,
      acceptedAt: new Date().toISOString(),
    };
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
      setVisible(false);
    } catch {
      // Do not dismiss the notice if the browser cannot save the user's choice.
      setVisible(true);
    }
  }

  // Keep the policy and terms accessible before the visitor makes a choice.
  if (!ready || !visible || pathname === "/privacy" || pathname === "/terms") return null;

  return (
    <div className="privacy-gate" role="presentation">
      <section className="privacy-gate-panel privacy-gate-compact" role="dialog" aria-modal="true" aria-labelledby="privacy-gate-title" aria-describedby="privacy-gate-description">
        <div className="privacy-gate-orb" aria-hidden="true">A</div>
        <div className="privacy-gate-kicker"><span /> APHEYA · БЕЗОПАСНОЕ ПРОСТРАНСТВО</div>
        <h1 id="privacy-gate-title">Добро пожаловать в АФЕЮ.</h1>
        <p id="privacy-gate-description" className="privacy-gate-lead">
          Мы заботимся о твоей приватности. Перед началом использования ознакомься с правилами обработки данных и безопасного использования сервиса.
        </p>

        <div className="privacy-gate-documents">
          <Link href="/privacy" target="_blank" rel="noreferrer">Конфиденциальность <span>↗</span></Link>
          <Link href="/terms" target="_blank" rel="noreferrer">Безопасность и правила <span>↗</span></Link>
        </div>

        <div className="privacy-gate-note">
          <strong>Обрати внимание:</strong> АФЕЯ — цифровой помощник для эмоциональной поддержки, а не экстренная служба и не замена врачу или психологу. Не отправляй пароли, данные банковских карт и другую лишнюю личную информацию.
        </div>

        <button className="privacy-gate-continue" type="button" onClick={acceptAndContinue}>
          Принять и продолжить <span>↗</span>
        </button>
        <p className="privacy-gate-footnote">
          Нажимая «Принять и продолжить», ты подтверждаешь, что ознакомился(ась) с <Link href="/privacy" target="_blank" rel="noreferrer">Политикой конфиденциальности</Link> и <Link href="/terms" target="_blank" rel="noreferrer">Условиями использования</Link>, и даёшь согласие на обработку персональных данных для работы сервиса в соответствии с Политикой. Выбор сохраняется в этом браузере. Необязательная аналитика не включается.
        </p>
      </section>
    </div>
  );
}
