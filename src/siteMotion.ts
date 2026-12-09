import { useEffect, useState, type RefObject } from 'react'
import gsap from 'gsap'
import ScrollTrigger from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { installLandingMotion } from './landingMotion'

gsap.registerPlugin(ScrollTrigger)

let pageLenis: Lenis | null = null
export const isSmoothScrollActive = () => pageLenis?.isScrolling === 'smooth'

export function scrollToAnchor(target: HTMLElement, offset = 0) {
  if (pageLenis) pageLenis.scrollTo(target, { offset })
  else window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY + offset, behavior: 'smooth' })
}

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
    const container=root.current
    let clearLanding: (()=>void)|undefined
    const context=gsap.context(()=>{
      clearLanding=installLandingMotion(container)
      gsap.fromTo('.architecture img',{yPercent:-3},{yPercent:5,ease:'none',
        scrollTrigger:{trigger:'.architecture',start:'top bottom',end:'bottom top',scrub:true}})
    },container)
    document.fonts.ready.then(() => ScrollTrigger.refresh())
    return () => { clearLanding?.(); context.revert(); gsap.ticker.remove(raf); lenis?.destroy(); if(pageLenis===lenis)pageLenis=null }
  },[root,reduced])
}
