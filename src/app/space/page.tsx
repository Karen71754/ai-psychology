"use client";
import "./space.css";
import Link from "next/link";
import Image from "next/image";
import {authClient} from "@/lib/auth/client";
import {useCloudStorage} from "@/lib/use-cloud-storage";
import {SpaceShell,SpaceIcon} from "./SpaceShell";
export default function SpacePage(){
 const {data:session}=authClient.useSession();
 const account=(session?.user.email||"account").toLowerCase();
 const {data:moods,status:moodStatus}=useCloudStorage<unknown[]>({key:"moods",localKey:"ap-moods-v1:"+account,initialValue:[],enabled:!!session});
 const {data:journal,status:journalStatus}=useCloudStorage<unknown[]>({key:"journal",localKey:"ap-journal-v1:"+account,initialValue:[],enabled:!!session});
 const {data:goals,status:goalsStatus}=useCloudStorage<unknown[]>({key:"goals",localKey:"ap-goals-v1:"+account,initialValue:[],enabled:!!session});
 const counts={moods:moods.length,journal:journal.length,goals:goals.length};
 const status=[moodStatus,journalStatus,goalsStatus].includes("local")?"local":[moodStatus,journalStatus,goalsStatus].includes("loading")?"loading":"synced";
 const cards=[
  {href:"/space/mood",icon:"heart",label:"Настроение",desc:"Отметь, как ты себя чувствуешь, и наблюдай за изменениями",meta:counts.moods+" отметок",tone:"blue",tag:"СОСТОЯНИЕ"},
  {href:"/space/journal",icon:"book",label:"Личный дневник",desc:"Записывай мысли, сохраняй важные моменты и возвращайся к ним",meta:counts.journal+" записей",tone:"violet",tag:"МЫСЛИ"},
  {href:"/space/practices",icon:"spark",label:"Практики",desc:"Короткие упражнения для спокойствия и ясности",meta:"6 упражнений",tone:"mint",tag:"ПОДДЕРЖКА"},
  {href:"/space/progress",icon:"chart",label:"Мой прогресс",desc:"Отмечай цели и замечай свои маленькие победы",meta:counts.goals+" целей",tone:"amber",tag:"ДВИЖЕНИЕ"},
  {href:"/space/self",icon:"compass",label:"Разобраться в себе",desc:"Исследуй свои потребности, ценности и повторяющиеся мысли",meta:"3 направления",tone:"blue",tag:"САМОПОНИМАНИЕ"},
  {href:"/space/relationships",icon:"users",label:"Мои отношения",desc:"Размышляй о границах, близости и том, что важно в общении",meta:"Личные заметки",tone:"violet",tag:"ОТНОШЕНИЯ"},
  {href:"/space/day",icon:"sun",label:"Мой день",desc:"Планируй небольшие шаги и подводи итоги без давления",meta:"План на сегодня",tone:"mint",tag:"ПОВСЕДНЕВНОСТЬ"},
  {href:"/space/materials",icon:"bookmark",label:"Мои материалы",desc:"Собирай полезные подсказки и упражнения в одном месте",meta:"Твоя библиотека",tone:"amber",tag:"КОЛЛЕКЦИЯ"},
  {href:"/space/memory",icon:"brain",label:"Живая память",desc:"Помогает психологу помнить важные истории и возвращаться к ним в новых чатах",meta:"Настройки и сохранённый контекст",tone:"blue",tag:"ПАМЯТЬ"},
 ];
 return <SpaceShell active="overview" eyebrow="РАДЫ ТЕБЯ ВИДЕТЬ" title="Твоё пространство." description="Место, где можно остановиться, прислушаться к себе и выбрать то, что сейчас нужно." storageStatus={status}>
  <div className="space-welcome-card"><div><span className="space-live-dot"/> ТВОЙ ЛИЧНЫЙ УГОЛОК</div><h2>С чего начнём сегодня?</h2><p>Не обязательно делать всё сразу. Выбери то, что подходит именно сейчас.</p><Link href="/chat" className="space-welcome-cta">Поговорить с ИИ <span>↗</span></Link><Image src="/ai-orb.svg" alt="" width={120} height={120} /></div>
  <div className="space-quick-head"><div><span>ТВОИ ИНСТРУМЕНТЫ</span><h2>Выбери, что тебе сейчас нужно</h2></div><small>9 разделов · в своём темпе</small></div>
  <div className="space-feature-grid">{cards.map(c=><Link href={c.href} className={"space-feature-card "+c.tone} key={c.href}><div className="space-feature-icon"><SpaceIcon name={c.icon}/></div><div className="space-feature-meta">{c.tag}<span>↗</span></div><h3>{c.label}</h3><p>{c.desc}</p><div className="space-feature-open"><span>{c.meta}</span><span>Открыть →</span></div></Link>)}</div>
  <div className="space-bottom-note"><span>✦</span><p>Не нужно торопиться или сравнивать себя с другими. Даже маленький шаг — уже движение.</p></div>
 </SpaceShell>;
}
