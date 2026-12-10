import { basePrice, launchEstimate, plans } from './Plans'
import { useRef, useState, type MouseEvent } from 'react'
import routes from './serviceRoutes.json'
import { offerings } from './offerings'
import ServicePreview from './ServicePreview'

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
          kind:service.slug, slug:service.slug, title:i===2?'CRM':uk?service.uk:service.en, copy:i===1?select(uk,'Робимо Telegram-ботів для заявок і ботів зі ШІ. ШІ-бот відповідає на типові запитання за вашими матеріалами, уточнює потребу й передає звернення команді.','We build Telegram bots for enquiries and AI-powered bots. An AI bot answers common questions from your materials, asks follow-up questions and passes the enquiry to your team.'):words.items[groups[i][0]][1],
        })),{
          kind:'automation',slug:'crm',title:select(uk,'Автоматизація','Automation'),
          copy:select(uk,'Комплексне впровадження CRM з автоматизацією. Заявки потрапляють до відповідальних, а система створює завдання й нагадування.','Full CRM rollout with automation. Route enquiries to owners and create tasks and reminders automatically.'),
        }].map(({kind,slug,title,copy})=><article className="service-entry bento-tile" key={kind} onMouseMove={hover}>
          <ServicePreview kind={kind} uk={uk}/>
          <div className="bento-copy"><h3>{title}</h3><p>{copy}</p>
          <a href={serviceURL(slug,uk)+(kind==='automation'?'#crm-automation':'')} aria-label={select(uk,`Деталі послуги «${title}»`,`${title} service details`)}>{select(uk,'Деталі послуги','Service details')}</a></div>
        </article>)}
        <div className="bento-support-row"><a className="bento-support" href={serviceURL('support',uk)}>{uk?routes[3].uk:routes[3].en}</a></div>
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
  const detailIntro=[
    select(uk,'Погоджуємо структуру й потрібні функції, створюємо адаптивний сайт і допомагаємо з запуском. Форму заявки можна під’єднати до Telegram або CRM.','We agree the structure and features, build a responsive site and help you launch. Your enquiry form can connect to Telegram or your CRM.'),
    select(uk,'Розробляємо Telegram-ботів для приймання заявок і ШІ-ботів для спілкування з клієнтами. Бот зі ШІ може відповідати за вашими матеріалами, уточнювати деталі й передавати діалог команді. За потреби підключаємо CRM.','We build Telegram bots for enquiries and AI-powered bots for customer conversations. An AI bot can answer from your approved materials, collect details and hand the conversation to your team. We can also connect it to your CRM.'),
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
      {index===2&&<p>{select(uk,'Автоматизуємо розподіл заявок за вашими правилами. CRM призначає відповідального, створює завдання й нагадує про наступний крок.','We automate enquiry routing using your rules. The CRM assigns an owner, creates tasks and reminds the team of the next step.')}</p>}
      <p className="business-note">{words.terms}</p>
    </section>
  </>
}

const extras=[
  ['booking','Форма бронювання','Booking form'],
  ['languages','Кілька мов','Multiple languages'],
  ['ai','Відповіді бота зі ШІ','AI bot replies'],
  ['routing','Автоматичний розподіл заявок','Automatic enquiry routing'],
  ['sheets','Google Таблиці','Google Sheets'],
  ['alerts','Сповіщення команді','Team notifications'],
]
const scopePresets=[
  {id:'booking',ua:'Онлайн-запис',en:'Online booking',services:['web','telegram'],features:['booking','alerts']},
  {id:'sales',ua:'Заявки у CRM',en:'Enquiries in CRM',services:['web','crm'],features:['routing']},
  {id:'assistant',ua:'Telegram-бот зі ШІ',en:'AI Telegram bot',services:['telegram'],features:['ai']},
]

