import { Environment, Lightformer } from '@react-three/drei'
import { Canvas, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef, type RefObject } from 'react'
import { Group, MathUtils, Path, PointLight, Shape } from 'three'
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js'
import gsap from 'gsap'
import ScrollTrigger from 'gsap/ScrollTrigger'
import { isSmoothScrollActive } from './siteMotion'
import { LANDING, passagePose } from './passageMotion'

import { GalleryArchitecture, StairArchitecture } from './PassageArchitecture'
import { PassageAtmosphere, PassageVolume } from './PassageAtmosphere'

gsap.registerPlugin(ScrollTrigger)
RectAreaLightUniformsLib.init()

type Props={track:RefObject<HTMLElement|null>;onReady:()=>void;onFail:()=>void}

function outline(path: Path, points: number[][]) {
  path.moveTo(points[0][0], points[0][1])
  for (const [x,y] of points.slice(1)) path.lineTo(x,y)
  path.closePath()
}

function GalleryWordmark() {
  const letters = useMemo(() => {
    const u = new Shape()
    u.moveTo(0,1)
    u.lineTo(.23,1)
    u.lineTo(.23,.36)
    u.quadraticCurveTo(.23,.20,.41,.20)
    u.quadraticCurveTo(.59,.20,.59,.36)
    u.lineTo(.59,1)
    u.lineTo(.82,1)
    u.lineTo(.82,.36)
    u.quadraticCurveTo(.82,0,.41,0)
    u.quadraticCurveTo(0,0,0,.36)
    u.closePath()

    const c = new Shape()
    c.moveTo(.85,.72)
    c.lineTo(.61,.72)
    c.quadraticCurveTo(.57,.82,.43,.82)
    c.quadraticCurveTo(.23,.82,.23,.50)
    c.quadraticCurveTo(.23,.18,.43,.18)
    c.quadraticCurveTo(.58,.18,.62,.31)
    c.lineTo(.86,.31)
    c.quadraticCurveTo(.8,0,.43,0)
    c.quadraticCurveTo(0,0,0,.50)
    c.quadraticCurveTo(0,1,.43,1)
    c.quadraticCurveTo(.79,1,.85,.72)
    c.closePath()

    const a = new Shape()
    outline(a, [[0,0],[.34,1],[.64,1],[.98,0],[.73,0],[.66,.22],[.31,.22],[.24,0]])
    const counter = new Path()
    outline(counter, [[.37,.41],[.60,.41],[.485,.79]])
    a.holes.push(counter)

    const n = new Shape()
    outline(n, [[0,0],[0,1],[.23,1],[.62,.39],[.62,1],[.85,1],[.85,0],[.62,0],[.23,.61],[.23,0]])
    return [u,c,a,n]
  },[])
  const positions = [0,.90,1.79,2.83]
  return <group position={[-.92,LANDING+1.43,-10.66]} scale={.5}>
    {letters.map((letter,i)=><mesh key={i} position={[positions[i],0,0]} castShadow receiveShadow>
      <extrudeGeometry args={[letter,{depth:.11,bevelEnabled:true,bevelSegments:2,bevelSize:.012,bevelThickness:.012,curveSegments:10}]}/>
      <meshStandardMaterial color="#222b44" metalness={.26} roughness={.44}/>
    </mesh>)}
  </group>
}

function StairHall({track,onReady,onFail,compact}:Props & {compact:boolean}){
  const {camera,gl,invalidate}=useThree()
  const hinge=useRef<Group>(null)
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
    let pointerX=0, pointerY=0, cursorX=0, cursorY=0, velocity=0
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
      const pose=passagePose(next,camera.position,camera.quaternion,cursorX,cursorY,velocity)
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
        : MathUtils.damp(progress,target,24,dt)
      const nextX=MathUtils.damp(cursorX,pointerX,9,dt)
      const nextY=MathUtils.damp(cursorY,pointerY,9,dt)
      const nextVelocity=MathUtils.damp(velocity,(next-progress)/dt,12,dt)
      if(next===progress&&Math.abs(nextX-cursorX)+Math.abs(nextY-cursorY)+Math.abs(nextVelocity-velocity)<.0001)return
      cursorX=nextX
      cursorY=nextY
      velocity=nextVelocity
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
    <GalleryWordmark/>
    <pointLight ref={room} position={[0,LANDING+2.25,-7.92]} intensity={1} color="#3157ff" distance={8}/>
    <rectAreaLight position={[0,LANDING+3.42,-8.52]} rotation={[-Math.PI/2,0,0]} width={.17} height={3.38} intensity={10} color="#f6f0e8"/>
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
