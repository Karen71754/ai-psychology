"use client";
import "../space.css";
import {useEffect,useState} from "react";
import {SpaceShell} from "../SpaceShell";
import {authClient} from "@/lib/auth/client";
type Goal={id:string;text:string;done:boolean};type Mood={value:string;label:string;note:string;date:string};type Log={id:string;date:string};
const dateKey=(d:Date)=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");
export default function ProgressPage(){
 const {data:session}=authClient.useSession();
 const [goals,setGoals]=useState<Goal[]>([]);const [moods,setMoods]=useState<Mood[]>([]);const [journalCount,setJournalCount]=useState(0);const [practiceLogs,setPracticeLogs]=useState<Log[]>([]);const [text,setText]=useState("");const [loadedKey,setLoadedKey]=useState("");
 const account=(session?.user.email||"account").toLowerCase();
 useEffect(()=>{if(!session)return;setLoadedKey("");try{setGoals(JSON.parse(localStorage.getItem("ap-goals-v1:"+account)||"[]"));setMoods(JSON.parse(localStorage.getItem("ap-moods-v1:"+account)||"[]"));setJournalCount(JSON.parse(localStorage.getItem("ap-journal-v1:"+account)||"[]").length);setPracticeLogs(JSON.parse(localStorage.getItem("ap-practice-v1:"+account)||"[]"))}catch{setGoals([]);setMoods([]);setJournalCount(0);setPracticeLogs([])}setLoadedKey(account)},[session,account]);
 useEffect(()=>{if(loadedKey===account)localStorage.setItem("ap-goals-v1:"+account,JSON.stringify(goals))},[goals,loadedKey,account]);
 function add(){if(!text.trim())return;setGoals(p=>[{id:Date.now().toString(),text:text.trim(),done:false},...p]);setText("")}
 const done=goals.filter(g=>g.done).length;
 const week=Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()-(6-i));const item=moods.find(x=>x.date===dateKey(d));return {label:d.toLocaleDateString("ru-RU",{weekday:"short"}),day:d.getDate(),value:item?["😔","😕","😐","🙂","😊"].indexOf(item.value)+1:0,emoji:item?.value}});
 return <SpaceShell active="progress" eyebrow="ЗАМЕЧАЙ СВОИ МАЛЕНЬКИЕ ШАГИ" title="Твой прогресс." description="Это не соревнование и не оценка. Только твои ориентиры и то, что ты сам хочешь замечать.">
  <div className="progress-welcome"><span>✦</span><div><b>Ты уже делаешь достаточно, чтобы начать.</b><p>Прогресс не всегда выглядит как большой скачок. Иногда это просто ещё один честный разговор с собой.</p></div></div>
  <div className="progress-stats"><article><span>ОТМЕТОК НАСТРОЕНИЯ</span><strong>{moods.length}</strong><small>за всё время</small></article><article><span>ЗАПИСЕЙ В ДНЕВНИКЕ</span><strong>{journalCount}</strong><small>сохранено тобой</small></article><article><span>ТВОИХ ЦЕЛЕЙ</span><strong>{goals.length}</strong><small>маленькие шаги</small></article><article><span>ВЫПОЛНЕНО ЦЕЛЕЙ</span><strong>{done}</strong><small>ты справился</small></article><article><span>ПРАКТИК</span><strong>{practiceLogs.length}</strong><small>отмечено выполненными</small></article></div>
  <section className="space-panel progress-chart-panel"><div className="space-panel-top"><div><span className="space-mini-label">ПОСЛЕДНИЕ 7 ДНЕЙ</span><h2>Твоё настроение</h2><p>Здесь видны только дни, когда ты сам оставлял отметку.</p></div></div><div className="mood-week-chart">{week.map((d,i)=><div className="mood-week-day" key={i}><span>{d.emoji||"·"}</span><div className="mood-week-track"><i style={{height:(d.value?d.value*20:4)+"%"}}/></div><small>{d.label}</small><b>{d.day}</b></div>)}</div></section>
  <section className="space-panel goals-panel"><div className="space-panel-top"><div><span className="space-mini-label">МАЛЕНЬКИЙ ШАГ ДЛЯ СЕБЯ</span><h2>Что хотелось бы сделать?</h2><p>Выбери что-то простое и реалистичное — без давления.</p></div><div className="goals-symbol">↗</div></div><form className="goal-entry-form" onSubmit={e=>{e.preventDefault();add()}}><input value={text} onChange={e=>setText(e.target.value)} placeholder="Например, немного прогуляться или лечь спать пораньше"/><button disabled={!text.trim()}>Добавить цель <span>+</span></button></form>
  <div className="goal-items">{goals.map(g=><label key={g.id} className={g.done?"done":""}><input type="checkbox" checked={g.done} onChange={()=>setGoals(p=>p.map(x=>x.id===g.id?{...x,done:!x.done}:x))}/><span>{g.text}</span><button type="button" onClick={()=>setGoals(p=>p.filter(x=>x.id!==g.id))} aria-label="Удалить цель">×</button></label>)}{!goals.length&&<div className="goal-empty">Здесь появятся твои небольшие цели.</div>}</div></section>
  <div className="progress-quote">«Не обязательно двигаться быстро. Важно, чтобы следующий шаг был твоим.»</div>
 </SpaceShell>
}
