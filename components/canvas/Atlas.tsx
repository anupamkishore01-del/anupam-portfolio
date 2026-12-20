import { basePath } from "../../data/paths";
import {useEffect,useRef,useState} from 'react'
import * as T from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {RGBELoader} from 'three/examples/jsm/loaders/RGBELoader.js'
import {mount} from './runtime'
import {gsap} from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'

export default function Atlas({motion}:{motion:boolean}){
 const host=useRef<HTMLDivElement>(null)
 const [wire,setWire]=useState(false)
 const [live,setLive]=useState(false)
 useEffect(()=>{
 const el=host.current!
 let alive=true,stop=()=>{}
 const screen=new IntersectionObserver(([e])=>{
 if(!e.isIntersecting)return
 screen.disconnect()
 if(!('WebGL2RenderingContext' in window))return
 Promise.all([new GLTFLoader().loadAsync(basePath + '/models/ridge.glb'),new RGBELoader().loadAsync(basePath + '/models/studio.hdr')]).then(([g,texture])=>{
 if(!alive){texture.dispose();return}
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(32,1,.1,45)
 texture.mapping=T.EquirectangularReflectionMapping
 scene.environment=texture;scene.environmentIntensity=.8
 const model=g.scene
 scene.add(model)
 const key=new T.DirectionalLight(0xffeedf,2.3);key.position.set(-3,5,3)
 const rim=new T.DirectionalLight(0xff6622,4);rim.position.set(4,1,-4)
 scene.add(key,rim,new T.HemisphereLight(0xffeee1,0xb97751,.75))
 const rings:T.Object3D[]=[]
 const summit=model.getObjectByName("Summit") as T.Mesh
 const rock=summit.material as T.MeshStandardMaterial
 const grid=new T.MeshBasicMaterial({color:0xff7536,wireframe:true,transparent:true,opacity:.62})
 model.traverse(o=>{
 if(o.name.startsWith("Pulse"))rings.push(o)
 if(o instanceof T.Mesh&&o.material.name==='Signal'){
 o.material.emissive.setHex(0xff4210);o.material.emissiveIntensity=1.1
 }
 })
 rock.onBeforeCompile=s=>{
 s.vertexShader='varying float altitude;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n altitude=position.y;')
 s.fragmentShader='varying float altitude;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nfloat iso=abs(fract(altitude*12.)-.5); diffuseColor.rgb+=vec3(.62,.19,.044)*(1.-smoothstep(.012,.025+fwidth(altitude)*5.,iso));')
 }
 let drag=false,last=0,yaw=0,pitch=0
 const shot={height:4.8,z:7.6,angle:.25}
 gsap.registerPlugin(ScrollTrigger)
 const timeline=motion?gsap.timeline({scrollTrigger:{trigger:el,start:'top bottom',end:'bottom top',scrub:.55}}).fromTo(shot,{height:7.2,z:6.1,angle:-.84},{height:3.8,z:8,angle:.93,ease:'sine.inOut'}):null
 const refresh=()=>el.dispatchEvent(new Event('redraw'))
 const down=(e:PointerEvent)=>{drag=true;last=e.clientX;el.setPointerCapture(e.pointerId)}
 const move=(e:PointerEvent)=>{if(drag){yaw+=(e.clientX-last)*.014;last=e.clientX;refresh()}else if(motion)pitch=(e.offsetY/el.clientHeight-.5)*.8}
 const reset=()=>{drag=false;pitch=0}
 const keyboard=(e:KeyboardEvent)=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();yaw+=e.key==='ArrowLeft'?-.4:.4;refresh()}}
 el.addEventListener('pointerdown',down);el.addEventListener('pointermove',move);el.addEventListener('pointerleave',reset);el.addEventListener('lostpointercapture',reset);el.addEventListener('keydown',keyboard)
 const dispose=mount(el,camera,scene,(w,h)=>{camera.aspect=w/h;camera.updateProjectionMatrix()},(t,dt)=>{
 camera.position.set(0,shot.height+pitch,shot.z);camera.lookAt(0,.35,0)
 model.rotation.y=motion?T.MathUtils.damp(model.rotation.y,yaw+shot.angle,9,dt):yaw
 summit.material=el.dataset.wire==='true'?grid:rock
 rings.forEach((r,i)=>{const k=motion?1+.21*Math.sin(t*2+i):1;r.scale.set(k,1,k)})
 },motion)
 setLive(!!el.querySelector('canvas'))
 stop=()=>{timeline?.scrollTrigger?.kill();timeline?.kill();el.removeEventListener('pointerdown',down);el.removeEventListener('pointermove',move);el.removeEventListener('pointerleave',reset);el.removeEventListener('lostpointercapture',reset);el.removeEventListener('keydown',keyboard);dispose();texture.dispose();rock.dispose();grid.dispose()}
 }).catch(()=>setLive(false))
 },{rootMargin:'360px'})
 screen.observe(el)
 return ()=>{alive=false;screen.disconnect();stop()}
 },[motion])
 useEffect(()=>{host.current?.dispatchEvent(new Event('redraw'))},[wire])
 return <><div ref={host} className="terrain" data-wire={wire} data-live={live} role="group" tabIndex={live?0:-1} aria-label="Imagined mountain relief. Drag or use arrow keys to turn."/>
 {live&&<button className="survey" aria-pressed={wire} onClick={()=>setWire(!wire)}>{wire?'Show relief':'Show wireframe'}</button>}</>
}
