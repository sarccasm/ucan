import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { createTimeline } from 'animejs'
import { useEffect, useMemo, useRef } from 'react'
import { CanvasTexture, ExtrudeGeometry, Group, MathUtils, Path, PMREMGenerator, RepeatWrapping, Shape, SRGBColorSpace } from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'

type SceneProps={open:boolean;ready:()=>void;done:()=>void;fail:()=>void}

function finishMaterial(){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=256
  const ctx=canvas.getContext('2d')!
  const image=ctx.createImageData(256,256)
  let seed=731
  for(let y=0;y<256;y++)for(let x=0;x<256;x++){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0
    const grain=(seed/4294967296-.5)*13
    const cloud=Math.sin(x*.081+y*.02)*5+Math.sin(x*.033-y*.047)*7
    const value=154+grain+cloud
    const index=(y*256+x)*4
    image.data[index]=value+3;image.data[index+1]=value;image.data[index+2]=value-4;image.data[index+3]=255
  }
  ctx.putImageData(image,0,0)
  const texture=new CanvasTexture(canvas)
  texture.colorSpace=SRGBColorSpace
  texture.wrapS=texture.wrapT=RepeatWrapping
  texture.anisotropy=4
  return texture
}

function polygon(points:number[][]){
  const shape=new Shape()
  points.forEach(([x,y],i)=>i?shape.lineTo(x,y):shape.moveTo(x,y))
  shape.closePath()
  return shape
}

function letters(){
  const u=new Shape().moveTo(0,1).lineTo(.24,1).lineTo(.24,.37)
    .quadraticCurveTo(.24,.18,.43,.18).quadraticCurveTo(.62,.18,.62,.37)
    .lineTo(.62,1).lineTo(.86,1).lineTo(.86,.35)
    .quadraticCurveTo(.86,-.025,.43,-.025).quadraticCurveTo(0,-.025,0,.35).closePath()
  const c=new Shape().moveTo(.92,.85).lineTo(.75,.69)
    .quadraticCurveTo(.66,.8,.50,.8).quadraticCurveTo(.25,.8,.25,.5)
    .quadraticCurveTo(.25,.2,.50,.2).quadraticCurveTo(.66,.2,.75,.31)
    .lineTo(.92,.15).quadraticCurveTo(.77,-.026,.49,-.026)
    .quadraticCurveTo(.005,-.026,.005,.5).quadraticCurveTo(.005,1.026,.49,1.026)
    .quadraticCurveTo(.77,1.026,.92,.85).closePath()
  const a=polygon([[0,0],[.35,1],[.64,1],[1,0],[.75,0],[.685,.205],[.31,.205],[.245,0]])
  a.holes.push(new Path().moveTo(.376,.40).lineTo(.615,.40).lineTo(.495,.768).closePath())
  const n=polygon([[0,0],[0,1],[.24,1],[.67,.395],[.67,1],[.90,1],[.90,0],[.66,0],[.23,.60],[.23,0]])
  return [u,c,a,n].map(shape=>new ExtrudeGeometry(shape,{depth:.135,bevelEnabled:true,bevelSize:.021,bevelThickness:.022,bevelSegments:3,curveSegments:15}))
}

function Lighting({ready,fail}:Pick<SceneProps,'ready'|'fail'>) {
  const {gl,scene}=useThree()
  useEffect(()=>{
    const environment=new RoomEnvironment()
    const pmrem=new PMREMGenerator(gl)
    const target=pmrem.fromScene(environment,.055)
    scene.environment=target.texture
    const canvas=gl.domElement
    canvas.addEventListener('webglcontextlost',fail)
    ready()
    return ()=>{
      canvas.removeEventListener('webglcontextlost',fail)
      scene.environment=null
      target.dispose()
      pmrem.dispose()
      environment.dispose()
    }
  },[gl,scene,ready,fail])
  return null
}

