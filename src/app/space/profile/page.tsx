"use client";
import Link from "next/link";
import {useRouter} from "next/navigation";
import {authClient} from "@/lib/auth/client";
import {SpaceShell,SpaceIcon} from "../SpaceShell";

export default function ProfilePage(){
 const router=useRouter();
 const {data:session,isPending}=authClient.useSession();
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
  <section className="apheya-profile-section apheya-account-section">
   <div className="apheya-profile-section-head"><span>УПРАВЛЕНИЕ АККАУНТОМ</span><h2>Доступ и вход</h2></div>
   <div className="apheya-account-info"><div><small>ЭЛЕКТРОННАЯ ПОЧТА</small><b>{email||"Не указана"}</b></div><div><small>ТИП ДОСТУПА</small><b>Бесплатный доступ</b></div></div>
   <button className="apheya-signout-button" type="button" onClick={signOut} disabled={isPending}><span>Выйти из аккаунта</span><b>↗</b></button>
  </section>
  <p className="apheya-profile-footnote">АФЕЯ — твоё личное пространство. Настройки и новые возможности будут появляться здесь постепенно.</p>
 </SpaceShell>;
}
