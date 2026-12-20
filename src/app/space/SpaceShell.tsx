"use client";
import Link from "next/link";
import Image from "next/image";
import { ReactNode, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth/client";
import type { CloudStorageStatus } from "@/lib/use-cloud-storage";

const items = [
  { href:"/space", key:"overview", label:"Обзор", icon:"grid" },
  { href:"/space/mood", key:"mood", label:"Настроение", icon:"heart" },
  { href:"/space/journal", key:"journal", label:"Дневник", icon:"book" },
  { href:"/space/practices", key:"practices", label:"Практики", icon:"spark" },
  { href:"/space/progress", key:"progress", label:"Прогресс", icon:"chart" },
  { href:"/space/self", key:"self", label:"Разобраться в себе", icon:"compass" },
  { href:"/space/relationships", key:"relationships", label:"Мои отношения", icon:"users" },
  { href:"/space/day", key:"day", label:"Мой день", icon:"sun" },
  { href:"/space/materials", key:"materials", label:"Мои материалы", icon:"bookmark" },
  { href:"/space/memory", key:"memory", label:"Живая память", icon:"brain" },
  { href:"/space/profile", key:"profile", label:"Профиль", icon:"user" },
];
function Icon({name}:{name:string}) {
  const paths:Record<string,string> = {
    home:"M3 10.8 12 3l9 7.8 M5.5 9.5V21h13V9.5 M9.5 21v-7h5v7",
    message:"M20.5 11.5a8.5 8.5 0 0 1-8.5 8.5H5l-2 2v-9.5A8.5 8.5 0 0 1 11.5 4h.5a8.5 8.5 0 0 1 8.5 7.5Z",
    grid:"M4 4h6v6H4z M14 4h6v6h-6z M4 14h6v6H4z M14 14h6v6h-6z",
    heart:"M20.8 8.8c0 5.2-8.8 10-8.8 10s-8.8-4.8-8.8-10A4.8 4.8 0 0 1 12 6.1a4.8 4.8 0 0 1 8.8 2.7Z",
    book:"M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 0 4 22z M4 5.5v16.5",
    spark:"m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16Z",
    chart:"M4 19V5 M4 19h17 M8 16v-4 M13 16V7 M18 16v-7",
    compass:"M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z M15.5 8.5l-2.2 4.8-4.8 2.2 2.2-4.8 4.8-2.2Z",
    users:"M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2 M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z M20 21v-2a4 4 0 0 0-3-3.87 M16 3.13a4 4 0 0 1 0 7.75",
    sun:"M12 3v2 M12 19v2 M3 12h2 M19 12h2 M5.64 5.64l1.42 1.42 M16.94 16.94l1.42 1.42 M18.36 5.64l-1.42 1.42 M7.06 16.94l-1.42 1.42 M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z",
    bookmark:"M6 4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V21l-6-4-6 4V4.5Z",
    brain:"M12 4a3 3 0 0 0-5.8 1.1A3.5 3.5 0 0 0 4 11a3.5 3.5 0 0 0 2.2 5.9A3 3 0 0 0 12 18 M12 4a3 3 0 0 1 5.8 1.1A3.5 3.5 0 0 1 20 11a3.5 3.5 0 0 1-2.2 5.9A3 3 0 0 1 12 18 M12 4v16 M8 9h2 M14 13h2",
    user:"M20 21a8 8 0 0 0-16 0 M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z",
  };
  return <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]||paths.grid}/></svg>;
}
export function SpaceShell({active,eyebrow,title,description,children,storageStatus="loading"}:{active:string;eyebrow:string;title:string;description:string;children:ReactNode;storageStatus?:CloudStorageStatus}) {
  const router=useRouter();
  const {data:session,isPending}=authClient.useSession();
  const [subscription,setSubscription]=useState<{effectivePlan:"free"|"pro"|"ultimatum";trialActive:boolean;trialEndsAt:string|null}|null>(null);
  const [subscriptionLoading,setSubscriptionLoading]=useState(true);
  useEffect(()=>{if(!isPending&&!session)router.replace("/auth/sign-in")},[isPending,session,router]);
  useEffect(()=>{
    if(!session)return;
    let active=true;
    fetch("/api/subscription",{cache:"no-store"}).then(r=>r.ok?r.json():Promise.reject()).then(data=>{if(active)setSubscription(data)}).catch(()=>{if(active)setSubscription({effectivePlan:"free",trialActive:false,trialEndsAt:null})}).finally(()=>{if(active)setSubscriptionLoading(false)});
    return()=>{active=false};
  },[session]);
  const pageFeature:Record<string,string>={overview:"overview",mood:"moods",journal:"journal",practices:"practices",progress:"progress",self:"self",relationships:"relationships",day:"day",materials:"materials",memory:"memory"};
  const required=pageFeature[active]||"";
  const allowed=active==="profile"||subscription?.effectivePlan==="ultimatum"||(subscription?.effectivePlan==="pro"&&["overview","moods","journal","practices","day"].includes(required));
  if(isPending||!session) return <main className="auth-loading"><Image src="/ai-orb.svg" width={52} height={52} alt=""/><p>{isPending?"Открываем твоё пространство…":"Перенаправляем на страницу входа…"}</p></main>;
  if(active!=="overview") return (
    <main className="apheya-feature-world" data-feature-world={active}>
      <header className="apheya-feature-topbar">
        <Link href="/space" className="apheya-feature-back" aria-label="Выйти из раздела и вернуться к выбору функций">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5m7 7-7-7 7-7"/></svg>
          <span>Выйти из раздела</span>
        </Link>
        <Link href="/space" className="apheya-feature-brand"><Image src="/ai-orb.svg" width={28} height={28} alt=""/><span>АФЕЯ <small>APHEYA</small></span></Link>
        <span className={"apheya-feature-sync "+storageStatus}>{storageStatus==="synced"?"Сохранено":storageStatus==="local"?"Локально":"Синхронизация…"}</span>
      </header>
      <div className="space-page-content apheya-feature-content">
        <div className="space-page-heading"><div className="space-page-eyebrow">{eyebrow}</div><h1>{title}</h1><p>{description}</p></div>
        {subscriptionLoading?<div className="space-cloud-loading">Проверяем доступ к твоему пространству…</div>:allowed?(storageStatus==="loading"?<div className="space-cloud-loading">Синхронизируем твоё пространство…</div>:children):<section className="subscription-lock"><span className="subscription-lock-kicker">ДОПОЛНИТЕЛЬНЫЕ ВОЗМОЖНОСТИ АФЕИ</span><h2>Эта функция пока закрыта.</h2><p>{subscription?.trialActive?"Пробный доступ ко всем возможностям завершится через 24 часа после регистрации.":"Открой эту функцию с подпиской Pro или Ultimatum."}</p><div className="subscription-lock-meta"><span>Текущий тариф</span><b>{subscription?.trialActive?"Пробный доступ":subscription?.effectivePlan==="pro"?"Pro":subscription?.effectivePlan==="ultimatum"?"Ultimatum":"Free"}</b></div><Link href="/space/subscription" className="subscription-lock-button">Посмотреть тарифы <span>↗</span></Link></section>}
      </div>
    </main>
  );
  return <main className="space-app" data-space-active={active}>
    <aside className="space-rail">
      <Link href="/space" className="space-logo"><Image src="/ai-orb.svg" width={36} height={36} alt=""/><span>АФЕЯ <b>APHEYA</b></span></Link>
      <div className="space-rail-label">ТВОЁ ПРОСТРАНСТВО</div>
      <nav className="space-nav">{items.map(item=><Link key={item.key} href={item.href} className={active===item.key?"active":""}><Icon name={item.icon}/><span>{item.label}</span>{active===item.key&&<i/>}</Link>)}</nav>
      <div className="space-rail-bottom"><Link href="/space/subscription" className="space-plan-link">Тарифы <span>↗</span></Link><Link href="/space/profile" className="space-user-profile" aria-label="Открыть профиль"><div className="space-user-avatar">{(session.user.name||session.user.email||"A").slice(0,1).toUpperCase()}</div><div className="space-user-data"><b>{session.user.name||"Мой аккаунт"}</b><small>{session.user.email}</small></div></Link><button title="Выйти" onClick={()=>authClient.signOut().then(()=>router.replace("/auth/sign-in"))}>↗</button></div>
    </aside>
    <section className="space-main">
      <header className="space-header"><div className="space-mobile-brand"><Image src="/ai-orb.svg" width={28} height={28} alt=""/> <span>АФЕЯ <small>APHEYA</small></span></div><span className="space-header-note">ТВОЁ ЛИЧНОЕ ПРОСТРАНСТВО</span><Link href="/" className="space-home-link"><Icon name="home"/> <span>На главную</span></Link><span className={"space-sync-status "+storageStatus}>{storageStatus==="synced"?"Сохранено в облаке":storageStatus==="local"?"Локально · нет связи":"Синхронизация…"}</span><Link href="/chat" className="space-open-chat">Открыть чат <span>↗</span></Link></header>
      <div className="space-page-content"><div className="space-page-heading"><div className="space-page-eyebrow">{eyebrow}</div><h1>{title}</h1><p>{description}</p></div>{subscriptionLoading?<div className="space-cloud-loading">Проверяем доступ к твоему пространству…</div>:allowed?(storageStatus==="loading"?<div className="space-cloud-loading">Синхронизируем твоё пространство…</div>:children):<section className="subscription-lock"><span className="subscription-lock-kicker">ДОПОЛНИТЕЛЬНЫЕ ВОЗМОЖНОСТИ АФЕИ</span><h2>Эта функция пока закрыта.</h2><p>{subscription?.trialActive?"Пробный доступ ко всем возможностям завершится через 24 часа после регистрации.":"Открой эту функцию с подпиской Pro или Ultimatum."}</p><div className="subscription-lock-meta"><span>Текущий тариф</span><b>{subscription?.trialActive?"Пробный доступ":subscription?.effectivePlan==="pro"?"Pro":subscription?.effectivePlan==="ultimatum"?"Ultimatum":"Free"}</b></div><Link href="/space/subscription" className="subscription-lock-button">Посмотреть тарифы <span>↗</span></Link></section>}</div>
    </section>
    <nav className="space-mobile-nav" aria-label="Основная навигация"><Link href="/space" className={active==="overview"?"active":""} aria-current={active==="overview"?"page":undefined}><Icon name="home"/><span>Главная</span></Link><Link href="/space/mood" className={active==="mood"?"active":""} aria-current={active==="mood"?"page":undefined}><Icon name="heart"/><span>Настроение</span></Link><Link href="/chat" className="space-mobile-chat"><Icon name="message"/><span>Чат</span></Link><Link href="/space/practices" className={active==="practices"?"active":""} aria-current={active==="practices"?"page":undefined}><Icon name="spark"/><span>Практики</span></Link><Link href="/space/profile" className={active==="profile"?"active space-mobile-all":"space-mobile-all"} aria-current={active==="profile"?"page":undefined}><Icon name="user"/><span>Профиль</span></Link></nav>
  </main>;
}
export function SpaceIcon({name}:{name:string}) { return <Icon name={name}/>; }
