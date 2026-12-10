import { useState } from 'react'

export default function ServicePreview({kind,uk,repair=false}:{kind:string;uk:boolean;repair?:boolean}){
  const [stage,setStage]=useState(0)
  const say=(ua:string,en:string)=>uk?ua:en
  const labels=[say('Сайт','Website'),'Telegram','CRM']
  return <div className={`bento-preview bento-${kind}`}>
    {kind==='web'&&<div className="bento-screen">
      <div className="bento-bar">● ● ● <span>{repair?'Watch Store Service':'UCAN'}</span></div>
      <strong>{repair?say('Запис на ремонт годинника','Watch repair booking'):say('Бронювання студії','Studio booking')}</strong>
      <div className="bento-slot">{say('П’ятниця · 15:00','Friday · 3:00 PM')}</div>
      <button type="button" aria-pressed={Boolean(stage)} onClick={()=>setStage(1-stage)}>{stage?say('Час заброньовано ✓','Slot booked ✓'):say('Забронювати час','Book a slot')}</button>
    </div>}
    {kind==='telegram'&&<div className="bento-phone">
      <div className="bento-bar">Telegram <span>UCAN Bot</span></div>
      <p>{say('Чи є вільний час у п’ятницю?','Is there a slot on Friday?')}</p>
      {stage===1&&<p className="bento-reply" role="status">{say('Так, о 15:00. Забронювати?','Yes, at 3 PM. Shall I book it?')}</p>}
      <button type="button" aria-expanded={stage===1} onClick={()=>setStage(1-stage)}>{stage?say('Сховати відповідь','Hide reply'):say('Показати відповідь','Show reply')}</button>
    </div>}
    {kind==='crm'&&<div className="bento-screen">
      <div className="bento-bar">CRM <span>{say('Воронка','Pipeline')}</span></div>
      <div className="bento-pipeline">
        {[say('Нова заявка','New enquiry'),say('У роботі','In progress')].map((label,i)=><div key={label}><span>{label}</span>{i===stage&&<strong>{say('Фотостудія','Photo studio')}</strong>}</div>)}
      </div>
      <button type="button" aria-pressed={Boolean(stage)} onClick={()=>setStage(1-stage)}>{stage?say('Повернути заявку','Move enquiry back'):say('Взяти в роботу','Move to in progress')}</button>
    </div>}
    {kind==='automation'&&<div className="bento-screen">
      <div className="bento-bar">{say('Маршрут заявки','Enquiry route')}</div>
      <div className="bento-route" data-stage={stage}>{labels.map((label,i)=><span key={label} data-visited={i<=stage}>{label}</span>)}</div>
      <button type="button" onClick={()=>setStage((stage+1)%3)}>{stage===2?say('Повторити','Replay'):say('Передати далі','Pass to next step')}</button>
    </div>}
  </div>
}
