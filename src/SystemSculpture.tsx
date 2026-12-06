import { useMemo, useRef, type RefObject } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Environment, Lightformer } from '@react-three/drei'
import { CatmullRomCurve3, Group, MathUtils, Vector3 } from 'three'
import type { FieldInput } from './HeroField'

function Links({input,ready}:{input:RefObject<FieldInput>;ready:()=>void}){
  const sculpture=useRef<Group>(null!)
  const spine=useMemo(()=>new CatmullRomCurve3(Array.from({length:64},(_,index)=>{
    const t=index/64*Math.PI*2
    return new Vector3(1.4*Math.cos(t),.79*Math.sin(t),.23*Math.sin(t*2+.5))
  }),true),[])
  useFrame(({clock},delta)=>{
    const {x,y,active,progress}=input.current
    const group=sculpture.current
    group.rotation.x=MathUtils.damp(group.rotation.x,.28+(active?y*.21:0),5,delta)
    group.rotation.y=MathUtils.damp(group.rotation.y,-.33+(active?x*.4:0)+progress*.22,5,delta)
    group.position.y=Math.sin(clock.elapsedTime*.75)*.075
  })
  return <group ref={sculpture} rotation={[.28,-.33,-.34]} onUpdate={ready}>
    {[
      {position:[-1.32,.15,.02],rotation:[.32,.22,.57],color:'#aab8d3'},
      {position:[0,-.11,.16],rotation:[-.83,-.24,-.31],color:'#254cff'},
      {position:[1.33,.06,-.08],rotation:[.52,.61,.52],color:'#aab8d3'},
    ].map(({position,rotation,color},i)=><mesh key={i} position={position as [number,number,number]} rotation={rotation as [number,number,number]}>
      <tubeGeometry args={[spine,96,.24,16,true]}/>
      <meshPhysicalMaterial color={color} metalness={.82} roughness={.25} clearcoat={.45}/>
    </mesh>)}
  </group>
}

export default function SystemSculpture({input,visible,ready,fail}:{input:RefObject<FieldInput>;visible:boolean;ready:()=>void;fail:()=>void}){
  return <Canvas dpr={[1,1.5]} frameloop={visible?'always':'never'} camera={{position:[0,0,8.7],fov:43}} gl={{alpha:true,antialias:true}}
    onCreated={({gl})=>gl.domElement.addEventListener('webglcontextlost',fail,{once:true})}>
    <ambientLight intensity={.28}/>
    <directionalLight position={[-3,5,4]} color="#def1ff" intensity={1.8}/>
    <Environment resolution={128} frames={1}>
      <Lightformer intensity={4} position={[0,4,3]} scale={[8,2,1]}/>
      <Lightformer intensity={3} color="#799bff" position={[3,-2,2]} scale={[2,5,1]}/>
      <Lightformer intensity={2} position={[-5,0,-3]} scale={[3,5,1]}/>
    </Environment>
    <Links input={input} ready={ready}/>
  </Canvas>
}
