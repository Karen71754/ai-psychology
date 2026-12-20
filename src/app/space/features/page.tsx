"use client";
import "../space.css";
import Link from "next/link";
import {SpaceShell,SpaceIcon} from "../SpaceShell";

const capabilities=[
 {href:"/space/mood",icon:"heart",title:"Настроение",description:"Отмечай состояние и замечай, что на него влияет."},
 {href:"/space/journal",icon:"book",title:"Личный дневник",description:"Сохраняй мысли, события и важные открытия."},
 {href:"/space/practices",icon:"spark",title:"Практики",description:"Короткие упражнения для спокойствия и ясности."},
 {href:"/space/progress",icon:"chart",title:"Мой прогресс",description:"Отслеживай цели и маленькие шаги."},
 {href:"/space/self",icon:"compass",title:"Разобраться в себе",description:"Исследуй потребности, чувства и повторяющиеся мысли."},
 {href:"/space/relationships",icon:"users",title:"Мои отношения",description:"Размышляй о близости, границах и общении."},
 {href:"/space/day",icon:"sun",title:"Мой день",description:"Планируй день бережно, без лишнего давления."},
 {href:"/space/materials",icon:"bookmark",title:"Мои материалы",description:"Возвращайся к сохранённым подсказкам и заметкам."},
 {href:"/space/memory",icon:"brain",title:"Живая память",description:"Важный контекст, который помогает продолжать разговор."},
];
export default function FeaturesPage(){
 return <SpaceShell active="features" eyebrow="ИНСТРУМЕНТЫ АФЕИ" title="Все возможности" description="Выбери то, что сейчас может быть полезно. Каждый раздел откроется в своём отдельном пространстве.">
  <section className="apheya-capabilities-page">
   <div className="apheya-capabilities-intro"><h2>Твоё пространство — твой темп.</h2><p>Здесь собраны все инструменты АФЕИ. Необязательно пользоваться всем сразу — начни с одного.</p></div>
   <div className="apheya-capabilities-grid">
    {capabilities.map(item=><Link className="apheya-capability-link" href={item.href} key={item.href}><span className="apheya-capability-icon"><SpaceIcon name={item.icon}/></span><span className="apheya-capability-copy"><b>{item.title}</b><small>{item.description}</small></span><span className="apheya-capability-arrow" aria-hidden="true">→</span></Link>)}
   </div>
  </section>
 </SpaceShell>;
}
