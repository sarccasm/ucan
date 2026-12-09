import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { scrollToAnchor } from './siteMotion'

type Scenario = {
  id: string
  chip: string
  service: string
  contact: string
  message: string
  tgSummary: string
  dealCode: string
  manager: string
  followup: string
  goal: string
}

const scenariosByLang: Record<'uk' | 'en', Scenario[]> = {
  uk: [
    {
      id: 'studio',
      chip: 'Фотостудія',
      service: 'Сайт із бронюванням залів',
      contact: 'Олена · @olena_studio',
      message: 'Потрібен календар вільних залів і швидка заявка на бронювання.',
      tgSummary: 'Календар вільних залів та бронювання часу',
      dealCode: '#204',
      manager: 'Анна · менеджер',
      followup: 'Узгодити зали й тарифи · сьогодні',
      goal: 'Сайт для фотостудії з бронюванням залів, сповіщеннями в Telegram та передачею заявок у CRM.',
    },
    {
      id: 'clinic',
      chip: 'Стоматологія',
      service: 'Сайт клініки та онлайн-запис',
      contact: 'Марко · +380 67 ••• 42 18',
      message: 'Хочемо оновити сайт і автоматизувати запис до лікарів.',
      tgSummary: 'Оновлення сайту + запис на прийом',
      dealCode: '#205',
      manager: 'Ігор · проєктний лід',
      followup: 'Надіслати приклади й оцінку · за 30 хв',
      goal: 'Сайт для клініки з онлайн-записом, Telegram-сповіщеннями для адміністраторів та інтеграцією з CRM.',
    },
    {
      id: 'store',
      chip: 'Інтернет-магазин',
      service: 'Каталог, бот і CRM-воронка',
      contact: 'Ірина · @iryna_home',
      message: 'Замовлення губляться між чатами — потрібна єдина система.',
      tgSummary: 'Єдина воронка замовлень у CRM',
      dealCode: '#206',
      manager: 'Анна · менеджер',
      followup: 'Розібрати поточну воронку · сьогодні',
      goal: 'Інтернет-магазин зі сповіщеннями в Telegram та автоматичним веденням замовлень у CRM.',
    },
  ],
  en: [
    {
      id: 'studio',
      chip: 'Photo studio',
      service: 'Studio booking website',
      contact: 'Olena · @olena_studio',
      message: 'We need a room availability calendar and a quick booking request form.',
      tgSummary: 'Room availability calendar & booking intake',
      dealCode: '#204',
      manager: 'Anna · account lead',
      followup: 'Confirm rooms & pricing · today',
      goal: 'Photo studio website with room booking, Telegram notifications and CRM lead routing.',
    },
    {
      id: 'clinic',
      chip: 'Dental clinic',
      service: 'Clinic website & intake',
      contact: 'Marko · +44 7700 ••• 418',
      message: 'We want to refresh our website and automate doctor bookings.',
      tgSummary: 'Website refresh + appointment intake',
      dealCode: '#205',
      manager: 'Ihor · project lead',
      followup: 'Send examples & estimate · in 30m',
      goal: 'Dental clinic website with appointment intake, Telegram alerts and CRM integration.',
    },
    {
      id: 'store',
      chip: 'Online store',
      service: 'Storefront, bot & CRM',
      contact: 'Iryna · @iryna_home',
      message: 'Orders get lost across chats — we need one shared pipeline.',
      tgSummary: 'Unified order pipeline into CRM',
      dealCode: '#206',
      manager: 'Anna · account lead',
      followup: 'Review current order flow · today',
      goal: 'Online store connected to Telegram alerts and an automated CRM order pipeline.',
    },
  ],
}

