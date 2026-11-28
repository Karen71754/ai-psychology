"use client";
import "../space.css";
import {useEffect,useMemo,useState} from "react";
import {SpaceShell} from "../SpaceShell";
import {authClient} from "@/lib/auth/client";
type Entry={id:string;text:string;date:string;favorite?:boolean;image?:string;mood?:string;privateLetter?:boolean};
const uid=()=>typeof crypto!=="undefined"&&"randomUUID"in crypto?crypto.randomUUID():String(Date.now());
export default function JournalPage(){
 const {data:session}=authClient.useSession();
 const [entries,setEntries]=useState<Entry[]>([]);const [text,setText]=useState("");const [query,setQuery]=useState("");const [favoriteOnly,setFavoriteOnly]=useState(false);const [mood,setMood]=useState("Без отметки");const [image,setImage]=useState("");const [privateLetter,setPrivateLetter]=useState(false);const [loadedKey,setLoadedKey]=useState("");
 const account=(session?.user.email||"account").toLowerCase();
 useEffect(()=>{if(!session)return;setLoadedKey("");try{setEntries(JSON.parse(localStorage.getItem("ap-journal-v1:"+account)||"[]"))}catch{setEntries([])}setLoadedKey(account)},[session,account]);
 useEffect(()=>{if(loadedKey===account)localStorage.setItem("ap-journal-v1:"+account,JSON.stringify(entries))},[entries,loadedKey,account]);
 function save(){if(!text.trim())return;setEntries(p=>[{id:uid(),text:text.trim(),date:new Date().toISOString(),image:image||undefined,mood,favorite:false,privateLetter},...p]);setText("");setImage("");setMood("Без отметки");setPrivateLetter(false)}
 function attach(file?:File){if(!file)return;if(!file.type.startsWith("image/"))return;if(file.size>700*1024){alert("Выбери изображение размером до 700 КБ, чтобы не переполнить хранилище браузера.");return}const reader=new FileReader();reader.onload=()=>setImage(String(reader.result||""));reader.readAsDataURL(file)}
 const filtered=useMemo(()=>entries.filter(e=>(!favoriteOnly||e.favorite)&&(!query.trim()||(e.text+" "+(e.mood||"")).toLowerCase().includes(query.toLowerCase()))),[entries,favoriteOnly,query]);
 return <SpaceShell active="journal" eyebrow="МЕСТО ДЛЯ ТВОИХ МЫСЛЕЙ" title="Личный дневник." description="Пиши свободно. Здесь не нужно подбирать правильные слова или кому-то что-то доказывать.">
  <div className="journal-page-grid"><section className="space-panel journal-editor"><div className="space-panel-top"><div><span className="space-mini-label">НОВАЯ ЗАПИСЬ · {new Date().toLocaleDateString("ru-RU")}</span><h2>{privateLetter?"Письмо, которое не обязательно отправлять":"Что у тебя на уме?"}</h2><p>{privateLetter?"Напиши всё, что хочется сказать. Это просто личная запись — отправлять её никому не нужно.":"Начни с любой мысли — большой или совсем маленькой."}</p></div><div className="journal-symbol">✎</div></div>
   <button type="button" className={"journal-letter-toggle "+(privateLetter?"active":"")} onClick={()=>setPrivateLetter(v=>!v)}>{privateLetter?"✓ Режим личного письма включён":"Написать то, что не могу сказать вслух"}</button>
   <textarea value={text} onChange={e=>setText(e.target.value)} placeholder="Сегодня я чувствую…&#10;&#10;Мне хочется рассказать о…&#10;&#10;Я заметил(а), что…" maxLength={5000}/>
   <div className="journal-extra-row"><label>Настроение <select value={mood} onChange={e=>setMood(e.target.value)}><option>Без отметки</option><option>Тяжело</option><option>Спокойно</option><option>Радостно</option><option>Тревожно</option><option>Злюсь</option></select></label><label className="journal-attach">＋ Добавить фото<input type="file" accept="image/*" onChange={e=>attach(e.target.files?.[0])}/></label>{image&&<button type="button" className="journal-remove-image" onClick={()=>setImage("")}>Убрать фото</button>}</div>
   {image&&<img className="journal-image-preview" src={image} alt="Предпросмотр вложения"/>}
   <div className="journal-editor-bottom"><span>Личные записи · {text.length}/5000</span><button onClick={save} disabled={!text.trim()}>Сохранить запись <span>↗</span></button></div></section>
   <aside className="journal-prompt"><span>МАЛЕНЬКАЯ ПОДСКАЗКА</span><div>✦</div><h3>Если не знаешь, с чего начать</h3><p>«Что сегодня занимало мои мысли больше всего?»</p><small>Можно просто ответить на этот вопрос — или написать что-то своё.</small></aside></div>
  <div className="space-section-title"><div><span>ТВОИ ЗАМЕТКИ</span><h2>Сохранённые записи</h2></div><small>{entries.length} {entries.length===1?"запись":"записей"}</small></div>
  <div className="journal-tools"><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Найти запись по словам…"/><button className={favoriteOnly?"selected":""} onClick={()=>setFavoriteOnly(v=>!v)}>☆ Только избранное</button></div>
  <div className="journal-entries">{filtered.map(e=><article className="journal-card" key={e.id}><div className="journal-card-top"><time>{new Date(e.date).toLocaleDateString("ru-RU",{day:"numeric",month:"long",year:"numeric",hour:"2-digit",minute:"2-digit"})}{e.privateLetter?" · Личное письмо":""}{e.mood&&e.mood!=="Без отметки"?" · "+e.mood:""}</time><div><button onClick={()=>setEntries(p=>p.map(x=>x.id===e.id?{...x,favorite:!x.favorite}:x))} aria-label="Добавить в избранное">{e.favorite?"★":"☆"}</button><button onClick={()=>setEntries(p=>p.filter(x=>x.id!==e.id))} aria-label="Удалить запись">Удалить</button></div></div>{e.image&&<img className="journal-entry-image" src={e.image} alt="Фото к записи"/>}<p>{e.text}</p></article>)}{!filtered.length&&<div className="space-empty-state"><span>✎</span><b>{entries.length?"Ничего не найдено":"Здесь пока тихо"}</b><p>{entries.length?"Попробуй изменить запрос или фильтр.":"Твоя первая запись появится здесь после сохранения."}</p></div>}</div>
 </SpaceShell>
}
