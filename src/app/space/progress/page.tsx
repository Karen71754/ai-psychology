"use client";
import "../space.css";
import {useEffect,useState} from "react";
import {SpaceShell} from "../SpaceShell";
import {authClient} from "@/lib/auth/client";
type Goal={id:string;text:string;done:boolean};
type Mood={value:string;label:string;note:string;date:string};
export default function ProgressPage(){
 const {data:session}=authClient.useSession();
 const [goals,setGoals]=useState<Goal[]>([]);const [moods,setMoods]=useState<Mood[]>([]);const [journalCount,setJournalCount]=useState(0);const [text,setText]=useState("");const [loadedKey,setLoadedKey]=useState("");
 const account=(session?.user.email||"account").toLowerCase();
 useEffect(()=>{if(!session)return;setLoadedKey("");try{setGoals(JSON.parse(localStorage.getItem("ap-goals-v1:"+account)||"[]"));setMoods(JSON.parse(localStorage.getItem("ap-moods-v1:"+account)||"[]"));setJournalCount(JSON.parse(localStorage.getItem("ap-journal-v1:"+account)||"[]").length)}catch{setGoals([]);setMoods([]);setJournalCount(0)}setLoadedKey(account)},[session,account]);
 useEffect(()=>{if(loadedKey===account)localStorage.setItem("ap-goals-v1:"+account,JSON.stringify(goals))},[goals,loadedKey,account]);
 function add(){if(!text.trim())return;setGoals(p=>[{id:Date.now().toString(),text:text.trim(),done:false},...p]);setText("")}
 const done=goals.filter(g=>g.done).length;
 return <SpaceShell active="progress" eyebrow="ЗАМЕЧАЙ СВОИ МАЛЕНЬКИЕ ШАГИ" title="Твой прогресс." description="Это не соревнование и не оценка. Только твои ориентиры и то, что ты сам хочешь замечать.">
  <div className="progress-welcome"><span>✦</span><div><b>Ты уже делаешь достаточно, чтобы начать.</b><p>Прогресс не всегда выглядит как большой скачок. Иногда это просто ещё один честный разговор с собой.</p></div></div>
  <div className="progress-stats"><article><span>ОТМЕТОК НАСТРОЕНИЯ</span><strong>{moods.length}</strong><small>за всё время</small></article><article><span>ЗАПИСЕЙ В ДНЕВНИКЕ</span><strong>{journalCount}</strong><small>сохранено тобой</small></article><article><span>ТВОИХ ЦЕЛЕЙ</span><strong>{goals.length}</strong><small>маленькие шаги</small></article><article><span>ВЫПОЛНЕНО</span><strong>{done}</strong><small>ты справился</small></article></div>
  <section className="space-panel goals-panel"><div className="space-panel-top"><div><span className="space-mini-label">МАЛЕНЬКИЙ ШАГ ДЛЯ СЕБЯ</span><h2>Что хотелось бы сделать?</h2><p>Выбери что-то простое и реалистичное — без давления.</p></div><div className="goals-symbol">↗</div></div><form className="goal-entry-form" onSubmit={e=>{e.preventDefault();add()}}><input value={text} onChange={e=>setText(e.target.value)} placeholder="Например, немного прогуляться или лечь спать пораньше"/><button disabled={!text.trim()}>Добавить цель <span>+</span></button></form>
  <div className="goal-items">{goals.map(g=><label key={g.id} className={g.done?"done":""}><input type="checkbox" checked={g.done} onChange={()=>setGoals(p=>p.map(x=>x.id===g.id?{...x,done:!x.done}:x))}/><span>{g.text}</span><button type="button" onClick={()=>setGoals(p=>p.filter(x=>x.id!==g.id))} aria-label="Удалить цель">×</button></label>)}{!goals.length&&<div className="goal-empty">Здесь появятся твои небольшие цели.</div>}</div></section>
  <div className="progress-quote">«Не обязательно двигаться быстро. Важно, чтобы следующий шаг был твоим.»</div>
 </SpaceShell>
}