export default function Story({ uk, onPick }: { uk: boolean; onPick: (goal: string) => void }) {
  const storyRef = useRef<HTMLElement>(null)
  const [scenarioIndex, setScenarioIndex] = useState(0)
  const [chapter, setChapter] = useState(() =>
    location.hash === '#chapter-3' ? 2 : location.hash === '#chapter-2' ? 1 : 0,
  )

  useEffect(() => {
    const node = storyRef.current
    if (!node) return
    const syncChapter = (event: Event) => {
      const next = (event as CustomEvent<number>).detail
      setChapter(current => (current === next ? current : next))
    }
    node.addEventListener('demo-active', syncChapter)
    return () => node.removeEventListener('demo-active', syncChapter)
  }, [])

  function goToChapter(event: MouseEvent<HTMLAnchorElement>, index: number) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    const story = storyRef.current
    const target = document.getElementById('chapter-' + (index + 1))
    if (!story) return
    event.preventDefault()
    if (getComputedStyle(story).getPropertyValue('--inline-demo').trim() === '1') {
      setChapter(index)
      requestAnimationFrame(() => target?.focus({ preventScroll: true }))
      return
    }
    if (target) {
      scrollToAnchor(target, -Math.round(window.innerHeight * 0.16))
      target.focus({ preventScroll: true })
    }
  }

  const list = scenariosByLang[uk ? 'uk' : 'en']
  const active = list[scenarioIndex] ?? list[0]

  const t = uk
    ? {
        eyebrow: 'Інтерактивне демо',
        headline: 'Одна заявка. Три системи.',
        scenarioLabel: 'Приклад бізнесу',
        labels: ['Сайт', 'Telegram', 'CRM'],
        stepEyebrows: [
          'Крок 01 · Перший контакт',
          'Крок 02 · Миттєве сповіщення',
          'Крок 03 · Контроль результату',
        ],
        titles: [
          'Людина залишає заявку',
          'Команда бачить повідомлення',
          'Є відповідальний і наступний крок',
        ],
        detail: [
          'Форма збирає контакти й суть запиту без зайвих полів, щоб команді було з чого почати розмову.',
          'Бот за секунду надсилає заявку в робочий чат Telegram разом із контактами та контекстом.',
          'CRM автоматично створює картку ліда, призначає відповідального й ставить наступне завдання.',
        ],
        send: 'Надіслати тестову заявку',
        forward: 'Передати в CRM',
        done: 'Додати сценарій до брифу',
        prev: 'Попередній крок',
        replay: 'Пройти спочатку',
        clientLabel: 'Контакт',
        requestLabel: 'Запит клієнта',
        formReady: 'Заповнено',
        formSent: 'Надіслано ✓',
        formFoot: 'Валідація полів · UTM-мітка',
        tgWait: 'Очікує крок 2',
        tgLive: 'Миттєво · 1 с',
        tgTagLive: '⚡ Нова заявка з сайту',
        tgTagPreview: 'Шаблон сповіщення',
        tgSynced: '✓ Передано в CRM',
        tgFoot: 'Робочий чат команди',
        tgActions: ['Прийняти', 'Картка ліда ↗'],
        crmWait: 'Очікує крок 3',
        crmLive: 'У роботі',
        crmFoot: 'Авторозподіл · контроль SLA',
        owner: 'Відповідальний',
        task: 'Наступна дія',
      }
    : {
        eyebrow: 'Interactive demo',
        headline: 'One enquiry. Three systems.',
        scenarioLabel: 'Business scenario',
        labels: ['Website', 'Telegram', 'CRM'],
        stepEyebrows: [
          'Step 01 · Customer intake',
          'Step 02 · Instant team alert',
          'Step 03 · Clear ownership',
        ],
        titles: [
          'A customer makes an enquiry',
          'The team gets a notification',
          'An owner gets a next step',
        ],
        detail: [
          'The website form captures clean contact details and intent so your team has context from the start.',
          'A bot delivers the enquiry to your team’s Telegram chat within a second, complete with contact info.',
          'CRM automatically creates the lead record, assigns an owner and schedules the follow-up action.',
        ],
        send: 'Send test enquiry',
        forward: 'Route to CRM',
        done: 'Add workflow to brief',
        prev: 'Previous step',
        replay: 'Start over',
        clientLabel: 'Contact',
        requestLabel: 'Customer request',
        formReady: 'Ready',
        formSent: 'Sent ✓',
        formFoot: 'Field validation · UTM source',
        tgWait: 'Awaiting step 2',
        tgLive: 'Instant · 1s',
        tgTagLive: '⚡ New website enquiry',
        tgTagPreview: 'Alert preview',
        tgSynced: '✓ Synced to CRM',
        tgFoot: 'Team notification chat',
        tgActions: ['Claim lead', 'Open CRM ↗'],
        crmWait: 'Awaiting step 3',
        crmLive: 'Assigned',
        crmFoot: 'Auto-routed · SLA tracked',
        owner: 'Owner',
        task: 'Next action',
      }

  return (
    <section ref={storyRef} id="demo" tabIndex={-1} className="story" data-chapter={chapter}>
      <header className="story-heading shell" data-reveal>
        <div className="story-title-group">
          <p className="eyebrow">{t.eyebrow}</p>
          <h2>{t.headline}</h2>
        </div>
        <div className="story-scenarios" role="group" aria-label={t.scenarioLabel}>
          <span className="story-scenarios-label">{t.scenarioLabel}:</span>
          <div className="story-scenario-pills">
            {list.map((item, i) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={scenarioIndex === i}
                onClick={() => setScenarioIndex(i)}
              >
                {item.chip}
              </button>
            ))}
          </div>
        </div>
      </header>

      <div className="story-body shell">
        <div className="story-chapters">
          <section id="chapter-1" tabIndex={-1} className="story-chapter story-web">
            <div className="chapter-copy" data-reveal>
              <p className="eyebrow">{t.stepEyebrows[0]}</p>
              <h3>{t.titles[0]}</h3>
              <p>{t.detail[0]}</p>
              <div className="chapter-actions">
                <a href="#chapter-2" className="button" onClick={event => goToChapter(event, 1)}>
                  {t.send}
                </a>
              </div>
            </div>
          </section>

          <section id="chapter-2" tabIndex={-1} className="story-chapter story-bot">
            <div className="chapter-copy" data-reveal>
              <p className="eyebrow">{t.stepEyebrows[1]}</p>
              <h3>{t.titles[1]}</h3>
              <p>{t.detail[1]}</p>
              <div className="chapter-actions">
                <a href="#chapter-3" className="button" onClick={event => goToChapter(event, 2)}>
                  {t.forward}
                </a>
                <a href="#chapter-1" className="chapter-back" onClick={event => goToChapter(event, 0)}>
                  {t.prev}
                </a>
              </div>
            </div>
          </section>

          <section id="chapter-3" tabIndex={-1} className="story-chapter story-crm">
            <div className="chapter-copy" data-reveal>
              <p className="eyebrow">{t.stepEyebrows[2]}</p>
              <h3>{t.titles[2]}</h3>
              <p>{t.detail[2]}</p>
              <div className="chapter-actions">
                <a className="button" href="#contacts" onClick={() => onPick(active.goal)}>
                  {t.done}
                </a>
                <a href="#chapter-1" className="chapter-back" onClick={event => goToChapter(event, 0)}>
                  {t.replay}
                </a>
              </div>
            </div>
          </section>
        </div>

        <div className="story-workflow">
          <nav className="workflow-route" aria-label={uk ? 'Етапи демо' : 'Demo stages'}>
            <div className="workflow-route-steps">
              {t.labels.map((label, i) => (
                <a
                  key={label}
                  href={`#chapter-${i + 1}`}
                  className="route-step"
                  data-passed={chapter > i || undefined}
                  aria-current={chapter === i ? 'step' : undefined}
                  onClick={event => goToChapter(event, i)}
                >
                  <span className="route-index" aria-hidden="true">
                    {chapter > i ? '✓' : `0${i + 1}`}
                  </span>
                  <span>{label}</span>
                </a>
              ))}
            </div>
            <div className="route-rail" aria-hidden="true">
              <span className="route-rail-fill" />
              <i className="route-dot" data-pos="0" />
              <i className="route-dot" data-pos="1" />
              <i className="route-dot" data-pos="2" />
              <span className="route-signal" />
            </div>
          </nav>

          <div className="workflow-interface" aria-live="polite">
            <article
              className="workflow-panel panel-web"
              data-node="0"
              data-state={chapter === 0 ? 'active' : 'done'}
            >
              <div className="panel-head">
                <span className="panel-brand">
                  <span className="window-dots" aria-hidden="true">
                    <i />
                    <i />
                    <i />
                  </span>
                  ucan.form
                </span>
                <span className="panel-badge" data-tone={chapter > 0 ? 'done' : 'active'}>
                  {chapter > 0 ? t.formSent : t.formReady}
                </span>
              </div>
              <div className="panel-fields">
                <div className="panel-field">
                  <small>{t.clientLabel}</small>
                  <strong>{active.contact}</strong>
                </div>
                <div className="panel-field">
                  <small>{t.requestLabel}</small>
                  <strong>{active.service}</strong>
                  <p>{active.message}</p>
                </div>
              </div>
              <div className="panel-foot">{t.formFoot}</div>
            </article>

            <article
              className="workflow-panel panel-tg"
              data-node="1"
              data-state={chapter === 1 ? 'active' : chapter > 1 ? 'done' : 'waiting'}
            >
              <div className="panel-head">
                <span className="panel-brand">
                  <span className="tg-indicator" aria-hidden="true" />
                  @ucan_bot
                </span>
                <span className="panel-badge" data-tone={chapter >= 1 ? 'live' : 'muted'}>
                  {chapter >= 1 ? t.tgLive : t.tgWait}
                </span>
              </div>
              <div className="tg-bubble">
                <span className="tg-tag">{chapter >= 1 ? t.tgTagLive : t.tgTagPreview}</span>
                <strong>{active.contact}</strong>
                <p>{active.tgSummary}</p>
              </div>
              <div className="tg-inline-buttons" aria-hidden="true">
                {t.tgActions.map(action => (
                  <span key={action}>{action}</span>
                ))}
              </div>
              <div className="panel-foot">{chapter >= 2 ? t.tgSynced : t.tgFoot}</div>
            </article>

            <article
              className="workflow-panel panel-crm"
              data-node="2"
              data-state={chapter === 2 ? 'active' : 'waiting'}
            >
              <div className="panel-head">
                <span className="panel-brand">CRM {active.dealCode}</span>
                <span className="panel-badge" data-tone={chapter === 2 ? 'ready' : 'muted'}>
                  {chapter === 2 ? t.crmLive : t.crmWait}
                </span>
              </div>
              <strong className="crm-deal-title">{active.service}</strong>
              <dl className="crm-rows">
                <div>
                  <dt>{t.owner}</dt>
                  <dd>{active.manager}</dd>
                </div>
                <div>
                  <dt>{t.task}</dt>
                  <dd>{active.followup}</dd>
                </div>
              </dl>
              <div className="panel-foot">{t.crmFoot}</div>
            </article>
          </div>
        </div>
      </div>
    </section>
  )
}
