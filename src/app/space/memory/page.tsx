"use client";

import "../space.css";
import "./memory.css";
import { useMemo } from "react";
import { authClient } from "@/lib/auth/client";
import { useCloudStorage } from "@/lib/use-cloud-storage";
import { SpaceShell } from "../SpaceShell";

type MemoryData = {
  enabled: boolean;
  summary: string;
  importantDetails: string[];
  openLoops: string[];
  preferences: string[];
  updatedAt: string | null;
};

const EMPTY_MEMORY: MemoryData = {
  enabled: false,
  summary: "",
  importantDetails: [],
  openLoops: [],
  preferences: [],
  updatedAt: null,
};

function lines(value: string) {
  return value.split("\n").map((item) => item.trim()).filter(Boolean).slice(0, 8);
}

export default function MemoryPage() {
  const { data: session } = authClient.useSession();
  const account = (session?.user.email || session?.user.id || "account").toLowerCase();
  const { data: memory, setData, status } = useCloudStorage<MemoryData>({
    key: "memory",
    localKey: "ap-memory-v1:" + account,
    initialValue: EMPTY_MEMORY,
    enabled: !!session,
  });
  const updatedLabel = useMemo(() => {
    if (!memory.updatedAt) return "Пока нет сохранённых воспоминаний";
    const date = new Date(memory.updatedAt);
    return Number.isNaN(date.getTime()) ? "Недавно обновлено" : "Обновлено " + date.toLocaleString("ru-RU", { dateStyle: "medium", timeStyle: "short" });
  }, [memory.updatedAt]);

  function updateMemory(patch: Partial<MemoryData>) { setData((current) => ({ ...current, ...patch, updatedAt: new Date().toISOString() })); }

  function clearMemory() {
    if (!window.confirm("Удалить всю сохранённую память? Психолог перестанет использовать прошлый контекст.")) return;
    setData({ ...EMPTY_MEMORY, enabled: false });
  }

  return (
    <SpaceShell
      active="memory"
      eyebrow="ПЕРСОНАЛЬНЫЙ КОНТЕКСТ"
      title="Живая память."
      description="Психолог может помнить важные события и продолжать разговор с того места, где вы остановились."
      storageStatus={status}
    >
      <section className="memory-intro">
        <div className="memory-orb">✦</div>
        <div>
          <span>НЕ ПРОСТО ИСТОРИЯ ЧАТОВ</span>
          <h2>Чтобы не приходилось каждый раз начинать сначала.</h2>
          <p>Если сегодня ты расскажешь о расставании, а завтра напишешь «я её встретил», психолог сможет связать эти события — даже в новом чате.</p>
        </div>
      </section>

      <section className="memory-panel">
        <div className="memory-panel-head">
          <div><span>УПРАВЛЕНИЕ</span><h2>Память о тебе</h2></div>
          <span className={"memory-state " + (memory.enabled ? "on" : "off")}>{memory.enabled ? "Включена" : "Выключена"}</span>
        </div>
        <label className="memory-toggle">
          <span><b>Разрешить психологу запоминать важное</b><small>Сведения будут храниться в твоём аккаунте и использоваться в будущих разговорах.</small></span>
          <input type="checkbox" checked={memory.enabled} onChange={(event) => updateMemory({ enabled: event.target.checked })} />
        </label>
        <p className="memory-privacy">Память выключена по умолчанию. Ты сам решаешь, включать ли её. Когда она включена, АФЕЯ после ответа может обновлять краткие заметки о важных обстоятельствах, незавершённых темах и предпочтениях. Случайные детали не должны становиться постоянными выводами. Выключение прекращает использование памяти в новых разговорах, но не удаляет уже сохранённые записи. Не добавляй сюда пароли, платёжные данные или другую секретную информацию.</p>
      </section>

      <section className="memory-panel">
        <div className="memory-panel-head">
          <div><span>СОХРАНЁННЫЙ КОНТЕКСТ</span><h2>Что психолог помнит</h2><div className="memory-counts"><span>{memory.importantDetails.length} событий</span><span>{memory.openLoops.length} тем</span><span>{memory.preferences.length} предпочтений</span></div></div>
          <small>{updatedLabel}</small>
        </div>
        <label className="memory-field"><b>Общая картина</b><textarea value={memory.summary} onChange={(event) => updateMemory({ summary: event.target.value.slice(0, 3000) })} placeholder="Здесь появится краткое описание важных обстоятельств…" maxLength={3000} /></label>
        <label className="memory-field"><b>Важные события и обстоятельства</b><textarea value={memory.importantDetails.join("\n")} onChange={(event) => updateMemory({ importantDetails: lines(event.target.value) })} placeholder="Каждый пункт — с новой строки" rows={4} /></label>
        <label className="memory-field"><b>К чему стоит вернуться</b><textarea value={memory.openLoops.join("\n")} onChange={(event) => updateMemory({ openLoops: lines(event.target.value) })} placeholder="Незавершённые темы и обещанные себе шаги" rows={3} /></label>
        <label className="memory-field"><b>Как тебе удобнее общаться</b><textarea value={memory.preferences.join("\n")} onChange={(event) => updateMemory({ preferences: lines(event.target.value) })} placeholder="Например: говорить прямо, не торопиться с советами" rows={3} /></label>
        <div className="memory-actions"><span>Изменения сохраняются автоматически</span><button type="button" onClick={clearMemory}>Удалить всю память</button></div>
      </section>
      <p className="memory-footnote">Важно: память может ошибаться или устаревать. Исправляй записи здесь — актуальные уточнения всегда важнее старых заметок.</p>
    </SpaceShell>
  );
}
