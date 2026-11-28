"use client";
import "./space.css";
import Link from "next/link";
import {useEffect,useState} from "react";
import {authClient} from "@/lib/auth/client";
import {SpaceShell,SpaceIcon} from "./SpaceShell";
export default function SpacePage(){
 const {data:session}=authClient.useSession();
 const [counts,setCounts]=useState({moods:0,journal:0,goals:0});
 useEffect(()=>{if(!session)return;const a=(session.user.email||"account").toLowerCase();try{setCounts({moods:JSON.parse(localStorage.getItem("ap-moods-v1:"+a)||"[]").length,journal:JSON.parse(localStorage.getItem("ap-journal-v1:"+a)||"[]").length,goals:JSON.parse(localStorage.getItem("ap-goals-v1:"+a)||"[]").length})}catch{}},[session]);
 const cards=[
  {href:"/space/mood",icon:"heart",label:"Настроение",desc:"Отметь, как ты себя чувствуешь сегодня",meta:counts.moods+" отметок",tone:"blue"},
  {href:"/space/journal",icon:"book",label:"Личный дневник",desc:"Сохраняй мысли и важные моменты",meta:counts.journal+" записей",tone:"violet"},
  {href:"/space/practices",icon:"spark",label:"Практики",desc:"Небольшие упражнения для себя",meta:"4 упражнения",tone:"mint"},
  {href:"/space/progress",icon:"chart",label:"Мой прогресс",desc:"Замечай маленькие шаги и цели",meta:counts.goals+" целей",tone:"amber"},
 ];
 return <SpaceShell active="overview" eyebrow="РАДЫ ТЕБЯ ВИДЕТЬ" title="Твоё пространство." description="Место, где можно остановиться, прислушаться к себе и выбрать то, что сейчас нужно.">
  <div className="space-welcome-card"><div><span className="space-live-dot"/> ТВОЙ ЛИЧНЫЙ УГОЛОК</div><h2>С чего начнём сегодня?</h2><p>Не обязательно делать всё сразу. Выбери то, что подходит именно сейчас.</p><Link href="/chat" className="space-welcome-cta">Поговорить с ИИ <span>↗</span></Link><img src="/ai-orb.svg" alt="" /></div>
  <div className="space-quick-head"><div><span>ТВОИ ИНСТРУМЕНТЫ</span><h2>Исследуй своё состояние</h2></div><small>4 отдельных раздела · в своём темпе</small></div>
  <div className="space-feature-grid">{cards.map(c=><Link href={c.href} className={"space-feature-card "+c.tone} key={c.href}><div className="space-feature-icon"><SpaceIcon name={c.icon}/></div><div className="space-feature-meta">{c.meta}<span>↗</span></div><h3>{c.label}</h3><p>{c.desc}</p><div className="space-feature-open">Открыть раздел <span>→</span></div></Link>)}</div>
  <div className="space-bottom-note"><span>✦</span><p>Не нужно торопиться или сравнивать себя с другими. Даже маленький шаг — уже движение.</p></div>
 </SpaceShell>;
}
