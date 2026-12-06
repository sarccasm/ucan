import { RoundedBox } from '@react-three/drei'
import type { ReactNode, RefObject } from 'react'
import type { Group, MeshStandardMaterial } from 'three'
import { DOOR_Z, LANDING, RISE, STEP_COUNT, TREAD } from './passageMotion'

type Dimensions = [number, number, number]

function concreteFinish(material: MeshStandardMaterial) {
  material.onBeforeCompile = shader => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 stonePosition;')
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nstonePosition = (modelMatrix * vec4(transformed, 1.0)).xyz;')
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `
        #include <common>
        varying vec3 stonePosition;
        float stoneHash(vec3 p) {
          p = fract(p * 0.3183099 + 0.13) * 17.0;
          return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
        }
        float stoneNoise(vec3 p) {
          vec3 cell = floor(p), f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(mix(stoneHash(cell), stoneHash(cell+vec3(1,0,0)), f.x),
                mix(stoneHash(cell+vec3(0,1,0)), stoneHash(cell+vec3(1,1,0)), f.x), f.y),
            mix(mix(stoneHash(cell+vec3(0,0,1)), stoneHash(cell+vec3(1,0,1)), f.x),
                mix(stoneHash(cell+vec3(0,1,1)), stoneHash(cell+vec3(1,1,1)), f.x), f.y), f.z);
        }
      `)
      .replace('#include <roughnessmap_fragment>', `
        #include <roughnessmap_fragment>
        float cloud = stoneNoise(stonePosition * 2.7) - 0.5;
        vec3 microUV = stonePosition * 46.0;
        float detail = 1.0 - smoothstep(0.32, 1.0, length(fwidth(microUV)));
        float grain = (stoneNoise(microUV) - 0.5) * detail;
        roughnessFactor += 0.038 * cloud + 0.016 * grain;
        diffuseColor.rgb *= 1.0 + 0.033 * cloud + 0.011 * grain;
      `)
  }
}

function Concrete({ color, roughness = .81 }: { color: string; roughness?: number }) {
  return <meshStandardMaterial color={color} roughness={roughness} onUpdate={concreteFinish}/>
}

function Block({ size, at, children, bevel = 0, cast = false }: {
  size: Dimensions; at: Dimensions; children: ReactNode; bevel?: number; cast?: boolean
}) {
  return bevel > 0
    ? <RoundedBox position={at} args={size} radius={bevel} smoothness={2} castShadow={cast} receiveShadow>{children}</RoundedBox>
    : <mesh position={at} castShadow={cast} receiveShadow><boxGeometry args={size}/>{children}</mesh>
}

function RecessedLight({ x, y, z, length }: { x:number; y:number; z:number; length:number }) {
  return <group position={[x,y,z]}>
    <Block at={[0,.004,0]} size={[.116,.013,length]}>
      <meshStandardMaterial color="#40454b" roughness={.87}/>
    </Block>
    <Block at={[0,-.002,0]} size={[.041,.007,length-.045]}>
      <meshStandardMaterial color="#f0ece4" emissive="#fff2df" emissiveIntensity={1.7} roughness={.63}/>
    </Block>
  </group>
}

