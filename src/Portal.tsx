import { useMemo, type RefObject } from 'react'
import { Path, Shape, type Group, type MeshStandardMaterial } from 'three'
import { DOOR_Z, LANDING } from './passageMotion'

const radiusX=1.22
const radiusY=1.42
const extrude={depth:.10,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:2,curveSegments:42}
const bulkhead={depth:.26,bevelEnabled:false,curveSegments:44}
const leaf={depth:.115,bevelEnabled:true,bevelSize:.014,bevelThickness:.013,bevelSegments:2,curveSegments:40}

function sector(from:number,to:number,innerX:number,innerY:number,outerX:number,outerY:number){
  const shape=new Shape()
  shape.moveTo(Math.cos(from)*outerX,Math.sin(from)*outerY)
  shape.absellipse(0,0,outerX,outerY,from,to,false,0)
  shape.lineTo(Math.cos(to)*innerX,Math.sin(to)*innerY)
  shape.absellipse(0,0,innerX,innerY,to,from,true,0)
  shape.closePath()
  return shape
}

export default function Portal({leaves,light}:{leaves:RefObject<Group|null>;light:RefObject<MeshStandardMaterial|null>}){
  const geometry=useMemo(()=>{
    const wall=new Shape().moveTo(-2.12,-1.63).lineTo(2.12,-1.63).lineTo(2.12,2.25).lineTo(-2.12,2.25).closePath()
    const opening=new Path()
    opening.absellipse(0,0,radiusX+.018,radiusY+.018,0,Math.PI*2,true,0)
    wall.holes.push(opening)
    const shutters=[1,-1].map(side=>{
      const shape=new Shape()
      const start=side===1?-Math.PI/2:Math.PI/2
      shape.moveTo(side*.012,Math.sin(start)*radiusY)
      shape.absellipse(0,0,radiusX,radiusY,start,start+Math.PI,false,0)
      shape.lineTo(side*.012,Math.sin(start+Math.PI)*radiusY)
      shape.closePath()
      return shape
    })
    const silver=Array.from({length:8},(_,i)=>{
      const start=i*Math.PI/4+.023
      return sector(start,start+Math.PI/4-.046,radiusX+.031,radiusY+.036,radiusX+.31,radiusY+.32)
    })
    return {
      wall, shutters, silver,
      outer:sector(0,Math.PI*2,radiusX+.27,radiusY+.269,radiusX+.49,radiusY+.48),
      cove:sector(.05,Math.PI*2+.05,radiusX-.019,radiusY-.019,radiusX+.013,radiusY+.013),
    }
  },[])

  return <group position={[0,LANDING+1.36,DOOR_Z]}>
    <mesh position={[0,0,-.11]} castShadow receiveShadow>
      <extrudeGeometry args={[geometry.wall,bulkhead]}/>
      <meshStandardMaterial color="#394757" roughness={.77} metalness={.10}/>
    </mesh>
    <mesh position={[0,0,.145]} receiveShadow>
      <extrudeGeometry args={[geometry.outer,{...extrude,depth:.14}]}/>
      <meshStandardMaterial color="#263344" roughness={.46} metalness={.48}/>
    </mesh>
    {geometry.silver.map((shape,i)=><mesh key={i} position={[0,0,.28]} receiveShadow>
      <extrudeGeometry args={[shape,extrude]}/>
      <meshStandardMaterial color={i===0||i===5?'#64768c':'#acbac8'} roughness={.43} metalness={.52}/>
    </mesh>)}
    <mesh position={[0,0,.27]}>
      <extrudeGeometry args={[geometry.cove,{depth:.032,curveSegments:56,bevelEnabled:false}]}/>
      <meshStandardMaterial ref={light} color="#dae9ff" emissive="#80b8ff" emissiveIntensity={1.35} roughness={.62}/>
    </mesh>
    <group ref={leaves} position={[0,0,-.24]}>
      {geometry.shutters.map((shape,i)=><group key={i} position={[i===0?.013:-.013,0,0]}>
        <mesh castShadow receiveShadow>
          <extrudeGeometry args={[shape,leaf]}/>
          <meshStandardMaterial color={i===0?'#657b96':'#adbbcb'} metalness={.57} roughness={.45}/>
        </mesh>
        <mesh position={[i===0?.034:-.034,0,.132]}>
          <boxGeometry args={[.012,2.66,.013]}/>
          <meshStandardMaterial color="#a0c2ff" emissive="#3157ff" emissiveIntensity={1.8}/>
        </mesh>
      </group>)}
    </group>
  </group>
}