function ScopeRoute({uk,picked,options}:{uk:boolean;picked:string[];options:string[]}){
  const website=picked.includes('web')
  const telegram=picked.includes('telegram')
  const crm=picked.includes('crm')
  const stages=[
    website&&[select(uk,'Сайт','Website'),options.includes('booking')?select(uk,'Запис клієнта','Customer booking'):select(uk,'Форма заявки','Enquiry form')],
    telegram&&['Telegram',options.includes('ai')?select(uk,'ШІ-відповіді','AI replies'):select(uk,'Бот для заявок','Enquiry bot')],
    crm&&['CRM',options.includes('routing')?select(uk,'Призначення відповідального','Assign an owner'):select(uk,'Картка клієнта','Customer record')],
    options.includes('sheets')&&[select(uk,'Google Таблиці','Google Sheets'),select(uk,'Запис звернення','Enquiry record')],
    options.includes('alerts')&&[select(uk,'Робочий чат','Team chat'),select(uk,'Сповіщення команді','Team notification')],
  ].filter((stage):stage is string[]=>Boolean(stage))
  if(!stages.length)return null
  return <div className="scope-route">
    <h4>{select(uk,'Приклад маршруту заявки','Example enquiry flow')}</h4>
    <ol>{stages.map(([title,detail])=><li key={title}><strong>{title}</strong><span>{detail}</span></li>)}</ol>
  </div>
}

export function ScopeBuilder({uk,onPick,initial}:{uk:boolean;onPick:(items:string,slugs:string[])=>void;initial:string}){
  const [picked,setPicked]=useState<string[]>(()=>packageIds.includes(initial)?[initial]:[])
  const [options,setOptions]=useState<string[]>([])
  const titles=routes.filter(item=>picked.includes(item.slug)).map(item=>uk?item.uk:item.en)
  const additions=extras.filter(([id])=>options.includes(id)).map(([,ua,en])=>select(uk,ua,en))
  const summary=[...titles,...additions]
  const recommendation=plans.find(plan=>plan.slugs.length===picked.length
    && plan.slugs.every(slug=>picked.includes(slug))
    && plan.features.length===options.length
    && plan.features.every(feature=>options.includes(feature)))
  const change=(values:string[],id:string)=>values.includes(id)?values.filter(value=>value!==id):[...values,id]
  return <section id="estimate" tabIndex={-1} className="scope-section">
    <div className="shell block-pad scope-layout">
      <div className="business-intro" data-reveal>
        <h2>{select(uk,'Складіть свій проєкт','Build your project scope')}</h2>
        <p>{select(uk,'Оберіть послуги й потрібні функції. Перенесіть вибір у бриф для індивідуальної оцінки.','Select services and features, then add your selection to the brief for an individual estimate.')}</p>
        <div className="scope-presets" role="group" aria-label={select(uk,'Готові сценарії','Project presets')}>
          {scopePresets.map(preset=><button key={preset.id} type="button"
            aria-pressed={preset.services.length===picked.length&&preset.features.length===options.length
              &&preset.services.every(service=>picked.includes(service))&&preset.features.every(feature=>options.includes(feature))}
            onClick={()=>{setPicked(preset.services);setOptions(preset.features)}}>{uk?preset.ua:preset.en}</button>)}
        </div>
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
          <ScopeRoute uk={uk} picked={picked} options={options}/>
          {summary.length>0&&<div>
            <h4>{select(uk,'Рекомендований варіант','Recommended option')}</h4>
            <p>{recommendation?`${recommendation.name} · ${recommendation.minimum===null?select(uk,'Індивідуальна оцінка','Custom quote'):basePrice(recommendation.minimum,uk)}`:select(uk,'Індивідуальна оцінка','Custom quote')}</p>
            <p>{recommendation?.name==='START'?launchEstimate(uk):select(uk,'Термін і додаткові витрати уточнимо після оцінки.','We confirm timing and any extra costs after scoping.')}</p>
          </div>}
          {summary.length===0&&<p>{select(uk,'Оберіть потрібні послуги.','Choose the services you need.')}</p>}
          {[[select(uk,'Послуги','Services'),titles],[select(uk,'Функції','Features'),additions]].map(([label,items])=>Array.isArray(items)&&items.length>0&&
            <div key={String(label)}><h4>{label}</h4><ul>{items.map(item=><li key={item}>{item}</li>)}</ul></div>)}
        </div>
        {picked.length>0&&<a className="button business-cta" href="#contacts" onClick={()=>onPick(summary.join('; '),picked)}>{select(uk,'Додати цю збірку до заявки','Add this build to the enquiry')}</a>}
      </aside>
    </div>
  </section>
}

