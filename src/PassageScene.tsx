import { Environment, Lightformer } from '@react-three/drei'
import { Canvas, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef, type RefObject } from 'react'
import { Group, MathUtils, PointLight, type MeshStandardMaterial } from 'three'
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js'
import gsap from 'gsap'
import ScrollTrigger from 'gsap/ScrollTrigger'
import { isSmoothScrollActive } from './siteMotion'
import { LANDING, passagePose } from './passageMotion'

import Portal from './Portal'
import { EcosystemGallery } from './EcosystemGallery'
import { GalleryArchitecture, StairArchitecture } from './PassageArchitecture'
import { PassageAtmosphere, PassageVolume } from './PassageAtmosphere'

gsap.registerPlugin(ScrollTrigger)
RectAreaLightUniformsLib.init()

type Props={
  track:RefObject<HTMLElement|null>
  onReady:()=>void
  onFail:()=>void
  uk:boolean
  selection:RefObject<{stage:number;id:number}|null>
  onSelect:(stage:number)=>void
}

function StairHall({track,onReady,onFail,compact,uk,selection,onSelect}:Props & {compact:boolean}){
  const {camera,gl,invalidate}=useThree()
  const leaves=useRef<Group>(null)
  const portalLight=useRef<MeshStandardMaterial>(null)
  const galleryProgress=useRef(0)
  const room=useRef<PointLight>(null)
  const volume=useMemo(()=>new PassageVolume(),[])
  useEffect(()=>()=>volume.dispose(),[volume])
  useEffect(()=>{
    if(!track.current||!leaves.current||!room.current)return
    const section=track.current
    const sibling=section.nextElementSibling
    if(!(sibling instanceof HTMLElement))return
    const landing=sibling
    const shutters=leaves.current
    const lamp=room.current
    let target=0
    let progress=-1
    let previousOpening=-1
    let pointerX=0, pointerY=0, cursorX=0, cursorY=0
    const screen=section.querySelector('.passage-screen')
    function pointer(event: Event){
      if(!(event instanceof PointerEvent)||event.pointerType==='touch')return
      pointerX=2*event.clientX/window.innerWidth-1
      pointerY=1-2*event.clientY/window.innerHeight
    }
    function center(){pointerX=0;pointerY=0}
    if(!compact){
      screen?.addEventListener('pointermove',pointer)
      screen?.addEventListener('pointerleave',center)
    }
    const oldAutoUpdate=gl.shadowMap.autoUpdate
    gl.shadowMap.autoUpdate=false
    function render(next:number){
      progress=next
      galleryProgress.current=next
      const pose=passagePose(next,camera.position,camera.quaternion,cursorX,cursorY)
      camera.updateMatrixWorld()
      volume.inverseViewProjection.multiplyMatrices(camera.matrixWorld,camera.projectionMatrixInverse)
      volume.aperture.value=pose.light
      volume.handoff.value=MathUtils.smootherstep(next,.875,.996)
      const spread=pose.opening
      shutters.children[0].position.x=.013+1.28*spread
      shutters.children[1].position.x=-.013-1.28*spread
      if(portalLight.current)portalLight.current.emissiveIntensity=1.35+1.50*pose.light
      lamp.intensity=1+pose.light*12
      if(Math.abs(spread-previousOpening)>.001||spread===0&&previousOpening!==0){
        gl.shadowMap.needsUpdate=true
        previousOpening=spread
      }
      section.style.setProperty('--passage-progress',String(next))
      landing.style.setProperty('--hero-fade',String(MathUtils.smootherstep(next,.89,.997)))
      landing.style.setProperty('--hero-art-in',String(MathUtils.smootherstep(next,.949,1)))
      landing.style.setProperty('--hero-eyebrow',String(MathUtils.smootherstep(next,.898,.96)))
      landing.style.setProperty('--hero-line-one',String(MathUtils.smootherstep(next,.904,.967)))
      landing.style.setProperty('--hero-line-two',String(MathUtils.smootherstep(next,.918,.979)))
      landing.style.setProperty('--hero-copy-in',String(MathUtils.smootherstep(next,.928,.984)))
      landing.style.setProperty('--hero-actions-in',String(MathUtils.smootherstep(next,.946,.991)))
      landing.style.setProperty('--hero-nav',String(MathUtils.smootherstep(next,.912,.975)))
      landing.toggleAttribute('data-hero-content',next>.897)
      landing.toggleAttribute('data-hero-controls',next>.951)
      landing.toggleAttribute('data-hero-navigation',next>.924)
      invalidate()
    }
    const trigger=ScrollTrigger.create({
      trigger:section,start:'top top',end:'bottom bottom',
      onUpdate:self=>{target=self.progress},
      onRefresh:self=>{target=self.progress},
    })
    target=trigger.progress
    render(target)
    function syncLanding(){
      const offset=Math.max(0,trigger.end-trigger.scroll())
      landing.style.setProperty('--hero-lift',target>.84 ? `-${offset}px` : '0px')
      landing.toggleAttribute('data-passage-logo',offset>0)
    }
    syncLanding()
    function tick(_:number,deltaMs:number){
      if(target===1&&progress===1&&!landing.hasAttribute('data-passage-logo'))return
      syncLanding()
      const dt=Math.min(deltaMs/1000,.1)
      if(dt<=0)return
      const remaining=target-progress
      // Lenis already damps wheel input. Native scrolling uses this filter.
      const next=isSmoothScrollActive()||Math.abs(remaining)<.0001||(target===1&&trigger.scroll()>trigger.end+16)
        ? target
        : MathUtils.damp(progress,target,19,dt)
      const nextX=MathUtils.damp(cursorX,pointerX,9,dt)
      const nextY=MathUtils.damp(cursorY,pointerY,9,dt)
      if(next===progress&&Math.abs(nextX-cursorX)+Math.abs(nextY-cursorY)<.0001)return
      cursorX=nextX
      cursorY=nextY
      render(next)
    }
    gsap.ticker.add(tick)
    onReady()
    gl.domElement.addEventListener('webglcontextlost',onFail)
    return ()=>{
      gl.domElement.removeEventListener('webglcontextlost',onFail)
      gsap.ticker.remove(tick)
      screen?.removeEventListener('pointermove',pointer)
      screen?.removeEventListener('pointerleave',center)
      trigger.kill()
      gl.shadowMap.autoUpdate=oldAutoUpdate
      section.style.removeProperty('--passage-progress')
      landing.removeAttribute('data-passage-logo')
      landing.removeAttribute('data-hero-content')
      landing.removeAttribute('data-hero-controls')
      landing.removeAttribute('data-hero-navigation')
      for(const key of ['lift','fade','art-in','eyebrow','line-one','line-two','copy-in','actions-in','nav']){
        landing.style.removeProperty('--hero-'+key)
      }
    }
  },[camera,compact,gl,invalidate,onFail,onReady,track,volume])

  return <>
    <StairArchitecture/>
    <Portal leaves={leaves} light={portalLight}/>
    <GalleryArchitecture/>
    <pointLight position={[0,LANDING+2.5,-5.24]} intensity={4} color="#cfe1ff" distance={5.5}/>
    <EcosystemGallery section={track} progress={galleryProgress} {...{compact,uk,selection,onSelect}}/>
    <pointLight ref={room} position={[0,LANDING+2.25,-7.92]} intensity={1} color="#3157ff" distance={8}/>
    <rectAreaLight position={[0,LANDING+3.42,-8.52]} rotation={[-Math.PI/2,0,0]} width={.17} height={3.38} intensity={6} color="#e0e8ff"/>
    <rectAreaLight position={[0,LANDING+2.96,-11.8]} rotation={[-Math.PI/2,0,0]} width={3.6} height={1.55} intensity={2.7} color="#d6e2ff"/>
    <PassageAtmosphere volume={volume} compact={compact}/>
  </>
}

