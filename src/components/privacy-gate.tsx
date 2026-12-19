"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const CONSENT_VERSION = "2026-12-19-v1";
const STORAGE_KEY = "apheya_privacy_acknowledgement";

type SavedConsent = { version: string; acceptedAt: string; analytics: boolean };

export function PrivacyGate() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);
  const [ready, setReady] = useState(false);
  const [documentsAccepted, setDocumentsAccepted] = useState(false);
  const [dataConsent, setDataConsent] = useState(false);
  const [analytics, setAnalytics] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      const saved = raw ? (JSON.parse(raw) as SavedConsent) : null;
      if (!saved || saved.version !== CONSENT_VERSION) setVisible(true);
      else setAnalytics(Boolean(saved.analytics));
    } catch {
      setVisible(true);
    }
    setReady(true);
  }, []);

  function accept() {
    if (!documentsAccepted || !dataConsent) return;
    const saved: SavedConsent = {
      version: CONSENT_VERSION,
      acceptedAt: new Date().toISOString(),
      analytics,
    };
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
      setVisible(false);
    } catch {
      setVisible(true);
    }
  }

  // Legal pages must remain readable before the visitor makes a choice.
  if (!ready || !visible || pathname === "/privacy" || pathname === "/terms") return null;

  return (
    <div className="privacy-gate" role="presentation">
      <section className="privacy-gate-panel" role="dialog" aria-modal="true" aria-labelledby="privacy-gate-title" aria-describedby="privacy-gate-description">
        <div className="privacy-gate-orb" aria-hidden="true">A</div>
        <div className="privacy-gate-kicker"><span /> APHEYA · БЕЗОПАСНОЕ ПРОСТРАНСТВО</div>
        <h1 id="privacy-gate-title">Сначала — о твоей приватности.</h1>
        <p id="privacy-gate-description" className="privacy-gate-lead">
          Перед началом знакомства с АФЕЕЙ прочитай, как мы работаем с данными, что важно знать о безопасности и какие правила действуют в сервисе.
        </p>

        <div className="privacy-gate-documents">
          <Link href="/privacy" target="_blank" rel="noreferrer">Политика конфиденциальности <span>↗</span></Link>
          <Link href="/terms" target="_blank" rel="noreferrer">Условия использования и безопасность <span>↗</span></Link>
        </div>

        <div className="privacy-gate-checks">
          <label className="privacy-gate-check">
            <input type="checkbox" checked={documentsAccepted} onChange={(event) => setDocumentsAccepted(event.target.checked)} />
            <span>Я ознакомился(ась) с Политикой конфиденциальности и Условиями использования.</span>
          </label>
          <label className="privacy-gate-check">
            <input type="checkbox" checked={dataConsent} onChange={(event) => setDataConsent(event.target.checked)} />
            <span>Я даю согласие на обработку персональных данных в целях работы АФЕИ, как описано в Политике конфиденциальности.</span>
          </label>
          <label className="privacy-gate-check privacy-gate-optional">
            <input type="checkbox" checked={analytics} onChange={(event) => setAnalytics(event.target.checked)} />
            <span>Разрешаю необязательную аналитику для улучшения сервиса. Это не влияет на доступ к АФЕЕ.</span>
            <small>Необязательно</small>
          </label>
        </div>

        <div className="privacy-gate-note">
          <strong>Важно:</strong> АФЕЯ — цифровой помощник для эмоциональной поддержки и саморефлексии, а не экстренная служба и не замена врачу или психологу. Не отправляй пароли, данные банковских карт и другую информацию, без которой можно обойтись.
        </div>

        <button className="privacy-gate-continue" type="button" onClick={accept} disabled={!documentsAccepted || !dataConsent}>
          Принять и продолжить <span>↗</span>
        </button>
        <p className="privacy-gate-footnote">Выбор сохраняется в этом браузере. При обновлении документов мы попросим ознакомиться с ними снова. Необязательная аналитика выключена, пока ты сам её не разрешишь.</p>
      </section>
    </div>
  );
}
