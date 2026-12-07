import { useState, type MouseEvent } from 'react'

export default function Story({uk,onPick}:{uk:boolean;onPick:(goal:string)=>void}) {
  const [step,setStep]=useState(0)
  const [chapter,setChapter]=useState(()=>location.hash==='#chapter-3'?2:location.hash==='#chapter-2'?1:0)
  function switchChapter(event:MouseEvent<HTMLAnchorElement>,index:number){
    if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return
    const story=event.currentTarget.closest('.story')
    if(!story || getComputedStyle(story).getPropertyValue('--inline-demo').trim()!=='1')return
    event.preventDefault()
    setChapter(index)
    requestAnimationFrame(()=>document.getElementById('chapter-'+(index+1))?.focus({preventScroll:true}))
  }
  const t=uk ? {
    labels:['Сайт','Telegram','CRM'], headline:'Одна заявка. Три системи.',
    titles:['Людина залишає заявку','Команда бачить повідомлення','Є відповідальний і наступний крок'],
    detail:['Форма збирає потрібні дані, щоб команді було з чого почати розмову.','Бот передає запит у Telegram разом із контактами та деталями.','CRM зберігає звернення, призначає завдання й допомагає відстежити результат.'],
    sample:'Приклад заявки', item:'Сайт для фотостудії', request:'Хочу сайт із формою бронювання.', name:'Олена · Фотостудія',
    send:'Створити тестову заявку', forward:'Передати в CRM', awaiting:'Попередній перегляд', received:'Нова тестова заявка',
    owner:'Відповідальний', task:'Наступна дія', manager:'Менеджер', followup:'Уточнити вимоги',
    next:'Подивитися в Telegram', done:'Додати сценарій до брифу',
    goal:'Поєднати форму сайту, Telegram і CRM, щоб заявки одразу отримували відповідального.',
  } : {
    labels:['Website','Telegram','CRM'], headline:'One enquiry. Three systems.',
    titles:['A customer makes an enquiry','The team gets a notification','An owner gets a next step'],
    detail:['The website form captures the details the team needs to start a conversation.','A bot sends the enquiry, contact details and context to Telegram.','CRM stores the enquiry, assigns a task and helps the team track the outcome.'],
    sample:'Sample enquiry', item:'Website for a photo studio', request:'I need a website with a booking form.', name:'Olena · Photo studio',
    send:'Create a test enquiry', forward:'Send to CRM', awaiting:'Preview', received:'New test enquiry',
    owner:'Owner', task:'Next action', manager:'Account manager', followup:'Clarify requirements',
    next:'See it in Telegram', done:'Add workflow to brief',
    goal:'Connect a website form, Telegram and CRM so each enquiry gets an owner.',
  }
  return <section id="demo" tabIndex={-1} className="story" data-step={step} data-chapter={chapter}>
    <header className="story-heading shell" data-reveal>
      <div><p className="eyebrow">{uk?'Інтерактивне демо':'Interactive demo'}</p><h2>{t.headline}</h2></div>
      <nav className="story-links" aria-label={uk?'Етапи демо':'Demo chapters'}>
        {t.labels.map((label,i)=><a key={label} href={`#chapter-${i+1}`} onClick={event=>switchChapter(event,i)}>{label}</a>)}
      </nav>
    </header>

    <div className="story-body shell">
    <div className="story-chapters">
    <section id="chapter-1" tabIndex={-1} className="story-chapter story-web">
      <div className="shell story-grid">
        <div className="chapter-copy" data-reveal>
          <p className="eyebrow">{t.labels[0]}</p><h3>{t.titles[0]}</h3><p>{t.detail[0]}</p>
          <a href="#chapter-2" className="button story-web-action" onClick={event=>{switchChapter(event,1);setStep(1)}}>{step===0?t.send:t.next}</a>
        </div>
        <div className="chapter-visual web-visual">
          <div className="web-orbit" aria-hidden="true"><i/><i/><i/></div>
          <div className="web-window">
            <div className="window-bar"><i/><i/><i/><span>UCAN</span></div>
            <div className="window-body">
              <p>{t.sample}</p><strong>{t.item}</strong>
              <span data-enquiry>{t.name}</span><span>{t.request}</span>
              <a className="button" href="#chapter-2" onClick={event=>{switchChapter(event,1);setStep(1)}}>{step===0?t.send:t.next}</a>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section id="chapter-2" tabIndex={-1} className="story-chapter story-bot">
      <div className="shell story-grid">
        <div className="chapter-copy" data-reveal>
          <p className="eyebrow">{t.labels[1]}</p><h3>{t.titles[1]}</h3><p>{t.detail[1]}</p>
          <a className="button" href="#chapter-3" onClick={event=>{switchChapter(event,2);setStep(step===0?0:2)}}>{step>0?t.forward:uk?'Переглянути приклад у CRM':'See the CRM preview'}</a>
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

    <section id="chapter-3" tabIndex={-1} className="story-chapter story-crm">
      <div className="shell story-grid">
        <div className="chapter-copy" data-reveal>
          <p className="eyebrow">{t.labels[2]}</p><h3>{t.titles[2]}</h3><p>{t.detail[2]}</p>
          <a className="button" href="#contacts" onClick={()=>onPick(t.goal)}>{t.done}</a>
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
    </div>
    <div className="story-workflow" aria-hidden="true" data-active="0">
      <div className="workflow-interface">
        {[
          [t.labels[0],t.sample,t.item,t.request],
          [t.labels[1],step>0?t.received:t.awaiting,t.name,t.request],
          [t.labels[2],step===2?t.received:t.awaiting,t.manager,t.followup],
        ].map(([label,status,title,detail],index)=><div className="workflow-panel" key={label} data-node={index}>
          <div className="bento-bar">{label}<span>UCAN</span></div>
          <span>{status}</span><strong>{title}</strong><p>{detail}</p>
        </div>)}
      </div>
      <div className="workflow-track">
        <svg viewBox="0 0 600 100" focusable="false">
          <path className="workflow-track-base" d="M48 56 C168 56 189 20 300 20 S444 56 552 56"/>
          <path pathLength="100" className="workflow-track-fill" d="M48 56 C168 56 189 20 300 20 S444 56 552 56"/>
          <circle className="workflow-signal" cx="48" cy="56" r="7"/>
        </svg>
        <div>{t.labels.map(label=><span key={label}>{label}</span>)}</div>
      </div>
    </div>
    </div>
  </section>
}