export function SystemComparison({uk}:{uk:boolean}){
  const manual=uk
    ? [
        'Заявки падають у різні місця: форма сайту, особисті чати, пошта чи дзвінки.',
        'Клієнт чекає годинами, поки хтось із команди помітить нове звернення.',
        'Контакти й деталі переносяться вручну в таблицю або губляться в листуванні.',
        'Немає призначеного відповідального й нагадування про наступний контакт.',
      ]
    : [
        'Enquiries land across separate places: website forms, DMs, email and phone calls.',
        'Customers wait hours until someone on the team spots the new message.',
        'Contacts and notes are copied manually into spreadsheets or lost in chat threads.',
        'No clear owner or scheduled reminder for the next follow-up step.',
      ]
  const connected=uk
    ? [
        'Сайт збирає чистий контакт і запит, а ШІ-бот за потреби відповідає на типові питання.',
        'Команда бачить структуроване сповіщення в робочому чаті Telegram.',
        'Заявка автоматично стає карткою в CRM без ручного копіювання даних.',
        'Одразу є відповідальний, наступна задача та прозора історія кожного клієнта.',
      ]
    : [
        'Your website captures clean intent and contact info, while an AI bot can answer FAQs.',
        'Your team gets a structured alert in their Telegram workspace chat.',
        'The enquiry automatically becomes a CRM record without manual copy-pasting.',
        'Every lead gets an assigned owner, a next action and a clear activity trail.',
      ]
  return <section className="comparison-section" aria-labelledby="comparison-title">
    <div className="shell block-pad">
      <div className="business-intro" data-reveal>
        <p className="eyebrow">{select(uk,'Чому це важливо','Why systems matter')}</p>
        <h2 id="comparison-title">{select(uk,'Коли інструменти працюють разом','When your tools work as one')}</h2>
        <p>{select(uk,'Різниця між окремим сайтом і зв’язаною системою — у швидкості реакції команди та кількості збережених заявок.','The difference between a standalone site and a connected workflow is how fast your team responds and how few leads slip away.')}</p>
      </div>
      <div className="comparison-grid">
        <article className="compare-card compare-manual">
          <div className="compare-head">
            <span className="compare-tag">{select(uk,'Типова ситуація','Disconnected tools')}</span>
            <h3>{select(uk,'Ручне опрацювання заявок','Manual enquiry handling')}</h3>
          </div>
          <ul>
            {manual.map(item=><li key={item}><span aria-hidden="true">✕</span><span>{item}</span></li>)}
          </ul>
        </article>
        <article className="compare-card compare-connected">
          <div className="compare-head">
            <span className="compare-tag">{select(uk,'Підхід UCAN','UCAN system')}</span>
            <h3>{select(uk,'Єдина зв’язка Сайт → Бот → CRM','Connected Website → Bot → CRM')}</h3>
          </div>
          <ul>
            {connected.map(item=><li key={item}><span aria-hidden="true">✓</span><span>{item}</span></li>)}
          </ul>
        </article>
      </div>
    </div>
  </section>
}

