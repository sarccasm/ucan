import { RoundedBox } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef, type RefObject } from 'react'
import { CanvasTexture, CatmullRomCurve3, Color, Group, MathUtils, Mesh, MeshBasicMaterial, SRGBColorSpace, Vector3 } from 'three'
import { LANDING } from './passageMotion'

const blue = '#3157ff'
const smooth = MathUtils.smootherstep

const streamVertex=`
varying float distanceAlong;
void main() {
  distanceAlong=uv.x;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);
}`
const streamFragment=`
uniform vec3 tint;
uniform float route;
uniform float head;
varying float distanceAlong;
void main() {
  float written=1.0-smoothstep(route-0.05,route+0.05,distanceAlong);
  float pulse=1.0-smoothstep(0.02,0.15,abs(distanceAlong-head));
  gl_FragColor=vec4(mix(tint,vec3(0.56,0.81,1.0),pulse),0.13+0.51*written+0.32*pulse);
  #include <colorspace_fragment>
}`

function enquiryTexture(uk:boolean){
  const canvas=document.createElement('canvas')
  canvas.width=320
  canvas.height=92
  const ctx=canvas.getContext('2d')!
  ctx.fillStyle='#ecf3ff'
  ctx.fillRect(0,0,320,92)
  ctx.fillStyle=blue
  ctx.fillRect(19,34,21,21)
  ctx.fillStyle='#142443'
  ctx.font='700 32px system-ui'
  ctx.fillText(uk?'Заявка Олени':'Olena’s enquiry',57,58)
  const texture=new CanvasTexture(canvas)
  texture.colorSpace=SRGBColorSpace
  return texture
}

type GalleryProps = {
  section: RefObject<HTMLElement|null>
  progress: RefObject<number>
  uk: boolean
  compact: boolean
  onSelect: (stage: number)=>void
  selection: RefObject<{stage:number; id:number}|null>
}

function screen(stage: number, complete: boolean, uk: boolean) {
  const canvas = document.createElement('canvas')
  const phone = stage === 1
  canvas.width = phone ? 420 : 720
  canvas.height = phone ? 740 : 490
  const ctx = canvas.getContext('2d')!
  const w = canvas.width, h = canvas.height
  const copy = (ua: string, en: string) => uk ? ua : en
  function rect(x:number,y:number,width:number,height:number,color:string,radius=0){
    ctx.beginPath()
    ctx.roundRect(x,y,width,height,radius)
    ctx.fillStyle=color
    ctx.fill()
  }
  function label(value:string,x:number,y:number,size:number,color='#eef3ff',weight=600){
    ctx.fillStyle=color
    ctx.font=weight+' '+size+'px system-ui, sans-serif'
    ctx.fillText(value,x,y)
  }
  rect(0,0,w,h,'#0b1226')
  if(stage===0){
    rect(0,0,w,69,'#18223b')
    label('UCAN',34,45,27)
    label(copy('САЙТ','WEBSITE'),550,44,23,'#a9b9e5',700)
    label(copy('Запит на проєкт','Project enquiry'),42,131,46)
    rect(42,163,636,65,'#202d49',11)
    label(copy('Олена · Фотостудія','Olena · Photo studio'),62,205,32)
    rect(42,246,636,79,'#202d49',11)
    label(copy('Сайт із бронюванням','Website with booking'),62,294,32)
    rect(42,355,636,82,complete?'#224f52':blue,12)
    label(complete?copy('Заявку надіслано','Enquiry sent'):copy('Надіслати заявку','Send enquiry'),67,409,34)
  }else if(phone){
    rect(0,0,w,105,'#1a2844')
    label('Telegram',33,57,40)
    label('UCAN Bot',35,92,24,'#a9b9e5')
    if(complete){
      rect(24,178,372,268,'#274273',23)
      label(copy('Нова заявка','New enquiry'),46,241,35)
      label(copy('Олена','Olena'),46,309,33)
      label(copy('Сайт із','Website with'),46,368,31)
      label(copy('бронюванням','booking'),46,413,31)
    }else{
      label(copy('Чекаємо заявку','Waiting for enquiry'),30,250,31,'#b6c5ee')
    }
    rect(29,645,362,59,'#1c2b47',22)
    label(copy('Повідомлення','Message'),52,683,25,'#b6c5ee')
  }else{
    rect(0,0,w,69,'#18223b')
    label('UCAN CRM',33,46,29)
    label(copy('Воронка продажів','Sales pipeline'),41,134,43)
    rect(40,166,365,260,'#182642',12)
    rect(420,166,260,260,'#151e36',12)
    label(copy('Нові','New'),63,210,29,'#b6c5ee')
    label(copy('У роботі','In progress'),445,210,27,'#b6c5ee')
    if(complete){
      rect(63,242,321,155,'#284673',11)
      label(copy('Олена','Olena'),83,286,36)
      label(copy('Фотостудія','Photo studio'),83,337,29)
      label(copy('Сайт і бронювання','Website & booking'),83,373,23,'#c5d3ff')
    }
  }
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 4
  return texture
}

