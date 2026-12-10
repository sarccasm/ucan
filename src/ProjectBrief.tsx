import { useEffect, useRef, useState, type FormEvent } from 'react'
import { telegramURL } from './commercial'

const services = [
  ['website', 'Сайт · формат ще визначаємо', 'Website · format to be decided'],
  ['landing', 'Лендинг', 'Landing page'],
  ['corporate', 'Корпоративний сайт', 'Corporate website'],
  ['commerce', 'Інтернет-магазин', 'E-commerce website'],
  ['telegram', 'Telegram-бот', 'Telegram bot'],
  ['crm', 'CRM-інтеграція', 'CRM integration'],
  ['automation', 'Автоматизація бізнесу', 'Business automation'],
  ['custom', 'Індивідуальна розробка', 'Custom development'],
  ['maintenance', 'Підтримка сайту', 'Website maintenance'],
]
const budgets = ['До $100', '$100–300', '$300–500', '$500–1,000', '$1,000+']
const endpoint = document.querySelector<HTMLMetaElement>('meta[name="ucan-brief-endpoint"]')?.content.trim()

const serviceForScope: Record<string, string> = {
  web: 'website',
  telegram: 'telegram',
  crm: 'crm',
  support: 'maintenance',
}

const channels = [
  ['telegram', 'Telegram', 'Telegram'],
  ['viber', 'Viber', 'Viber'],
  ['call', 'Дзвінок', 'Phone call'],
] as const
type Channel = typeof channels[number][0]
const draftKey='ucan-brief-network-draft'
type Draft={channel:Channel;mode:'quick'|'full';fields:Record<string,string>;selected:string[];id:string;body:string}
function readDraft():Draft|null{
  try {
    const value=JSON.parse(localStorage.getItem(draftKey)??'null')
    return value&&value.fields&&Array.isArray(value.selected)&&typeof value.id==='string'
      &&channels.some(([id])=>id===value.channel)?value:null
  } catch { return null }
}

type Status = 'idle' | 'sending' | 'preview' | 'telegram' | 'copied' | 'sent' | 'failed'

