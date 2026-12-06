import { useState, type MouseEvent } from 'react'
import routes from './serviceRoutes.json'
import { offerings } from './offerings'

const groups=[[0,1],[2,3],[4],[5,1]]
const packageIds=['web','telegram','crm','support']
export const services=routes
export const serviceURL=(slug:string,uk:boolean)=>`./service-${slug}${uk?'-uk':''}.html`
const select=(uk:boolean,a:string,b:string)=>uk?a:b

export function ServiceLinks({uk,onChoose}:{uk:boolean;onChoose?:()=>void}){
  const captions=uk
    ? ['Лендинги й корпоративні сайти','Заявки, сповіщення й відповіді зі ШІ','Воронки, маршрутизація та інтеграції','Домени, контент і технічні правки']
    : ['Landing pages and business websites','Enquiries, alerts and AI replies','Pipelines, routing and integrations','Domains, content and technical updates']
  return <>{routes.map((service,i)=><a className="service-menu-link" key={service.slug} href={serviceURL(service.slug,uk)} onClick={onChoose}>
    <strong>{uk?service.uk:service.en}</strong><span>{captions[i]}</span>
  </a>)}</>
}

export function Services({uk}:{uk:boolean}){
  const words=uk?offerings.uk:offerings.en
  function hover(event:MouseEvent<HTMLElement>){
    const box=event.currentTarget.getBoundingClientRect()
    event.currentTarget.style.setProperty('--highlight-x',`${(event.clientX-box.left)/box.width*100}%`)
    event.currentTarget.style.setProperty('--highlight-y',`${(event.clientY-box.top)/box.height*100}%`)
  }
  return <section id="services" tabIndex={-1} className="business-services">
    <div className="shell block-pad">
      <div className="business-intro" data-reveal>
        <h2>{select(uk,'Що можемо зробити','What we build')}</h2>
        <p>{words.intro}</p>
      </div>
      <div className="service-catalog">
        {routes.map((service,i)=><a className="service-entry" href={serviceURL(service.slug,uk)} key={service.slug} onMouseMove={hover}>
          <h3>{uk?service.uk:service.en}</h3><p>{words.items[groups[i][0]][1]}</p>
          <span>{select(uk,'Деталі послуги','Service details')}</span>
        </a>)}
      </div>
    </div>
  </section>
}

export function ServiceDetail({slug,uk}:{slug:string;uk:boolean}){
  const index=routes.findIndex(service=>service.slug===slug)
  if(index<0)return null
  const service=routes[index]
  const words=uk?offerings.uk:offerings.en
  const title=uk?service.uk:service.en
  const details=groups[index]
  return <>
    <section className="service-hero dark"><div className="shell block-pad">
      <nav aria-label={select(uk,'Навігаційний шлях','Breadcrumb')}><a href={uk?'./uk.html#services':'./#services'}>{select(uk,'Усі послуги','All services')}</a></nav>
      <h1>{title}</h1><p className="lede">{words.items[details[0]][1]}</p>
      {details.length===1&&<p className="lede muted">{words.terms}</p>}
      <a className="button" href={`${uk?'./uk.html':'./'}?service=${slug}#contacts`}>{select(uk,'Обговорити проєкт','Discuss a project')}</a>
    </div></section>
    {details.length>1&&<section className="shell block-pad" aria-labelledby="service-includes">
      <h2 id="service-includes">{select(uk,'Що включає напрям','What this service covers')}</h2>
      <div className="service-catalog">{details.map(item=><article className="service-entry" key={item}><h3>{words.items[item][0]}</h3><p>{words.items[item][1]}</p></article>)}</div>
      <p className="business-note">{words.terms}</p>
    </section>}
  </>
}

