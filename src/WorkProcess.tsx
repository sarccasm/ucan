import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import ScrollTrigger from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const processCopy = {
  uk: {
    title:'Як проходить проєкт',
    intro:'На кожному етапі зрозуміло, над чим працюємо, які рішення потрібно погодити та що буде далі.',
    steps:[
      ['Короткий дзвінок','За 20 хвилин обговорюємо задачу, поточні інструменти й пріоритети.'],
      ['Демо та кошторис','Показуємо демо до оплати й фіксуємо ціну та строки для погодженого обсягу.'],
      ['Розробка й запуск','Розробляємо й запускаємо рішення з оплатою двома частинами 50/50.'],
      ['Передача доступів','Передаємо погоджені доступи й протягом 14 днів вносимо правки в межах погодженого функціоналу.'],
    ],
    highlights:[
      ['Орієнтовно 1–2 тижні','Лендинг або Telegram-бот для прийому заявок'],
      ['Орієнтовно 3–4 тижні','Зв’язка сайту, бота та CRM із маршрутизацією'],
      ['14 днів після запуску','Погоджені правки вже включені у вартість старту'],
    ],
  },
  en: {
    title:'How a project works',
    intro:'At each stage, you know what we’re working on, which decisions need approval and what comes next.',
    steps:[
      ['Intro call','We spend 20 minutes discussing your goal, tools and priorities.'],
      ['Demo and quote','We show a demo before payment and fix the price and timing for the agreed scope.'],
      ['Build and launch','We build and launch the solution with payment split 50/50.'],
      ['Access handover','We hand over the agreed access and include in-scope revisions for 14 days.'],
    ],
    highlights:[
      ['Typically 1–2 weeks','Focused landing page or Telegram enquiry bot'],
      ['Typically 3–4 weeks','Connected website, bot and CRM workflow'],
      ['14 days post-launch','Agreed scope revisions included after go-live'],
    ],
  },
}

export default function WorkProcess({uk,reduced}:{uk:boolean;reduced:boolean}){
  const timeline=useRef<HTMLOListElement>(null)
  const copy=uk?processCopy.uk:processCopy.en

  useEffect(()=>{
    const list=timeline.current
    if(!list||reduced)return
    const steps=[...list.querySelectorAll<HTMLElement>('.process-stage')]
    const markers=steps.map(step=>step.querySelector<HTMLElement>('.process-marker')!)
    const mobile=matchMedia('(max-width:760px)')
    let thresholds=steps.map((_,index)=>index/(steps.length-1))

    function measure(){
      const origin=list!.getBoundingClientRect()
      const centers=markers.map(marker=>{
        const box=marker.getBoundingClientRect()
        return mobile.matches?box.top-origin.top+box.height/2:box.left-origin.left+box.width/2
      })
      const first=centers[0]
      const length=Math.max(1,centers[centers.length-1]-first)
      thresholds=centers.map(center=>(center-first)/length)
      list!.style.setProperty('--timeline-origin',`${first}px`)
      list!.style.setProperty('--timeline-length',`${length}px`)
    }

    function render(progress:number){
      list!.style.setProperty('--timeline-fill',String(progress))
      steps.forEach((step,i)=>{
        const distance=progress-thresholds[i]
        step.toggleAttribute('data-reached',distance>=-0.00001)
        step.style.setProperty('--stage-in',String(i===0?1:gsap.parseEase('power1.inOut')(gsap.utils.clamp(0,1,(distance+.085)/.085))))
      })
    }

    measure()
    const trigger=ScrollTrigger.create({
      trigger:list,
      start:()=>mobile.matches?'top 76%':'top 88%',
      end:()=>mobile.matches?'bottom 73%':'bottom 43%',
      onRefresh:self=>{measure();render(self.progress)},
      onUpdate:self=>render(self.progress),
    })
    list.setAttribute('data-motion','')
    render(trigger.progress)
    return ()=>{
      trigger.kill()
      list.removeAttribute('data-motion')
      for(const name of ['--timeline-origin','--timeline-length','--timeline-fill'])list.style.removeProperty(name)
      steps.forEach(step=>{step.removeAttribute('data-reached');step.style.removeProperty('--stage-in')})
    }
  },[reduced])

  return <section id="approach" tabIndex={-1} className="work-process" aria-labelledby="process-heading">
    <div className="shell block-pad">
      <div className="process-heading" data-reveal>
        <h2 id="process-heading">{copy.title}</h2>
        <p>{copy.intro}</p>
      </div>
      <ol className="process-timeline" ref={timeline}>
        {copy.steps.map(([title,description],index)=><li className="process-stage" key={title}>
          <span className="process-marker" aria-hidden="true">{String(index+1).padStart(2,'0')}</span>
          <div className="process-stage-copy">
            <h3>{title}</h3>
            <p>{description}</p>
          </div>
        </li>)}
      </ol>
      <dl className="process-highlights">
        {copy.highlights.map(([metric,caption])=><div key={metric}>
          <dt>{metric}</dt>
          <dd>{caption}</dd>
        </div>)}
      </dl>
    </div>
  </section>
}