function Architecture({open,done}:{open:boolean;done:()=>void}){
  const left=useRef<Group>(null)
  const right=useRef<Group>(null)
  const word=useRef<Group>(null)
  const lamp=useRef({value:0})
  const texture=useMemo(finishMaterial,[])
  const geometry=useMemo(letters,[])
  const {camera,size}=useThree()
  const portrait=size.width/size.height<.78
  useEffect(()=>()=>{texture.dispose();geometry.forEach(item=>item.dispose())},[texture,geometry])
  useEffect(()=>{
    if(!open||!left.current||!right.current||!word.current)return
    const sequence=createTimeline({onComplete:done})
      .add(left.current.rotation,{y:1.64,duration:680,ease:'inOutCubic'},0)
      .add(right.current.rotation,{y:-1.64,duration:680,ease:'inOutCubic'},0)
      .add(lamp.current,{value:1,duration:620,ease:'outQuad'},40)
      .add(word.current.position,{y:2.28,duration:710,ease:'outQuart'},230)
      .add(word.current.rotation,{x:0,duration:670,ease:'outCubic'},240)
    return ()=>{sequence.cancel()}
  },[open,done])
  useFrame((_,dt)=>{
    const blend=1-Math.exp(-2.6*dt)
    const glow=lamp.current.value
    camera.position.x+=(.34*(1-glow)-camera.position.x)*blend
    camera.position.y+=(2.13+glow*.15-camera.position.y)*blend
    camera.position.z+=((portrait?11.6:9.0)-glow*(portrait?1.1:1.17)-camera.position.z)*blend
    camera.lookAt(0,2.32,0)
  })
  const archMaterial=<meshStandardMaterial color="#4c545f" map={texture} bumpMap={texture} bumpScale={.026} roughness={.79}/>
  return <>
    <mesh position={[0,-.17,-3]} receiveShadow><boxGeometry args={[32,.33,40]}/><meshStandardMaterial color="#4a515c" map={texture} bumpMap={texture} bumpScale={.032} roughness={.55} metalness={.19}/></mesh>
    <mesh position={[0,2.65,-5.5]} receiveShadow><boxGeometry args={[15,5.3,.28]}/><meshStandardMaterial color="#374869" map={texture} roughness={.84}/></mesh>
    {[-1,1].map(sign=><group key={sign} position={[sign*3.7,2.3,0]}>
      <mesh receiveShadow castShadow><boxGeometry args={[3.84,4.6,.65]}/>{archMaterial}</mesh>
      <mesh position={[sign*.86,0,.38]} receiveShadow><boxGeometry args={[.093,4.6,.12]}/><meshStandardMaterial color="#4c4d50" roughness={.75}/></mesh>
    </group>)}
    <mesh position={[0,4.52,0]} castShadow receiveShadow><boxGeometry args={[4.1,.38,.72]}/>{archMaterial}</mesh>
    <mesh position={[0,.017,.27]} receiveShadow><boxGeometry args={[3.72,.033,1.32]}/><meshStandardMaterial color="#72767b" metalness={.55} roughness={.39}/></mesh>
    {[-1,1].map(sign=><group key={sign} ref={sign<0?left:right} position={[sign*1.765,0,.03]}>
      <mesh position={[-sign*.876,2.159,0]} castShadow receiveShadow>
        <boxGeometry args={[1.748,4.28,.115]}/>
        <meshStandardMaterial color="#374353" map={texture} bumpMap={texture} bumpScale={.013} roughness={.51} metalness={.57}/>
      </mesh>
      <mesh position={[-sign*1.56,2.02,.092]} castShadow><boxGeometry args={[.055,.36,.06]}/><meshStandardMaterial color="#a8a095" metalness={.89} roughness={.2}/></mesh>
      <mesh position={[-sign*.875,.08,.064]}><boxGeometry args={[1.7,.038,.014]}/><meshStandardMaterial color="#b4a99b" metalness={.64} roughness={.37}/></mesh>
    </group>)}
    <mesh position={[0,2.18,.092]}><boxGeometry args={[.007,4.29,.007]}/><meshBasicMaterial color={open?'#131a26':'#e1c18d'} transparent opacity={open?0:1}/></mesh>
    <mesh position={[0,4.29,-.9]}><boxGeometry args={[3.5,.027,.27]}/><meshBasicMaterial color="#c1d9ff" toneMapped={false}/></mesh>
    <group ref={word} position={[portrait?-.98:-1.45,6.1,-1.65]} rotation={[.24,0,0]} scale={portrait?.49:.73}>
      {geometry.map((item,i)=><mesh key={i} geometry={item} position={[[0,1.005,2.02,3.16][i],0,0]} castShadow receiveShadow>
        <meshStandardMaterial color="#d5e5fb" metalness={.68} roughness={.18} envMapIntensity={1.85}/>
      </mesh>)}
    </group>
  </>
}

export default function DoorScene(props:SceneProps){
  const compact=matchMedia('(pointer:coarse)').matches
  return <Canvas aria-hidden="true" shadows dpr={compact?1:[1,1.55]} camera={{position:[0,2.13,9],fov:41,near:.1,far:60}}
    gl={{antialias:true,alpha:false}} onCreated={({camera})=>camera.lookAt(0,2.32,0)}>
    <color attach="background" args={['#151b24']}/>
    <fog attach="fog" args={['#171e29',15,38]}/>
    <ambientLight intensity={.42}/>
    <hemisphereLight args={['#c9ddff','#64564a',.87]}/>
    <directionalLight castShadow position={[-5,7,3]} intensity={1.78} color="#fff1db"
      shadow-mapSize-width={compact?512:1024} shadow-mapSize-height={compact?512:1024} shadow-normalBias={.035}
      shadow-camera-left={-8} shadow-camera-right={8} shadow-camera-top={6} shadow-camera-bottom={-6}/>
    <pointLight position={[0,4.4,-2.65]} intensity={43} color="#9dbdff" />
    <pointLight position={[3.1,1.9,3.8]} intensity={22} color="#b7d6ff"/>
    <Lighting ready={props.ready} fail={props.fail}/>
    <Architecture open={props.open} done={props.done}/>
  </Canvas>
}
