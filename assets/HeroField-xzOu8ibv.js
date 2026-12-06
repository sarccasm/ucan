import{a as e,n as t,t as n}from"./jsx-runtime-C7CziBXW.js";import{a as r,ft as i,rt as a,t as o}from"./react-three-fiber.esm-DxQNJFvC.js";var s=e(t(),1),c=n(),l=`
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
`,u=`
  varying float glow;
  void main(){
    float edge = 1.-smoothstep(.08,.5,length(gl_PointCoord-.5));
    vec3 color = mix(vec3(.17,.42,1.),vec3(.55,.96,1.),glow);
    gl_FragColor = vec4(color,edge*(.22+glow*.87));
  }
`;function d({input:e,ready:t}){let n=(0,s.useMemo)(()=>{let e=new Float32Array(5376*3);for(let t=0;t<42;t++)for(let n=0;n<128;n++){let r=(t*128+n)*3;e[r]=n/127*9-4.5,e[r+1]=t/41*4.3-2.15}return e},[]),o=(0,s.useMemo)(()=>new a({vertexShader:l,fragmentShader:u,uniforms:{time:{value:0},scroll:{value:0},energy:{value:0},pointer:{value:new i}},transparent:!0,depthWrite:!1,blending:2}),[]);return(0,s.useEffect)(()=>()=>o.dispose(),[o]),r(({clock:t},n)=>{let{x:r,y:i,progress:a,active:s}=e.current,c=1-Math.exp(-6*n);o.uniforms.time.value=t.elapsedTime,o.uniforms.scroll.value+=(a-o.uniforms.scroll.value)*c,o.uniforms.energy.value+=(+!!s-o.uniforms.energy.value)*c,o.uniforms.pointer.value.lerp({x:r*3.8,y:i},c)}),(0,c.jsx)(`group`,{rotation:[.17,-.34,-.6],onUpdate:t,children:(0,c.jsx)(`points`,{frustumCulled:!1,material:o,children:(0,c.jsx)(`bufferGeometry`,{children:(0,c.jsx)(`bufferAttribute`,{attach:`attributes-position`,args:[n,3]})})})})}function f({input:e,visible:t,ready:n,fail:r}){return(0,c.jsx)(o,{"aria-hidden":`true`,dpr:[1,1.4],frameloop:t?`always`:`never`,camera:{position:[0,0,8],fov:48},gl:{antialias:!1,alpha:!0},onCreated:({gl:e})=>e.domElement.addEventListener(`webglcontextlost`,r,{once:!0}),children:(0,c.jsx)(d,{input:e,ready:n})})}export{f as default};