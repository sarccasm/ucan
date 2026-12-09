import gsap from 'gsap'
import ScrollTrigger from 'gsap/ScrollTrigger'
import SplitText from 'gsap/SplitText'

gsap.registerPlugin(ScrollTrigger, SplitText)

export function installLandingMotion(root: HTMLElement) {
  const desktopStory = matchMedia('(min-width: 961px) and (min-height: 620px)').matches
  const headingSelector = desktopStory
    ? '[data-reveal] h2,.chapter-copy h3,.service-hero h1'
    : '[data-reveal] h2,.service-hero h1'
  const headings = [...root.querySelectorAll<HTMLElement>(headingSelector)]
  const splits = headings.map(heading=>SplitText.create(heading,{
    type:'lines', mask:'lines', linesClass:'motion-line', autoSplit:true,
    onSplit: split=>gsap.fromTo(split.lines,{yPercent:96},{
      yPercent:0,stagger:.12,ease:'power2.out',
      scrollTrigger:{trigger:heading,start:'top 97%',end:'top 71%',scrub:true},
    }),
  }))

  const story = root.querySelector<HTMLElement>('.story')
  const chapters = gsap.utils.toArray<HTMLElement>('.story-chapter',story)
  const surfaces = chapters.map(chapter=>chapter.querySelector<HTMLElement>('.chapter-visual')).filter((item):item is HTMLElement=>Boolean(item))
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
  const media = gsap.matchMedia()
  if(story&&stage&&chapters.length===3){
    media.add('(min-width: 961px) and (min-height: 620px) and (prefers-reduced-motion: no-preference)',()=>{
      const journey={progress:0}
      const emit=(active:number)=>{
        const next=String(active)
        if(stage.dataset.active===next&&story.dataset.chapter===next)return
        stage.dataset.active=next
        story.dispatchEvent(new CustomEvent('demo-active',{detail:active}))
      }
      const update=()=>{
        const {progress}=journey
        const active=progress<.26?0:progress<.74?1:2
        stage.style.setProperty('--route-progress',progress.toFixed(4))
        emit(active)
      }
      update()
      gsap.to(journey,{progress:1,ease:'none',onUpdate:update,scrollTrigger:{
        trigger:chapters[0],start:'top 16%',endTrigger:chapters[2],end:'top 16%',scrub:.14,
      }})
      return ()=>{
        stage.style.removeProperty('--route-progress')
        stage.removeAttribute('data-active')
      }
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
  }
}
