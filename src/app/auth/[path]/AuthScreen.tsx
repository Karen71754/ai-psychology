"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { AuthView } from "@neondatabase/auth-ui";
import { authClient } from "@/lib/auth/client";

export function AuthScreen({ path }: { path: string }) {
  const router = useRouter();
  const [mode, setMode] = useState<"sign-in" | "sign-up">(path === "sign-up" ? "sign-up" : "sign-in");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  if (!["sign-in", "sign-up"].includes(path)) {
    return <main className="auth-screen auth-screen-legacy"><div className="auth-brand"><span className="auth-mark"><Image src="/ai-orb.svg" alt="" width={28} height={28} /></span><div><strong>AI Psychology</strong><span>Твоё пространство для разговора</span></div></div><AuthView path={path} /></main>;
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true); setError(""); setNotice("");
    try {
      const result = mode === "sign-in"
        ? await authClient.signIn.email({ email: email.trim(), password, callbackURL: "/space" })
        : await authClient.signUp.email({ name: name.trim(), email: email.trim(), password, callbackURL: "/space" });
      if (result && "error" in result && result.error) {
        setError(result.error.message || "Не получилось выполнить запрос. Проверь данные и попробуй ещё раз.");
        return;
      }
      if (mode === "sign-up") await fetch("/api/subscription", { cache: "no-store" });
      router.push("/space");
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Что-то пошло не так. Попробуй ещё раз.");
    } finally { setBusy(false); }
  }

  async function google() {
    setBusy(true); setError(""); setNotice("");
    try {
      const result = await authClient.signIn.social({ provider: "google", callbackURL: "/space" });
      if (result && "error" in result && result.error) setError(result.error.message || "Не удалось войти через Google.");
    } catch (e) { setError(e instanceof Error ? e.message : "Не удалось открыть вход через Google."); }
    finally { setBusy(false); }
  }

  return (
    <main className="auth-screen auth-screen-custom">
      <div className="auth-atmosphere"><span/><span/><span/></div>
      <Link href="/" className="auth-back-brand"><span className="auth-mark">ψ</span><span><strong>AI Psychology</strong><small>Твоё пространство для разговора</small></span></Link>
      <div className="auth-layout">
        <section className="auth-welcome">
          <div className="auth-eyebrow"><span/> РАДЫ, ЧТО ТЫ ЗДЕСЬ</div>
          <h1>{mode === "sign-in" ? <>С возвращением<br/><em>к себе.</em></> : <>Начни с малого.<br/><em>Остальное — постепенно.</em></>}</h1>
          <p>{mode === "sign-in" ? "Продолжи разговор там, где остановился. Твоё пространство уже ждёт." : "Создай своё пространство для честных разговоров, новых мыслей и маленьких шагов вперёд."}</p>
          <div className="auth-trust"><span>✳</span><div><b>Без осуждения</b><small>Здесь можно говорить как есть.</small></div></div>
        </section>
        <section className="auth-card">
          <div className="auth-card-top"><div className="auth-card-kicker">ТВОЁ ПРОСТРАНСТВО</div><div className="auth-mode-tabs"><button type="button" className={mode === "sign-in" ? "active" : ""} onClick={() => {setMode("sign-in");setError("");setNotice("");}}>Войти</button><button type="button" className={mode === "sign-up" ? "active" : ""} onClick={() => {setMode("sign-up");setError("");setNotice("");}}>Создать аккаунт</button></div></div>
          <h2>{mode === "sign-in" ? "С возвращением" : "Создать аккаунт"}</h2>
          <p className="auth-card-subtitle">{mode === "sign-in" ? "Войди, чтобы продолжить разговор." : "Это займёт всего пару минут."}</p>
          <button type="button" className="google-auth" onClick={google} disabled={busy}><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.91 3.27-4.73 3.27-8.1Z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.65l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.15v2.84A11 11 0 0 0 12 23Z"/><path fill="#FBBC05" d="M5.84 14.11A6.6 6.6 0 0 1 5.5 12c0-.73.13-1.44.34-2.11V7.05H2.15A11 11 0 0 0 1 12c0 1.78.43 3.46 1.15 4.95l3.69-2.84Z"/><path fill="#EA4335" d="M12 5.36c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1a11 11 0 0 0-9.85 6.05l3.69 2.84C6.71 7.29 9.14 5.36 12 5.36Z"/></svg>Продолжить с Google</button>
          <div className="auth-divider"><span/>или с помощью почты<span/></div>
          <form className="auth-form" onSubmit={submit}>
            {mode === "sign-up" && <label>Как к тебе обращаться<input autoComplete="name" value={name} onChange={e=>setName(e.target.value)} placeholder="Твоё имя" required minLength={2}/></label>}
            <label>Электронная почта<input type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="name@example.com" required/></label>
            <label>Пароль<div className="password-field"><input type={showPassword ? "text" : "password"} autoComplete={mode === "sign-in" ? "current-password" : "new-password"} value={password} onChange={e=>setPassword(e.target.value)} placeholder={mode === "sign-up" ? "Не менее 8 символов" : "Твой пароль"} required minLength={8}/><button type="button" onClick={()=>setShowPassword(v=>!v)} aria-label={showPassword ? "Скрыть пароль" : "Показать пароль"}>{showPassword ? "Скрыть" : "Показать"}</button></div></label>
            {mode === "sign-in" && <div className="auth-forgot"><Link href="/auth/forgot-password">Забыли пароль?</Link></div>}
            {error && <div className="auth-error" role="alert">{error}</div>}
            {notice && <div className="auth-notice" role="status">{notice}</div>}
            <button className="auth-submit" type="submit" disabled={busy}>{busy ? "Подожди немного…" : mode === "sign-in" ? "Войти в аккаунт" : "Создать аккаунт"} <span>↗</span></button>
          </form>
          <p className="auth-switch">{mode === "sign-in" ? "Впервые здесь?" : "Уже есть аккаунт?"} <button type="button" onClick={()=>{setMode(mode === "sign-in" ? "sign-up" : "sign-in");setError("");setNotice("");}}>{mode === "sign-in" ? "Создать аккаунт" : "Войти"}</button></p>
          <p className="auth-legal">Продолжая, ты соглашаешься использовать AI Psychology уважительно и ответственно.</p>
        </section>
      </div>
      <Link className="auth-home-link" href="/">← На главную</Link>
    </main>
  );
}
