import gsap from 'gsap'
import ScrollTrigger from 'gsap/ScrollTrigger'
import SplitText from 'gsap/SplitText'

gsap.registerPlugin(ScrollTrigger, SplitText)

export function installLandingMotion(root: HTMLElement) {
  const headings = [...root.querySelectorAll<HTMLElement>('[data-reveal] h2,.chapter-copy h3,.service-hero h1')]
  const splits = headings.map(heading=>SplitText.create(heading,{
    type:'lines', mask:'lines', linesClass:'motion-line', autoSplit:true,
    onSplit: split=>gsap.fromTo(split.lines,{yPercent:96},{
      yPercent:0,stagger:.12,ease:'power2.out',
      scrollTrigger:{trigger:heading,start:'top 97%',end:'top 71%',scrub:true},
    }),
  }))

  const story = root.querySelector<HTMLElement>('.story')
  const chapters = gsap.utils.toArray<HTMLElement>('.story-chapter',story)
  const surfaces = chapters.map(chapter=>chapter.querySelector<HTMLElement>('.chapter-visual')!)
  const desktop = matchMedia('(hover: hover) and (pointer: fine)')
  const pointers = new AbortController()
  const actions=[...root.querySelectorAll<HTMLElement>('.business-cta')]
  const resetAction=(action:HTMLElement)=>{
    action.style.removeProperty('--mag-x')
    action.style.removeProperty('--mag-y')
  }
  root.addEventListener('pointermove',event=>{
    if(!desktop.matches||event.pointerType==='touch'||!(event.target instanceof Element))return
    const action=event.target.closest<HTMLElement>('.business-cta')
    if(!action)return
    const box=action.getBoundingClientRect()
    const x=(event.clientX-box.left)/box.width-.5
    const y=(event.clientY-box.top)/box.height-.5
    action.style.setProperty('--mag-x',`${x*8}px`)
    action.style.setProperty('--mag-y',`${y*5}px`)
  },{signal:pointers.signal,passive:true})
  root.addEventListener('pointerout',event=>{
    if(!(event.target instanceof Element))return
    const action=event.target.closest<HTMLElement>('.business-cta')
    if(action&&!(event.relatedTarget instanceof Node&&action.contains(event.relatedTarget)))resetAction(action)
  },{signal:pointers.signal,passive:true})

  gsap.utils.toArray<HTMLElement>('.service-catalog,.service-bento',root).forEach(grid=>{
    gsap.fromTo(grid.children,{y:12},{
      y:0,stagger:.1,ease:'power2.out',
      scrollTrigger:{trigger:grid,start:'top 94%',end:'top 64%',scrub:true},
    })
  })

  surfaces.forEach(surface=>{
    const clear=()=>{
      surface.style.removeProperty('--cursor-x')
      surface.style.removeProperty('--cursor-y')
    }
    surface.addEventListener('pointerleave',clear,{signal:pointers.signal})
    surface.addEventListener('pointermove',event=>{
      if(!desktop.matches||event.pointerType==='touch')return
      const bounds=surface.getBoundingClientRect()
      surface.style.setProperty('--cursor-x',((event.clientX-bounds.left)/bounds.width-.5)*14+'px')
      surface.style.setProperty('--cursor-y',((event.clientY-bounds.top)/bounds.height-.5)*10+'px')
    },{signal:pointers.signal,passive:true})

    gsap.fromTo(surface,{'--scene-depth':'-9px'},{
      '--scene-depth':'9px',ease:'none',
      scrollTrigger:{trigger:surface,start:'top bottom',end:'bottom top',scrub:true},
    })
  })

  const stage = story?.querySelector<HTMLElement>('.story-workflow')
  const line = stage?.querySelector<SVGPathElement>('.workflow-track-fill')
  const signal = stage?.querySelector<SVGCircleElement>('.workflow-signal')
  const media = gsap.matchMedia()
  if(story&&stage&&line&&signal&&chapters.length===3){
    const links=[...story.querySelectorAll('.story-links a')]
    media.add('(min-height: 480px) and (prefers-reduced-motion: no-preference)',()=>{
      const desktopStage=window.matchMedia('(min-width: 961px) and (min-height: 620px)')
      const chapterOffset=()=>desktopStage.matches?'top 14%':`top ${stage.offsetHeight+parseFloat(getComputedStyle(stage).top)+12}px`
      const length=line.getTotalLength()
      const journey={progress:0}
      line.style.strokeDasharray=String(length)
      const update=()=>{
        const {progress}=journey
        const point=line.getPointAtLength(length*progress)
        const active=progress<.25?0:progress<.75?1:2
        line.style.strokeDashoffset=String(length*(1-progress))
        signal.setAttribute('cx',String(point.x))
        signal.setAttribute('cy',String(point.y))
        stage.dataset.active=String(active)
        links.forEach((link,index)=>index===active?link.setAttribute('aria-current','step'):link.removeAttribute('aria-current'))
      }
      update()
      gsap.to(journey,{progress:1,ease:'none',onUpdate:update,scrollTrigger:{
        trigger:chapters[0],start:chapterOffset,endTrigger:chapters[2],end:chapterOffset,scrub:.18,
      }})
      return ()=>links.forEach(link=>link.removeAttribute('aria-current'))
    })
  }

  const closer = root.querySelector<HTMLElement>('.brief-transition')
  const contours = closer?.querySelector<HTMLElement>('.transition-art')
  if(closer&&contours){
    const bend=gsap.quickTo(contours,'rotation',{duration:.42,ease:'power2.out'})
    ScrollTrigger.create({
      trigger:closer,start:'top bottom',end:'bottom top',
      onUpdate: self=>bend(gsap.utils.clamp(-5,5,self.getVelocity()/400)),
      onLeave:()=>bend(0),onLeaveBack:()=>bend(0),
    })
    const settle=()=>{bend(0)}
    ScrollTrigger.addEventListener('scrollEnd',settle)
    pointers.signal.addEventListener('abort',()=>ScrollTrigger.removeEventListener('scrollEnd',settle),{once:true})
  }

  return ()=>{
    media.revert()
    pointers.abort()
    actions.forEach(resetAction)
    splits.forEach(split=>split.revert())
    surfaces.forEach(surface=>{
      surface.style.removeProperty('--cursor-x')
      surface.style.removeProperty('--cursor-y')
    })
    story?.removeAttribute('style')
    story?.querySelectorAll('.story-links [aria-current]').forEach(link=>link.removeAttribute('aria-current'))
  }
}