const extras=[
  ['booking','Форма бронювання','Booking form'],
  ['languages','Кілька мов','Multiple languages'],
  ['ai','Відповіді бота зі ШІ','AI bot replies'],
  ['routing','Автоматичний розподіл заявок','Automatic enquiry routing'],
]
export function ScopeBuilder({uk,onPick,initial}:{uk:boolean;onPick:(items:string)=>void;initial:string}){
  const [picked,setPicked]=useState<string[]>(()=>packageIds.includes(initial)?[initial]:[])
  const [options,setOptions]=useState<string[]>([])
  const titles=routes.filter(item=>picked.includes(item.slug)).map(item=>uk?item.uk:item.en)
  const additions=extras.filter(([id])=>options.includes(id)).map(([,ua,en])=>select(uk,ua,en))
  const summary=[...titles,...additions]
  const change=(values:string[],id:string)=>values.includes(id)?values.filter(value=>value!==id):[...values,id]
  return <section id="estimate" tabIndex={-1} className="scope-section">
    <div className="shell block-pad scope-layout">
      <div className="business-intro" data-reveal>
        <h2>{select(uk,'Складіть свій проєкт','Build your project scope')}</h2>
        <p>{select(uk,'Оберіть послуги й потрібні функції. Перенесіть вибір у бриф для індивідуальної оцінки.','Select services and features, then add your selection to the brief for an individual estimate.')}</p>
        <fieldset className="project-chips scope-chips"><legend>{select(uk,'Послуги','Services')}</legend>
          {routes.map(item=><label key={item.slug}><input type="checkbox" checked={picked.includes(item.slug)} onChange={()=>setPicked(change(picked,item.slug))}/><span>{uk?item.uk:item.en}</span></label>)}
        </fieldset>
        <fieldset className="project-chips scope-chips"><legend>{select(uk,'Додаткові функції','Optional features')}</legend>
          {extras.map(([id,ua,en])=><label key={id}><input type="checkbox" checked={options.includes(id)} onChange={()=>setOptions(change(options,id))}/><span>{select(uk,ua,en)}</span></label>)}
        </fieldset>
      </div>
      <aside className="scope-summary" aria-labelledby="scope-summary-title">
        <h3 id="scope-summary-title">{select(uk,'Склад проєкту','Project scope')}</h3>
        <div aria-live="polite">{summary.length>0?<ul>{summary.map(item=><li key={item}>{item}</li>)}</ul>:<p>{select(uk,'Оберіть потрібні послуги.','Choose the services you need.')}</p>}</div>
        {picked.length>0&&<a className="button business-cta" href="#contacts" onClick={()=>onPick(summary.join('; '))}>{select(uk,'Перенести в бриф','Add to brief')}</a>}
      </aside>
    </div>
  </section>
}

export function SupportInfo({uk}:{uk:boolean}){
  const copy=uk?[
    ['Від чого залежить вартість?', 'Від типу сайту, кількості сторінок, потрібних інтеграцій і супроводу. Опишіть завдання у брифі, щоб можна було оцінити його окремо.'],
    ['Чи можна підключити мою CRM?', 'Перевіримо, чи ваша система підтримує потрібні інтеграції. Сайт і Telegram-бот можуть працювати з CRM, яку вже використовує команда.'],
    ['Хто оплачує домен і сторонні сервіси?', offerings.uk.terms],
    ['Чи допомагаєте після запуску?', 'Так. Супровід може охоплювати технічні виправлення, оновлення контенту й контроль працездатності. Нові функції погоджуємо окремо.'],
  ]:[
    ['What affects the cost?', 'Website type, page count, integrations and ongoing support affect the scope. Describe your project in the brief so it can be estimated individually.'],
    ['Can you connect my current CRM?', 'We can review whether your CRM supports the required integrations. A website or Telegram bot can connect to the CRM your team already uses.'],
    ['What is paid for separately?', offerings.en.terms],
    ['Do you provide support after launch?', 'Yes. Support can cover technical fixes, content updates and uptime checks. New features have a separate scope.'],
  ]
  return <>
    <section className="business-stack"><div className="shell block-pad">
      <div className="business-intro" data-reveal><h2>{select(uk,'Технології під задачу','Technology by purpose')}</h2></div>
      <dl>{[
        ['React · TypeScript',select(uk,'Вебінтерфейси','Web interfaces')],
        ['Telegram Bot API',select(uk,'Боти та сповіщення','Bots and notifications')],
        [select(uk,'API вашої CRM','Your CRM’s API'),select(uk,'Передача заявок та автоматизація','Enquiry routing and automation')],
      ].map(([title,body])=><div key={title}><dt>{title}</dt><dd>{body}</dd></div>)}</dl>
    </div></section>
    <section id="faq" className="shell block-pad business-faq">
      <div data-reveal><h2>{select(uk,'Часті запитання','Frequently asked questions')}</h2></div>
      <div>{copy.map(([question,answer])=><details key={question}><summary>{question}</summary><p>{answer}</p></details>)}</div>
    </section>
  </>
}
