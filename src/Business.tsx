import { useState, type MouseEvent } from 'react'
import routes from './serviceRoutes.json'
import { offerings } from './offerings'
import ServicePreview from './ServicePreview'
import { money, startingPrice, startingPrices } from './commercial'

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
      <div className="service-bento">
        {[...routes.slice(0,3).map((service,i)=>({
          kind:service.slug, slug:service.slug, title:i===2?'CRM':uk?service.uk:service.en, copy:words.items[groups[i][0]][1],
        })),{
          kind:'automation',slug:'crm',title:select(uk,'Автоматизація','Automation'),
          copy:select(uk,'Комплексне впровадження CRM з автоматизацією. Заявки потрапляють до відповідальних, а система створює завдання й нагадування.','Full CRM rollout with automation. Route enquiries to owners and create tasks and reminders automatically.'),
        }].map(({kind,slug,title,copy})=><article className="service-entry bento-tile" key={kind} onMouseMove={hover}>
          <ServicePreview kind={kind} uk={uk}/>
          <div className="bento-copy"><h3>{title}</h3><strong className="commercial-price">{startingPrice(kind as keyof typeof startingPrices,uk)}</strong><p>{copy}</p>
          <a href={serviceURL(slug,uk)+(kind==='automation'?'#crm-automation':'')} aria-label={select(uk,`Деталі послуги «${title}»`,`${title} service details`)}>{select(uk,'Деталі послуги','Service details')}</a></div>
        </article>)}
        <div className="bento-support-row"><a className="bento-support" href={serviceURL('support',uk)}>{uk?routes[3].uk:routes[3].en}</a> <span>{startingPrice('support',uk)}</span></div>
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
  const rates = [
    [[3000,'Стандартний сайт','Standard website'],[600,'Домен .cv.ua на перший рік','.cv.ua domain for the first year']],
    [[5000,'Бот для отримання заявок із сайту','Website enquiry bot'],[10000,'Бот зі ШІ','AI-powered bot']],
    [[5000,'Базове налаштування CRM','Basic CRM setup'],[3000,'Інтеграція сайту з CRM','Website-to-CRM integration'],[5000,'Інтеграція Telegram-бота з CRM','Telegram bot-to-CRM integration'],[15000,'Комплексне впровадження з автоматизацією','Full rollout with automation']],
    [[1299,'Супровід сайту за місяць','Monthly website support'],[799,'Супровід звичайного Telegram-бота за місяць','Monthly standard bot support'],[1499,'Супровід бота зі ШІ за місяць','Monthly AI bot support'],[1499,'Супровід CRM за місяць','Monthly CRM support']],
  ][index] as [number,string,string][]
  const detailIntro=[
    select(uk,'Погоджуємо структуру й потрібні функції, створюємо адаптивний сайт і допомагаємо з запуском. Форму заявки можна під’єднати до Telegram або CRM.','We agree the structure and features, build a responsive site and help you launch. Your enquiry form can connect to Telegram or your CRM.'),
    select(uk,'Бот передає заявки до робочого чату. Якщо потрібно, він уточнює деталі, відповідає за вашими матеріалами або створює запис у CRM.','The bot sends enquiries to your team chat. It can also collect more details, answer from your approved materials or create a CRM record.'),
    words.items[4][1],
    select(uk,'Допомагаємо запустити сайт і підтримувати його в роботі. Погоджені правки в перші 14 днів після запуску включені.','We help launch your website and keep it running. Revisions within the agreed scope are included for the first 14 days after launch.'),
  ][index]
  return <>
    <section className="service-hero dark"><div className="shell block-pad">
      <nav aria-label={select(uk,'Навігаційний шлях','Breadcrumb')}><a href={uk?'./uk.html#services':'./#services'}>{select(uk,'Усі послуги','All services')}</a></nav>
      <h1>{title}</h1><p className="lede">{detailIntro}</p>
      <a className="button" href={`${uk?'./uk.html':'./'}?service=${slug}#contacts`}>{select(uk,'Обговорити проєкт','Discuss a project')}</a>
    </div></section>
    <section className="shell block-pad" aria-labelledby="service-includes" id={index===2?'crm-automation':undefined}>
      <h2 id="service-includes">{select(uk,'Що включає напрям','What this service covers')}</h2>
      {details.length>1&&<div className="service-catalog">{details.map(item=><article className="service-entry" key={item}><h3>{words.items[item][0]}</h3><p>{words.items[item][1]}</p></article>)}</div>}
      <dl className="service-rates">{rates.map(([amount,ua,en],rateIndex)=><div key={ua}><dt>{select(uk,ua,en)}</dt><dd>
        {(index===2||index===1&&rateIndex===1||index===3&&rateIndex===3)&&select(uk,'Від ','From ')}{money(amount,uk)}
      </dd></div>)}</dl>
      <p className="business-note">{words.terms}</p>
    </section>
  </>
}

