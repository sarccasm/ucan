import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import { useEffect, useRef } from 'react'
import { Color, MathUtils, Mesh, MeshStandardMaterial, OrthographicCamera, Vector3 } from 'three'

const blue = new Color('#4169ff')
const navy = new Color('#25324c')
const signalPosition = new Vector3()
const nodes = [-2.04, 0, 2.04]
const glyphs = [
  [[0,.10,.75,.11],[-.13,-.15,.49,.075],[-.22,-.35,.31,.12]],
  [[0,.14,.7,.13],[0,-.08,.7,.13],[0,-.30,.7,.13]],
  [[-.27,-.20,.125,.25],[0,-.11,.125,.43],[.27,-.02,.125,.61]],
]

function System({index, stage, scenario, reduced}: {index:number;stage:number;scenario:number;reduced:boolean}) {
  const body = useRef<MeshStandardMaterial>(null)
  const platform = useRef<Mesh>(null)
  const active = stage === index
  useFrame((_,delta) => {
    if (!body.current || !platform.current) return
    const weight = reduced ? 1 : 1 - Math.exp(-6*delta)
    body.current.color.lerp(active ? blue : navy, weight)
    body.current.emissiveIntensity = MathUtils.lerp(body.current.emissiveIntensity, active ? .47 : .07, weight)
    platform.current.position.y = MathUtils.lerp(platform.current.position.y, active ? .23 : 0, weight)
  })
  const glyph = glyphs[index === 2 && scenario !== 2 ? 1 : index]
  return <group position={[nodes[index],0,0]}>
    <RoundedBox args={[1.50,.20,1.45]} radius={.05} smoothness={2}>
      <meshStandardMaterial color="#46536f" metalness={.52} roughness={.31} />
    </RoundedBox>
    <group ref={platform}>
      <RoundedBox args={[1.28,1.03,.16]} radius={.055} smoothness={3} position={[0,.76,0]}>
        <meshStandardMaterial ref={body} color={navy} emissive="#214cfa" metalness={.25} roughness={.35} />
      </RoundedBox>
      {glyph.map(([x,y,width,height],i) => <mesh key={i} position={[x,y+.8,.089]}>
        <boxGeometry args={[width,height,.016]} />
        <meshBasicMaterial color={active ? '#eef4ff' : '#95a9cf'} />
      </mesh>)}
    </group>
  </group>
}

function Signal({stage,reduced}: {stage:number;reduced:boolean}) {
  const light = useRef<Mesh>(null)
  const initial = useRef(false)
  useFrame((_,dt) => {
    if (!light.current) return
    signalPosition.set(nodes[Math.max(0,stage)],.20,.67)
    if (!initial.current || reduced || stage < 0) light.current.position.copy(signalPosition)
    else light.current.position.lerp(signalPosition,1-Math.exp(-5*dt))
    initial.current = true
  })
  return <mesh ref={light} visible={stage >= 0}>
    <sphereGeometry args={[.105,12,8]} />
    <meshBasicMaterial color="#baf4ff" />
  </mesh>
}

function FrameSystems() {
  const { camera, size } = useThree()
  useEffect(() => {
    const view = camera as OrthographicCamera
    view.zoom = Math.min(size.width / 6.5, size.height / 2.75)
    view.lookAt(0, .43, 0)
    view.updateProjectionMatrix()
  },[camera,size.width,size.height])
  return null
}

function WatchContext({ onReady, onFail }: { onReady: () => void; onFail: () => void }) {
  const canvas = useThree(state => state.gl.domElement)
  useEffect(() => {
    onReady()
    canvas.addEventListener('webglcontextlost', onFail)
    return () => canvas.removeEventListener('webglcontextlost', onFail)
  }, [canvas,onReady,onFail])
  return null
}

export default function Scene({stage,scenario,reduced,visible,onReady,onFail}: {
  stage:number;scenario:number;reduced:boolean;visible:boolean;onReady:()=>void;onFail:()=>void
}) {
  const economy = matchMedia('(pointer:coarse)').matches
  return <Canvas orthographic aria-hidden="true" frameloop={visible ? 'always' : 'never'} dpr={economy ? 1 : [1,1.5]}
    gl={{antialias:true,alpha:true}} camera={{position:[.82,3.1,8.0]}}>
    <FrameSystems />
    <WatchContext {...{onReady,onFail}} />
    <ambientLight intensity={1.25} />
    <hemisphereLight args={['#e6edff','#304675',1.45]} />
    <directionalLight intensity={3.25} position={[3,5,4]} color="#dbe7ff" />
    <pointLight intensity={16} position={[-2,1,-1]} color="#5075ff" />
    <gridHelper args={[9,18,'#405589','#263453']} position={[0,-.13,0]} />
    <mesh position={[0,.10,.67]}><boxGeometry args={[4.1,.03,.055]} /><meshBasicMaterial color="#5475d2" /></mesh>
    {nodes.map((_,index) => <System key={index} {...{index,stage,scenario,reduced}} />)}
    <Signal {...{stage,reduced}} />
  </Canvas>
}
