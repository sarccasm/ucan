import { createRoot } from 'react-dom/client'
import { useEffect, useRef, useState, type MouseEvent } from 'react'
import Story from './Story'
import WorkProcess from './WorkProcess'
import { Services, ServiceLinks, ServiceDetail, ScopeBuilder, SupportInfo, SelectedWork, SystemComparison, serviceURL, services } from './Business'
import { HeroWorkflow, Plans } from './Plans'
import ProjectBrief from './ProjectBrief'
import { telegramURL } from './commercial'
import { useReducedMotion, useSiteMotion } from './siteMotion'
import copy from './copy.json'
import 'lenis/dist/lenis.css'
import './style.css'

const uk = document.documentElement.lang === 'uk'
const text = uk ? copy.uk : copy.en
const servicePage = document.body.dataset.service
const home = uk ? './uk.html' : './'
const prefix = servicePage ? home : ''
const navigation = uk
  ? [
      ['demo', 'Демо'],
      ['portfolio', 'Проєкти'],
      ['approach', 'Процес'],
      ['plans', 'Ціни'],
      ['faq', 'FAQ'],
    ]
  : [
      ['demo', 'Demo'],
      ['portfolio', 'Work'],
      ['approach', 'Process'],
      ['plans', 'Pricing'],
      ['faq', 'FAQ'],
    ]
const languageURL = servicePage ? serviceURL(servicePage,!uk) : uk ? './' : './uk.html'

function Header() {
  const [open,setOpen] = useState(false)
  const drawer = useRef<HTMLDialogElement>(null)
  const mega = useRef<HTMLDetailsElement>(null)
  useEffect(()=>{
    const outside=(event:PointerEvent)=>{if(event.target instanceof Node&&!mega.current?.contains(event.target))mega.current?.removeAttribute('open')}
    document.addEventListener('pointerdown',outside)
    return ()=>document.removeEventListener('pointerdown',outside)
  },[])
  useEffect(() => {
    const compact = matchMedia('(max-width: 900px)')
    const resize = () => { if (!compact.matches) drawer.current?.close() }
    compact.addEventListener('change',resize)
    return () => compact.removeEventListener('change',resize)
  },[])
  const language = (event: MouseEvent<HTMLAnchorElement>) => { event.currentTarget.hash=location.hash || "#top" }
  const focusSection = (id: string) => {
    drawer.current?.close()
    document.getElementById(id)?.focus({preventScroll:true})
  }
  const navLabel = uk ? 'Основна навігація' : 'Main navigation'
  const menuLabel = uk ? 'Меню' : 'Menu'
  return <>
    <div className="header-shell">
    <header className="shell header">
      <a href={prefix+"#top"} className="wordmark" aria-label={uk ? 'UCAN, на початок сторінки' : 'UCAN home'}>UCAN</a>
      <div className="header-tools flex items-center">
        <div className="languages" role="group" aria-label={uk ? 'Мова' : 'Language'}>
          {uk ? <a href={languageURL} onClick={language} lang="en" aria-label="English">EN</a> : <span aria-current="true">EN</span>}
          {uk ? <span aria-current="true">UA</span> : <a href={languageURL} onClick={language} lang="uk" aria-label="Українська">UA</a>}
        </div>
        <a href={`${prefix}#contacts`} className="button header-cta" onClick={() => focusSection('contacts')}>
          {uk ? 'Обговорити проєкт' : 'Start a project'}
        </a>
        <button className="menu" aria-haspopup="dialog" aria-expanded={open} aria-controls="mobile-menu" onClick={() => {
          drawer.current?.showModal()
          setOpen(true)
        }}>
          <span className="menu-icon" aria-hidden="true"><i/><i/></span>{menuLabel}
        </button>
      </div>
      <nav aria-label={navLabel}>
        <details className="service-mega" ref={mega} onKeyDown={event=>{
          if(event.key==='Escape'&&mega.current?.open){mega.current.open=false;mega.current.querySelector('summary')?.focus()}
        }}>
          <summary>{uk?'Послуги':'Services'}</summary>
          <div className="service-mega-panel"><ServiceLinks uk={uk}/></div>
        </details>
        {navigation.map(([id,label]) => <a key={id} href={`${prefix}#${id}`} onClick={() => focusSection(id)}>{label}</a>)}
        {telegramURL&&<a href={telegramURL}>Telegram</a>}
      </nav>
    </header>
    </div>
    <dialog ref={drawer} id="mobile-menu" className="nav-drawer" aria-labelledby="mobile-menu-title"
      onClose={() => setOpen(false)} onClick={event => {
        if (event.target === event.currentTarget) drawer.current?.close()
      }}>
      <div className="drawer-layout">
        <div className="drawer-header">
          <p id="mobile-menu-title" className="wordmark">UCAN<span className="sr-only"> {menuLabel}</span></p>
          <button className="drawer-close" type="button" autoFocus onClick={() => drawer.current?.close()}>
            <span aria-hidden="true">×</span><span className="sr-only">{uk ? 'Закрити меню' : 'Close menu'}</span>
          </button>
        </div>
        <nav className="drawer-nav" aria-label={navLabel}>
          <div className="drawer-services"><strong>{uk?'Послуги':'Services'}</strong><ServiceLinks uk={uk} onChoose={()=>drawer.current?.close()}/></div>
          {navigation.map(([id,label]) => <a key={id} href={`${prefix}#${id}`} onClick={() => focusSection(id)}>
            {label}<span className="drawer-mark" aria-hidden="true" />
          </a>)}
          <a href={`${prefix}#contacts`} onClick={() => focusSection('contacts')}>
            {text.nav[3]}<span className="drawer-mark" aria-hidden="true" />
          </a>
          {telegramURL&&<a href={telegramURL}>Telegram<span className="drawer-mark" aria-hidden="true" /></a>}
        </nav>
        <a href={`${prefix}#contacts`} className="button drawer-cta" onClick={() => focusSection('contacts')}>
          {uk ? 'Підготувати бриф' : 'Prepare a brief'}
        </a>
      </div>
    </dialog>
  </>
}

