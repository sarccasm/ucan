import { useState } from 'react'

export default function Story({uk,onPick}:{uk:boolean;onPick:(goal:string)=>void}) {
  const [step,setStep]=useState(0)
  const t=uk ? {
    labels:['Сайт','Telegram','CRM'], headline:'Одна заявка. Три системи.',
    titles:['Людина залишає заявку','Команда бачить повідомлення','Є відповідальний і наступний крок'],
    detail:['Форма збирає потрібні дані, щоб команді було з чого почати розмову.','Бот передає запит у Telegram разом із контактами та деталями.','CRM зберігає звернення, призначає завдання й допомагає відстежити результат.'],
    sample:'Приклад заявки', item:'Сайт для фотостудії', request:'Хочу сайт із формою бронювання.', name:'Олена · Фотостудія',
    send:'Створити тестову заявку', forward:'Передати в CRM', awaiting:'Попередній перегляд', received:'Нова тестова заявка',
    owner:'Відповідальний', task:'Наступна дія', manager:'Менеджер', followup:'Уточнити вимоги',
    next:'Подивитися в Telegram', done:'Додати сценарій до брифу', again:'Пройти ще раз',
    goal:'Поєднати форму сайту, Telegram і CRM, щоб заявки одразу отримували відповідального.',
  } : {
    labels:['Website','Telegram','CRM'], headline:'One enquiry. Three systems.',
    titles:['A customer makes an enquiry','The team gets a notification','An owner gets a next step'],
    detail:['The website form captures the details the team needs to start a conversation.','A bot sends the enquiry, contact details and context to Telegram.','CRM stores the enquiry, assigns a task and helps the team track the outcome.'],
    sample:'Sample enquiry', item:'Website for a photo studio', request:'I need a website with a booking form.', name:'Olena · Photo studio',
    send:'Create a test enquiry', forward:'Send to CRM', awaiting:'Preview', received:'New test enquiry',
    owner:'Owner', task:'Next action', manager:'Account manager', followup:'Clarify requirements',
    next:'See it in Telegram', done:'Add workflow to brief', again:'Start again',
    goal:'Connect a website form, Telegram and CRM so each enquiry gets an owner.',
  }
  return <section id="demo" tabIndex={-1} className="story" data-step={step}>
    <div className="journey-flow" aria-hidden="true">
      <i className="journey-route"/><i className="journey-route"/>
      <div className="journey-packet"><i/>{t.name}</div>
    </div>
    <header className="story-heading shell" data-reveal>
      <h2>{t.headline}</h2>
      <nav className="story-links" aria-label={uk?'Етапи демо':'Demo chapters'}>
        {t.labels.map((label,i)=><a key={label} href={`#chapter-${i+1}`}>{label}</a>)}
      </nav>
    </header>

    <section id="chapter-1" className="story-chapter story-web">
      <div className="shell story-grid">
        <div className="chapter-copy" data-reveal>
          <p className="eyebrow">{t.labels[0]}</p><h3>{t.titles[0]}</h3><p>{t.detail[0]}</p>
          <a href="#chapter-2" className="button" onClick={()=>setStep(1)}>{step===0?t.send:t.next}</a>
        </div>
        <div className="chapter-visual web-visual">
          <div className="web-orbit" aria-hidden="true"><i/><i/><i/></div>
          <div className="web-window">
            <div className="window-bar"><i/><i/><i/><span>UCAN</span></div>
            <div className="window-body">
              <p>{t.sample}</p><strong>{t.item}</strong>
              <span data-enquiry>{t.name}</span><span>{t.request}</span>
              <a className="button" href="#chapter-2" onClick={()=>setStep(1)}>{t.send}</a>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section id="chapter-2" className="story-chapter story-bot">
      <div className="shell story-grid">
        <div className="chapter-copy" data-reveal>
          <p className="eyebrow">{t.labels[1]}</p><h3>{t.titles[1]}</h3><p>{t.detail[1]}</p>
          <a className="button" href="#chapter-3" onClick={()=>setStep(step===0?0:2)}>{step>0?t.forward:t.labels[2]}</a>
        </div>
        <div className="chapter-visual bot-visual">
          <div className="bot-rings" aria-hidden="true"><i/><i/><i/></div>
          <div className="bot-phone">
            <div className="phone-top">Telegram</div>
            <div className="bot-message" aria-live="polite">
              <p>{step>0?t.received:t.awaiting}</p>
              <strong data-enquiry>{t.name}</strong><span>{t.request}</span>
            </div>
            <div className="phone-track" aria-hidden="true"><i/><i/><i/></div>
          </div>
        </div>
      </div>
    </section>

    <section id="chapter-3" className="story-chapter story-crm">
      <div className="shell story-grid">
        <div className="chapter-copy" data-reveal>
          <p className="eyebrow">{t.labels[2]}</p><h3>{t.titles[2]}</h3><p>{t.detail[2]}</p>
          <a className="button" href="#contacts" onClick={()=>onPick(t.goal)}>{t.done}</a>
          <a className="chapter-restart" href="#chapter-1" onClick={()=>setStep(0)}>{t.again}</a>
        </div>
        <div className="chapter-visual crm-visual">
          <div className="crm-grid" aria-hidden="true"/>
          <div className="crm-window">
            <div className="crm-bar"><span>CRM</span><span aria-live="polite">{step===2?t.received:t.awaiting}</span></div>
            <strong data-enquiry>{t.item}</strong>
            <dl><div><dt>{t.owner}</dt><dd>{t.manager}</dd></div><div><dt>{t.task}</dt><dd>{t.followup}</dd></div></dl>
          </div>
        </div>
      </div>
    </section>
  </section>
}
