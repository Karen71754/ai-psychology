"use client";
import "../space.css";
import {useState} from "react";
import {SpaceShell} from "../SpaceShell";
import {authClient} from "@/lib/auth/client";
import {useCloudStorage} from "@/lib/use-cloud-storage";
type Mood={value:string;label:string;note:string;date:string;reason?:string;intensity?:number};
const options=[{value:"😔",label:"Тяжело",hint:"Сегодня непросто"},{value:"😕",label:"Не очень",hint:"Есть о чём подумать"},{value:"😐",label:"Нормально",hint:"День как день"},{value:"🙂",label:"Хорошо",hint:"Есть спокойствие"},{value:"😊",label:"Отлично",hint:"Чувствую себя хорошо"}];
const reasons=["Отношения","Работа или учёба","Усталость","Здоровье","Неопределённость","Хорошие события","Без явной причины"];
const today=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-")};
const dateKey=(d:Date)=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");
export default function MoodPage(){
 const {data:session}=authClient.useSession();
 const [note,setNote]=useState("");const [reason,setReason]=useState("");const [intensity,setIntensity]=useState(3);
 const account=(session?.user.email||"account").toLowerCase();
 const {data:items,setData:setItems,status}=useCloudStorage<Mood[]>({key:"moods",localKey:"ap-moods-v1:"+account,initialValue:[],enabled:!!session});
 const current=items.find(x=>x.date===today());
 function save(value:string){setItems(prev=>[{value,label:options.find(x=>x.value===value)?.label||"",note:note.trim()||current?.note||"",date:today(),reason:reason||current?.reason||"",intensity},...prev.filter(x=>x.date!==today())]);setNote("");}
 const week=Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()-(6-i));const key=dateKey(d);const item=items.find(x=>x.date===key);const score=item?options.findIndex(o=>o.value===item.value)+1:0;return {key,label:d.toLocaleDateString("ru-RU",{weekday:"short"}),day:d.getDate(),item,score}});
 const monthDays=Array.from({length:new Date().getDate()},(_,i)=>{const d=new Date();d.setDate(i+1);const key=dateKey(d);return {day:i+1,item:items.find(x=>x.date===key)}});
 const last30=Array.from({length:30},(_,i)=>{const d=new Date();d.setDate(d.getDate()-(29-i));const key=dateKey(d);const item=items.find(x=>x.date===key);return {key,day:d.getDate(),label:d.toLocaleDateString("ru-RU",{day:"numeric",month:"short"}),item,score:item?options.findIndex(o=>o.value===item.value)+1:0}});
 const tracked=last30.filter(d=>d.item);
 const avgScore=tracked.length?tracked.reduce((sum,d)=>sum+d.score,0)/tracked.length:0;
 const avgIntensity=tracked.length?tracked.reduce((sum,d)=>sum+(d.item?.intensity??3),0)/tracked.length:0;
 const moodCounts=options.map(o=>({...o,count:tracked.filter(d=>d.item?.value===o.value).length}));
 const mostFrequent=[...moodCounts].sort((a,b)=>b.count-a.count)[0];
 return <SpaceShell active="mood" eyebrow="ЗАМЕТЬ, ЧТО ПРОИСХОДИТ ВНУТРИ" title="Настроение." description="Не оценивай себя — просто отметь, как ты чувствуешь себя сегодня. Со временем ты сможешь увидеть, что влияет на твоё состояние." storageStatus={status}>
  <div className="space-panel mood-panel"><div className="space-panel-top"><div><span className="space-mini-label">СЕГОДНЯ · {new Date().toLocaleDateString("ru-RU",{day:"numeric",month:"long"})}</span><h2>{current?"Ты уже отметил своё состояние":"Как ты сейчас?"}</h2><p>Любое чувство имеет право быть. Выбери то, что ближе.</p></div><div className="mood-panel-symbol">♡</div></div>
   <div className="mood-choice-grid">{options.map(o=><button key={o.value} onClick={()=>save(o.value)} className={current?.value===o.value?"selected":""}><span>{o.value}</span><b>{o.label}</b><small>{o.hint}</small></button>)}</div>
   <div className="mood-intensity"><div><span className="space-mini-label">НАСколько СИЛЬНО ТЫ ЭТО ЧУВСТВУЕШЬ?</span><b>{current?.intensity??intensity} / 5</b></div><input aria-label="Интенсивность эмоции от 1 до 5" type="range" min="1" max="5" step="1" value={current?.intensity??intensity} onChange={e=>setIntensity(Number(e.target.value))}/><div className="mood-intensity-labels"><span>Слегка</span><span>Очень сильно</span></div></div>
   <div className="mood-reasons"><span className="space-mini-label">ЧТО МОГЛО ПОВЛИЯТЬ? · НЕОБЯЗАТЕЛЬНО</span><div>{reasons.map(r=><button type="button" className={reason===r?"selected":""} onClick={()=>setReason(reason===r?"":r)} key={r}>{r}</button>)}</div></div>
   <div className="space-input-row"><input value={note} onChange={e=>setNote(e.target.value)} placeholder="Хочешь добавить пару слов? (необязательно)" maxLength={240}/><span>Можно оставить это только для себя</span></div>
   {current?.note&&<div className="space-saved-note">«{current.note}»</div>}
  </div>
  <section className="mood-map-panel"><div className="mood-map-heading"><div><span className="space-mini-label">ТВОЯ ЭМОЦИОНАЛЬНАЯ КАРТА</span><h2>Как менялось твоё состояние</h2><p>Последние 30 дней по твоим отметкам. Здесь нет правильных или неправильных эмоций.</p></div><span className="mood-map-symbol">✦</span></div><div className="mood-map-stats"><article><small>ДНЕЙ С ОТМЕТКАМИ</small><strong>{tracked.length}<i>/30</i></strong></article><article><small>СРЕДНЯЯ ОЦЕНКА</small><strong>{tracked.length?avgScore.toFixed(1).replace(".",","):"—"}<i>/5</i></strong></article><article><small>СРЕДНЯЯ СИЛА</small><strong>{tracked.length?avgIntensity.toFixed(1).replace(".",","):"—"}<i>/5</i></strong></article></div><div className="mood-map-dots" role="list" aria-label="Отметки настроения за последние 30 дней">{last30.map(d=><div role="listitem" key={d.key} className={d.item?"has-entry":""} title={d.item?d.label+": "+d.item.label+" · сила "+(d.item.intensity??3)+"/5":d.label+": нет отметки"}><span>{d.item?.value||"·"}</span><small>{d.day}</small></div>)}</div><div className="mood-map-legend"><span>Без отметки</span>{options.map(o=><span key={o.value}>{o.value} {o.label}</span>)}</div>{tracked.length>0?<div className="mood-map-insight"><b>Небольшое наблюдение</b><p>Чаще всего за этот период ты отмечал состояние «{mostFrequent.label}». Это не характеристика тебя и не вывод о причинах — только подсказка по твоим записям.</p></div>:<div className="mood-map-insight"><b>Карта только начинается</b><p>Когда появятся отметки, здесь будут видны их распределение и средние значения. Не нужно заполнять каждый день.</p></div>}</section>
  <div className="space-section-title"><div><span>ПОСЛЕДНИЕ 7 ДНЕЙ</span><h2>Как менялось настроение</h2></div><small>Пустые дни — это нормально</small></div>
  <div className="mood-week-chart">{week.map(d=><div className="mood-week-day" key={d.key}><span>{d.item?.value||"·"}</span><div className="mood-week-track"><i style={{height:(d.score?d.score*20:4)+"%"}}/></div><small>{d.label}</small><b>{d.day}</b></div>)}</div>
  <div className="space-section-title"><div><span>ТВОЙ МЕСЯЦ</span><h2>Календарь отметок</h2></div><small>{new Date().toLocaleDateString("ru-RU",{month:"long",year:"numeric"})}</small></div>
  <div className="mood-calendar"><div className="mood-calendar-week">{["Пн","Вт","Ср","Чт","Пт","Сб","Вс"].map(x=><span key={x}>{x}</span>)}</div><div className="mood-calendar-days">{Array.from({length:(new Date(new Date().getFullYear(),new Date().getMonth(),1).getDay()+6)%7},(_,i)=><i key={"empty"+i}/>)}{monthDays.map(d=><div className={d.item?"has-mood":""} key={d.day} title={d.item?d.item.label:"Нет отметки"}><span>{d.day}</span>{d.item&&<b>{d.item.value}</b>}</div>)}</div></div>
  <div className="space-section-title"><div><span>ТВОИ НАБЛЮДЕНИЯ</span><h2>История настроения</h2></div><small>{items.length} {items.length===1?"отметка":"отметок"}</small></div>
  <div className="space-history-list">{items.slice(0,30).map(m=><div className="space-history-item" key={m.date}><span className="space-history-emoji">{m.value}</span><div><b>{m.label}</b><small>{new Date(m.date+"T12:00:00").toLocaleDateString("ru-RU",{weekday:"long",day:"numeric",month:"long"})}{m.reason?" · "+m.reason:""}</small>{m.note&&<p>{m.note}</p>}</div><span className="space-history-check">✓</span></div>)}{!items.length&&<div className="space-empty-state"><span>♡</span><b>История начнётся с первой отметки</b><p>Возвращайся сюда, когда захочешь прислушаться к себе.</p></div>}</div>
 </SpaceShell>
}
