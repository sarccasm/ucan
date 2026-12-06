import { Environment, Lightformer } from '@react-three/drei'
import { Canvas, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef, type RefObject } from 'react'
import { Group, MathUtils, PointLight } from 'three'
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js'
import gsap from 'gsap'
import ScrollTrigger from 'gsap/ScrollTrigger'
import { isSmoothScrollActive } from './siteMotion'
import { LANDING, passagePose } from './passageMotion'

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
  const hinge=useRef<Group>(null)
  const galleryProgress=useRef(0)
  const room=useRef<PointLight>(null)
  const volume=useMemo(()=>new PassageVolume(),[])
  useEffect(()=>()=>volume.dispose(),[volume])
  useEffect(()=>{
    if(!track.current||!hinge.current||!room.current)return
    const section=track.current
    const door=hinge.current
    const lamp=room.current
    let target=0
    let progress=-1
    let previousAngle=-1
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
      door.rotation.y=pose.angle
      lamp.intensity=1+pose.light*21
      if(Math.abs(pose.angle-previousAngle)>.001||pose.angle===0&&previousAngle!==0){
        gl.shadowMap.needsUpdate=true
        previousAngle=pose.angle
      }
      section.style.setProperty('--passage-reveal',String(pose.reveal))
      section.style.setProperty('--passage-progress',String(next))
      invalidate()
    }
    const trigger=ScrollTrigger.create({
      trigger:section,start:'top top',end:'bottom bottom',
      onUpdate:self=>{target=self.progress},
      onRefresh:self=>{target=self.progress},
    })
    target=trigger.progress
    render(target)
    function tick(_:number,deltaMs:number){
      if(trigger.scroll()>trigger.end+window.innerHeight && progress===1)return
      const dt=Math.min(deltaMs/1000,.1)
      if(dt<=0)return
      const remaining=target-progress
      // Lenis already damps wheel input. Native scrolling uses this filter.
      const next=isSmoothScrollActive()||Math.abs(remaining)<.0001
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
      section.style.removeProperty('--passage-reveal')
      section.style.removeProperty('--passage-progress')
    }
  },[camera,compact,gl,invalidate,onFail,onReady,track,volume])

  return <>
    <StairArchitecture hinge={hinge}/>
    <GalleryArchitecture/>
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
    <hemisphereLight args={['#fffcf4','#a6a8ae',1.06]}/>
    <directionalLight castShadow position={[-1.7,8,2]} intensity={1.36} color="#fff7ea"
      shadow-mapSize-width={mobile?512:1024} shadow-mapSize-height={mobile?512:1024}
      shadow-radius={4} shadow-bias={-.00015} shadow-normalBias={.017} shadow-camera-left={-7} shadow-camera-right={7}
      shadow-camera-top={8} shadow-camera-bottom={-8}/>
    <directionalLight position={[1,3,4]} intensity={.30} color="#f2f6ff"/>
    <directionalLight position={[0,-3,4]} intensity={.16} color="#f4f3ef"/>
    {[-1,1].map(side=><rectAreaLight key={side} position={[side*1.63,5.33,-.71]}
      rotation={[-Math.PI/2,0,0]} width={.09} height={10.35} intensity={8} color="#fffaef"/>)}
    <StairHall {...props} compact={mobile}/>
  </Canvas>
}
