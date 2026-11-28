"use client";
import "../space.css";
import {useEffect,useState} from "react";
import {SpaceShell} from "../SpaceShell";
import {authClient} from "@/lib/auth/client";
type Entry={id:string;text:string;date:string};
const uid=()=>typeof crypto!=="undefined"&&"randomUUID"in crypto?crypto.randomUUID():String(Date.now());
export default function JournalPage(){
 const {data:session}=authClient.useSession();
 const [entries,setEntries]=useState<Entry[]>([]);const [text,setText]=useState("");const [loadedKey,setLoadedKey]=useState("");
 const account=(session?.user.email||"account").toLowerCase();
 useEffect(()=>{if(!session)return;setLoadedKey("");try{setEntries(JSON.parse(localStorage.getItem("ap-journal-v1:"+account)||"[]"))}catch{setEntries([])}setLoadedKey(account)},[session,account]);
 useEffect(()=>{if(loadedKey===account)localStorage.setItem("ap-journal-v1:"+account,JSON.stringify(entries))},[entries,loadedKey,account]);
 function save(){if(!text.trim())return;setEntries(p=>[{id:uid(),text:text.trim(),date:new Date().toISOString()},...p]);setText("")}
 return <SpaceShell active="journal" eyebrow="МЕСТО ДЛЯ ТВОИХ МЫСЛЕЙ" title="Личный дневник." description="Пиши свободно. Здесь не нужно подбирать правильные слова или кому-то что-то доказывать.">
  <div className="journal-page-grid"><section className="space-panel journal-editor"><div className="space-panel-top"><div><span className="space-mini-label">НОВАЯ ЗАПИСЬ · {new Date().toLocaleDateString("ru-RU")}</span><h2>Что у тебя на уме?</h2><p>Начни с любой мысли — большой или совсем маленькой.</p></div><div className="journal-symbol">✎</div></div><textarea value={text} onChange={e=>setText(e.target.value)} placeholder="Сегодня я чувствую…&#10;&#10;Мне хочется рассказать о…&#10;&#10;Я заметил(а), что…"/><div className="journal-editor-bottom"><span>🔒 Личные записи · {text.length}/5000</span><button onClick={save} disabled={!text.trim()}>Сохранить запись <span>↗</span></button></div></section>
   <aside className="journal-prompt"><span>МАЛЕНЬКАЯ ПОДСКАЗКА</span><div>✦</div><h3>Если не знаешь, с чего начать</h3><p>«Что сегодня занимало мои мысли больше всего?»</p><small>Можно просто ответить на этот вопрос — или написать что-то своё.</small></aside></div>
  <div className="space-section-title"><div><span>ТВОИ ЗАМЕТКИ</span><h2>Сохранённые записи</h2></div><small>{entries.length} {entries.length===1?"запись":"записей"}</small></div>
  <div className="journal-entries">{entries.map(e=><article className="journal-card" key={e.id}><div className="journal-card-top"><time>{new Date(e.date).toLocaleDateString("ru-RU",{day:"numeric",month:"long",year:"numeric",hour:"2-digit",minute:"2-digit"})}</time><button onClick={()=>setEntries(p=>p.filter(x=>x.id!==e.id))} aria-label="Удалить запись">Удалить</button></div><p>{e.text}</p></article>)}{!entries.length&&<div className="space-empty-state"><span>✎</span><b>Здесь пока тихо</b><p>Твоя первая запись появится здесь после сохранения.</p></div>}</div>
 </SpaceShell>
}
