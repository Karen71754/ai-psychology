"use client";

import "./space.css";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth/client";

type Mood = { value: string; label: string; note: string; date: string };
type Journal = { id: string; text: string; date: string };
type Goal = { id: string; text: string; done: boolean };

const MOODS = [
  { value: "😔", label: "Тяжело" },
  { value: "😕", label: "Не очень" },
  { value: "😐", label: "Нормально" },
  { value: "🙂", label: "Хорошо" },
  { value: "😊", label: "Отлично" },
];
const PRACTICES = [
  { title: "Вернуться в настоящий момент", tag: "Заземление · 2 минуты", text: "Оглянись вокруг и назови про себя пять вещей, которые видишь. Затем четыре ощущения тела, три звука, два запаха и один вкус. Не торопись — просто возвращай внимание к тому, что происходит сейчас." },
  { title: "Снизить внутреннее напряжение", tag: "Дыхание · 1 минута", text: "Устройся поудобнее. Сделай спокойный вдох, а затем чуть более длинный, мягкий выдох. Повтори несколько раз в комфортном темпе. Не нужно задерживать дыхание или делать глубокие вдохи через силу." },
  { title: "Разобраться с тревожной мыслью", tag: "Саморефлексия · 5 минут", text: "Запиши мысль, которая тревожит. Отдельно отметь: что я точно знаю? Что я предполагаю? Какие ещё объяснения возможны? Какой небольшой шаг поможет мне сейчас?" },
  { title: "Поддержать себя", tag: "Самосострадание · 3 минуты", text: "Представь, что близкий человек оказался в такой же ситуации. Что бы ты сказал ему без осуждения? Попробуй обратиться к себе теми же словами. Поддержка не отменяет ответственности — она помогает двигаться дальше." },
];
const todayKey = () => new Date().toLocaleDateString("ru-CA");
const dateLabel = (value: string) => new Date(value + "T12:00:00").toLocaleDateString("ru-RU", { day: "numeric", month: "long" });
const uid = () => typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : String(Date.now());

