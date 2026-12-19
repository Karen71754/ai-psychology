"use client";
import Link from "next/link";
import {useRouter} from "next/navigation";
import {useEffect,useState} from "react";
import {authClient} from "@/lib/auth/client";
import {SpaceShell,SpaceIcon} from "../SpaceShell";

export default function ProfilePage(){
 const router=useRouter();
 const {data:session,isPending}=authClient.useSession();
 const [reducedMotion,setReducedMotion]=useState(false);
 useEffect(()=>{const saved=window.localStorage.getItem("apheya-reduced-motion")==="true";setReducedMotion(saved);document.documentElement.classList.toggle("apheya-reduced-motion",saved);return()=>document.documentElement.classList.remove("apheya-reduced-motion");},[]);
 function toggleMotion(){const next=!reducedMotion;setReducedMotion(next);document.documentElement.classList.toggle("apheya-reduced-motion",next);window.localStorage.setItem("apheya-reduced-motion",String(next));}
 const name=session?.user.name||"Мой аккаунт";
 const email=session?.user.email||"";
 const initial=(name||email||"А").slice(0,1).toUpperCase();
 async function signOut(){await authClient.signOut();router.replace("/auth/sign-in");}
 return <SpaceShell active="profile" eyebrow="ТВОЙ ЛИЧНЫЙ ЦЕНТР" title="Профиль." description="Здесь собраны твой аккаунт и важные настройки пространства." storageStatus="synced">
  <section className="apheya-profile-card">
   <div className="apheya-profile-avatar">{initial}</div>
   <div className="apheya-profile-identity"><span>АККАУНТ APHEYA</span><h2>{name}</h2><p>{email}</p></div>
   <span className="apheya-profile-status">Аккаунт активен</span>
  </section>
  <section className="apheya-profile-section">
   <div className="apheya-profile-section-head"><span>ТВОЁ ПРОСТРАНСТВО</span><h2>Личные разделы</h2></div>
   <div className="apheya-profile-links">
    <Link href="/space/memory"><span className="apheya-profile-link-icon"><SpaceIcon name="brain"/></span><span><b>Живая память</b><small>Посмотреть сохранённый контекст и настройки памяти</small></span><em>→</em></Link>
    <Link href="/space/mood"><span className="apheya-profile-link-icon"><SpaceIcon name="heart"/></span><span><b>История настроения</b><small>Вернуться к своим отметкам и наблюдениям</small></span><em>→</em></Link>
    <Link href="/space/progress"><span className="apheya-profile-link-icon"><SpaceIcon name="chart"/></span><span><b>Цели и прогресс</b><small>Твои ориентиры и маленькие шаги</small></span><em>→</em></Link>
    <Link href="/space/materials"><span className="apheya-profile-link-icon"><SpaceIcon name="bookmark"/></span><span><b>Мои материалы</b><small>Сохранённые практики и подсказки</small></span><em>→</em></Link>
   </div>
  </section>
  <section className="apheya-profile-section">
   <div className="apheya-profile-section-head"><span>НАСТРОЙКИ И ДОСТУП</span><h2>Как устроено твоё пространство</h2></div>
   <div className="apheya-settings-grid">
    <article><span className="apheya-settings-icon"><SpaceIcon name="spark"/></span><div><b>Оформление</b><strong>Тёмная тема АФЕИ</strong><small>Фирменная палитра и голубые акценты</small></div></article>
    <article><span className="apheya-settings-icon"><SpaceIcon name="bookmark"/></span><div><b>Текущий доступ</b><strong>Бесплатный</strong><small>Платёжные настройки пока не подключены</small></div></article>
    <article className="apheya-motion-setting"><span className="apheya-settings-icon"><SpaceIcon name="compass"/></span><div><b>Анимации</b><strong>{reducedMotion?"Упрощённые":"Полные"}</strong><small>Можно уменьшить движение интерфейса</small></div><button type="button" role="switch" aria-checked={reducedMotion} aria-label="Уменьшить анимации" onClick={toggleMotion} className={reducedMotion?"enabled":""}><i/></button></article>
   </div>
   <div className="apheya-data-shortcut"><div><b>Твои данные и записи</b><small>Память, дневник и личные наблюдения находятся в твоих разделах.</small></div><Link href="/space/memory">Управлять памятью <span>→</span></Link><Link href="/space/journal">Открыть дневник <span>→</span></Link></div>
  </section>
  <section className="apheya-profile-section apheya-account-section">
   <div className="apheya-profile-section-head"><span>УПРАВЛЕНИЕ АККАУНТОМ</span><h2>Доступ и вход</h2></div>
   <div className="apheya-account-info"><div><small>ЭЛЕКТРОННАЯ ПОЧТА</small><b>{email||"Не указана"}</b></div><div><small>ТИП ДОСТУПА</small><b>Бесплатный доступ</b></div></div>
   <button className="apheya-signout-button" type="button" onClick={signOut} disabled={isPending}><span>Выйти из аккаунта</span><b>↗</b></button>
  </section>
  <p className="apheya-profile-footnote">АФЕЯ — твоё личное пространство. Настройки и новые возможности будут появляться здесь постепенно.</p>
 </SpaceShell>;
}
