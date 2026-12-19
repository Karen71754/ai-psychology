"use client";
import "./space.css";
import Link from "next/link";
import Image from "next/image";
import {authClient} from "@/lib/auth/client";
import {useCloudStorage} from "@/lib/use-cloud-storage";
import {SpaceShell,SpaceIcon} from "./SpaceShell";

type MoodItem={date?:string;value?:string;label?:string;note?:string};
type Goal={id?:string;text?:string;done?:boolean};
const todayKey=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-")};

export default function SpacePage(){
 const {data:session}=authClient.useSession();
 const account=(session?.user.email||"account").toLowerCase();
 const {data:moods,status:moodStatus}=useCloudStorage<MoodItem[]>({key:"moods",localKey:"ap-moods-v1:"+account,initialValue:[],enabled:!!session});
 const {data:goals,status:goalsStatus}=useCloudStorage<Goal[]>({key:"goals",localKey:"ap-goals-v1:"+account,initialValue:[],enabled:!!session});
 const {data:todayPlan,status:dayStatus}=useCloudStorage<{tasks:Array<{id:string;text:string;done:boolean}>;note:string}>({key:"day:"+todayKey(),localKey:"ap-day-v1:"+account+":"+todayKey(),initialValue:{tasks:[],note:""},enabled:!!session});
 const todayMood=moods.find(x=>x.date===todayKey());
 const firstGoal=goals.find(goal=>!goal.done);
 const completed=todayPlan.tasks.filter(task=>task.done).length;
 const status=[moodStatus,goalsStatus,dayStatus].includes("local")?"local":[moodStatus,goalsStatus,dayStatus].includes("loading")?"loading":"synced";
 const firstName=session?.user.name?.trim().split(/\s+/)[0];
 const date=new Date().toLocaleDateString("ru-RU",{weekday:"long",day:"numeric",month:"long"});
 const tools=[
  {href:"/space/journal",icon:"book",label:"Личный дневник",desc:"Мысли и важные моменты"},
  {href:"/space/practices",icon:"spark",label:"Практики",desc:"Упражнения для спокойствия"},
  {href:"/space/progress",icon:"chart",label:"Мой прогресс",desc:"Цели и небольшие шаги"},
  {href:"/space/self",icon:"compass",label:"Разобраться в себе",desc:"Потребности и повторяющиеся мысли"},
  {href:"/space/relationships",icon:"users",label:"Мои отношения",desc:"Границы и близость"},
  {href:"/space/day",icon:"sun",label:"Мой день",desc:"План и мягкие итоги"},
  {href:"/space/materials",icon:"bookmark",label:"Мои материалы",desc:"Сохранённые подсказки"},
  {href:"/space/memory",icon:"brain",label:"Живая память",desc:"Важный контекст разговоров"},
 ];
 return <SpaceShell active="overview" eyebrow="ТВОЁ ЛИЧНОЕ ПРОСТРАНСТВО" title="Привет, ты здесь." description="Не нужно успевать всё. Начни с того, что сейчас действительно важно." storageStatus={status}>
  <section className="apheya-home-hero">
   <div className="apheya-home-copy">
    <span className="apheya-home-date">{date}</span>
    <h2>{firstName?firstName+", давай начнём с тебя.":"Как ты сегодня?"}</h2>
    <p>{todayMood?"Сегодня ты уже уделил внимание своему состоянию. Это хороший маленький шаг.":"Можно просто выдохнуть, прислушаться к себе и выбрать один небольшой шаг."}</p>
    <div className="apheya-home-actions">
     <Link href="/chat" className="apheya-primary-action">Поговорить с АФЕЕЙ <span>↗</span></Link>
     <Link href="/space/mood" className="apheya-secondary-action">{todayMood?"Посмотреть настроение":"Отметить настроение"} <span>→</span></Link>
    </div>
   </div>
   <div className={"apheya-home-orb "+(todayMood?"has-mood":"")} aria-label="Нейросфера АФЕИ"><span className="apheya-orb-halo"/><Image src="/ai-orb.svg" alt="" width={190} height={190} priority/><small>APHEYA · INNER SPACE</small></div>
  </section>
  <section className="apheya-today-strip" aria-label="Коротко о сегодняшнем дне">
   <Link href="/space/mood" className="apheya-today-item"><span>ТВОЁ СОСТОЯНИЕ</span><strong>{todayMood?todayMood.value+" "+(todayMood.label||""):"Пока не отмечено"}</strong><small>{todayMood?.note||"Как ты себя чувствуешь?"}</small></Link>
   <Link href="/space/day" className="apheya-today-item"><span>ТВОЙ ДЕНЬ</span><strong>{todayPlan.tasks.length?completed+" из "+todayPlan.tasks.length+" шагов":"Без спешки"}</strong><small>{todayPlan.tasks.length?"Ты отмечаешь свой темп":"Можно добавить один посильный шаг"}</small></Link>
   <Link href="/space/progress" className="apheya-today-item"><span>ТВОЙ ОРИЕНТИР</span><strong>{firstGoal?.text||"То, что важно тебе"}</strong><small>{firstGoal?"Один небольшой шаг уже имеет значение":"Выбери цель, когда будешь готов"}</small></Link>
  </section>
  <section className="apheya-tools-section">
   <div className="apheya-tools-heading"><div><span>ТВОИ ИНСТРУМЕНТЫ</span><h2>Остальные разделы — рядом, когда понадобятся</h2></div><small>Без спешки</small></div>
   <details className="apheya-tools-drawer">
    <summary><span className="apheya-tools-summary-icon"><SpaceIcon name="grid"/></span><span><b>Открыть все возможности</b><small>Дневник, практики, цели, отношения и другое</small></span><i>⌄</i></summary>
    <div className="apheya-tools-list">{tools.map(item=><Link href={item.href} key={item.href}><span className="apheya-tool-icon"><SpaceIcon name={item.icon}/></span><span><b>{item.label}</b><small>{item.desc}</small></span><em>→</em></Link>)}</div>
   </details>
  </section>
  <p className="apheya-gentle-note"><span>✦</span> Тебе не нужно быть продуктивным каждый день. Здесь можно просто побыть собой.</p>
 </SpaceShell>;
}