export default function SpacePage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [moods, setMoods] = useState<Mood[]>([]);
  const [journal, setJournal] = useState<Journal[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [moodNote, setMoodNote] = useState("");
  const [journalText, setJournalText] = useState("");
  const [goalText, setGoalText] = useState("");
  const [activePractice, setActivePractice] = useState<number | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => { if (!isPending && !session) router.replace("/auth/sign-in"); }, [isPending, session, router]);
  const accountKey = (session?.user.email || "account").toLowerCase();
  useEffect(() => {
    if (!session) return;
    try {
      setMoods(JSON.parse(localStorage.getItem("ap-moods-v1:" + accountKey) || "[]"));
      setJournal(JSON.parse(localStorage.getItem("ap-journal-v1:" + accountKey) || "[]"));
      setGoals(JSON.parse(localStorage.getItem("ap-goals-v1:" + accountKey) || "[]"));
    } catch { /* start with an empty personal space */ }
    setReady(true);
  }, [session, accountKey]);
  useEffect(() => { if (ready && session) localStorage.setItem("ap-moods-v1:" + accountKey, JSON.stringify(moods)); }, [moods, ready, session, accountKey]);
  useEffect(() => { if (ready && session) localStorage.setItem("ap-journal-v1:" + accountKey, JSON.stringify(journal)); }, [journal, ready, session, accountKey]);
  useEffect(() => { if (ready && session) localStorage.setItem("ap-goals-v1:" + accountKey, JSON.stringify(goals)); }, [goals, ready, session, accountKey]);

  const todayMood = moods.find(m => m.date === todayKey());
  const completed = goals.filter(g => g.done).length;
  const weekMoods = useMemo(() => moods.filter(m => Date.now() - new Date(m.date + "T12:00:00").getTime() < 7 * 86400000), [moods]);
  const streak = useMemo(() => {
    const dates = new Set(moods.map(m => m.date));
    let count = 0;
    for (let i = 0; i < 365; i++) {
      const d = new Date(); d.setDate(d.getDate() - i);
      const key = d.toLocaleDateString("ru-CA");
      if (dates.has(key)) count++; else if (i > 0) break;
    }
    return count;
  }, [moods]);

  function saveMood(value: string) {
    const entry = { value, label: MOODS.find(m => m.value === value)?.label || "", note: moodNote.trim(), date: todayKey() };
    setMoods(prev => [entry, ...prev.filter(m => m.date !== todayKey())]);
    setMoodNote("");
  }
  function saveJournal() {
    if (!journalText.trim()) return;
    setJournal(prev => [{ id: uid(), text: journalText.trim(), date: new Date().toISOString() }, ...prev]);
    setJournalText("");
  }
  function addGoal() {
    if (!goalText.trim()) return;
    setGoals(prev => [{ id: uid(), text: goalText.trim(), done: false }, ...prev]);
    setGoalText("");
  }

  if (isPending || !session) return <main className="auth-loading"><img src="/ai-orb.svg" width="52" height="52" alt=""/><p>Открываем твоё пространство…</p></main>;

  return <main className="space-page">
    <header className="space-topbar">
      <Link href="/space" className="space-brand"><img src="/ai-orb.svg" alt=""/> <span>AI <b>Psychology</b></span></Link>
      <div className="space-top-actions"><span className="space-user">{session.user.name || session.user.email}</span><Link href="/chat" className="space-chat-link">Открыть чат <span>↗</span></Link></div>
    </header>
    <div className="space-layout">
      <aside className="space-sidebar">
        <div className="space-side-label">ТВОЁ ПРОСТРАНСТВО</div>
        <a href="#overview" className="active">⌂ <span>Обзор</span></a>
        <a href="#mood">◉ <span>Настроение</span></a>
        <a href="#journal">▤ <span>Дневник</span></a>
        <a href="#practices">✳ <span>Практики</span></a>
        <a href="#progress">↗ <span>Мой прогресс</span></a>
        <div className="space-side-bottom"><Link href="/chat">← Вернуться к чатам</Link><small>Твои записи хранятся в этом браузере.</small></div>
      </aside>
      <div className="space-content">
        <section className="space-hero" id="overview">
          <div className="space-hero-copy"><div className="space-eyebrow"><span/> ТВОЁ ЛИЧНОЕ ПРОСТРАНСТВО</div><h1>Привет, {session.user.name?.split(" ")[0] || "рад тебя видеть"}.</h1><p>Здесь можно остановиться на минуту, прислушаться к себе и заметить, что тебе сейчас нужно.</p><div className="space-hero-actions"><Link href="/chat" className="space-primary">Поговорить с ИИ <span>↗</span></Link><a href="#mood" className="space-secondary">Отметить настроение ↓</a></div></div>
          <div className="space-orb-wrap"><div className="space-orb-halo"/><img src="/ai-orb.svg" alt="Светящийся нейронный шар"/></div>
          <div className="space-hero-foot"><span>МАЛЕНЬКИЕ ШАГИ ТОЖЕ СЧИТАЮТСЯ</span><span>{new Date().toLocaleDateString("ru-RU", { weekday: "long", day: "numeric", month: "long" })}</span></div>
        </section>

        <section className="space-section" id="mood">
          <div className="space-section-head"><div><div className="space-kicker">КАК ТЫ СЕГОДНЯ?</div><h2>Дай себе <em>название.</em></h2></div><p>Здесь нет правильных или неправильных эмоций. Просто отметь то, что ближе всего.</p></div>
          <div className="mood-card"><div className="mood-options">{MOODS.map(m => <button key={m.value} onClick={() => saveMood(m.value)} className={todayMood?.value === m.value ? "chosen" : ""}><span>{m.value}</span><small>{m.label}</small></button>)}</div><div className="mood-note-row"><input value={moodNote} onChange={e => setMoodNote(e.target.value)} placeholder="Хочешь добавить пару слов? (необязательно)" maxLength={240}/><span>{todayMood ? "Настроение за сегодня сохранено" : "Сохраняется только в твоём пространстве"}</span></div>{todayMood?.note && <p className="today-mood-note">«{todayMood.note}»</p>}</div>
        </section>

        <section className="space-section" id="journal">
          <div className="space-section-head"><div><div className="space-kicker">МЕСТО ДЛЯ ТВОИХ МЫСЛЕЙ</div><h2>Личный <em>дневник.</em></h2></div><p>Записывай всё, что хочется сохранить. Не нужно делать это красиво или правильно.</p></div>
          <div className="journal-layout"><div className="journal-compose"><div className="journal-paper-label">ЗАПИСЬ · {new Date().toLocaleDateString("ru-RU")}</div><textarea value={journalText} onChange={e => setJournalText(e.target.value)} placeholder="О чём думаешь сегодня? Что хочется выпустить из головы или запомнить?"/><div className="journal-compose-bottom"><span>Только для тебя · {journalText.length}/3000</span><button onClick={saveJournal} disabled={!journalText.trim()}>Сохранить запись ↗</button></div></div><div className="journal-list">{journal.length ? journal.slice(0,4).map(entry => <article className="journal-entry" key={entry.id}><time>{new Date(entry.date).toLocaleDateString("ru-RU", { day:"numeric", month:"long", hour:"2-digit", minute:"2-digit" })}</time><p>{entry.text}</p><button onClick={() => setJournal(prev => prev.filter(j => j.id !== entry.id))}>Удалить</button></article>) : <div className="empty-note"><span>✎</span><b>Здесь появятся твои записи</b><small>Начни с одной мысли — этого достаточно.</small></div>}</div></div>
        </section>

        <section className="space-section" id="practices">
          <div className="space-section-head"><div><div className="space-kicker">НЕБОЛЬШАЯ ПАУЗА ДЛЯ СЕБЯ</div><h2>Психологические <em>практики.</em></h2></div><p>Короткие упражнения, которые могут помочь переключить внимание и лучше понять себя.</p></div>
          <div className="practice-grid">{PRACTICES.map((p,i) => <article className={activePractice === i ? "practice-card expanded" : "practice-card"} key={p.title}><div className="practice-number">0{i+1}</div><div className="practice-tag">{p.tag}</div><h3>{p.title}</h3><button onClick={() => setActivePractice(activePractice === i ? null : i)}>{activePractice === i ? "Свернуть" : "Открыть упражнение"} <span>{activePractice === i ? "−" : "↗"}</span></button>{activePractice === i && <p className="practice-detail">{p.text}</p>}</article>)}</div>
        </section>

        <section className="space-section" id="progress">
          <div className="space-section-head"><div><div className="space-kicker">ЗАМЕЧАЙ СВОИ МАЛЕНЬКИЕ ШАГИ</div><h2>Твой <em>прогресс.</em></h2></div><p>Это не соревнование и не оценка. Просто несколько ориентиров, которые помогают видеть движение.</p></div>
          <div className="progress-grid"><article className="progress-card"><span>ДНЕЙ С ОТМЕТКОЙ</span><strong>{streak}</strong><small>подряд, включая сегодня</small></article><article className="progress-card"><span>ЗАПИСИ В ДНЕВНИКЕ</span><strong>{journal.length}</strong><small>мысли, которые ты сохранил</small></article><article className="progress-card"><span>ОТМЕТОК НАСТРОЕНИЯ</span><strong>{moods.length}</strong><small>за всё время</small></article><article className="progress-card"><span>НЕБОЛЬШИЕ ЦЕЛИ</span><strong>{completed}/{goals.length}</strong><small>выполнено тобой</small></article></div>
          <div className="goal-card"><div><div className="space-kicker">ОДИН НЕБОЛЬШОЙ ШАГ</div><h3>Что хотелось бы сделать для себя?</h3></div><form onSubmit={e => {e.preventDefault();addGoal();}}><input value={goalText} onChange={e => setGoalText(e.target.value)} placeholder="Например, сегодня немного прогуляться"/><button disabled={!goalText.trim()}>Добавить +</button></form>{goals.length > 0 && <div className="goal-list">{goals.map(g => <label key={g.id} className={g.done ? "done" : ""}><input type="checkbox" checked={g.done} onChange={() => setGoals(prev => prev.map(x => x.id === g.id ? {...x,done:!x.done} : x))}/><span>{g.text}</span><button type="button" onClick={() => setGoals(prev => prev.filter(x => x.id !== g.id))} aria-label="Удалить цель">×</button></label>)}</div>}</div>
          <div className="mood-history"><div><b>Последние отметки</b><small>За последние дни: {weekMoods.length}</small></div><div className="mood-history-list">{moods.slice(0,7).map(m => <div key={m.date}><span>{m.value}</span><small>{dateLabel(m.date)}</small></div>)}{!moods.length && <small>Пока нет записей. Это нормально — начни, когда захочешь.</small>}</div></div>
        </section>
        <footer className="space-footer"><span>AI Psychology · Пространство для себя</span><span>Твои данные дневника и настроения сохраняются локально в этом браузере.</span><Link href="/chat">Перейти к разговорам ↗</Link></footer>
      </div>
    </div>
  </main>;
}
