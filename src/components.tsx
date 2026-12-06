import { useState, type FormEvent } from 'react'
import { AnimatePresence, motion } from 'motion/react'

export function Services({ items, reduced }: { items: string[][]; reduced: boolean }) {
  const [selected,setSelected] = useState<number | null>(0)
  return <div className="service-list">{items.map(([title,body],index) => {
    const open = selected===index
    return <div className="service" key={title}>
      <h3><button aria-expanded={open} aria-controls={`service-${index}`} onClick={() => setSelected(open ? null : index)}>
        <span className="service-index">{String(index+1).padStart(2,'0')}</span>{title}<span className="service-icon" aria-hidden="true">{open ? '−' : '+'}</span>
      </button></h3>
      <div id={`service-${index}`}>
        <AnimatePresence initial={false}>{open && <motion.div className="service-description"
          initial={{height:0,opacity:0}} animate={{height:'auto',opacity:1}} exit={{height:0,opacity:0}}
          transition={{duration:reduced ? 0 : .24}}>
          <p>{body}</p>
        </motion.div>}</AnimatePresence>
      </div>
    </div>
  })}</div>
}

export function Brief({uk, download, improvement, setImprovement}: {uk:boolean; download:string; improvement:string; setImprovement:(value:string)=>void}) {
  const fields = uk ? ['Бізнес-ціль','Поточні інструменти','Що потрібно покращити'] : ['Business goal','Current tools','What needs to improve']
  const [saved,setSaved] = useState(false)
  function exportBrief(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    for (const input of Array.from(form.querySelectorAll('textarea'))) {
      if (input.value.trim()) continue
      input.setCustomValidity(uk ? 'Додайте короткий опис.' : 'Add a short description.')
      input.reportValidity()
      return
    }
    const content = fields.map((label,i) => `${label}\n${String(data.get(String(i))).trim()}`).join('\n\n')
    const blob = new Blob(['\uFEFF', `UCAN\n\n${content}\n`],{type:'text/plain;charset=utf-8'})
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href=url
    link.download=uk ? 'ucan-brief-uk.txt' : 'ucan-brief.txt'
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(url),1000)
    setSaved(true)
  }
  return <form className="brief" onSubmit={exportBrief}>
    <p>{uk ? 'Заповніть бриф і збережіть його на своєму пристрої.' : 'Fill in a project brief and save a copy to your device.'}</p>
    {fields.map((label,i) => <label key={label}>{label}
      <textarea name={String(i)} value={i === 2 ? improvement : undefined} rows={2} required maxLength={1000} onChange={event => {
        event.currentTarget.setCustomValidity('')
        if (i === 2) setImprovement(event.currentTarget.value)
        setSaved(false)
      }} />
    </label>)}
    <div className="brief-actions"><button className="button" type="submit">{uk ? 'Зберегти бриф' : 'Save project brief'}</button>
      <a href={uk?'./project-brief-uk.txt':'./project-brief.txt'} download>{download}</a></div>
    <p className="status" role="status">{saved ? (uk ? 'Бриф підготовлено. Перевірте завантаження браузера.' : 'Brief prepared. Check your browser downloads.') : ''}</p>
  </form>
}
