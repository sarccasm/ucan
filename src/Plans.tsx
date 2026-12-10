import { useState } from 'react'
import { offerings } from './offerings'

export const plans = [
  {name:'START', minimum:3000, slugs:['web'], features:[]},
  {name:'BUSINESS', minimum:null, slugs:['web','telegram'], features:[]},
  {name:'PREMIUM AI', minimum:null, slugs:['web','telegram'], features:['ai']},
] as const

export function launchEstimate(uk:boolean){
  return uk?'Базовий лендинг — орієнтовно 5–10 робочих днів після погодження обсягу.':'A basic landing page takes approximately 5–10 business days after scope approval.'
}

export function basePrice(amount:number,uk:boolean){
  return `${uk?'від':'from'} ${new Intl.NumberFormat(uk?'uk-UA':'en-GB').format(amount)} ${uk?'грн':'UAH'}`
}

export function Plans({uk,onPick}:{uk:boolean;onPick:(items:string,slugs:string[])=>void}){
  const words=uk?offerings.uk:offerings.en
  return <section id="plans" className="shell block-pad" aria-labelledby="plans-title">
    <div className="business-intro" data-reveal>
      <h2 id="plans-title">{uk?'Пакети для запуску':'Launch packages'}</h2>
      <p>{uk?'Почніть із сайту або одразу підключіть приймання заявок у Telegram. CRM та додаткові інтеграції оцінимо за вашим процесом.':'Start with a website or connect Telegram enquiries from day one. CRM and further integrations are scoped around your workflow.'}</p>
    </div>
    <div className="ucan-plans">{plans.map((plan,index)=>{
      const copy=words.packages[index]
      return <article className="service-entry" key={plan.name}>
        <p className="eyebrow">{plan.name}</p>
        <h3>{copy.title}</h3>
        <strong>{plan.minimum===null?(uk?'Індивідуальна оцінка':'Custom quote'):(uk?'3 000 грн':'UAH 3,000')}</strong>
        <p>{copy.body}</p>
        <ul>
          <li>{uk?'Адаптивний сайт із формою заявки':'Responsive website with an enquiry form'}</li>
          {index>0&&<li>{uk?'Сповіщення про заявки в Telegram':'Telegram enquiry notifications'}</li>}
          {index===2&&<li>{uk?'ШІ-відповіді за матеріалами бізнесу':'AI replies based on your materials'}</li>}
        </ul>
        <p>{index===0?launchEstimate(uk):uk?'Строк запуску узгоджуємо після оцінки.':'We agree the launch date after scoping.'}</p>
        <a className="button" href="#contacts" onClick={()=>onPick(copy.goal,[...plan.slugs])}>{uk?'Обрати пакет':'Choose package'}</a>
      </article>
    })}</div>
    <dl className="ucan-rates">
      {(uk?[
        ['Лендинг / сайт під ключ','3 000 грн'],
        ['Базовий інтернет-магазин','8 200 грн'],
        ['Додаткові модулі: кошик, CRM, Telegram-боти','1 500–7 000 грн'],
        ['NFC-картки','500–700 грн'],
        ['QR-коди','Безкоштовно — 1 200 грн'],
        ['Хостинг','500 грн / рік'],
        ['Домен','640 грн / рік'],
        ['Обслуговування сайту та SEO','1 000–4 000 грн / міс.'],
        ['Технічні правки після перших 14 днів','Від 300 грн'],
      ]:[
        ['Turnkey landing page or website','UAH 3,000'],
        ['Basic online store','UAH 8,200'],
        ['Add-on modules: cart, CRM, Telegram bots','UAH 1,500–7,000'],
        ['NFC cards','UAH 500–700'],
        ['QR codes','Free to UAH 1,200'],
        ['Hosting','UAH 500 / year'],
        ['Domain','UAH 640 / year'],
        ['Website care and SEO','UAH 1,000–4,000 / month'],
        ['Technical revisions after the first 14 days','From UAH 300'],
      ]).map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
    </dl>
    <p className="business-note">{words.terms}</p>
    <p className="business-note"><strong>{uk?'Швидкий старт. ':'Quick start. '}</strong>{uk?'Запустіть сайт для одного сценарію, наприклад запису чи заявки. Бота та CRM можна додати після запуску.':'Launch a site for one workflow, such as booking or enquiries. Add the bot and CRM after launch.'}</p>
  </section>
}

export function HeroWorkflow({uk}:{uk:boolean}){
  const [active,setActive]=useState(0)
  const stages=uk?[
    ['Сайт / Instagram','Клієнт залишає запит на запис.'],
    ['CRM','Заявка отримує статус і відповідального.'],
    ['Telegram-бот','Бот підтверджує запис у підключеному чаті.'],
    ['Нагадування','Клієнт отримує повідомлення перед візитом.'],
  ]:[
    ['Website / Instagram','A customer asks to book an appointment.'],
    ['CRM','The enquiry gets a status and an owner.'],
    ['Telegram bot','The bot confirms the booking in the connected chat.'],
    ['Reminder','The customer gets a message before the visit.'],
  ]
  return <div className="hero-workflow">
    <p>{uk?'Приклад автоматизації запису':'Example booking workflow'}</p>
    <ol>{stages.map(([label],index)=><li key={label}><button type="button" aria-pressed={active===index} onClick={()=>setActive(index)}>{label}</button></li>)}</ol>
    <p className="hero-workflow-status" role="status">{stages[active][1]}</p>
  </div>
}