export function StairArchitecture({ hinge }: { hinge:RefObject<Group|null> }) {
  return <>
    <Block at={[0,-.19,3.9]} size={[9,.38,10]}><Concrete color="#b8b9b7"/></Block>
    {Array.from({length:STEP_COUNT},(_,i)=>{
      const top=(i+1)*RISE
      return <group key={i} position={[0,0,-i*TREAD]}>
        <Block at={[0,(top-.062)/2,-.024]} size={[3.6,top-.062,TREAD+.012]}>
          <Concrete color="#b1b3b1"/>
        </Block>
        <Block at={[0,top-.031,0]} size={[3.63,.062,TREAD+.016]} bevel={.007} cast>
          <Concrete color="#d2d2ce"/>
        </Block>
      </group>
    })}
    <Block at={[0,LANDING/2,-8.145]} size={[4.4,LANDING,8.45]} bevel={.008}>
      <Concrete color="#cececa"/>
    </Block>
    {[-1,1].map(side=><group key={side}>
      <Block at={[side*2.07,2.64,.05]} size={[.25,5.74,13.1]}><Concrete color="#a2a5a4"/></Block>
      {Array.from({length:5},(_,i)=><Block key={i} at={[side*1.938,2.69,4.96-i*2.485]}
        size={[.031,5.55,2.481]} bevel={.002}>
        <Concrete color={i%2===0?'#c9cac6':'#c7c8c4'}/>
      </Block>)}
      <Block at={[side*1.53,LANDING+1.74,DOOR_Z]} size={[1.56,3.48,.37]} bevel={.011} cast>
        <Concrete color="#d4d4cf"/>
      </Block>
      <Block at={[side*.790,LANDING+1.121,DOOR_Z+.025]} size={[.077,2.255,.209]} bevel={.004} cast>
        <meshStandardMaterial color="#26282b" roughness={.63} metalness={.19}/>
      </Block>
    </group>)}
    <Block at={[0,LANDING+2.89,DOOR_Z]} size={[1.56,1.26,.37]} bevel={.007} cast><Concrete color="#d4d4cf"/></Block>
    <Block at={[0,LANDING+2.239,DOOR_Z+.025]} size={[1.655,.064,.209]} bevel={.004} cast>
      <meshStandardMaterial color="#26282b" roughness={.63} metalness={.19}/>
    </Block>
    <Block at={[0,5.50,.30]} size={[4.4,.26,13.50]}>
      <Concrete color="#cacbc7"/>
    </Block>
    {[-1,1].map(side=><RecessedLight key={side} x={side*1.63} y={5.363} z={-.71} length={10.35}/>)}
    <group ref={hinge} position={[-.755,LANDING+.015,DOOR_Z]}>
      <Block at={[.755,1.093,0]} size={[1.51,2.185,.085]} bevel={.005} cast>
        <meshStandardMaterial color="#25272a" roughness={.79} metalness={.04} envMapIntensity={.38}/>
      </Block>
      {[-1,1].map(face=><group key={face} scale={[1,1,face]}>
        <Block at={[1.335,1.032,.049]} size={[.047,.143,.014]} bevel={.004}>
          <meshStandardMaterial color="#909397" metalness={.80} roughness={.46}/>
        </Block>
        <Block at={[1.335,1.061,.073]} size={[.031,.032,.062]} bevel={.005}>
          <meshStandardMaterial color="#b4b4b2" metalness={.83} roughness={.43}/>
        </Block>
        <Block at={[1.275,1.061,.107]} size={[.153,.028,.026]} bevel={.006}>
          <meshStandardMaterial color="#b4b4b2" metalness={.83} roughness={.43}/>
        </Block>
        <Block at={[1.335,.988,.058]} size={[.012,.027,.008]} bevel={.002}>
          <meshStandardMaterial color="#202123" roughness={.79}/>
        </Block>
      </group>)}
      {[.27,1.91].map(y=><mesh key={y} position={[.006,y,-.035]}>
        <cylinderGeometry args={[.013,.013,.104,12]}/><meshStandardMaterial color="#696c70" metalness={.77} roughness={.56}/>
      </mesh>)}
    </group>
  </>
}

export function GalleryArchitecture() {
  return <>
    <Block at={[0,LANDING+1.82,-14.20]} size={[5,3.64,.22]}><Concrete color="#aeb8ca"/></Block>
    {[-1,1].map(side=><group key={side}>
      <Block at={[side*2.27,LANDING+1.8,-10.35]} size={[.25,3.6,7.85]}><Concrete color="#bec6d1"/></Block>
      <Block at={[side*1.98,LANDING+.005,-10.24]} size={[.052,.01,7.18]}>
        <meshStandardMaterial color="#45494f" roughness={.65}/>
      </Block>
      <Block at={[side*1.98,LANDING+.011,-10.24]} size={[.012,.004,7.14]}>
        <meshStandardMaterial color="#3157ff" emissive="#3157ff" emissiveIntensity={.87} roughness={.55}/>
      </Block>
    </group>)}
    <Block at={[0,LANDING-.12,-10.95]} size={[4.56,.24,6.52]}><Concrete color="#b8c1d0" roughness={.58}/></Block>
    <Block at={[0,LANDING+3.55,-10.35]} size={[4.55,.18,7.85]}><Concrete color="#c8cac7"/></Block>
    <RecessedLight x={0} y={LANDING+3.453} z={-10.25} length={7.14}/>
  </>
}