export default function ProjectBrief({
  uk,
  description,
  setDescription,
  scopeServices,
}: {
  uk: boolean
  description: string
  setDescription: (value: string) => void
  scopeServices: string[]
}) {
  const [draft]=useState(readDraft)
  const [saved,setSaved]=useState(Boolean(draft))
  const [channel,setChannel]=useState<Channel>(draft?.channel??'telegram')
  useEffect(()=>{
    if(draft?.fields.description&&!description)setDescription(draft.fields.description)
  },[]) // Restore once; later scope changes and edits take priority.
  const formRef = useRef<HTMLFormElement>(null)
  const pending = useRef(false)
  const attempt = useRef<{ body: string; id: string } | null>(draft?{body:draft.body,id:draft.id}:null)
  const [mode, setMode] = useState<'quick' | 'full'>(draft?.mode??'quick')
  const [status, setStatus] = useState<Status>('idle')
  const [choices, setChoices] = useState<Record<string, boolean>>(()=>Object.fromEntries((draft?.selected??[]).map(id=>[id,true])))
  const suggested = scopeServices.map(service => serviceForScope[service])
  const selected = services.filter(([id]) => choices[id] ?? suggested.includes(id)).map(([id]) => id)
  const [serviceError, setServiceError] = useState(false)
  const [deadline, setDeadline] = useState(draft?.fields.deadline??'')
  const t = (ua: string, en: string) => (uk ? ua : en)

  function validateAndCollect(form: HTMLFormElement) {
    if (!form.reportValidity()) return null
    const fields = new FormData(form)
    const contact = form.elements.namedItem('contact') as HTMLInputElement
    const value = String(fields.get('contact') ?? '').trim()
    const phone = value.replace(/[\s().-]/g, '')
    if (!(channel==='telegram'&&/^@[A-Za-z0-9_]{5,32}$/.test(value)) && !/^\+?\d{7,15}$/.test(phone)) {
      contact.setCustomValidity(channel==='telegram'?t('Введіть @username або номер телефону.', 'Enter a @username or a phone number.'):t('Введіть номер телефону.','Enter a phone number.'))
      contact.reportValidity()
      return null
    }
    if (!selected.length) {
      setServiceError(true)
      form.querySelector<HTMLInputElement>('input[name="services"]')?.focus()
      return null
    }
    const links = form.elements.namedItem('references') as HTMLTextAreaElement | null
    const references =
      mode === 'full'
        ? String(fields.get('references') ?? '')
            .trim()
            .split(/\s+/)
            .filter(Boolean)
        : []
    if (
      links &&
      (references.length > 5 ||
        references.some(link => {
          try {
            return !['https:', 'http:'].includes(new URL(link).protocol)
          } catch {
            return true
          }
        }))
    ) {
      links.setCustomValidity(
        t(
          'Додайте до п’яти повних посилань із https:// або http://.',
          'Enter up to five complete links beginning with https:// or http://.',
        ),
      )
      links.reportValidity()
      return null
    }

    const labels = services
      .filter(([id]) => selected.includes(id))
      .map(([, ua, en]) => t(ua, en))
      .join(', ')
    const budgetIndex = mode === 'full' ? String(fields.get('budget') ?? '') : ''
    const budget =
      budgetIndex === '0' ? t(budgets[0], 'Up to $100') : budgetIndex ? budgets[Number(budgetIndex)] : undefined

    const rows = [
      [t('Ім’я', 'Name'), fields.get('name')],
      [t('Компанія або бренд', 'Company or brand'), mode === 'full' ? fields.get('company') : ''],
      ['Email', mode === 'full' ? fields.get('email') : ''],
      [t('Канал зв’язку','Contact channel'), channels.find(([id])=>id===channel)?.[uk?1:2]],
      [t('Контакт', 'Contact'), value],
      [t('День дзвінка','Call day'), fields.get('callDay')],
      [t('Час дзвінка за Києвом','Call time in Kyiv'), fields.get('callTime')],
      [t('Послуги', 'Services'), labels],
      [t('Орієнтовний бюджет', 'Estimated budget'), budget],
      [t('Опис проєкту', 'Project summary'), description],
      [t('Бажаний дедлайн', 'Target deadline'), mode === 'full' ? fields.get('deadline') : ''],
      [t('Референси', 'Reference links'), references.join('\n')],
    ]
    const header = t('UCAN · Заявка на проєкт', 'UCAN · Project enquiry')
    const textContent =
      header +
      '\n\n' +
      rows
        .filter(([, entry]) => String(entry ?? '').trim())
        .map(([label, entry]) => `${label}: ${String(entry).trim()}`)
        .join('\n')

    return { fields, value, references, textContent }
  }

  function triggerDownload(content: string) {
    const url = URL.createObjectURL(new Blob([content], { type: 'text/plain;charset=utf-8' }))
    const download = document.createElement('a')
    download.href = url
    download.download = uk ? 'brief-ucan-uk.txt' : 'ucan-project-brief.txt'
    download.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    setStatus('preview')
  }

  async function copyBrief() {
    if (!formRef.current) return
    const collected = validateAndCollect(formRef.current)
    if (!collected) return
    try {
      await navigator.clipboard.writeText(collected.textContent)
      setStatus('copied')
    } catch {
      triggerDownload(collected.textContent)
    }
  }

  function downloadBrief() {
    if (!formRef.current) return
    const collected = validateAndCollect(formRef.current)
    if (!collected) return
    triggerDownload(collected.textContent)
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending.current || status === 'sent') return
    const collected = validateAndCollect(event.currentTarget)
    if (!collected) return
    const { fields, value, references, textContent } = collected

    if (!endpoint) {
      if (telegramURL) {
        window.open(telegramURL, '_blank', 'noopener,noreferrer')
        try {
          await navigator.clipboard.writeText(textContent)
          setStatus('telegram')
        } catch {
          triggerDownload(textContent)
        }
        return
      }
      triggerDownload(textContent)
      return
    }

    const body = JSON.stringify({
      name: String(fields.get('name') ?? '').trim(),
      company: String(fields.get('company') ?? '').trim(),
      email: String(fields.get('email') ?? '').trim(),
      contact: value,
      channel,
      callDay: fields.get('callDay'),
      callTime: fields.get('callTime'),
      timeZone: 'Europe/Kyiv',
      services: selected,
      budget: fields.get('budget'),
      description: description.trim(),
      deadline: fields.get('deadline'),
      references,
    })
    if (attempt.current?.body !== body) attempt.current = { body, id: crypto.randomUUID() }
    pending.current = true
    setStatus('sending')
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        credentials: 'omit',
        headers: { 'Content-Type': 'application/json', 'Idempotency-Key': attempt.current.id },
        body,
        signal: AbortSignal.timeout(12000),
      })
      const result = await response.json()
      if(!response.ok||result?.delivered!==true)throw new Error('Delivery not confirmed')
      setStatus('sent')
      try {localStorage.removeItem(draftKey)} catch { /* storage may be blocked */ }
      setSaved(false)
    } catch {
      try {
        const values=Object.fromEntries([...fields].filter(([name])=>name!=='services').map(([name,value])=>[name,String(value)]))
        localStorage.setItem(draftKey,JSON.stringify({channel,mode,fields:values,selected,body,id:attempt.current.id}))
        setSaved(true)
      } catch {setSaved(false)}
      setStatus('failed')
    } finally {
      pending.current = false
    }
  }

  const resetFeedback = () => {
    if (status !== 'idle' && status !== 'sending' && status !== 'sent') setStatus('idle')
  }

  return (
    <div className="project-card">
      <div className="brief-mode-switch" role="group" aria-label={t('Формат заявки', 'Brief format')}>
        <button
          type="button"
          aria-pressed={mode === 'quick'}
          onClick={() => {
            setMode('quick')
            resetFeedback()
          }}
        >
          {t('Швидка заявка · 30 сек', 'Quick enquiry · 30s')}
        </button>
        <button
          type="button"
          aria-pressed={mode === 'full'}
          onClick={() => {
            setMode('full')
            resetFeedback()
          }}
        >
          {t('Детальний бриф', 'Detailed brief')}
        </button>
      </div>

      <form ref={formRef} className="project-form" onSubmit={submit} onChange={resetFeedback}>
        <fieldset className="project-fields" disabled={status === 'sending' || status === 'sent'}>
          <fieldset className="project-chips" data-brief-field>
            <legend>{t('Як з вами зв’язатися?','How should we contact you?')}</legend>
            {channels.map(([id,ua,en])=><label key={id}>
              <input type="radio" name="channel" value={id} checked={id===channel} onChange={()=>{
                setChannel(id)
                formRef.current?.querySelector<HTMLInputElement>('[name="contact"]')?.setCustomValidity('')
              }}/>
              <span>{t(ua,en)}</span>
            </label>)}
          </fieldset>
          <div className="project-grid" data-brief-field>
            <label>
              {t('Ім’я', 'Your name')}
              <input name="name" defaultValue={draft?.fields.name} autoComplete="name" required maxLength={100} />
            </label>
            <label>
              {channel==='telegram'?t('Telegram або телефон', 'Telegram or phone'):t('Номер телефону','Phone number')}
              <input
                name="contact"
                required
                maxLength={64}
                defaultValue={draft?.fields.contact}
                inputMode={channel==='telegram'?'text':'tel'}
                placeholder={channel==='telegram'?'@username / +380…':'+380…'}
                onInput={event => event.currentTarget.setCustomValidity('')}
              />
            </label>
            {mode === 'full' && (
              <>
                <label>
                  {t('Компанія або бренд', 'Company or brand')}
                  <input name="company" defaultValue={draft?.fields.company} autoComplete="organization" maxLength={120} />
                </label>
                <label>
                  Email
                  <input
                    name="email"
                    defaultValue={draft?.fields.email}
                    type="email"
                    autoComplete="email"
                    maxLength={180}
                    placeholder="name@company.com"
                  />
                </label>
              </>
            )}
          </div>

          <fieldset className="project-chips" data-brief-field>
            <legend>
              {t('Що потрібно', 'What do you need?')} <small>{t('можна кілька', 'choose multiple')}</small>
            </legend>
            {services.map(([id, ua, en]) => (
              <label key={id}>
                <input
                  type="checkbox"
                  name="services"
                  value={id}
                  checked={selected.includes(id)}
                  onChange={event => {
                    const checked = event.target.checked
                    setChoices(previous => ({ ...previous, [id]: checked }))
                    setServiceError(false)
                  }}
                />
                <span>{t(ua, en)}</span>
              </label>
            ))}
            {serviceError && <p role="alert">{t('Оберіть хоча б одну послугу.', 'Choose at least one service.')}</p>}
          </fieldset>

          {mode === 'full' && (
            <fieldset className="project-chips" data-brief-field>
              <legend>{t('Орієнтовний бюджет', 'Estimated budget')}</legend>
              {budgets.map((budget, i) => (
                <label key={budget}>
                  <input type="radio" name="budget" value={String(i)} defaultChecked={draft?.fields.budget===String(i)} />
                  <span>{i === 0 ? t(budget, 'Up to $100') : budget}</span>
                </label>
              ))}
            </fieldset>
          )}

          <label data-brief-field>
            {t('Розкажіть про проєкт', 'Describe the project')}
            <textarea
              name="description"
              rows={mode === 'quick' ? 3 : 4}
              required
              maxLength={1500}
              value={description}
              onChange={event => setDescription(event.target.value)}
              placeholder={t(
                'Що потрібно зробити і якого результату очікуєте?',
                'What would you like to build or improve?',
              )}
            />
          </label>

          <details className="brief-call">
            <summary>{t('Зручний час для дзвінка (необов’язково)','Preferred call time (optional)')}</summary>
            <div className="project-grid">
              <label>{t('День','Day')}<input type="date" name="callDay" defaultValue={draft?.fields.callDay}/></label>
              <label>{t('Час за Києвом','Time in Kyiv')}<input type="time" name="callTime" defaultValue={draft?.fields.callTime}/></label>
            </div>
          </details>

          {mode === 'full' && (
            <div className="project-grid" data-brief-field>
              <label>
                {t('Бажаний дедлайн', 'Target deadline')}
                <span className="deadline-field" data-filled={Boolean(deadline)}>
                  <span aria-hidden="true">
                    {deadline ? deadline.split('-').reverse().join(uk ? '.' : '/') : t('Оберіть дату', 'Choose a date')}
                  </span>
                  <i aria-hidden="true" />
                  <input
                    name="deadline"
                    type="date"
                    value={deadline}
                    onChange={event => setDeadline(event.target.value)}
                  />
                </span>
              </label>
              <label>
                {t('Посилання на референси', 'Reference links')}
                <textarea
                  name="references"
                  defaultValue={draft?.fields.references}
                  rows={2}
                  maxLength={700}
                  placeholder="https://"
                  onInput={event => event.currentTarget.setCustomValidity('')}
                />
              </label>
            </div>
          )}
        </fieldset>

        <button className="button project-submit" type="submit" disabled={status === 'sending' || status === 'sent'}>
          {status === 'sending'
            ? t('Надсилаємо…', 'Sending…')
            : status === 'sent'
              ? t('Бриф надіслано', 'Brief sent')
              : endpoint
                ? t('Надіслати бриф', 'Send brief')
                : telegramURL
                  ? t('Скопіювати й відкрити Telegram', 'Copy and open Telegram')
                  : t('Завантажити бриф', 'Download brief')}
        </button>

        {telegramURL&&<a className="brief-telegram" href={telegramURL}>{t('Написати напряму в Telegram','Message directly on Telegram')}</a>}
        {!endpoint && (
          <div className="brief-alt-actions">
            <button type="button" onClick={copyBrief}>
              {status === 'copied' ? t('Текст скопійовано ✓', 'Copied to clipboard ✓') : t('Скопіювати текст', 'Copy brief text')}
            </button>
            <button type="button" onClick={downloadBrief}>
              {t('Завантажити .txt', 'Download .txt')}
            </button>
          </div>
        )}

        <p className="project-status" data-state={status} role="status">
          {status === 'telegram' &&
            t(
              'Текст скопійовано. Вставте його в чат Telegram і надішліть.',
              'Text copied. Paste it into the Telegram chat and send it.',
            )}
          {status === 'copied' &&
            t(
              'Бриф скопійовано — можете вставити його в Telegram або лист.',
              'Brief copied — paste it directly into Telegram or email.',
            )}
          {status === 'preview' && t('Файл брифу збережено на пристрій.', 'Your brief file has been downloaded.')}
          {status === 'sent' && t('Бриф доставлено команді UCAN.', 'Your brief reached the UCAN team.')}
          {status === 'failed' &&
            t('Доставку не підтверджено. Спробуйте ще раз.', 'Delivery could not be confirmed. Try again.')}
          {saved&&status!=='sent'&&t(' Чернетку збережено в цьому браузері.', ' Your draft is saved in this browser.')}
        </p>
      </form>
    </div>
  )
}
