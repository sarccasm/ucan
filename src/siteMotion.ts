import { useEffect, useState, type RefObject } from 'react'
import gsap from 'gsap'
import ScrollTrigger from 'gsap/ScrollTrigger'
import Lenis from 'lenis'

gsap.registerPlugin(ScrollTrigger)

let pageLenis: Lenis | null = null
export const isSmoothScrollActive = () => pageLenis?.isScrolling === 'smooth' 

export function useReducedMotion() {
  const [reduced,setReduced] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    const change = () => setReduced(media.matches)
    media.addEventListener('change',change)
    return () => media.removeEventListener('change',change)
  },[])
  return reduced
}

export function useSiteMotion(root: RefObject<HTMLDivElement | null>, reduced: boolean) {
  useEffect(() => {
    if (!root.current || reduced) return
    const lenis = matchMedia('(min-width: 901px) and (pointer:fine)').matches ? new Lenis({anchors:true, smoothWheel:true, lerp:.19, autoRaf:false}) : null
    const raf = (time: number) => lenis?.raf(time*1000)
    pageLenis = lenis
    lenis?.on('scroll',ScrollTrigger.update)
    if (lenis) gsap.ticker.add(raf,false,true)
    const context = gsap.context(() => {
      gsap.from('.hero-line span',{yPercent:105,duration:1,stagger:.11,ease:'power4.out',clearProps:'transform'})
      gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach(element => {
        gsap.fromTo(element,{y:24,opacity:.65},{y:0,opacity:1,ease:'none',
          scrollTrigger:{trigger:element,start:'top 98%',end:'top 76%',scrub:true}})
      })
      gsap.fromTo('.motion-hero .hero-art',{scale:.94},{scale:1.16,ease:'none',
        scrollTrigger:{trigger:'.motion-hero',start:'top bottom',end:'bottom top',scrub:true}})
      gsap.utils.toArray<HTMLElement>('.chapter-visual').forEach(scene => {
        gsap.fromTo(scene,{clipPath:'inset(7% 4% round 24px)',scale:.97, y:24},{
          clipPath:'inset(0% 0% round 2px)',scale:1,y:0,ease:'none',
          scrollTrigger:{trigger:scene,start:'top 99%',end:'top 48%',scrub:true},
        })
        const art=scene.firstElementChild
        if (art) gsap.fromTo(art,{yPercent:-10,rotation:-6},{yPercent:10,rotation:6,ease:'none',
          scrollTrigger:{trigger:scene,start:'top bottom',end:'bottom top',scrub:true}})
      })
      gsap.fromTo('.transition-art',{scale:.64,rotation:-13},{scale:1.8,rotation:13,ease:'none',
        scrollTrigger:{trigger:'.brief-transition',start:'top bottom',end:'bottom top',scrub:true}})
      gsap.to('.architecture img',{yPercent:9,ease:'none',
        scrollTrigger:{trigger:'.architecture',start:'top bottom',end:'bottom top',scrub:true}})

    },root)
    document.fonts.ready.then(() => ScrollTrigger.refresh())
    return () => { context.revert(); gsap.ticker.remove(raf); lenis?.destroy(); if(pageLenis===lenis)pageLenis=null }
  },[root,reduced])
}