function App() {
  const root = useRef<HTMLDivElement>(null)
  const initialService=new URLSearchParams(location.search).get('service')??''
  const selectedService=services.find(item=>item.slug===initialService)
  const [improvement,setImprovement]=useState(()=>selectedService?(uk?selectedService.uk:selectedService.en):'')
  const [briefServices,setBriefServices]=useState(initialService?[initialService]:[])
  const scopeNote=useRef('')
  const demoNote=useRef('')
  function addScope(items:string,slugs:string[]){
    const previous=scopeNote.current
    const note=(uk?'Склад проєкту — ':'Project scope — ')+items
    scopeNote.current=note
    setImprovement(current=>[current.split('\n').filter(line=>line!==previous).join('\n').trim(),note].filter(Boolean).join('\n'))
    setBriefServices(slugs)
  }
  function addDemo(goal:string){
    const previous=demoNote.current
    const note=(uk?'Сценарій демо — ':'Demo workflow — ')+goal
    demoNote.current=note
    setImprovement(current=>[current.split('\n').filter(line=>line!==previous).join('\n').trim(),note].filter(Boolean).join('\n'))
    setBriefServices(current=>[...new Set([...current,'web','telegram','crm'])])
  }
  const reduced = useReducedMotion()
  useSiteMotion(root,reduced)
  useEffect(()=>{
    const target=document.getElementById(location.hash.slice(1))
    if(!target||target.id==='top')return
    const frame=requestAnimationFrame(()=>target.scrollIntoView({block:'start',behavior:'instant'}))
    return ()=>cancelAnimationFrame(frame)
  },[])
  return <div id="top" ref={root}>
    <a className="skip" href="#main">{text.skip}</a>
    <div className="site-landing">
    <Header />
    <main id="main" tabIndex={-1}>
      {servicePage ? <ServiceDetail slug={servicePage} uk={uk}/> : <>
      <section className="hero motion-hero">
        <div className="shell ucan-hero-layout">
        <div className="hero-copy">
          <p className="eyebrow">{uk ? 'Цифровий партнер для бізнесу' : 'Digital systems partner'}</p>
          <h1>{(uk ? ['Сайти, боти й CRM', 'в одній системі'] : ['Websites, bots and CRM', 'in one system']).map(line => <span className="hero-line" key={line}><span>{line}</span></span>)}</h1>
          <p className="lede">{uk ? 'Запускаємо сайти з онлайн-записом, Telegram-ботів і CRM. Команда отримує заявку з контактом і наступною дією, а клієнт — підтвердження та нагадування.' : 'We launch booking websites, Telegram bots and CRM workflows. Your team gets each enquiry with a contact and next action, while customers get confirmations and reminders.'}</p>
          <div className="hero-actions">
            <a className="button business-cta" href="#contacts">{uk?'Обговорити проєкт':'Discuss a project'}</a>
            <a href="#demo">{uk?'Переглянути демо ↓':'Explore live demo ↓'}</a>
          </div>
          <ul className="hero-proof" aria-label={uk ? 'Ключові принципи роботи' : 'Key working principles'}>
            {(uk
              ? [
                  'Демо до оплати',
                  'Фіксована ціна до старту',
                  'Оплата частинами 50/50',
                  '14 днів безкоштовних правок у погодженому обсязі',
                ]
              : [
                  'Demo before payment',
                  'Fixed price before work starts',
                  '50/50 split payment',
                  '14 days of free in-scope revisions',
                ]
            ).map(point => (
              <li key={point}>{point}</li>
            ))}
          </ul>
        </div>
        <HeroWorkflow uk={uk}/>
        </div>
      </section>
      <Services uk={uk}/>
      <SystemComparison uk={uk}/>
      <Story uk={uk} onPick={addDemo} />
      <WorkProcess uk={uk} reduced={reduced}/>
      <ScopeBuilder uk={uk} initial={initialService} onPick={addScope}/>
      <Plans uk={uk} onPick={addScope}/>
      <SelectedWork uk={uk}/>
      <section id="about" tabIndex={-1} className="dark">
        <div className="shell block-pad intro grid">
          <p className="eyebrow">{text.about}</p>
          <div className="intro-content" data-reveal>
            <h2>{uk ? 'Від дії клієнта до роботи вашої команди' : 'From customer action to team follow-through'}</h2>
            <p className="lede">{uk ? 'Клієнт залишає заявку. Команда бачить її в Telegram і CRM, знає, хто відповідає, і може відстежити результат.' : 'A customer submits an enquiry. Your team sees it in Telegram and CRM, knows who owns it and can track the outcome.'}</p>
            <p className="muted max-w-xl">{uk ? 'UCAN проєктує цей шлях цілком: форму на сайті, миттєву передачу даних у бот, налаштування воронки та подальший технічний супровід.' : 'UCAN designs the whole path: the form on your site, instant bot delivery, pipeline setup and ongoing technical care.'}</p>
            <dl className="about-facts">
              {(uk
                ? [
                    ['Формат', 'Працюєте напряму з інженером без посередників'],
                    ['Географія', 'Україна (Чернівці) · віддалено для України та ЄС'],
                    ['Мови рішень', 'Українська та англійська локалізація інтерфейсів'],
                  ]
                : [
                    ['Working model', 'Work directly with the engineer, no account middlemen'],
                    ['Location', 'Ukraine · working remotely across Ukraine & Europe'],
                    ['Languages', 'Bilingual Ukrainian & English product interfaces'],
                  ]
              ).map(([term, desc]) => (
                <div key={term}>
                  <dt>{term}</dt>
                  <dd>{desc}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>
      <section className="shell block-pad split why grid">
        <figure className="architecture"><img src="./assets/stairs.webp" width="338" height="338" loading="lazy" alt={uk ? 'Перехресні бетонні сходи' : 'Intersecting concrete stairs'} /></figure>
        <div data-reveal><p className="eyebrow">{text.why}</p><h2>{uk?'Чому обирають UCAN':'Why choose UCAN'}</h2><ul className="reasons">{(uk?[
          'Одна команда для сайту, бота й CRM — простіше узгодити, як вони працюють разом.',
          'Підключаємо інструменти, якими вже користується команда, якщо вони підтримують інтеграцію.',
          'Погоджуємо обсяг робіт до старту й допомагаємо з правками після запуску.',
        ]:[
          'One team for your website, bot and CRM, so the tools are designed to work together.',
          'We connect the tools your team already uses when they support the integration.',
          'We agree the scope before work starts and help with revisions after launch.',
        ]).map(reason => <li key={reason}>{reason}</li>)}</ul></div>
      </section>
      <SupportInfo uk={uk}/>
      </>}
      {!servicePage&&<section id="contacts" tabIndex={-1} className="dark project-section">
        <div className="shell block-pad project-layout">
          <div data-reveal>
            <p className="eyebrow">{text.contact}</p>
            <h2>{uk ? 'Підготуйте бриф проєкту' : 'Prepare a project brief'}</h2>
            <p className="muted">{uk ? 'Опишіть задачу у швидкому режимі за 30 секунд або заповніть детальний бриф. Готовий текст можна скопіювати й надіслати в Telegram.' : 'Send a 30-second quick enquiry or fill out the detailed brief. Copy the prepared text and send it in Telegram.'}</p>
            <ul className="contact-promises">
              {(uk
                ? [
                    'Можна написати нам напряму в Telegram',
                    'Погоджуємо обсяг робіт і орієнтири термінів до старту розробки',
                    '14 днів правок у межах погодженого функціоналу після запуску',
                  ]
                : [
                    'You can message us directly on Telegram',
                    'Clear scope and timeline estimate agreed before development starts',
                    '14 days of revisions within the agreed scope included after launch',
                  ]
              ).map(item => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            {telegramURL&&<a className="contact-telegram" href={telegramURL}>{uk?'Написати напряму в Telegram ↗':'Message directly on Telegram ↗'}</a>}
          </div>
          <ProjectBrief uk={uk} description={improvement} setDescription={setImprovement} scopeServices={briefServices}/>
        </div>
      </section>}
    </main>
    <footer className="dark"><div className="shell footer commercial-footer">
      <div><a href={prefix+"#top"} className="wordmark">UCAN</a><p>{uk?'Сайти, Telegram-боти та CRM':'Websites, Telegram bots and CRM'}</p></div>
      <nav aria-label={uk?'Послуги у футері':'Footer services'}>
        {services.map(service=><a key={service.slug} href={serviceURL(service.slug,uk)}>{uk?service.uk:service.en}</a>)}
      </nav>
      <nav aria-label={uk?'Зв’язок з UCAN':'Contact UCAN'}>
        <a href={prefix+'#contacts'}>{uk?'Бриф проєкту':'Project brief'}</a>
        {telegramURL&&<a href={telegramURL}>{uk?'Написати в Telegram':'Message us on Telegram'}</a>}
        <a href={prefix+'#portfolio'}>{uk?'Портфоліо':'Portfolio'}</a>
      </nav>
    </div></footer>
    </div>
  </div>
}

createRoot(document.getElementById('root')!).render(<App />)