export function SupportInfo({uk}:{uk:boolean}){
  const pillars=uk
    ? [
        {
          badge:'01 · Веб',
          title:'Сайти та вебінтерфейси',
          body:'Швидкі адаптивні сайти, лендинги й каталоги з фільтрами, зручні з телефону та комп’ютера.',
          tags:['React','TypeScript','Tailwind CSS','UA / EN мови','Форми запису'],
        },
        {
          badge:'02 · Месенджери й ШІ',
          title:'Telegram-боти та ШІ-відповіді',
          body:'Миттєві сповіщення в чат команди, боти для прийому заявок та ШІ-помічники за вашими матеріалами.',
          tags:['Telegram Bot API','Сповіщення в чаті','ШІ-відповіді (LLM)','Кваліфікація запиту'],
        },
        {
          badge:'03 · Облік клієнтів',
          title:'CRM, воронки й маршрутизація',
          body:'Передача лідів у CRM або робочі таблиці команди, автоматичний розподіл і контроль наступних дій.',
          tags:['API вашої CRM','Webhooks','Воронки й задачі','Google Sheets / Notion'],
        },
        {
          badge:'04 · Надійність',
          title:'Запуск, домен і супровід',
          body:'Допомагаємо підключити домен, опублікувати проєкт і підтримувати його в робочому стані після старту.',
          tags:['Домен (.cv.ua та ін.)','SSL і публікація','14 днів правок','Оновлення контенту'],
        },
      ]
    : [
        {
          badge:'01 · Web',
          title:'Websites & interfaces',
          body:'Fast responsive websites, landing pages and filterable catalogues built for mobile and desktop.',
          tags:['React','TypeScript','Tailwind CSS','UA / EN locales','Intake forms'],
        },
        {
          badge:'02 · Messaging & AI',
          title:'Telegram bots & AI replies',
          body:'Instant team chat alerts, structured intake bots and AI assistants trained on your approved materials.',
          tags:['Telegram Bot API','Team chat alerts','AI replies (LLM)','Lead qualification'],
        },
        {
          badge:'03 · Pipeline',
          title:'CRM, routing & workspaces',
          body:'Automatic lead creation in your CRM or structured team sheets with owner assignment and follow-up tasks.',
          tags:['Your CRM REST API','Webhooks','Pipelines & tasks','Google Sheets / Notion'],
        },
        {
          badge:'04 · Continuity',
          title:'Launch, domain & care',
          body:'Hands-on domain connection, production deployment and ongoing updates after launch.',
          tags:['Domain setup','SSL & hosting','14-day revisions','Content & tech care'],
        },
      ]
  const copy=uk?[
    ['Як фіксується ціна?', 'Фіксуємо ціну на погоджений обсяг робіт до старту. Якщо після узгодження з’являються нові функції, їхню вартість та строк погоджуємо окремо.'],
    ['Скільки часу займає розробка?', '4–5 днів для лендингу або Telegram-бота та до 2 тижнів для зв’язки сайту з ботом і CRM. Точний термін фіксуємо до старту після оцінки задачі.'],
    ['Чи можна підключити мою CRM?', 'Перевіримо, чи ваша система має відкритий API або вебхуки. Сайт і Telegram-бот можуть передавати заявки в CRM або таблицю обліку, якою вже користується команда.'],
    ['Що потрібно для старту?', 'Ціль проєкту, приклади або матеріали бізнесу та інформація про інструменти, якими користується команда. Доступи запитуємо лише за потреби.'],
    ['Кому належать дані та акаунти?', 'Узгоджуємо, на чиїх акаунтах працюватимуть домен, хостинг, бот і CRM, хто матиме доступ та як передаватимуться дані після запуску.'],
    ['Хто оплачує домен і сторонні сервіси?', offerings.uk.terms],
    ['Чи допомагаєте після запуску?', 'Так. Погоджені правки в перші 14 днів після запуску вже включені. Подальший супровід може охоплювати оновлення контенту, технічні правки й контроль працездатності.'],
  ]:[
    ['How is the price fixed?', 'We fix the price for the agreed scope before work starts. Any added features get a separate quote and timeline.'],
    ['How long does a project take?', '4–5 days for a focused landing page or Telegram bot, and up to 2 weeks for a connected website, bot and CRM setup. We confirm the exact timeline before starting.'],
    ['Can you connect my current CRM?', 'We check whether your CRM supports API or webhook integrations. Your website and Telegram bot can route leads into the CRM or workspace your team already uses.'],
    ['What do you need to start?', 'A project goal, examples or business materials, and a list of the tools your team uses. We ask for access only when required.'],
    ['Who owns the accounts and data?', 'We agree which accounts will host the domain, site, bot and CRM, who has access and how data is handed over after launch.'],
    ['What is paid for separately?', offerings.en.terms],
    ['Do you provide support after launch?', 'Yes. Revisions within the agreed scope are included for the first 14 days after launch. Ongoing care can cover content updates, technical fixes and uptime checks.'],
  ]
  return <>
    <section className="business-stack"><div className="shell block-pad">
      <div className="business-intro" data-reveal>
        <p className="eyebrow">{select(uk,'Екосистема рішень','Capabilities & stack')}</p>
        <h2>{select(uk,'Інструменти під вашу задачу','Tools matched to your workflow')}</h2>
        <p>{select(uk,'Поєднуємо сучасний вебінтерфейс, Telegram-ботів і інтеграції з обліковими системами, якими зручно користуватися щодня.','We combine modern web interfaces, Telegram automation and CRM connections your team can rely on every day.')}</p>
      </div>
      <div className="ecosystem-grid">
        {pillars.map(pillar=><article className="ecosystem-card" key={pillar.title}>
          <span className="ecosystem-badge">{pillar.badge}</span>
          <h3>{pillar.title}</h3>
          <p>{pillar.body}</p>
          <ul className="ecosystem-tags" aria-label={pillar.title}>
            {pillar.tags.map(tag=><li key={tag}>{tag}</li>)}
          </ul>
        </article>)}
      </div>
    </div></section>
    <section id="faq" tabIndex={-1} className="shell block-pad business-faq">
      <div data-reveal><h2>{select(uk,'Часті запитання','Frequently asked questions')}</h2></div>
      <div>{copy.map(([question,answer])=><details key={question}><summary>{question}</summary><p>{answer}</p></details>)}</div>
    </section>
  </>
}

