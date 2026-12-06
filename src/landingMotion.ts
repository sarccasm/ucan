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
  const packet = story?.querySelector<HTMLElement>('.journey-packet')
  const chapters = gsap.utils.toArray<HTMLElement>('.story-chapter',story)
  const routes = story?.querySelectorAll<HTMLElement>('.journey-route')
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

  const process=root.querySelector<HTMLElement>('.steps')
  if(process)gsap.fromTo(process,{'--process-progress':0},{
    '--process-progress':1,ease:'none',
    scrollTrigger:{trigger:process,start:'top 82%',end:'bottom 45%',scrub:true},
  })
  gsap.utils.toArray<HTMLElement>('.service-catalog',root).forEach(grid=>{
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

  if(story&&packet&&routes?.length===2&&chapters.length===3){
    const currentStory=story
    const startNodes=surfaces.map(surface=>surface.querySelector<HTMLElement>('[data-enquiry]')!)
    const chapterLinks=[...story.querySelectorAll('.story-links a')]
    const tones=['#f5f5f2','#e7ecff','#e5efeb']
    const mixes=tones.slice(1).map((tone,index)=>gsap.utils.interpolate(tones[index],tone))
    let points: {x:number;y:number}[]=[]
    let chaptersAt: number[]=[]
    let current=-1
    const moveX=gsap.quickSetter(packet,'x','px')
    const moveY=gsap.quickSetter(packet,'y','px')
    const show=gsap.quickSetter(packet,'opacity')
    function measure(){
      const origin=currentStory.getBoundingClientRect()
      points=startNodes.map(node=>{
        const bounds=node.getBoundingClientRect()
        const direction=bounds.left-origin.left>currentStory.clientWidth/2?-1:1
        return {x:bounds.left+bounds.width/2-origin.left+direction*4,y:bounds.top+bounds.height/2-origin.top}
      })
      chaptersAt=chapters.map(chapter=>chapter.getBoundingClientRect().top+window.scrollY-12)
      routes!.forEach((rail,i)=>{
        const a=points[i],b=points[i+1]
        const dx=b.x-a.x,dy=b.y-a.y
        rail.style.width=Math.hypot(dx,dy)+'px'
        rail.style.transform=`translate(${a.x}px,${a.y}px) rotate(${Math.atan2(dy,dx)}rad)`
      })
    }

    function update(){
      const y=window.scrollY
      const segment=y<chaptersAt[1]?0:1
      const from=chaptersAt[segment],to=chaptersAt[segment+1]
      const travel=gsap.utils.clamp(0,1,(y-from)/Math.max(1,to-from))
      const a=points[segment],b=points[segment+1]
      if(!a||!b)return
      const active=segment+(travel>=.5?1:0)
      if(current!==active){
        current=active
        chapterLinks.forEach((link,i)=>{
          if(i===active)link.setAttribute('aria-current','step')
          else link.removeAttribute('aria-current')
        })
      }
      currentStory.style.setProperty('--story-tone',mixes[segment](travel))
      routes!.forEach((rail,i)=>rail.style.setProperty('--route-fill',String(i===segment?travel:i<segment?1:0)))
      const edge=gsap.utils.clamp(0,1,Math.min(travel,1-travel)*12)
      moveX(gsap.utils.interpolate(a.x,b.x,travel))
      moveY(gsap.utils.interpolate(a.y,b.y,travel))
      show(edge)
      currentStory.style.setProperty('--receipt-bot',String(gsap.utils.clamp(0,1,1-Math.abs(y-chaptersAt[1])/170)))
      currentStory.style.setProperty('--receipt-crm',String(gsap.utils.clamp(0,1,1-Math.abs(y-chaptersAt[2])/170)))
    }
    ScrollTrigger.create({trigger:story,start:'top bottom',end:'bottom top',onRefresh:()=>{measure();update()},onUpdate:update})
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
    pointers.abort()
    actions.forEach(resetAction)
    splits.forEach(split=>split.revert())
    surfaces.forEach(surface=>{
      surface.style.removeProperty('--cursor-x')
      surface.style.removeProperty('--cursor-y')
    })
    story?.removeAttribute('style')
    story?.querySelectorAll('.story-links [aria-current]').forEach(link=>link.removeAttribute('aria-current'))
    routes?.forEach(route=>route.removeAttribute('style'))
    packet?.removeAttribute('style')
  }
}
