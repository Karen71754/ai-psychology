"use client";

import Link from "next/link";
import Image from "next/image";
import { authClient } from "@/lib/auth/client";

const features = [
  { n: "01", title: "Разобраться в чувствах", text: "Когда внутри слишком много всего, поможем разложить мысли по полочкам и понять, что именно ты переживаешь." },
  { n: "02", title: "Посмотреть на ситуацию иначе", text: "Спокойно исследуем разные стороны ситуации — без осуждения, готовых ярлыков и давления." },
  { n: "03", title: "Найти следующий шаг", text: "Не абстрактные лозунги, а понятные идеи и небольшие действия, с которых можно начать." },
];

const topics = ["Тревога и переживания", "Отношения и общение", "Самооценка и уверенность", "Мотивация и выгорание", "Сложные решения", "Личные границы"];

export default function LandingPage() {
  const { data: session } = authClient.useSession();
  const destination = session ? "/space" : "/auth/sign-in";
  return (
    <main className="landing">
      <header className="landing-nav">
        <Link className="landing-brand" href="/"><span className="brand-symbol">A</span><span className="brand-lockup"><b>АФЕЯ</b><small>APHEYA</small></span></Link>
        <nav className="landing-links" aria-label="Основная навигация">
          <a href="#about">О пространстве</a><a href="#how">Как это работает</a><a href="#topics">С чем помогаем</a>
        </nav>
        <Link className="nav-login" href={destination}>{session ? "Открыть чат" : "Войти"} <span>↗</span></Link>
      </header>

      <section className="welcome-offer" aria-labelledby="welcome-offer-title">
        <div className="offer-ambient offer-ambient-one" aria-hidden="true" />
        <div className="offer-ambient offer-ambient-two" aria-hidden="true" />
        <div className="offer-orbit offer-orbit-one" aria-hidden="true" />
        <div className="offer-orbit offer-orbit-two" aria-hidden="true" />
        <div className="offer-copy">
          <span className="offer-kicker"><span className="offer-live-dot" /> ОСОБЕННОЕ ПРЕДЛОЖЕНИЕ ДЛЯ НОВЫХ ПОЛЬЗОВАТЕЛЕЙ</span>
          <h2 id="welcome-offer-title">Добро пожаловать<br /><em>в АФЕЮ.</em></h2>
          <p>Начни знакомство с пространством, где можно быть собой. Получи скидку <strong>35%</strong> на первую платную подписку.</p>
          <Link className="offer-cta" href={destination}>Получить скидку <span aria-hidden="true">↗</span></Link>
          <small className="offer-terms">Скидка предоставляется один раз на аккаунт при первой платной покупке. Последующие платежи — по полной стоимости выбранного тарифа.</small>
        </div>
        <div className="offer-visual" aria-hidden="true">
          <div className="offer-neural-core"><span>A</span><i /><b /><s /></div>
          <div className="offer-discount"><small>ТВОЙ СТАРТ</small><strong>−35<span>%</span></strong><i>НА ПЕРВУЮ ПОДПИСКУ</i></div>
          <span className="offer-spark spark-one">✦</span><span className="offer-spark spark-two">✧</span><span className="offer-spark spark-three">·</span>
        </div>
      </section>

      <section className="hero-section">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-dot"/> APHEYA · ПРОСТРАНСТВО ДЛЯ ТЕБЯ</div>
          <div className="brand-slogan">Ты можешь быть собой.</div>
          <h1>Иногда важно просто <em>выговориться.</em></h1>
          <p className="hero-lead">Пространство, где тебя выслушают, помогут разобраться в мыслях и найти опору — спокойно, бережно и без осуждения.</p>
          <div className="hero-actions"><Link className="primary-cta" href={destination}>Начать разговор <span>↗</span></Link><a className="secondary-cta" href="#how">Узнать, как это работает <span>↓</span></a></div>
          <div className="hero-note"><span className="note-icon">✳</span><span>Твой темп. Твои темы. Без необходимости казаться сильнее, чем ты есть.</span></div>
          <div className="hello-note"><span className="hello-note-mark">✦</span><span><b>Можно начать с простого «привет».</b><small>Не нужно искать правильные слова — начни так, как удобно тебе.</small></span></div>
        </div>
        <div className="hero-art" aria-label="Иллюстрация спокойного пространства для саморефлексии"><Image className="hero-photo" src="/hero-mental-wellness.svg" alt="Человек в спокойном вечернем пейзаже и светящаяся сеть нейронных связей" width={1400} height={1000} />
          <div className="art-orbit orbit-one"/><div className="art-orbit orbit-two"/><div className="art-glow"/>
          <div className="art-card art-card-back"><span className="mini-label">СЕЙЧАС</span><span className="back-line line-long"/><span className="back-line line-short"/><span className="back-line line-mid"/></div>
          <div className="art-card art-card-front"><span className="art-star">✳</span><span className="art-quote">«Не обязательно<br/>иметь все ответы<br/>прямо сейчас».</span><span className="art-caption">Дай себе немного времени</span></div>
          <div className="art-leaf leaf-a"/><div className="art-leaf leaf-b"/>
          
        </div>
        <div className="hero-bottom"><span>01 / ПРОСТРАНСТВО ДЛЯ ТЕБЯ</span><span>СЛУШАТЬ · ПОНИМАТЬ · ДВИГАТЬСЯ ДАЛЬШЕ</span></div>
      </section>

      <section className="intro-section" id="about">
        <div className="section-kicker">НЕ НУЖНО ПОДБИРАТЬ СЛОВА</div>
        <div className="intro-grid"><h2>Тебе не нужно<br/><em>проходить через всё</em><br/>в одиночку.</h2><div className="intro-text"><p>Бывают дни, когда сложно понять даже самого себя. Мы создали АФЕЮ, чтобы у тебя было место для честного разговора — о большом и маленьком, о важном и о том, что пока трудно назвать.</p><p>Здесь можно говорить как есть. Без правильных формулировок и страха показаться непонятым.</p><Link className="text-link" href={destination}>Попробовать прямо сейчас <span>↗</span></Link></div></div>
      </section>

      <section className="photo-stories" aria-label="Атмосфера AI Psychology">
        <div className="photo-stories-heading"><div className="section-kicker">НЕБОЛЬШИЕ ПАУЗЫ ДЛЯ СЕБЯ</div><h2>Иногда ясность приходит<br/><em>в тишине.</em></h2><p>Место, чтобы выдохнуть, услышать себя и спокойно поговорить о том, что действительно важно.</p></div>
        <div className="photo-stories-grid">
          <figure className="story-photo story-photo-wide"><Image src="https://images.unsplash.com/photo-1756244834590-b1a32e94df40?auto=format&fit=crop&w=1400&q=85" alt="Тихое горное озеро на рассвете" width={1400} height={900} unoptimized/><figcaption>Найти немного тишины</figcaption></figure>
          <figure className="story-photo"><Image src="https://images.unsplash.com/photo-1779129360551-8929a1c51868?auto=format&fit=crop&w=900&q=85" alt="Человек у окна смотрит на озеро и горы" width={900} height={900} unoptimized/><figcaption>Побыть наедине с мыслями</figcaption></figure>
          <figure className="story-photo"><Image src="https://images.unsplash.com/photo-1738035249325-602e5f2bff4f?auto=format&fit=crop&w=900&q=85" alt="Двое людей спокойно беседуют за чашкой кофе" width={900} height={900} unoptimized/><figcaption>Быть услышанным</figcaption></figure>
        </div>
      </section>

      <section className="features-section" id="how">
        <div className="section-heading"><div><div className="section-kicker">ПОДДЕРЖКА, КОТОРАЯ НАЧИНАЕТСЯ С ДИАЛОГА</div><h2>От хаоса в мыслях<br/><em>к ясности внутри.</em></h2></div><p>Не обязательно знать, с чего начать. Достаточно рассказать, что происходит — дальше разберёмся вместе.</p></div>
        <div className="feature-grid">{features.map((item)=><article className="feature-card" key={item.n}><div className="feature-number">{item.n}</div><div className="feature-icon">{item.n==="01"?"◌":item.n==="02"?"⌁":"↗"}</div><h3>{item.title}</h3><p>{item.text}</p></article>)}</div>
      </section>

      <section className="topics-section" id="topics">
        <div className="topics-intro"><div className="section-kicker">ЗДЕСЬ ЕСТЬ МЕСТО РАЗНОМУ</div><h2>О чём бы ни хотелось<br/><em>поговорить.</em></h2><p>Не нужно подгонять свою историю под категории. Это лишь несколько тем, с которых можно начать.</p></div>
        <div className="topic-list">{topics.map((topic,i)=><div className="topic-row" key={topic}><span className="topic-index">0{i+1}</span><span>{topic}</span><span className="topic-arrow">↗</span></div>)}</div>
      </section>

      <section className="steps-section">
        <div className="section-kicker">ВСЁ ПРОСТО</div><h2>Три шага. <em>Один разговор.</em></h2>
        <div className="steps-grid"><div><span>01</span><h3>Открой чат</h3><p>Войди или создай аккаунт — твои разговоры будут доступны в твоём пространстве.</p></div><div><span>02</span><h3>Расскажи, что чувствуешь</h3><p>Можно начать с одной фразы, вопроса или просто с того, что накопилось.</p></div><div><span>03</span><h3>Разберёмся вместе</h3><p>Обсудим ситуацию, посмотрим на неё с разных сторон и подумаем о следующих шагах.</p></div></div>
      </section>

      <section className="quiet-banner">
        <Image src="https://images.unsplash.com/photo-1770228227994-0034e0b24e1a?auto=format&fit=crop&w=1800&q=85" alt="Спокойный момент у окна с чашкой кофе" width={1800} height={1200} unoptimized/>
        <div className="quiet-banner-shade"/>
        <div className="quiet-banner-copy"><span className="section-kicker">МОЖНО НЕ СПЕШИТЬ</span><h2>Начни с одного<br/><em>честного разговора.</em></h2></div>
      </section>

      <section className="closing-section">
        <div className="closing-orb">A</div><div className="section-kicker">ТЫ МОЖЕШЬ НАЧАТЬ СЕЙЧАС</div><h2>Давай начнём<br/><em>с того, что важно тебе.</em></h2><p>Не нужно готовиться к разговору. Просто приходи таким, какой ты есть.</p><Link className="primary-cta" href={destination}>Начать разговор <span>↗</span></Link>
      </section>

      <footer className="landing-footer"><Link className="landing-brand" href="/"><span className="brand-symbol">A</span><span className="brand-lockup"><b>АФЕЯ</b><small>APHEYA</small></span></Link><span>Пространство для разговора и саморефлексии</span><span>АФЕЯ · APHEYA © {new Date().getFullYear()}</span></footer>
      <p className="landing-disclaimer">АФЕЯ (APHEYA) — инструмент эмоциональной поддержки и саморефлексии. Он не заменяет консультацию квалифицированного психолога или медицинского специалиста.</p>
    </main>
  );
}
