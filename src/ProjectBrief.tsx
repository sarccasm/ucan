import { useEffect, useRef, useState, type FormEvent } from 'react'
import gsap from 'gsap'

const services = [
  ['landing','Лендинг','Landing page'],['corporate','Корпоративний сайт','Corporate website'],
  ['commerce','Інтернет-магазин','E-commerce website'],['telegram','Telegram-бот','Telegram bot'],
  ['crm','CRM-інтеграція','CRM integration'],['automation','Автоматизація бізнесу','Business automation'],
  ['custom','Індивідуальна розробка','Custom development'],['maintenance','Підтримка сайту','Website maintenance'],
]
const budgets=['До $100','$100–300','$300–500','$500–1,000','$1,000+']
const endpoint=document.querySelector<HTMLMetaElement>('meta[name="ucan-brief-endpoint"]')?.content.trim()

export default function ProjectBrief({uk,open,onClose,description,setDescription}:{
  uk:boolean;open:boolean;onClose:()=>void;description:string;setDescription:(value:string)=>void
}){
  const dialog=useRef<HTMLDialogElement>(null)
  const pending=useRef(false)
  const attempt=useRef<{body:string;id:string}|null>(null)
  const [status,setStatus]=useState<'idle'|'sending'|'preview'|'sent'|'failed'>('idle')
  const [selected,setSelected]=useState<string[]>([])
  const [serviceError,setServiceError]=useState(false)
  const t=(ua:string,en:string)=>uk?ua:en

  useEffect(()=>{
    const node=dialog.current
    if(!node||!open)return
    if(!node.open)node.showModal()
    if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
    const ctx=gsap.context(()=>{
      gsap.from('.project-card',{y:16,opacity:0,duration:.26,ease:'power2.out'})
      gsap.from('[data-brief-field]',{y:7,opacity:0,duration:.23,stagger:.028,delay:.07,ease:'power2.out'})
    },node)
    return ()=>ctx.revert()
  },[open])

  async function submit(event:FormEvent<HTMLFormElement>){
    event.preventDefault()
    if(pending.current||status==='sent')return
    const form=event.currentTarget
    const fields=new FormData(form)
    const contact=form.elements.namedItem('contact') as HTMLInputElement
    const value=String(fields.get('contact')).trim()
    const phone=value.replace(/[\s().-]/g,'')
    if(!/^@[A-Za-z0-9_]{5,32}$/.test(value)&&!/^\+?\d{7,15}$/.test(phone)){
      contact.setCustomValidity(t('Введіть @username або номер телефону.','Enter a @username or a phone number.'))
      contact.reportValidity()
      return
    }
    if(!selected.length){
      setServiceError(true)
      form.querySelector<HTMLInputElement>('input[name="services"]')?.focus()
      return
    }
    const links=form.elements.namedItem('references') as HTMLTextAreaElement
    const references=String(fields.get('references')).trim().split(/\s+/).filter(Boolean)
    if(references.length>5||references.some(link=>{
      try{return !['https:','http:'].includes(new URL(link).protocol)}catch{return true}
    })){
      links.setCustomValidity(t('Додайте до п’яти повних посилань із https:// або http://.','Enter up to five complete links beginning with https:// or http://.'))
      links.reportValidity()
      return
    }
    if(!endpoint){setStatus('preview');return}

    const body=JSON.stringify({
      name:String(fields.get('name')).trim(),company:String(fields.get('company')).trim(),
      email:String(fields.get('email')).trim(),contact:value,services:selected,
      budget:fields.get('budget'),description:description.trim(),deadline:fields.get('deadline'),references,
    })
    if(attempt.current?.body!==body)attempt.current={body,id:crypto.randomUUID()}
    pending.current=true
    setStatus('sending')
    try{
      const response=await fetch(endpoint,{
        method:'POST',credentials:'omit',headers:{'Content-Type':'application/json','Idempotency-Key':attempt.current.id},
        body,signal:AbortSignal.timeout(12000),
      })
      const result=await response.json()
      setStatus(response.ok&&result?.delivered===true?'sent':'failed')
    }catch{setStatus('failed')}
    finally{pending.current=false}
  }

  return <dialog ref={dialog} className="project-dialog" aria-labelledby="project-brief-title" onClose={onClose}
    onClick={event=>{if(event.target===event.currentTarget)event.currentTarget.close()}}>
    <div className="project-card">
      <header className="project-head">
        <h2 id="project-brief-title">{t('Заповнити бриф','Project brief')}</h2>
        <button type="button" className="project-close" aria-label={t('Закрити бриф','Close brief')} onClick={()=>dialog.current?.close()}>×</button>
      </header>
      <form className="project-form" onSubmit={submit} onChange={()=>{if(status==='preview'||status==='failed')setStatus('idle')}}>
        <fieldset className="project-fields" disabled={status==='sending'||status==='sent'}>
          <div className="project-grid" data-brief-field>
            <label>{t('Ім’я та прізвище','Full name')}<input name="name" autoComplete="name" required maxLength={100}/></label>
            <label>{t('Компанія або бренд','Company or brand')}<input name="company" autoComplete="organization" required maxLength={120}/></label>
            <label>Email<input name="email" type="email" autoComplete="email" required maxLength={180} placeholder="name@company.com"/></label>
            <label>{t('Telegram або телефон','Telegram or phone')}<input name="contact" required maxLength={64} placeholder="@username / +380…" onInput={event=>event.currentTarget.setCustomValidity('')}/></label>
          </div>
          <fieldset className="project-chips" data-brief-field>
            <legend>{t('Що потрібно','What do you need?')} <small>{t('можна кілька','choose multiple')}</small></legend>
            {services.map(([id,ua,en])=><label key={id}><input type="checkbox" name="services" value={id} checked={selected.includes(id)} onChange={event=>{
              setSelected(previous=>event.target.checked?[...previous,id]:previous.filter(value=>value!==id))
              setServiceError(false)
            }}/><span>{t(ua,en)}</span></label>)}
            {serviceError&&<p role="alert">{t('Оберіть хоча б одну послугу.','Choose at least one service.')}</p>}
          </fieldset>
          <fieldset className="project-chips" data-brief-field>
            <legend>{t('Орієнтовний бюджет','Estimated budget')}</legend>
            {budgets.map((budget,i)=><label key={budget}><input required type="radio" name="budget" value={String(i)}/><span>{i===0?t(budget,'Up to $100'):budget}</span></label>)}
          </fieldset>
          <label data-brief-field>{t('Розкажіть про проєкт','Describe the project')}<textarea name="description" rows={4} required maxLength={1500} value={description} onChange={event=>setDescription(event.target.value)} placeholder={t('Що потрібно зробити і якого результату очікуєте?','What would you like to build or improve?')}/></label>
          <div className="project-grid" data-brief-field>
            <label>{t('Бажаний дедлайн','Target deadline')}<input name="deadline" type="date"/></label>
            <label>{t('Посилання на референси','Reference links')}<textarea name="references" rows={2} maxLength={700} placeholder="https://" onInput={event=>event.currentTarget.setCustomValidity('')}/></label>
          </div>
        </fieldset>
        {!endpoint&&<p className="project-note">{t('Демо. Дані залишаються у формі й нікуди не надсилаються.','Demo. Your details stay in the form and are not sent.')}</p>}
        <button className="button project-submit" type="submit" disabled={status==='sending'||status==='sent'}>
          {status==='sending'?t('Надсилаємо…','Sending…'):status==='sent'?t('Бриф надіслано','Brief sent'):endpoint?t('Надіслати бриф','Send brief'):t('Перевірити бриф','Check brief')}
        </button>
        <p className="project-status" data-state={status} role="status">
          {status==='preview'&&t('Бриф заповнено. Це демонстрація, дані не надіслано.','Your brief is complete. This is a demo and nothing was sent.')}
          {status==='sent'&&t('Бриф доставлено команді UCAN.','Your brief reached the UCAN team.')}
          {status==='failed'&&t('Доставку не підтверджено. Спробуйте ще раз.','Delivery could not be confirmed. Try again.')}
        </p>
      </form>
    </div>
  </dialog>
}