export default function PassageScene(props:Props){
  const width=window.innerWidth
  const height=window.innerHeight
  const mobile=width<760||matchMedia('(pointer:coarse)').matches
  return <Canvas aria-hidden="true" shadows dpr={mobile?1:[1,1.45]} frameloop="demand"
    camera={{position:[.035,1.64,4.2],fov:height>width?66:57,near:.045,far:46}} gl={{antialias:false,alpha:false}}>
    <color attach="background" args={['#c3c4c0']}/>
    <Environment resolution={64} environmentIntensity={.32}>
      <Lightformer intensity={1.45} position={[0,5,0]} rotation={[Math.PI/2,0,0]} scale={[5,8,1]}/>
      <Lightformer intensity={.55} position={[0,2,5]} scale={[4,4,1]}/>
    </Environment>
    <hemisphereLight args={['#e7f0ff','#65788e',.85]}/>
    <directionalLight castShadow position={[-1.7,8,2]} intensity={1.23} color="#dceaff"
      shadow-mapSize-width={mobile?512:1024} shadow-mapSize-height={mobile?512:1024}
      shadow-radius={4} shadow-bias={-.00015} shadow-normalBias={.017} shadow-camera-left={-7} shadow-camera-right={7}
      shadow-camera-top={8} shadow-camera-bottom={-8}/>
    <directionalLight position={[1,3,4]} intensity={.30} color="#f2f6ff"/>
    <directionalLight position={[0,-3,4]} intensity={.16} color="#f4f3ef"/>
    {[-1,1].map(side=><rectAreaLight key={side} position={[side<0?-.34:1.52,side<0?5.14:5.33,-.71]}
      rotation={[-Math.PI/2,0,0]} width={.09} height={10.35} intensity={10} color="#d7e8ff"/>)}
    <StairHall {...props} compact={mobile}/>
  </Canvas>
}
