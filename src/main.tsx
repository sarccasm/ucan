import { createRoot } from 'react-dom/client'
import { useEffect, useRef, useState, type MouseEvent } from 'react'
import Story from './Story'
import { Services, ServiceLinks, ServiceDetail, ScopeBuilder, SupportInfo, serviceURL, services } from './Business'
import { HeroMotion } from './VisualMotion'
import ProjectBrief from './ProjectBrief'
import { useReducedMotion, useSiteMotion } from './siteMotion'
import copy from './copy.json'
import 'lenis/dist/lenis.css'
import './style.css'

const uk = document.documentElement.lang === 'uk'
const text = uk ? copy.uk : copy.en
const servicePage = document.body.dataset.service
const home = uk ? './uk.html' : './'
const prefix = servicePage ? home : ''
const navigation = [
  ['demo', uk ? 'Демо' : 'Demo'],
  ['approach', text.nav[2]], ['contacts', text.nav[3]],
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
        </nav>
      </div>
    </dialog>
  </>
}

function App() {
  const root = useRef<HTMLDivElement>(null)
  const initialService=new URLSearchParams(location.search).get('service')??''
  const selectedService=services.find(item=>item.slug===initialService)
  const [improvement,setImprovement]=useState(()=>selectedService?(uk?selectedService.uk:selectedService.en):'')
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
        <HeroMotion reduced={reduced} />
        <div className="hero-copy shell">
          <p className="eyebrow">{uk ? 'Цифровий партнер для бізнесу' : 'Digital systems partner'}</p>
          <h1>{(uk ? ['Сайти, боти й CRM', 'в одній системі'] : ['Websites, bots and CRM', 'in one system']).map(line => <span className="hero-line" key={line}><span>{line}</span></span>)}</h1>
          <p className="lede">{uk ? 'Створюємо сайти, Telegram-ботів і CRM-інтеграції, щоб заявки одразу потрапляли до команди.' : 'We build websites, Telegram bots and CRM integrations so new enquiries reach the right people.'}</p>
          <div className="hero-actions">
            <a className="button business-cta" href="#services">{uk?'Переглянути послуги':'Explore services'}</a>
            <a href="#estimate">{uk?'Скласти проєкт':'Build project scope'}</a>
          </div>
        </div>
      </section>
      <Services uk={uk}/>
      <ScopeBuilder uk={uk} initial={initialService} onPick={setImprovement}/>
      <Story uk={uk} onPick={setImprovement} />
      <section id="about" tabIndex={-1} className="dark">
        <div className="shell block-pad intro grid">
          <p className="eyebrow">{text.about}</p>
          <div className="intro-content" data-reveal>
            <h2>{uk ? 'Від дії клієнта до роботи вашої команди' : 'From customer action to team follow-through'}</h2>
            <p className="lede">{uk ? 'Клієнт залишає заявку. Команда бачить її в CRM, знає, хто відповідає, і може відстежити результат.' : 'A customer submits an enquiry. Your team sees it in CRM, knows who owns it and can track the outcome.'}</p>
            <p className="muted max-w-xl">{uk ? 'UCAN проєктує цей шлях цілком: форму на сайті, передачу даних, правила розподілу та звітність.' : 'UCAN designs the whole path: the form on your site, the data connection, the assignment rules and the reporting.'}</p>
          </div>
        </div>
      </section>
      <section id="approach" tabIndex={-1} className="soft">
        <div className="shell block-pad split grid">
          <div data-reveal><p className="eyebrow">{text.nav[2]}</p><h2>{uk ? 'Як проходить проєкт' : 'How a project works'}</h2></div>
          <ol className="steps">{text.steps.map(([title,body],i) => <li key={title} data-reveal>
            <span aria-hidden="true">{String(i+1).padStart(2,'0')}</span><div><h3>{title}</h3><p>{body}</p></div>
          </li>)}</ol>
        </div>
      </section>
      <section className="shell block-pad split why grid">
        <figure className="architecture"><img src="./assets/stairs.webp" width="338" height="338" loading="lazy" alt={uk ? 'Перехресні бетонні сходи' : 'Intersecting concrete stairs'} /></figure>
        <div data-reveal><p className="eyebrow">{text.why}</p><h2>{text.whyTitle}</h2><ul className="reasons">{text.reasons.map(reason => <li key={reason}>{reason}</li>)}</ul></div>
      </section>
      <SupportInfo uk={uk}/>
      </>}
      {!servicePage&&<section id="contacts" tabIndex={-1} className="dark project-section">
        <div className="shell block-pad project-layout">
          <div data-reveal><p className="eyebrow">{text.contact}</p><h2>{uk ? 'Підготуйте бриф проєкту' : 'Prepare a project brief'}</h2><p className="muted">{uk ? 'Почніть із одного процесу, який забирає забагато часу або губиться між інструментами.' : 'Start with one workflow that takes too long or gets lost between tools.'}</p></div>
          <ProjectBrief uk={uk} description={improvement} setDescription={setImprovement}/>
        </div>
      </section>}
    </main>
    <footer className="dark"><div className="shell footer flex items-center justify-between">
      <a href={prefix+"#top"} className="wordmark">UCAN</a>
    </div></footer>
    </div>
  </div>
}

createRoot(document.getElementById('root')!).render(<App />)
