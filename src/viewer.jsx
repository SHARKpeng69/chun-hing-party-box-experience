import React,{useEffect,useRef} from 'react';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {DRACOLoader} from 'three/addons/loaders/DRACOLoader.js';
const dispose=(root)=>{const textures=new Set(),materials=new Set(),geometries=new Set();root.traverse(o=>{if(!o.isMesh)return;geometries.add(o.geometry);for(const m of [].concat(o.material)){materials.add(m);for(const val of Object.values(m))if(val?.isTexture)textures.add(val);}});textures.forEach(t=>{t.dispose();t.source?.data?.close?.();});materials.forEach(m=>m.dispose());geometries.forEach(g=>g.dispose());};
export default function Viewer({url,yaw=0,progress,orbit,reset,onStatus}){
 const host=useRef(null),state=useRef({});
 state.current={progress,orbit,reset,callback:onStatus};
 useEffect(()=>{
  const element=host.current,motion=matchMedia('(prefers-reduced-motion: reduce)');
  let renderer;try{renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});}catch{state.current.callback('error');return;}
  state.current.callback('idle');
  renderer.setPixelRatio(Math.min(devicePixelRatio,innerWidth<650?1.25:1.75));
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.13;
  element.append(renderer.domElement);
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(32,1,.01,100),group=new T.Group();
  scene.add(group);camera.position.set(.2,.35,5.5);
  const pmrem=new T.PMREMGenerator(renderer),room=new RoomEnvironment(),env=pmrem.fromScene(room,.05);scene.environment=env.texture;room.dispose();pmrem.dispose();
  const light=new T.DirectionalLight(0xffffff,2.2);light.position.set(-3,5,5);scene.add(light,new T.HemisphereLight(0xffffff,0x75685c,1.9));
  const controls=new OrbitControls(camera,renderer.domElement);controls.enablePan=false;controls.enableDamping=true;controls.enabled=false;controls.minDistance=2.8;controls.maxDistance=12;
  let loaded,disposed=false,lost=false,frame=0,fit=5.5,wasOrbit=false,lastReset=-1;
  const draco=new DRACOLoader();draco.setDecoderPath('/draco/');
  new GLTFLoader().setDRACOLoader(draco).setMeshoptDecoder(MeshoptDecoder).load(url,(g)=>{
   if(disposed||lost){dispose(g.scene);return;}loaded=g.scene;loaded.rotation.y+=yaw*Math.PI/180;
   const box=new T.Box3().setFromObject(loaded),center=box.getCenter(new T.Vector3()),size=box.getSize(new T.Vector3()).length();
   if(!Number.isFinite(size)||size===0){dispose(loaded);loaded=null;state.current.callback('error');return;}
   group.add(loaded);loaded.position.sub(center);group.scale.setScalar(2.55/size);state.current.callback('ready');
  },undefined,()=>{if(!disposed)state.current.callback('error');});
  const resize=()=>{const w=Math.max(element.clientWidth,1),h=Math.max(element.clientHeight,1);renderer.setSize(w,h,false);camera.aspect=w/h;fit=5.4/Math.min(camera.aspect,1);controls.maxDistance=Math.max(12,fit*1.5);camera.updateProjectionMatrix();};
  const observer=new ResizeObserver(resize);observer.observe(element);resize();
  const contextLost=e=>{e.preventDefault();lost=true;state.current.callback('error');cancelAnimationFrame(frame);};
  renderer.domElement.addEventListener('webglcontextlost',contextLost);
  function tick(now){if(disposed||lost)return;frame=requestAnimationFrame(tick);if(document.hidden||!loaded)return;
   const {orbit,progress,reset}=state.current,p=motion.matches?0:progress;controls.enabled=orbit;
   if(orbit){if(!wasOrbit||reset!==lastReset){camera.position.set(.18,.35,fit);controls.target.set(0,0,0);group.rotation.set(0,0,0);group.position.set(0,0,0);}controls.update();}
   else{
    const ease=motion.matches?1:.1;
    const rotation=T.MathUtils.lerp(-.47,.65,Math.sin(p*Math.PI));
    group.rotation.y=T.MathUtils.lerp(group.rotation.y,rotation,ease);
    group.rotation.x=T.MathUtils.lerp(group.rotation.x,.05+Math.sin(p*Math.PI)*.13,ease);
    const y=(motion.matches?0:Math.sin(now*.0017)*.06)-p*.32;
    group.position.y=T.MathUtils.lerp(group.position.y,y,ease);
    camera.position.lerp(new T.Vector3(0,.24+p*.34,fit+p*.48),ease);camera.lookAt(0,0,0);
   }
   wasOrbit=orbit;lastReset=reset;renderer.render(scene,camera);
  }frame=requestAnimationFrame(tick);
  return()=>{disposed=true;cancelAnimationFrame(frame);observer.disconnect();controls.dispose();draco.dispose();dispose(scene);env.dispose();renderer.domElement.removeEventListener('webglcontextlost',contextLost);renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove();state.current.callback('idle');};
 },[url,yaw]);
 return <div ref={host} className={'viewer '+(orbit?'orbiting':'')} aria-label={orbit?'拖動旋轉模型，捲動或雙指縮放':'PARTY BOX 三維模型'}/>;
}
