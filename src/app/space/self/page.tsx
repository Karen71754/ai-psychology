"use client";
import "../space.css";
import {useState} from "react";
import {authClient} from "@/lib/auth/client";
import {SpaceShell} from "../SpaceShell";
import {useCloudStorage} from "@/lib/use-cloud-storage";
const prompts=[{id:"needs",tag:"ПОТРЕБНОСТИ",title:"Чего мне сейчас не хватает?",desc:"Попробуй заметить не только проблему, но и то, что могло бы поддержать тебя."},{id:"values",tag:"ЦЕННОСТИ",title:"Что для меня по-настоящему важно?",desc:"Какие принципы ты не хочешь терять, даже когда обстоятельства сложные?"},{id:"patterns",tag:"ПОВТОРЯЮЩИЕСЯ СИТУАЦИИ",title:"Что я замечаю за собой снова и снова?",desc:"Без обвинений: просто посмотри, какие ситуации или реакции повторяются."}];
export default function SelfPage(){const {data:session}=authClient.useSession();const key="ap-self-v1:"+(session?.user.email||"account").toLowerCase();const {data:answers,setData:setAnswers,status}=useCloudStorage<Record<string,string>>({key:"self",localKey:key,initialValue:{},enabled:!!session});return <SpaceShell active="self" eyebrow="БЕЗ СПЕШКИ И САМООСУЖДЕНИЯ" title="Разобраться в себе." description="Небольшие вопросы, которые помогают услышать собственные мысли. Здесь нет правильных ответов." storageStatus={status}>
<div className="space-reflection-hero"><span>ТВОЯ ТОЧКА ОПОРЫ</span><h2>Не обязательно сразу во всём разобраться.</h2><p>Выбери один вопрос, который откликается сегодня. Можно отвечать коротко, возвращаться позже или оставить поле пустым.</p></div>
<div className="space-reflection-grid">{prompts.map(p=><article className="reflection-card" key={p.id}><span>{p.tag}</span><h3>{p.title}</h3><p>{p.desc}</p><textarea value={answers[p.id]||""} maxLength={1800} onChange={e=>setAnswers(v=>({...v,[p.id]:e.target.value}))} placeholder="Запиши то, что приходит в голову…"/><div className="reflection-save-row"><small>Ответы автоматически сохраняются в твоём аккаунте</small><span className="reflection-saved">✓ Сохранено</span></div></article>)}</div>
<div className="library-note">Подсказка: если вопрос вызывает сильные переживания, не нужно заставлять себя продолжать. Можно сделать паузу и вернуться к нему позже.</div>
</SpaceShell>}
