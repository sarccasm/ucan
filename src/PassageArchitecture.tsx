import { RoundedBox } from '@react-three/drei'
import type { ReactNode } from 'react'
import type { MeshStandardMaterial } from 'three'
import { LANDING, RISE, STEP_COUNT, TREAD } from './passageMotion'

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

export function StairArchitecture() {
  return <>
    <Block at={[0,-.19,3.9]} size={[9,.38,10]}><Concrete color="#566475" roughness={.51}/></Block>
    {Array.from({length:STEP_COUNT},(_,i)=>{
      const top=(i+1)*RISE
      return <group key={i} position={[0,0,-i*TREAD]}>
        <Block at={[0,(top-.062)/2,-.024]} size={[3.45,top-.062,TREAD+.012]}>
          <Concrete color="#657283"/>
        </Block>
        <Block at={[0,top-.031,0]} size={[3.48,.062,TREAD+.016]} bevel={.009} cast>
          <Concrete color="#a0abb9" roughness={.55}/>
        </Block>
      </group>
    })}
    <Block at={[0,LANDING/2,-8.145]} size={[4.4,LANDING,8.45]} bevel={.008}>
      <Concrete color="#758294" roughness={.46}/>
    </Block>
    {[-1,1].map(side=><group key={side}>
      <Block at={[side*2.49,2.70,.02]} size={[.27,5.8,13.4]}><Concrete color="#364454"/></Block>
      {Array.from({length:5},(_,i)=><group key={i}
        position={[side*(side<0?2.20:2.29),2.69,4.07-i*2.21+(side>0?.27:0)]}
        rotation={[0,side*(i%2===0?.16:.10),side*(side<0?.075:.035)]}>
        <Block at={[0,0,0]} size={[.36,5.38,.56+(i%2)*.13]} bevel={.035} cast>
          <Concrete color={i%2===0?'#596a7d':'#45576a'}/>
        </Block>
        <Block at={[-side*.178,.18,-.19]} size={[.013,4.43,.021]}>
          <meshStandardMaterial color="#a9c5ed" emissive="#7094d2" emissiveIntensity={.76} roughness={.54}/>
        </Block>
      </group>)}
    </group>)}
    <Block at={[0,5.53,.12]} size={[5.19,.28,13.56]}><Concrete color="#46566a"/></Block>
    <group position={[-1.05,5.17,-.55]} rotation={[0,-.081,0]}>
      <Block at={[0,.14,0]} size={[1.64,.27,11.20]} bevel={.06}>
        <Concrete color="#66768a" roughness={.65}/>
      </Block>
      <RecessedLight x={.70} y={.002} z={0} length={10.8}/>
    </group>
    <RecessedLight x={1.52} y={5.384} z={-1.45} length={8.4}/>
  </>
}

export function GalleryArchitecture() {
  return <>
    <Block at={[0,LANDING+1.82,-14.20]} size={[5,3.64,.22]}><Concrete color="#879ab2"/></Block>
    {[-1,1].map(side=><group key={side}>
      <Block at={[side*2.27,LANDING+1.8,-10.35]} size={[.25,3.6,7.85]}><Concrete color="#536780"/></Block>
      <Block at={[side*1.98,LANDING+.005,-10.24]} size={[.052,.01,7.18]}>
        <meshStandardMaterial color="#45494f" roughness={.65}/>
      </Block>
      <Block at={[side*1.98,LANDING+.011,-10.24]} size={[.012,.004,7.14]}>
        <meshStandardMaterial color="#3157ff" emissive="#3157ff" emissiveIntensity={.87} roughness={.55}/>
      </Block>
    </group>)}
    <Block at={[0,LANDING-.117,-10.95]} size={[4.56,.24,6.52]}><Concrete color="#677e9a" roughness={.43}/></Block>
    <group position={[0,LANDING,-13.96]}>
      <Block at={[0,1.72,-.095]} size={[3.46,2.93,.21]} bevel={.067}>
        <Concrete color="#b6c8dc" roughness={.57}/>
      </Block>
      <Block at={[0,3.05,.056]} size={[3.15,.022,.027]}>
        <meshStandardMaterial color="#e0edff" emissive="#b1d6ff" emissiveIntensity={1.19}/>
      </Block>
      <Block at={[-1.67,1.69,.043]} size={[.021,2.72,.029]}>
        <meshStandardMaterial color="#a6c6ff" emissive="#719bff" emissiveIntensity={.92}/>
      </Block>
    </group>
    <Block at={[0,LANDING+.038,-12.43]} size={[3.93,.068,1.63]} bevel={.027}>
      <Concrete color="#7188a5" roughness={.34}/>
    </Block>
    <Block at={[0,LANDING+.074,-11.67]} size={[3.70,.005,.013]}>
      <meshStandardMaterial color="#88aaff" emissive="#3157ff" emissiveIntensity={.48}/>
    </Block>
    <Block at={[0,LANDING+3.55,-10.35]} size={[4.55,.18,7.85]}><Concrete color="#546881"/></Block>
    {[-1,1].map(side=><group key={side}>
      {Array.from({length:3},(_,i)=><group key={i} position={[side*2.02,LANDING+1.68,-8.15-i*2.08+(side>0?.28:0)]}
        rotation={[0,side*.14,-side*.11]}>
        <Block at={[0,0,0]} size={[.29,3.44,.44]} bevel={.027}><Concrete color="#91a4bc"/></Block>
        <Block at={[-side*.148,0,.10]} size={[.01,2.84,.017]}>
          <meshStandardMaterial color="#bcd9ff" emissive="#74a6ff" emissiveIntensity={1.12}/>
        </Block>
      </group>)}
    </group>)}
    <RecessedLight x={0} y={LANDING+3.453} z={-10.25} length={7.14}/>
  </>
}
