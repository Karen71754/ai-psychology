"use client";
import "./space.css";
import Link from "next/link";
import Image from "next/image";
import {authClient} from "@/lib/auth/client";
import {useCloudStorage} from "@/lib/use-cloud-storage";
import {SpaceShell,SpaceIcon} from "./SpaceShell";

type MoodItem={date?:string;value?:string;label?:string;note?:string};
const todayKey=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-")};

export default function SpacePage(){
 const {data:session}=authClient.useSession();
 const account=(session?.user.email||"account").toLowerCase();
 const {data:moods,status:moodStatus}=useCloudStorage<MoodItem[]>({key:"moods",localKey:"ap-moods-v1:"+account,initialValue:[],enabled:!!session});
 const todayMood=moods.find(x=>x.date===todayKey());
 const status=moodStatus;
 const firstName=session?.user.name?.trim().split(/\\s+/)[0];
 const date=new Date().toLocaleDateString("ru-RU",{weekday:"long",day:"numeric",month:"long"});
 return <SpaceShell active="overview" eyebrow="ТВОЁ ЛИЧНОЕ ПРОСТРАНСТВО" title="Привет, ты здесь." description="Не нужно успевать всё. Начни с того, что сейчас действительно важно." storageStatus={status}>
  <section className="apheya-home-hero apheya-home-hero-clean">
   <div className="apheya-home-copy">
    <span className="apheya-home-date">{date}</span>
    <h2>{firstName?firstName+", давай начнём с тебя.":"Как ты сегодня?"}</h2>
    <p>{todayMood?"Ты уже уделил внимание своему состоянию. Можно продолжить с того, что сейчас важно.":"Можно просто выдохнуть, прислушаться к себе и выбрать один небольшой шаг."}</p>
    <div className="apheya-home-actions">
     <Link href="/chat" className="apheya-primary-action">Поговорить с АФЕЕЙ <span>↗</span></Link>
     <Link href="/space/mood" className="apheya-secondary-action">{todayMood?"Посмотреть настроение":"Отметить настроение"} <span>→</span></Link>
    </div>
   </div>
   <div className={"apheya-home-orb "+(todayMood?"has-mood":"")} aria-label="Нейросфера АФЕИ"><span className="apheya-orb-halo"/><Image src="/ai-orb.svg" alt="" width={190} height={190} priority/><small>APHEYA · INNER SPACE</small></div>
  </section>
 </SpaceShell>;
}