export function EcosystemGallery({section,progress,uk,compact,onSelect,selection}:GalleryProps){
  const {invalidate}=useThree()
  const group = useRef<Group>(null)
  const items = useRef<(Group|null)[]>([])
  const displays = useRef<(Group|null)[]>([])
  const faces = useRef<(MeshBasicMaterial|null)[]>([])
  const packet=useRef<Group>(null)
  const streams = useRef<(Mesh|null)[]>([])
  const selected = useRef({id:-1,time:0})
  const controlsVisible = useRef(false)
  const announced = useRef(-1)
  const maps = useMemo(()=>Array.from({length:3},(_,i)=>[screen(i,false,uk),screen(i,true,uk)]),[uk])
  const card=useMemo(()=>enquiryTexture(uk),[uk])
  const signals=useMemo(()=>[0,1].map(()=>({
    tint:{value:new Color(blue)},route:{value:0},head:{value:-1},
  })),[])
  useEffect(()=>()=>maps.flat().forEach(map=>map.dispose()),[maps])
  useEffect(()=>()=>card.dispose(),[card])

  const side = compact ? .83 : 1.32
  const dimensions = compact ? [[.87,.62],[.48,.90],[.87,.62]] : [[1.45,1.02],[.66,1.24],[1.45,1.02]]
  const tracks=useMemo(()=>[-1,1].map(sign=>new CatmullRomCurve3([
    new Vector3(sign<0?-side:.12,-.33,.24),
    new Vector3(sign<0?-side*.84:side*.43,-.73,.36),
    new Vector3(sign<0?-side*.38:side*.76,-.73,.41),
    new Vector3(sign<0?-.12:side,-.33,.24),
  ])),[side])
  const point = useMemo(()=>new Vector3(),[])

  useFrame(({clock})=>{
    const p=progress.current
    if(!group.current)return
    group.current.visible=p>.52
    const showControls=p>.695&&p<.934
    if(showControls!==controlsVisible.current){
      section.current?.toggleAttribute('data-ecosystem',showControls)
      controlsVisible.current=showControls
    }
    if(p<=.52||p>=1){
      return
    }
    const time=clock.elapsedTime
    const choice=selection.current
    if(choice&&choice.id!==selected.current.id)selected.current={id:choice.id,time}
    const started = choice && p>.68
    const scripted = smooth(p,.665,.705)+smooth(p,.72,.764)+smooth(p,.789,.837)
    const elapsed=time-selected.current.time
    const manual=started ? choice.stage+smooth(elapsed,0,.46)
      +(choice.stage===0 ? smooth(elapsed,.48,1.06)+smooth(elapsed,1.13,1.76):0) : 0
    const transfer = started ? manual : scripted
    const phase = Math.floor(transfer+.002)
    if(showControls&&announced.current!==phase){
      const status=section.current?.querySelector('[data-ecosystem-status]')
      if(status)status.textContent=(uk
        ? ['Форма заявки готова', 'Заявку надіслано із сайта', 'Бот отримав заявку в Telegram', 'У CRM створено картку ліда']
        : ['Enquiry form ready', 'Website enquiry sent', 'Bot received the enquiry in Telegram', 'Lead created in CRM'])[phase]
      announced.current=phase
    }

    items.current.forEach((item,index)=>{
      if(!item)return
      const reveal=smooth(p,.54+index*.026,.66+index*.026)
      item.visible=reveal>.001
      item.position.y=.19*(1-reveal)*-1+Math.sin(time*1.1+index*1.9)*.021*reveal
      item.position.z=-.28*(1-reveal)+(started&&choice.stage===index ? .10*smooth(time-selected.current.time,0,.46):0)
      item.scale.setScalar(.83+.17*reveal)
      item.rotation.y=(index-1)*.10*(1-reveal)
      const display=displays.current[index]
      if(display){
        const assembly=smooth(p,.56+index*.025,.69+index*.025)
        display.position.y=.22*(1-assembly)
        display.position.z=.099+.23*(1-assembly)
        display.scale.setScalar(.76+.24*assembly)
      }
      const face=faces.current[index]
      if(face){
        const map=maps[index][phase>index?1:0]
        if(face.map!==map){face.map=map}
      }
    })
    streams.current.forEach((stream,index)=>{
      if(!stream)return
      stream.visible=p>.65+index*.045
      const progress=MathUtils.clamp(transfer-1-index,0,1)
      signals[index].route.value=progress
      signals[index].head.value=progress>0&&progress<1?progress:-1
    })
    if(packet.current){
      const route=transfer<2?0:1
      const transit=transfer-1-route
      packet.current.visible=transit>.02&&transit<.98
      if(packet.current.visible){
        tracks[route].getPointAt(transit,point)
        packet.current.position.set(point.x,point.y+.075,point.z+.12)
        const dock=smooth(transit,0,.18)*(1-smooth(transit,.82,1))
        packet.current.scale.setScalar(.66+.34*dock)
      }
    }
    invalidate()
  })

  return <group ref={group} position={[0,LANDING+1.50,compact?-13.40:-11.65]} visible={false}>
    {dimensions.map(([w,h],i)=><group key={i} position={[(i-1)*side,i===1?.13:0,i===1?.23:0]}
      rotation={[0,(1-i)*.10,0]}>
      <group ref={el=>{items.current[i]=el}} onClick={event=>{event.stopPropagation();onSelect(i)}}
        onPointerOver={event=>{event.stopPropagation();document.body.style.cursor='pointer'}}
        onPointerOut={()=>{document.body.style.cursor=''}}>
        <RoundedBox args={[w+.11,h+.11,.12]} radius={i===1?.047:.031} smoothness={3}>
          <meshStandardMaterial color="#3f566e" metalness={.62} roughness={.34}/>
        </RoundedBox>
        <group ref={el=>{displays.current[i]=el}}>
          <RoundedBox args={[w+.038,h+.038,.038]} radius={i===1?.018:.014} smoothness={2}>
            <meshStandardMaterial color="#253b60" metalness={.45} roughness={.29}/>
          </RoundedBox>
          <mesh position={[0,0,.020]}>
            <planeGeometry args={[w,h]}/>
            <meshBasicMaterial ref={el=>{faces.current[i]=el}} map={maps[i][0]} toneMapped={false}/>
          </mesh>
        </group>
      </group>
    </group>)}
    {tracks.map((curve,i)=><mesh key={i} ref={el=>{streams.current[i]=el}}>
      <tubeGeometry args={[curve,28,.009,5,false]}/>
      <shaderMaterial vertexShader={streamVertex} fragmentShader={streamFragment} uniforms={signals[i]} transparent depthWrite={false}/>
    </mesh>)}
    <group ref={packet} visible={false}>
      <RoundedBox args={[.56,.17,.038]} radius={.014} smoothness={2}>
        <meshStandardMaterial color="#7f9ccc" metalness={.42} roughness={.38}/>
      </RoundedBox>
      <mesh position={[0,0,.020]}>
        <planeGeometry args={[.532,.145]}/><meshBasicMaterial map={card} toneMapped={false}/>
      </mesh>
    </group>
  </group>
}
