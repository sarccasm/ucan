import { Component, lazy, Suspense, useCallback, useEffect, useRef, useState, type ReactNode } from 'react'

const PassageScene=lazy(()=>import('./PassageScene'))

class PassageBoundary extends Component<{children:ReactNode;onFail:()=>void},{failed:boolean}> {
  state={failed:false}
  static getDerivedStateFromError(){return {failed:true}}
  componentDidCatch(){this.props.onFail()}
  render(){return this.state.failed?null:this.props.children}
}

export default function DoorEntrance({uk,reduced}:{uk:boolean;reduced:boolean}){
  const track=useRef<HTMLElement>(null)
  const selection=useRef<{stage:number;id:number}|null>(null)
  const [selected,setSelected]=useState(-1)
  const onSelect=useCallback((stage:number)=>{
    selection.current={stage,id:(selection.current?.id??0)+1}
    setSelected(stage)
  },[])
  const [supported,setSupported]=useState(false)
  const [ready,setReady]=useState(false)
  const onReady=useCallback(()=>setReady(true),[])
  const onFail=useCallback(()=>{setSupported(false);setReady(false)},[])
  useEffect(()=>{
    if(reduced)return
    const probe=document.createElement('canvas').getContext('webgl2')
    if(!probe)return
    probe.getExtension('WEBGL_lose_context')?.loseContext()
    setSupported(true)
  },[reduced])

  return <section ref={track} id="entrance" className="passage" data-active={supported&&!reduced}
    data-ready={ready&&!reduced} aria-label={uk?'Архітектурний вступ UCAN':'UCAN architectural introduction'}>
    <div className="passage-screen">
      <div className="passage-canvas" aria-hidden="true">{supported&&!reduced&&
        <PassageBoundary onFail={onFail}><Suspense fallback={null}>
          <PassageScene {...{track,onReady,onFail,uk,selection,onSelect}}/>
        </Suspense></PassageBoundary>}
      </div>
      <span className="passage-wordmark" aria-hidden="true">UCAN</span>
      {supported&&!reduced&&<p className="passage-cue">{uk?'Гортайте вниз':'Scroll to enter'}</p>}
      {ready&&!reduced&&<div className="ecosystem-controls" role="group" aria-label={uk?'Демонстрація шляху заявки':'Enquiry journey demo'}>
        <span className="ecosystem-status" role="status" data-ecosystem-status/>
        {(uk?['Надіслати заявку','Telegram','CRM']:['Send enquiry','Telegram','CRM']).map((label,index)=>
          <button key={label} type="button" aria-pressed={selected===index} onClick={()=>onSelect(index)}>{label}</button>)}
      </div>}
      <div className="passage-reveal" aria-hidden="true"/>
    </div>
  </section>
}
