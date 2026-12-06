import { Canvas, useFrame } from '@react-three/fiber'
import { useEffect, useMemo } from 'react'
import { AdditiveBlending, ShaderMaterial, Vector2 } from 'three'
import type { RefObject } from 'react'

export type FieldInput = { x:number; y:number; progress:number; active:boolean }

const vertex = `
  uniform float time;
  uniform float scroll;
  uniform float energy;
  uniform vec2 pointer;
  varying float glow;
  void main() {
    float u = position.x;
    float lane = position.y;
    float phase = u * 2.15 + lane * .12 + time * .56;
    float bend = exp(-pow((u-pointer.x)*1.2,2.0))*energy;
    vec3 p = vec3(u, lane*.63 + sin(phase)*(.60 + scroll*.32),
      cos(phase + lane*.45)*.83 + lane*.17);
    p.y += bend * pointer.y*.42;
    p.z += bend*.84;
    p.x += scroll*sin(lane*1.6 + u)*.22;
    vec4 view = modelViewMatrix*vec4(p,1.);
    gl_Position = projectionMatrix*view;
    glow = .30 + .52*pow(.5 + .5*sin(u*3.7-lane*.8-time*1.3),4.);
    gl_PointSize = (1.25+glow*3.2) * (8./-view.z);
  }
`
const fragment = `
  varying float glow;
  void main(){
    float edge = 1.-smoothstep(.08,.5,length(gl_PointCoord-.5));
    vec3 color = mix(vec3(.17,.42,1.),vec3(.55,.96,1.),glow);
    gl_FragColor = vec4(color,edge*(.22+glow*.87));
  }
`

function Field({ input, ready }: { input:RefObject<FieldInput>; ready:()=>void }) {
  const positions = useMemo(() => {
    const data = new Float32Array(42*128*3)
    for(let row=0;row<42;row++) for(let col=0;col<128;col++) {
      const offset=(row*128+col)*3
      data[offset]=col/127*9-4.5
      data[offset+1]=row/41*4.3-2.15
    }
    return data
  },[])
  const material = useMemo(() => new ShaderMaterial({
    vertexShader:vertex, fragmentShader:fragment,
    uniforms:{time:{value:0},scroll:{value:0},energy:{value:0},pointer:{value:new Vector2()}},
    transparent:true,depthWrite:false,blending:AdditiveBlending,
  }),[])
  useEffect(() => () => material.dispose(),[material])
  useFrame(({clock},delta) => {
    const {x,y,progress,active}=input.current
    const k=1-Math.exp(-6*delta)
    material.uniforms.time.value=clock.elapsedTime
    material.uniforms.scroll.value+=(progress-material.uniforms.scroll.value)*k
    material.uniforms.energy.value+=((active?1:0)-material.uniforms.energy.value)*k
    material.uniforms.pointer.value.lerp({x:x*3.8,y},k)
  })
  return <group rotation={[.17,-.34,-.60]} onUpdate={ready}>
    <points frustumCulled={false} material={material}>
      <bufferGeometry><bufferAttribute attach="attributes-position" args={[positions,3]}/></bufferGeometry>
    </points>
  </group>
}

export default function HeroField({input,visible,ready,fail}:{input:RefObject<FieldInput>;visible:boolean;ready:()=>void;fail:()=>void}) {
  return <Canvas aria-hidden="true" dpr={[1,1.4]} frameloop={visible?'always':'never'} camera={{position:[0,0,8],fov:48}}
    gl={{antialias:false,alpha:true}} onCreated={({gl}) => gl.domElement.addEventListener('webglcontextlost',fail,{once:true})}>
    <Field {...{input,ready}} />
  </Canvas>
}
