"use client";
import "../space.css";
import {useEffect,useState} from "react";
import {SpaceShell} from "../SpaceShell";
import {authClient} from "@/lib/auth/client";
type Mood={value:string;label:string;note:string;date:string};
const options=[{value:"😔",label:"Тяжело",hint:"Сегодня непросто"},{value:"😕",label:"Не очень",hint:"Есть о чём подумать"},{value:"😐",label:"Нормально",hint:"День как день"},{value:"🙂",label:"Хорошо",hint:"Есть спокойствие"},{value:"😊",label:"Отлично",hint:"Чувствую себя хорошо"}];
const today=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-")};
export default function MoodPage(){
 const {data:session}=authClient.useSession();
 const [items,setItems]=useState<Mood[]>([]);const [note,setNote]=useState("");const [loadedKey,setLoadedKey]=useState("");
 const account=(session?.user.email||"account").toLowerCase();
 useEffect(()=>{if(!session)return;setLoadedKey("");try{setItems(JSON.parse(localStorage.getItem("ap-moods-v1:"+account)||"[]"))}catch{setItems([])}setLoadedKey(account)},[session,account]);
 useEffect(()=>{if(loadedKey===account)localStorage.setItem("ap-moods-v1:"+account,JSON.stringify(items))},[items,loadedKey,account]);
 const current=items.find(x=>x.date===today());
 function save(value:string){setItems(prev=>[{value,label:options.find(x=>x.value===value)?.label||"",note:note.trim(),date:today()},...prev.filter(x=>x.date!==today())]);setNote("")}
 return <SpaceShell active="mood" eyebrow="ЗАМЕТЬ, ЧТО ПРОИСХОДИТ ВНУТРИ" title="Настроение." description="Не оценивай себя — просто отметь, как ты чувствуешь себя сегодня.">
  <div className="space-panel mood-panel"><div className="space-panel-top"><div><span className="space-mini-label">СЕГОДНЯ · {new Date().toLocaleDateString("ru-RU",{day:"numeric",month:"long"})}</span><h2>{current?"Ты уже отметил своё состояние":"Как ты сейчас?"}</h2><p>Любое чувство имеет право быть. Выбери то, что ближе.</p></div><div className="mood-panel-symbol">♡</div></div>
   <div className="mood-choice-grid">{options.map(o=><button key={o.value} onClick={()=>save(o.value)} className={current?.value===o.value?"selected":""}><span>{o.value}</span><b>{o.label}</b><small>{o.hint}</small></button>)}</div>
   <div className="space-input-row"><input value={note} onChange={e=>setNote(e.target.value)} placeholder="Хочешь добавить пару слов? (необязательно)" maxLength={240}/><span>Можно оставить это только для себя</span></div>
   {current?.note&&<div className="space-saved-note">«{current.note}»</div>}
  </div>
  <div className="space-section-title"><div><span>ТВОИ НАБЛЮДЕНИЯ</span><h2>История настроения</h2></div><small>{items.length} {items.length===1?"отметка":"отметок"}</small></div>
  <div className="space-history-list">{items.slice(0,30).map(m=><div className="space-history-item" key={m.date}><span className="space-history-emoji">{m.value}</span><div><b>{m.label}</b><small>{new Date(m.date+"T12:00:00").toLocaleDateString("ru-RU",{weekday:"long",day:"numeric",month:"long"})}</small>{m.note&&<p>{m.note}</p>}</div><span className="space-history-check">✓</span></div>)}{!items.length&&<div className="space-empty-state"><span>♡</span><b>История начнётся с первой отметки</b><p>Возвращайся сюда, когда захочешь прислушаться к себе.</p></div>}</div>
 </SpaceShell>
}
