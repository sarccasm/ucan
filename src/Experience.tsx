import { Component, lazy, Suspense, useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { workflows } from './workflows'

const Scene = lazy(() => import('./Scene'))

class CanvasBoundary extends Component<{children:ReactNode; onFail:()=>void},{failed:boolean}> {
  state = {failed:false}
  static getDerivedStateFromError() { return {failed:true} }
  componentDidCatch() { this.props.onFail() }
  render() { return this.state.failed ? null : this.props.children }
}

export default function Experience({uk,reduced,onPick}:{uk:boolean;reduced:boolean;onPick:(goal:string)=>void}) {
  const options = workflows[uk ? 'uk' : 'en']
  const [scenario,setScenario] = useState(0)
  const [stage,setStage] = useState(-1)
  const [available,setAvailable] = useState(false)
  const [visible,setVisible] = useState(false)
  const [ready,setReady] = useState(false)
  const failed = useRef(false)
  const viewport = useRef<HTMLDivElement>(null)
  const flow = options[scenario]
  const selected = stage < 0 ? undefined : flow.steps[stage]
  useEffect(() => {
    const element = viewport.current
    if (!element) return
    const probe = document.createElement('canvas').getContext('webgl2')
    if (!probe) return
    probe.getExtension('WEBGL_lose_context')?.loseContext()
    const observer = new IntersectionObserver(([entry]) => {
      setVisible(entry.isIntersecting)
      if (entry.isIntersecting && !failed.current) setAvailable(true)
    }, {rootMargin:'120px'})
    observer.observe(element)
    return () => observer.disconnect()
  },[])
  const onReady = useCallback(() => setReady(true),[])
  const onFail = useCallback(() => { failed.current = true; setReady(false); setAvailable(false) },[])
  const start = uk ? 'Показати перший крок' : 'Show the first step'
  return <section id="demo" className="workflow" tabIndex={-1} aria-labelledby="demo-title">
    <header className="workflow-header">
      <p className="eyebrow">{uk ? 'Інтерактивний приклад' : 'Interactive example'}</p>
      <h2 id="demo-title">{uk ? 'Як працює зв’язана система' : 'How a connected system works'}</h2>
      <fieldset className="workflow-options">
        <legend className="sr-only">{uk ? 'Оберіть бізнес-процес' : 'Choose a workflow'}</legend>
        {options.map(({label},i) => <label key={label}>
          <input type="radio" name="scenario" checked={scenario===i} onChange={() => {setScenario(i);setStage(-1)}} />
          <span>{label}</span>
        </label>)}
      </fieldset>
    </header>
    <div className="workflow-body">
      <div className="workflow-result">
        <div aria-live="polite" aria-atomic="true">
          <h3>{selected?.action ?? (uk ? 'Від першої дії до результату' : 'From the first action to the outcome')}</h3>
          <p>{selected?.result ?? flow.intro}</p>
        </div>
        <div className="workflow-actions">
          <button className="button" type="button" onClick={() => setStage(stage===2 ? -1 : stage+1)}>
            {stage < 0 ? start : stage===2 ? (uk ? 'Почати спочатку' : 'Start over') : (uk ? 'Наступний крок' : 'Next step')}
          </button>
          <a href="#contacts" onClick={() => onPick(flow.goal)}>{uk ? 'Додати сценарій до брифу' : 'Add workflow to my brief'}</a>
        </div>
      </div>
      <div ref={viewport} className="workflow-stage" data-ready={ready}>
        <div className="workflow-illustration" aria-hidden="true">
          {flow.steps.map(({system},i) => <span key={system} data-active={i===stage}><i/></span>)}
        </div>
        {available && <div className="canvas"><CanvasBoundary onFail={onFail}><Suspense fallback={null}>
          <Scene {...{stage,scenario,reduced,visible,onReady,onFail}} />
        </Suspense></CanvasBoundary></div>}
        <ol className="workflow-nodes" aria-label={uk ? 'Етапи процесу' : 'Workflow steps'}>
          {flow.steps.map(({system},i) => <li key={system}><button type="button" onClick={() => setStage(i)}
            aria-current={stage===i ? 'step' : undefined}>{system}</button></li>)}
        </ol>
      </div>
    </div>
  </section>
}
