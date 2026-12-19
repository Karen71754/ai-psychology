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
 const {data:goals,status:goalsStatus}=useCloudStorage<Array<{id?:string;text?:string;done?:boolean}>>({key:"goals",localKey:"ap-goals-v1:"+account,initialValue:[],enabled:!!session});
 const today=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-")};
 const {data:todayPlan,status:dayStatus}=useCloudStorage<{tasks:Array<{id:string;text:string;done:boolean}>;note:string}>({key:"day:"+today(),localKey:"ap-day-v1:"+account+":"+today(),initialValue:{tasks:[],note:""},enabled:!!session});
 const counts={moods:moods.length,journal:journal.length,goals:goals.length};
 const status=[moodStatus,journalStatus,goalsStatus,dayStatus].includes("local")?"local":[moodStatus,journalStatus,goalsStatus,dayStatus].includes("loading")?"loading":"synced";
 const todayMood=(moods as Array<{date?:string;value?:string;label?:string;note?:string}>).find(x=>x.date===today());
 const latestJournal=(journal as Array<{text?:string;date?:string}>).slice().sort((a,b)=>String(b.date||"").localeCompare(String(a.date||"")))[0];
 const completedToday=todayPlan.tasks.filter(task=>task.done).length;
 const todayPercent=todayPlan.tasks.length?Math.round(completedToday/todayPlan.tasks.length*100):0;
 const firstGoal=goals.find(goal=>!goal.done);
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
 const displayName=session?.user.name?.trim().split(/\\s+/)[0];
 return <SpaceShell active="overview" eyebrow="РАДЫ ТЕБЯ ВИДЕТЬ" title="Твоё пространство." description="Место, где можно остановиться, прислушаться к себе и выбрать то, что сейчас нужно." storageStatus={status}>
  <section className="today-world">
   <div className="today-world-head"><div><span>ТВОЙ СЕГОДНЯШНИЙ МИР</span><h2>{new Date().toLocaleDateString("ru-RU",{weekday:"long",day:"numeric",month:"long"})}</h2><p>{todayMood?"Ты уже уделил время своему состоянию. Это важно.":"Не нужно начинать с больших решений. Выбери то, что сейчас ближе."}</p></div><div className="today-world-orbit" aria-hidden="true"><i/><i/><b>✦</b></div></div>
   <div className="today-world-grid">
    <Link href="/space/mood" className="today-world-card today-world-mood"><span>ТВОЁ СОСТОЯНИЕ</span><strong>{todayMood?todayMood.value+" "+(todayMood.label||""): "♡ Пока не отмечено"}</strong><small>{todayMood?.note||"Можно уделить себе минуту и отметить настроение."}</small><em>{todayMood?"Посмотреть наблюдения":"Отметить настроение"} ↗</em></Link>
    <Link href="/space/day" className="today-world-card"><span>ПЛАН НА СЕГОДНЯ</span><strong>{todayPlan.tasks.length?completedToday+" из "+todayPlan.tasks.length+" шагов":"Твой день свободен"}</strong><small>{todayPlan.tasks.length?todayPercent+"% небольших дел отмечено":"Добавь один посильный шаг или оставь всё как есть."}</small><em>Открыть мой день ↗</em></Link>
    <Link href="/space/progress" className="today-world-card"><span>ТВОЙ ОРИЕНТИР</span><strong>{firstGoal?.text||"Без спешки"}</strong><small>{firstGoal?"Один небольшой шаг к тому, что для тебя важно.":goals.length?"Все текущие цели отмечены. Можно передохнуть.":"Если захочешь, выбери цель, которая сейчас действительно важна."}</small><em>Посмотреть цели ↗</em></Link>
    <Link href={latestJournal?"/space/journal":"/chat"} className="today-world-card today-world-reflection"><span>{latestJournal?"ПОСЛЕДНЯЯ МЫСЛЬ":"МОЖНО НАЧАТЬ С РАЗГОВОРА"}</span><strong>{latestJournal?"Вернуться к своей записи":"Что сейчас занимает твои мысли?"}</strong><small>{latestJournal?String(latestJournal.text||"").slice(0,105):"АФЕЯ поможет спокойно разобрать то, что хочется обсудить."}</small><em>{latestJournal?"Открыть дневник":"Поговорить с АФЕЕЙ"} ↗</em></Link>
   </div>
  </section>
  <section className="space-welcome-card space-welcome-card-v2">
   <div className="space-welcome-copy"><div><span className="space-live-dot"/> ТВОЁ ЛИЧНОЕ ПРОСТРАНСТВО</div>
    <h2>{displayName ? displayName+", добро пожаловать." : "Рады видеть тебя."}<br/><em>С чего начнём сегодня?</em></h2>
    <p>Не нужно успевать всё. Выбери один небольшой шаг — поговорить, прислушаться к себе или записать мысли.</p>
    <div className="space-welcome-actions"><Link href="/chat" className="space-welcome-cta">Начать разговор <span>↗</span></Link><Link href="/space/mood" className="space-welcome-secondary">Отметить настроение <span>→</span></Link></div>
   </div>
   <div className="space-welcome-art" aria-hidden="true"><div className="space-welcome-ring ring-a"/><div className="space-welcome-ring ring-b"/><Image src="/ai-orb.svg" alt="" width={190} height={190}/><span>APHEYA · INNER SPACE</span></div>
  </section>
  <section className="space-activity-block" aria-label="Твоя активность">
   <div className="space-activity-heading"><div><span>ТВОЙ ПУТЬ</span><h2>Маленькие шаги имеют значение</h2></div><small>Твои данные и записи</small></div>
   <div className="space-activity-grid">
    <Link href="/space/mood" className="space-activity-card activity-blue"><span className="activity-symbol">◌</span><span className="activity-label">ОТМЕТКИ НАСТРОЕНИЯ</span><strong>{counts.moods}</strong><small>{counts.moods===1?"раз отмечено":counts.moods>1?"отметок сохранено":"Начни наблюдать за своим состоянием"}</small></Link>
    <Link href="/space/journal" className="space-activity-card activity-violet"><span className="activity-symbol">✎</span><span className="activity-label">ЗАПИСИ В ДНЕВНИКЕ</span><strong>{counts.journal}</strong><small>{counts.journal===1?"запись сохранена":counts.journal>1?"записей сохранено":"Здесь могут появиться твои мысли"}</small></Link>
    <Link href="/space/progress" className="space-activity-card activity-mint"><span className="activity-symbol">↗</span><span className="activity-label">ТВОИ ЦЕЛИ</span><strong>{counts.goals}</strong><small>{counts.goals===1?"цель добавлена":counts.goals>1?"целей добавлено":"Выбери небольшой ориентир"}</small></Link>
   </div>
  </section>
  <div className="space-quick-head"><div><span>ТВОИ ИНСТРУМЕНТЫ</span><h2>Выбери, что тебе сейчас нужно</h2></div><small>9 разделов · в своём темпе</small></div>
  <div className="space-feature-grid">{cards.map((c,i)=><Link href={c.href} className={"space-feature-card "+c.tone} key={c.href} style={{animationDelay:(i*45)+"ms"}}><div className="space-feature-icon"><SpaceIcon name={c.icon}/></div><div className="space-feature-meta">{c.tag}<span>↗</span></div><h3>{c.label}</h3><p>{c.desc}</p><div className="space-feature-open"><span>{c.meta}</span><span>Открыть →</span></div></Link>)}</div>
  <div className="space-bottom-note"><span>✦</span><p>Не нужно торопиться или сравнивать себя с другими. Даже маленький шаг — уже движение.</p></div>
 </SpaceShell>;
}
