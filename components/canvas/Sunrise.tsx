import { basePath } from "../../data/paths";
import { useEffect, useRef } from "react";
import * as T from "three";
import { mount } from "./runtime";

// A ray through the orthographic camera intersects the globe at normal n.
// The local weather map supplies density at three different altitudes.
const fragmentShader = `
 varying vec2 uv0;
 uniform sampler2D clouds;
 uniform float rise,aspect,pan;
 float hash(vec2 p){
   vec3 a=fract(p.xyx*.1031);
   a+=dot(a,a.yzx+33.33);
   return fract((a.x+a.y)*a.z);
 }
 float stars(vec2 p,float count){
   vec2 v=p*count;
   vec2 cell=floor(v);
   float s=hash(cell);
   vec2 point=vec2(hash(cell+31.),hash(cell+65.))*.84+.08;
   return smoothstep(.91,1.,s)*exp(-length(fract(v)-point)*21.);
 }
 void main(){
   vec2 p=uv0*vec2(aspect,1.);
   float k=smoothstep(.05,1.,rise);
   float r=1.38;
   vec2 center=vec2(.96*aspect+pan*.045,-.66-.19*k);
   vec2 rel=p-center;
   float altitude=length(rel)-r;
   float theta=-.38+.15*k;
   vec2 pole=vec2(sin(theta),cos(theta));
   vec2 light=center+pole*(r+mix(-.22,.043,k));
   vec2 beam=p-light;
   float d=length(beam);
   float dawn=smoothstep(.25,.96,rise);
   float glint=exp(-d*3.8);
   vec3 fire=vec3(1.,.29,.065);
   vec3 col=vec3(.018,.019,.031);
   vec2 sky=p+vec2(pan*.018,rise*.056);
   float haze=texture2D(clouds,sky*.5).r;
   col+=vec3(.085,.07,.10)*haze*haze;
   col+=vec3(1.,.94,.88)*(stars(sky,85.)*.84+stars(p+pan*.04,36.)*.76);
   col+=fire*(.74+haze*.52)*glint*dawn;
   col+=fire*exp(-abs(altitude)*16.)*(.23+glint);
   col+=vec3(1.,.64,.33)*exp(-abs(altitude)*116.)*(.55+glint);
   if(altitude<0.) {
     vec2 q=rel/r;
     vec3 n=vec3(q,sqrt(max(0.,1.-dot(q,q))));
     vec2 st=vec2(atan(n.x,n.z)*.53,asin(n.y)*.84);
     st.x+=rise*.075+pan*.03;
     float base=texture2D(clouds,st).r;
     float weather=texture2D(clouds,st*3.+.1).r;
     float f=texture2D(clouds,st*11.).r;
     float h=base*.52+weather*.32+f*.16;
     float ridge=texture2D(clouds,st+vec2(.0009,.002)).r-base;
     float lit=pow(max(0.,dot(n.xy,pole)),6.);
     float terminator=exp(-n.z*5.6);
     vec3 land=mix(vec3(.014,.017,.025),vec3(.145,.131,.135),h*h);
     land+=vec3(.31,.22,.174)*max(0.,h-.50)*lit;
     land+=fire*lit*(.35+dawn*1.5)*terminator*(.27+h*1.15+ridge*2.);
     land+=vec3(1.,.6,.25)*lit*exp(-n.z*16.);
     land+=vec3(1.,.37,.088)*smoothstep(.69,.79,weather)*smoothstep(.53,.73,f)*smoothstep(.38,.56,base)*2.;
     col=mix(col,land,smoothstep(0.,.005,-altitude));
   }
   float shine=smoothstep(.67,1.,rise);
   col+=shine*(vec3(1.,.56,.22)*exp(-d*12.)*1.85+vec3(1.,.9,.6)*exp(-d*39.)*5.);
   col+=shine*vec3(.89,.49,.215)*exp(-abs(beam.y)*375.-abs(beam.x)*3.6);
   col+=shine*fire*exp(-abs(beam.y)*68.-abs(beam.x)*4.);
   col+=.02*(hash(gl_FragCoord.xy)-.5);
   gl_FragColor=vec4(col,1.);
 }`;

export default function Sunrise({ motion }: { motion: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current!,
      section = el.closest("section")!;
    let alive = true,
      stop = () => {};
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        if (!("WebGL2RenderingContext" in window)) return;
        new T.TextureLoader().load(basePath + "/models/weather.webp", (map) => {
          if (!alive) {
            map.dispose();
            return;
          }
          map.wrapS = map.wrapT = T.RepeatWrapping;
          const scene = new T.Scene(),
            camera = new T.OrthographicCamera(-1, 1, 1, -1, 0, 2);
          camera.position.z = 1;
          const uniforms = {
            clouds: { value: map },
            aspect: { value: 1 },
            rise: { value: 1 },
            pan: { value: 0 },
          };
          const mat = new T.ShaderMaterial({
            uniforms,
            fragmentShader,
            vertexShader:
              "varying vec2 uv0;void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}",
          });
          scene.add(new T.Mesh(new T.PlaneGeometry(2, 2), mat));
          let pan = 0,
            frame = 0,
            visible = false;
          const screen = new IntersectionObserver(([e]) => {
            visible = e.isIntersecting;
            if (visible) refresh();
          });
          const refresh = () => {
            if (visible && !frame)
              frame = requestAnimationFrame(() => {
                frame = 0;
                el.dispatchEvent(new Event("redraw"));
              });
          };
          const move = (e: PointerEvent) => {
            pan = e.clientX / innerWidth - 0.5;
            refresh();
          };
          const dispose = mount(
            el,
            camera,
            scene,
            (w, h) => {
              uniforms.aspect.value = w / h;
            },
            () => {
              uniforms.rise.value = motion
                ? T.MathUtils.clamp(
                    1 - section.getBoundingClientRect().top / innerHeight,
                    0,
                    1,
                  )
                : 1;
              uniforms.pan.value = pan;
            },
            false,
          );
          if (motion) {
            screen.observe(el);
            document.addEventListener("scroll", refresh, { passive: true });
            section.addEventListener("pointermove", move);
          }
          stop = () => {
            document.removeEventListener("scroll", refresh);
            section.removeEventListener("pointermove", move);
            screen.disconnect();
            cancelAnimationFrame(frame);
            dispose();
            map.dispose();
          };
        });
      },
      { rootMargin: "380px" },
    );
    observer.observe(el);
    return () => {
      alive = false;
      observer.disconnect();
      stop();
    };
  }, [motion]);
  return <div className="sunrise" ref={ref} />;
}