const extras=[
  ['booking','Форма бронювання','Booking form'],
  ['languages','Кілька мов','Multiple languages'],
  ['ai','Відповіді бота зі ШІ','AI bot replies'],
  ['routing','Автоматичний розподіл заявок','Automatic enquiry routing'],
]
export function ScopeBuilder({uk,onPick,initial}:{uk:boolean;onPick:(items:string,slugs:string[])=>void;initial:string}){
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
        <div className="scope-breakdown" aria-live="polite">
          {summary.length===0&&<p>{select(uk,'Оберіть потрібні послуги.','Choose the services you need.')}</p>}
          {[[select(uk,'Послуги','Services'),titles],[select(uk,'Функції','Features'),additions]].map(([label,items])=>Array.isArray(items)&&items.length>0&&
            <div key={String(label)}><h4>{label}</h4><ul>{items.map(item=><li key={item}>{item}</li>)}</ul></div>)}
        </div>
        {picked.length>0&&<a className="button business-cta" href="#contacts" onClick={()=>onPick(summary.join('; '),picked)}>{select(uk,'Перенести в бриф','Add to brief')}</a>}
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

export function SelectedWork({uk}:{uk:boolean}){
  const [preview,setPreview]=useState<'desktop'|'mobile'>('desktop')
  return <section id="portfolio" className="selected-work dark" aria-labelledby="selected-work-title">
    <div className="shell block-pad">
      <div className="business-intro" data-reveal><h2 id="selected-work-title">{select(uk,'Вибрані проєкти','Selected work')}</h2></div>
      <article className="work-case">
        <a className="work-preview work-live-preview" href="https://watchstoreservice.cv.ua/" aria-label={select(uk,'Відкрити сайт Watch Store Service','Visit the Watch Store Service website')}>
          <div className="work-mockup" aria-hidden="true">
            <div className="bento-bar">Watch Store Service <span>● ● ●</span></div>
            <strong>{select(uk,'Ремонт годинників у Чернівцях','Watch repairs in Chernivtsi')}</strong>
            <span>{select(uk,'Послуги · Каталог · Запис','Services · Catalogue · Booking')}</span>
          </div>
        </a>
        <div className="work-details">
          <h3>Watch Store Service</h3>
          <p>{select(uk,'Сайт годинникової майстерні в Чернівцях. Відвідувач може переглянути послуги й ціни, підібрати модель годинника або перейти до запису на ремонт.','A website for a watch repair workshop in Chernivtsi. Visitors can check services and prices, browse watch models or go to the repair enquiry form.')}</p>
          <details><summary>{select(uk,'Деталі проєкту','Project details')}</summary>
            <p>{select(uk,'На одній сторінці зібрали прайс, каталог із фільтрами, контакти майстерні й форму заявки на ремонт.','The site brings together a service price list, a filterable watch catalogue, workshop contacts and a repair enquiry form.')}</p>
          </details>
          <a href="https://watchstoreservice.cv.ua/">{select(uk,'Відкрити сайт проєкту','Visit the live website')}</a>
        </div>
      </article>
      <article className="work-case">
        <div className="work-preview">
          <div className="work-devices" role="group" aria-label={select(uk,'Розмір прев’ю','Preview size')}>
            <button type="button" aria-pressed={preview==='desktop'} onClick={()=>setPreview('desktop')}>{select(uk,'Комп’ютер','Desktop')}</button>
            <button type="button" aria-pressed={preview==='mobile'} onClick={()=>setPreview('mobile')}>{select(uk,'Телефон','Mobile')}</button>
          </div>
          <div className="work-mockup" data-device={preview} aria-hidden="true">
            <div className="bento-bar">UCAN <span>{preview==='mobile'?'⋯':'● ● ●'}</span></div>
            <strong>{select(uk,'На рівень вище','Build your next level')}</strong>
            <span>{select(uk,'Сайт · Telegram · CRM','Website · Telegram · CRM')}</span>
          </div>
        </div>
        <div className="work-details">
          <h3>{select(uk,'UCAN · власний сайт','UCAN · agency website')}</h3>
          <p>{select(uk,'Ми зробили цей сайт, щоб показати, як бізнес може опрацьовувати заявки через сайт, Telegram і CRM.','We built this website to show how a business can handle enquiries across a website, Telegram and CRM.')}</p>
          <details><summary>{select(uk,'Деталі проєкту','Project details')}</summary>
            <p>{select(uk,'Відвідувач може пройти шлях тестової заявки, обрати послуги та перенести цей вибір у двомовний бриф. Для телефону адаптували меню й кожен етап демо.','Visitors can follow a sample enquiry, select services and carry that selection into a bilingual brief. The mobile layout adapts the menu and each stage of the demo.')}</p>
          </details>
          <a href="#demo">{select(uk,'Перейти до сценарію заявки','Explore the enquiry workflow')}</a>
        </div>
      </article>
    </div>
  </section>
}