export function SelectedWork({uk}:{uk:boolean}){
  const preview=useRef<HTMLDialogElement>(null)
  const [example,setExample]=useState<'web'|'crm'>('web')
  function openPreview(kind:'web'|'crm'){
    setExample(kind)
    preview.current?.showModal()
  }
  const [watchDevice,setWatchDevice]=useState<'desktop'|'mobile'>('desktop')
  const [ucanDevice,setUcanDevice]=useState<'desktop'|'mobile'>('desktop')
  return <section id="portfolio" tabIndex={-1} className="selected-work dark" aria-labelledby="selected-work-title">
    <div className="shell block-pad">
      <div className="business-intro" data-reveal>
        <p className="eyebrow">{select(uk,'Кейси та реалізація','Selected work')}</p>
        <h2 id="selected-work-title">{select(uk,'Вибрані проєкти','Selected work')}</h2>
        <p className="muted">{select(uk,'Приклади того, як ми структуруємо пропозицію бізнесу, каталог і шлях заявки клієнта.','Examples of how we structure service offerings, filterable catalogues and connected enquiry flows.')}</p>
      </div>
      <article className="work-case">
        <div className="work-preview">
          <div className="work-preview-top">
            <span className="work-live-pill"><i aria-hidden="true"/>{select(uk,'Працює в продакшені','Live production site')}</span>
            <div className="work-devices" role="group" aria-label={select(uk,'Розмір прев’ю Watch Store Service','Watch Store Service preview size')}>
              <button type="button" aria-pressed={watchDevice==='desktop'} onClick={()=>setWatchDevice('desktop')}>{select(uk,'Комп’ютер','Desktop')}</button>
              <button type="button" aria-pressed={watchDevice==='mobile'} onClick={()=>setWatchDevice('mobile')}>{select(uk,'Телефон','Mobile')}</button>
            </div>
          </div>
          <a className="work-mockup-link" href="https://watchstoreservice.cv.ua/" target="_blank" rel="noreferrer" aria-label={select(uk,'Відкрити сайт Watch Store Service у новій вкладці','Open Watch Store Service live website')}>
            <div className="work-mockup watch-mockup" data-device={watchDevice} aria-hidden="true">
              <div className="bento-bar"><span>● ● ● &nbsp;watchstoreservice.cv.ua</span><span>{select(uk,'Чернівці','Chernivtsi')}</span></div>
              <div className="watch-hero-strip">
                <small>{select(uk,'Годинникова майстерня','Watch workshop')}</small>
                <strong>{select(uk,'Ремонт та каталог годинників','Watch repair & model catalogue')}</strong>
              </div>
              <div className="watch-modules">
                <div>
                  <small>{select(uk,'Прайс послуг','Service rates')}</small>
                  <span>{select(uk,'Механізм · Скло · Батарейка','Movement · Glass · Battery')}</span>
                </div>
                <div>
                  <small>{select(uk,'Каталог','Catalogue')}</small>
                  <span>{select(uk,'Фільтри за брендом і типом','Filter by brand & style')}</span>
                </div>
                <div>
                  <small>{select(uk,'Онлайн-заявка','Repair intake')}</small>
                  <span>{select(uk,'Швидкий запис до майстра','Direct workshop request')}</span>
                </div>
              </div>
            </div>
          </a>
        </div>
        <div className="work-details">
          <ul className="case-tags" aria-label={select(uk,'Склад проєкту','Deliverables')}>
            {[
              select(uk,'Сервісний бізнес','Local service'),
              select(uk,'Веброзробка','Web development'),
              select(uk,'Каталог із фільтрами','Filterable catalogue'),
              select(uk,'Форма запису','Repair enquiry form'),
            ].map(tag=><li key={tag}>{tag}</li>)}
          </ul>
          <h3>Watch Store Service</h3>
          <dl className="case-breakdown">
            <div><dt>{select(uk,'Ніша','Industry')}</dt><dd>{select(uk,'Годинникова майстерня','Watch repair workshop')}</dd></div>
            <div>
              <dt>{select(uk,'Задача','Challenge')}</dt>
              <dd>{select(uk,'Майстерні потрібна онлайн-вітрина, де клієнт може знайти послугу, переглянути каталог і записатися на ремонт.','The workshop needed a digital storefront where customers could find services, browse the catalogue and request a repair.')}</dd>
            </div>
            <div>
              <dt>{select(uk,'Рішення','Solution')}</dt>
              <dd>{select(uk,'Поєднали структурований прайс послуг, каталог годинників із фільтрами, контакти майстерні та форму запису на ремонт.','Combined a structured repair price list, filterable watch catalogue, location details and a direct repair request form.')}</dd>
            </div>
            <div>
              <dt>{select(uk,'Результат','Outcome')}</dt>
              <dd>{select(uk,'Відвідувач із телефону бачить вартість робіт, підбирає модель і залишає готову заявку майстру.','Mobile visitors can check repair scope, filter models and submit a complete service enquiry.')}</dd>
            </div>
          </dl>
          <button className="button" type="button" onClick={()=>openPreview('web')}>{select(uk,'Спробувати приклад запису','Try a booking example')}</button>
          <a className="button case-cta" href="https://watchstoreservice.cv.ua/" target="_blank" rel="noreferrer">{select(uk,'Відкрити живий сайт ↗','Visit live website ↗')}</a>
        </div>
      </article>
      <article className="work-case">
        <div className="work-preview">
          <div className="work-preview-top">
            <span className="work-live-pill work-ref-pill">{select(uk,'Референсна система','Reference architecture')}</span>
            <div className="work-devices" role="group" aria-label={select(uk,'Розмір прев’ю UCAN','UCAN preview size')}>
              <button type="button" aria-pressed={ucanDevice==='desktop'} onClick={()=>setUcanDevice('desktop')}>{select(uk,'Комп’ютер','Desktop')}</button>
              <button type="button" aria-pressed={ucanDevice==='mobile'} onClick={()=>setUcanDevice('mobile')}>{select(uk,'Телефон','Mobile')}</button>
            </div>
          </div>
          <div className="work-mockup watch-mockup" data-device={ucanDevice} aria-hidden="true">
            <div className="bento-bar"><span>UCAN · System Flow</span><span>UA / EN</span></div>
            <div className="watch-hero-strip">
              <small>{select(uk,'Зв’язаний маршрут заявки','Connected lead pipeline')}</small>
              <strong>{select(uk,'Сайт → Telegram → CRM','Website → Telegram → CRM')}</strong>
            </div>
            <div className="watch-modules">
              <div>
                <small>01 · Web</small>
                <span>{select(uk,'Конфігуратор і форма','Scope builder & intake')}</span>
              </div>
              <div>
                <small>02 · Bot</small>
                <span>{select(uk,'Сповіщення в чат команди','Instant team chat alert')}</span>
              </div>
              <div>
                <small>03 · CRM</small>
                <span>{select(uk,'Лід і відповідальний','Lead & assigned owner')}</span>
              </div>
            </div>
          </div>
        </div>
        <div className="work-details">
          <ul className="case-tags" aria-label={select(uk,'Склад системи','System capabilities')}>
            {[
              select(uk,'Двомовний інтерфейс','Bilingual UI (UA/EN)'),
              select(uk,'Інтерактивне демо','Interactive workflow demo'),
              select(uk,'Калькулятор брифу','Scope-to-brief builder'),
            ].map(tag=><li key={tag}>{tag}</li>)}
          </ul>
          <h3>{select(uk,'UCAN · демонстраційна система','UCAN · reference enquiry system')}</h3>
          <dl className="case-breakdown">
            <div>
              <dt>{select(uk,'Задача','Purpose')}</dt>
              <dd>{select(uk,'Наочно показати власнику бізнесу, як його майбутній сайт, Telegram-бот і CRM працюють як єдиний механізм.','Show business owners firsthand how their website, Telegram bot and CRM work together before development starts.')}</dd>
            </div>
            <div>
              <dt>{select(uk,'Реалізація','Execution')}</dt>
              <dd>{select(uk,'Інтерактивний вибір послуг, симулятор проходження заявки для різних ніш і швидке перенесення сценарію прямо в Telegram-бриф.','Interactive scope selection, multi-niche lead flow simulator and one-click transfer into a pre-filled Telegram brief.')}</dd>
            </div>
          </dl>
          <button className="button" type="button" onClick={()=>openPreview('crm')}>{select(uk,'Спробувати приклад CRM','Try a CRM example')}</button>
          <a href="#demo">{select(uk,'Протестувати маршрут заявки ↑','Test the enquiry workflow ↑')}</a>
        </div>
      </article>
      <dialog className="case-dialog" ref={preview} aria-labelledby="case-dialog-title">
        <div className="case-dialog-heading">
          <h3 id="case-dialog-title">{example==='web'?select(uk,'Приклад запису','Booking example'):select(uk,'Приклад роботи з CRM','CRM example')}</h3>
          <form method="dialog"><button type="submit">{select(uk,'Закрити','Close')}</button></form>
        </div>
        <p>{select(uk,'Демонстрація з тестовими даними.','Simulation with sample data.')}</p>
        <ServicePreview key={example} kind={example} uk={uk} repair={example==='web'}/>
      </dialog>
    </div>
  </section>
}
