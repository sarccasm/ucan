import { createRoot } from 'react-dom/client'
import { useEffect, useRef, useState, type MouseEvent } from 'react'
import Story from './Story'
import { HeroMotion, BriefTransition } from './VisualMotion'
import ProjectBrief from './ProjectBrief'
import { useReducedMotion, useSiteMotion } from './siteMotion'
import copy from './copy.json'
import 'lenis/dist/lenis.css'
import './style.css'

const uk = document.documentElement.lang === 'uk'
const text = uk ? copy.uk : copy.en
const navigation = [
  ['demo', uk ? 'Демо' : 'Demo'],
  ['approach', text.nav[2]], ['contacts', text.nav[3]],
]
const languageURL = uk ? './' : './uk.html'

function Header() {
  const [open,setOpen] = useState(false)
  const drawer = useRef<HTMLDialogElement>(null)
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
  const briefLabel = uk ? 'Підготувати бриф' : 'Prepare a brief'
  return <>
    <div className="header-shell">
    <header className="shell header">
      <a href="#top" className="wordmark" aria-label={uk ? 'UCAN, на початок сторінки' : 'UCAN home'}>UCAN</a>
      <div className="header-tools flex items-center">
        <div className="languages" role="group" aria-label={uk ? 'Мова' : 'Language'}>
          {uk ? <a href={languageURL} onClick={language} lang="en" aria-label="English">EN</a> : <span aria-current="true">EN</span>}
          {uk ? <span aria-current="true">UA</span> : <a href={languageURL} onClick={language} lang="uk" aria-label="Українська">UA</a>}
        </div>
        <a href="#contacts" className="button header-cta">{briefLabel}</a>
        <button className="menu" aria-haspopup="dialog" aria-expanded={open} aria-controls="mobile-menu" onClick={() => {
          drawer.current?.showModal()
          setOpen(true)
        }}>
          <span className="menu-icon" aria-hidden="true"><i/><i/></span>{menuLabel}
        </button>
      </div>
      <nav aria-label={navLabel}>
        {navigation.map(([id,label]) => <a key={id} href={`#${id}`} onClick={() => focusSection(id)}>{label}</a>)}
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
          {navigation.map(([id,label]) => <a key={id} href={`#${id}`} onClick={() => focusSection(id)}>
            {label}<span className="drawer-mark" aria-hidden="true" />
          </a>)}
        </nav>
        <a className="button drawer-cta" href="#contacts" onClick={() => focusSection('contacts')}>{briefLabel}</a>
      </div>
    </dialog>
  </>
}

function MobileBriefLink() {
  const [visible,setVisible] = useState(false)
  useEffect(() => {
    const hero = document.querySelector('.hero')
    const contact = document.getElementById('contacts')
    if (!hero || !contact) return
    const mobile = matchMedia('(max-width: 680px)')
    const sync = () => {
      setVisible(mobile.matches && hero.getBoundingClientRect().bottom < 90 &&
        contact.getBoundingClientRect().top > window.innerHeight - 105)
    }
    sync()
    window.addEventListener('scroll',sync,{passive:true})
    window.addEventListener('resize',sync)
    return () => {
      window.removeEventListener('scroll',sync)
      window.removeEventListener('resize',sync)
    }
  },[])
  if (!visible) return null
  return <div className="quick-brief">
    <a className="button" href="#contacts" onClick={() =>
      document.getElementById('contacts')?.focus({preventScroll:true})}>
      {uk ? 'Підготувати бриф' : 'Prepare a project brief'}
    </a>
  </div>
}

function App() {
  const root = useRef<HTMLDivElement>(null)
  const [improvement, setImprovement] = useState("")
  const [briefOpen,setBriefOpen]=useState(false)
  const reduced = useReducedMotion()
  useSiteMotion(root,reduced)
  useEffect(()=>{
    const target=document.getElementById(location.hash.slice(1))
    if(!target||target.id==='top')return
    const frame=requestAnimationFrame(()=>target.scrollIntoView({block:'start',behavior:'instant'}))
    return ()=>cancelAnimationFrame(frame)
  },[])
  return <div id="top" ref={root} onClick={event=>{
    if(event.defaultPrevented||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return
    if(!(event.target instanceof Element))return
    if(!event.target.closest('a.button[href="#contacts"]'))return
    event.preventDefault()
    setBriefOpen(true)
  }}>
    <a className="skip" href="#main">{text.skip}</a>
    <div className="site-landing">
    <Header />
    <main id="main" tabIndex={-1}>
      <section className="hero motion-hero">
        <HeroMotion reduced={reduced} />
        <div className="hero-copy shell">
          <p className="eyebrow">{uk ? 'Цифровий партнер для бізнесу' : 'Digital systems partner'}</p>
          <h1>{(uk ? ['Сайти, боти й CRM', 'в одній системі'] : ['Websites, bots and CRM', 'in one system']).map(line => <span className="hero-line" key={line}><span>{line}</span></span>)}</h1>
          <p className="lede">{uk ? 'Створюємо сайти, Telegram-ботів і CRM-інтеграції, щоб заявки одразу потрапляли до команди.' : 'We build websites, Telegram bots and CRM integrations so new enquiries reach the right people.'}</p>
          <div className="hero-actions">
            <a className="button" href="#contacts">{uk ? 'Підготувати бриф' : 'Prepare a brief'}</a>
            <a href="#demo">{uk ? 'Подивитися, як це працює' : 'See how it works'}</a>
          </div>
        </div>
      </section>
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
      <BriefTransition uk={uk} />
      <section id="contacts" tabIndex={-1} className="dark">
        <div className="shell block-pad split grid">
          <div data-reveal><p className="eyebrow">{text.contact}</p><h2>{uk ? 'Підготуйте бриф проєкту' : 'Prepare a project brief'}</h2><p className="muted">{uk ? 'Почніть із одного процесу, який забирає забагато часу або губиться між інструментами.' : 'Start with one workflow that takes too long or gets lost between tools.'}</p></div>
          <div><button type="button" className="button" onClick={()=>setBriefOpen(true)}>{uk?'Заповнити бриф':'Open project brief'}</button></div>
        </div>
      </section>
    </main>
    <footer className="dark"><div className="shell footer flex items-center justify-between">
      <a href="#top" className="wordmark">UCAN</a><a href="#top">{uk ? 'На початок' : 'Back to top'}</a>
    </div></footer>
    </div>
    <MobileBriefLink />
    <ProjectBrief uk={uk} open={briefOpen} onClose={()=>setBriefOpen(false)} description={improvement} setDescription={setImprovement}/>
  </div>
}

createRoot(document.getElementById('root')!).render(<App />)
