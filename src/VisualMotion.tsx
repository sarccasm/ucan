import { Component, lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react'
import type { FieldInput } from './HeroField'

const SystemSculpture = lazy(() => import('./SystemSculpture'))

class FieldBoundary extends Component<{ children:ReactNode }, { failed:boolean }> {
  state={failed:false}
  static getDerivedStateFromError() { return {failed:true} }
  render() {return this.state.failed ? null : this.props.children}
}

export function HeroMotion({reduced}:{reduced:boolean}) {
  const parent=useRef<HTMLDivElement>(null)
  const input=useRef<FieldInput>({x:0,y:0,progress:0,active:false})
  const [enabled,setEnabled]=useState(false)
  const [visible,setVisible]=useState(false)
  const [ready,setReady]=useState(false)
  useEffect(() => {
    const target=parent.current
    const zone=target?.closest('section')
    if (!zone || reduced) return
    const supported=document.createElement('canvas').getContext('webgl2')
    if (!supported) return
    supported.getExtension('WEBGL_lose_context')?.loseContext()
    const observer=new IntersectionObserver(([entry]) => {
      if(entry.isIntersecting) setEnabled(true)
      setVisible(entry.isIntersecting)
    })
    observer.observe(zone)
    const track=(event:PointerEvent) => {
      const box=zone.getBoundingClientRect()
      input.current.x=(event.clientX-box.left)/box.width*2-1
      input.current.y=1-(event.clientY-box.top)/box.height*2
      input.current.active=true
    }
    const reset=()=>{input.current.active=false}
    const scroll=()=>{input.current.progress=Math.min(1,Math.max(0,-zone.getBoundingClientRect().top/zone.clientHeight))}
    zone.addEventListener('pointermove',track)
    zone.addEventListener('pointerleave',reset)
    zone.addEventListener('pointerup',reset)
    zone.addEventListener('pointercancel',reset)
    window.addEventListener('scroll',scroll,{passive:true})
    scroll()
    return ()=>{
      observer.disconnect()
      zone.removeEventListener('pointermove',track)
      zone.removeEventListener('pointerleave',reset)
      zone.removeEventListener('pointerup',reset)
      zone.removeEventListener('pointercancel',reset)
      window.removeEventListener('scroll',scroll)
    }
  },[reduced])
  return <div ref={parent} className="hero-art" data-ready={ready && !reduced} aria-hidden="true">
    <div className="signal-fallback"><i/><i/><i/></div>
    {enabled && !reduced && <FieldBoundary><Suspense fallback={null}>
      <SystemSculpture input={input} visible={visible} ready={()=>setReady(true)} fail={()=>{setReady(false);setEnabled(false)}} />
    </Suspense></FieldBoundary>}
  </div>
}

export function BriefTransition({uk}:{uk:boolean}) {
  return <section className="brief-transition" aria-labelledby="brief-transition-title">
    <div className="transition-art" aria-hidden="true">
      {[0,1,2,3,4,5,6,7].map(i => <i key={i} style={{'--depth':i} as React.CSSProperties}/>)}
    </div>
    <div className="shell transition-copy">
      <h2 id="brief-transition-title">{uk ? 'З’єднаймо ваші інструменти' : 'Connect your tools'}</h2>
      <a className="button" href="#contacts">{uk ? 'Підготувати бриф' : 'Prepare a brief'}</a>
    </div>
  </section>
}
