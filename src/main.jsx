import React,{lazy,Suspense,useEffect,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import {flushSync} from 'react-dom';
import './style.css';
import CampaignFilm from './campaign-film.jsx';
import {scenes,pitchBrief} from './scenes.js';
gsap.registerPlugin(ScrollTrigger);
const Modules=lazy(()=>import('./modules.jsx'));
const Viewer=lazy(()=>import('./viewer.jsx'));
const media=(name)=>'/media/'+name+'.webp';
export const routes=['/','/icon','/unbox','/social','/get-it','/appendix'];
const labels=['Hero','The Icon','Unbox It','Social Life','Get It','Appendix'];
const tiles=[['/icon','THE ICON','品牌設計','cutouts/closed'],['/unbox','UNBOX IT','三層開箱','reveal'],['/social','SOCIAL LIFE','朋友聚會','social'],['/get-it','GET IT','購買構想','scenes/pickup']];
const reduce=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const internal=(p)=>p+location.search;
export function Dots(){return <span className="dots" aria-hidden="true"><i/><i/><i/><i/></span>}
function Home({go,config,active,orbit,setOrbit,onWatch}){
 const stage=useRef(null), [progress,setProgress]=useState(0),[status,setStatus]=useState('idle'),[reset,setReset]=useState(0);
 useEffect(()=>{const ctx=gsap.context(()=>{const mm=gsap.matchMedia();mm.add('(prefers-reduced-motion: no-preference)',()=>{
 const track=ScrollTrigger.create({trigger:stage.current,start:'top top',end:'bottom bottom',onUpdate:s=>setProgress(s.progress)});
 gsap.to('.hero-photo',{yPercent:5,scale:1.045,force3D:false,ease:'none',scrollTrigger:{trigger:stage.current,start:'top top',end:'bottom bottom',scrub:true}});
 gsap.to('.hero-copy',{yPercent:-13,opacity:.42,ease:'none',scrollTrigger:{trigger:stage.current,start:'top top',end:'bottom bottom',scrub:true}});
 return ()=>track.kill();});return ()=>mm.revert();},stage);return ()=>ctx.revert();},[]);
 return <><section ref={stage} className="hero-track" aria-label="PARTY BOX">
 <div className="hero">
 <div className="hero-chrome"><span><b>CHUN HING®</b><br/>EST. 1967 / HONG KONG</span><span>SOCIAL SERIES / 001</span></div>
 <div className="hero-plate"><img className="hero-photo" style={{opacity:status==='ready'?0:undefined}} src={media('closed')} alt="銀色 PARTY BOX 概念效果圖，正面四圓視窗、黑提手及紙吊牌" fetchPriority="high"/>{active&&config.modelUrl&&<Suspense><Viewer url={config.modelUrl} yaw={config.modelYawDegrees} progress={progress} orbit={orbit} reset={reset} onStatus={setStatus}/></Suspense>}</div>
 <div className="hero-copy"><p className="kicker"><span/> SOCIAL SERIES / 001</p><h1>PARTY<br/>BOX<span>.</span></h1><p className="hero-zh">有聚會，就有振興。</p></div>
 <div className="hero-floor"><div><b>ALL-IN-ONE PORTABLE BBQ KIT</b><br/>4–6 PEOPLE <span className="orange">/</span> PRODUCT CONCEPT</div><button className="watch-film" onClick={onWatch}>WATCH THE FILM ↗</button></div>
 {status==='ready'&&<div className="orbit-buttons">{orbit?<><button onClick={()=>setReset(n=>n+1)}>RESET VIEW</button><button onClick={()=>setOrbit(false)}>EXIT 360°</button></>:<button onClick={()=>setOrbit(true)}>EXPLORE 360°</button>}</div>}
 {status==='error'&&config.modelUrl&&<span className="model-fallback">3D 暫未載入 · 產品效果圖</span>}
 </div></section>
 <section className="explore" id="explore"><div className="explore-label"><Dots/><p className="kicker">EXPLORE THE BOX</p><h2>四個入口。<br/>一盒聚會。</h2></div><div className="portals">{tiles.map(([p,title,zh,image],i)=><a className="portal" href={internal(p)} onClick={e=>go(e,p)} key={p}><img src={media(image)} alt="" loading="lazy"/><span className="portal-label"><small>0{i+1} / {zh}</small><b>{title}</b><span className="portal-arrow">↗</span></span></a>)}</div></section>
 <footer><span>大埔振興 / CHUN HING</span><a href={internal('/appendix')} onClick={e=>go(e,'/appendix')}>REV 02 / APPENDIX ↗</a></footer></>;
}
function App(){
 const [path,setPath]=useState(routes.includes(location.pathname)?location.pathname:'/'),[present,setPresent]=useState(false),[config,setConfig]=useState({}),[orbit,setOrbit]=useState(false),[revision,setRevision]=useState(0);
 const campaignFilm=useRef(null), [filmOpen,setFilmOpen]=useState(false);
 const home=useRef(null), cloak=useRef(null),scroll=useRef(0),origin=useRef(null),originRect=useRef(null),animation=useRef(null),fromHome=useRef(0);
 const embed=new URLSearchParams(location.search).get('embed')==='1';
 const [activeScene,setActiveScene]=useState(''),[paused,setPaused]=useState(false);
 const pendingScene=useRef(location.hash.slice(1)),replayScene=useRef('');
 const sceneIds=Object.values(scenes).flat();
 function sceneInView(){
  const nodes=[...document.querySelectorAll('.v2-module [data-scene]')];
  return nodes.findLast(x=>x.getBoundingClientRect().top<=Math.min(160,innerHeight*.33))||nodes[0];
 }
 function scrollScene(id){
  const target=document.getElementById(id);if(!target)return false;
  target.scrollIntoView({behavior:'instant',block:'start'});
  ScrollTrigger.update();setActiveScene(id);target.querySelector('h1,h2')?.focus({preventScroll:true});return true;
 }
 function jumpScene(id){
  const route=Object.keys(scenes).find(x=>scenes[x].some(([key])=>key===id));if(!route)return;
  pendingScene.current=id;
  if(route!==path)transition(route);
  history.replaceState(history.state,'',internal(route)+'#'+id);
  if(scrollScene(id))pendingScene.current='';
 }
 function moduleReady(){
  const desired=pendingScene.current||location.hash.slice(1);pendingScene.current='';
  requestAnimationFrame(()=>{
   ScrollTrigger.refresh();
   if(desired&&scrollScene(desired))return;
   document.querySelector('.module h1')?.focus({preventScroll:true});setActiveScene(sceneInView()?.id||'');
  });
 }
 function sendPresentation(action){
  return sceneInView()?.dispatchEvent(new CustomEvent('party-present',{detail:action,cancelable:true}))===false;
 }
 function replay(){
  if(sendPresentation('replay'))return;
  replayScene.current=sceneInView()?.id||'';
  pendingScene.current=replayScene.current;
  setRevision(v=>v+1);
  if(!replayScene.current)window.scrollTo({top:0,behavior:'instant'});
 }
 function pause(){
  sendPresentation('pause');
  const film=document.querySelector('.module video');if(film&&!film.paused)film.pause();
  setPaused(v=>!v);
 }
 function previous(){
  if(sendPresentation('previous'))return;
  const ids=scenes[path]||[],i=ids.findIndex(([id])=>id===sceneInView()?.id);
  if(i>0)jumpScene(ids[i-1][0]);else move(-1);
 }
 function advance(){
  if(pendingScene.current&&!document.getElementById(pendingScene.current))return;
  if(sendPresentation('advance'))return;
  const ids=scenes[path]||[],i=ids.findIndex(([id])=>id===sceneInView()?.id);
  if(i>=0&&i<ids.length-1)jumpScene(ids[i+1][0]);else move(1);
 }
 useEffect(()=>{
  if(!present)return;
  let frame=0;
  const track=()=>{if(frame)return;frame=requestAnimationFrame(()=>{frame=0;setActiveScene(sceneInView()?.id||'');});};
  addEventListener('scroll',track,{passive:true});track();
  return()=>{removeEventListener('scroll',track);cancelAnimationFrame(frame);};
 },[present,path]);
 useEffect(()=>{fetch('/config.json').then(r=>r.ok?r.json():{}).then(setConfig).catch(()=>{});history.scrollRestoration='manual';},[]);
 function change(p,action='push'){
  setPaused(false);
  if(path==='/'&&p!=='/'){scroll.current=window.scrollY;sessionStorage.setItem('party-home-scroll',String(scroll.current));}
  if(action==='push'){fromHome.current=p==='/'?0:path==='/'?1:(history.state?.partyHome||0)+(history.state?.partyHome?1:0);history.pushState({partyHome:fromHome.current},'',internal(p));}
  if(action==='replace')history.replaceState({},'',internal(p));
  flushSync(()=>{setPath(p);setOrbit(false);});
  window.scrollTo({top:p==='/'?(scroll.current||Number(sessionStorage.getItem('party-home-scroll')||0)):0,behavior:'instant'});
  requestAnimationFrame(()=>{ScrollTrigger.refresh();const target=p==='/'?origin.current:document.querySelector('.module h1');target?.focus({preventScroll:true});});
 }
 function transition(p,rect,action){
  if(p===path)return;
  animation.current?.kill();
  const el=cloak.current;
  const clear=()=>{el.style.display='';animation.current=null;};
  if(!rect||reduce()||present){clear();change(p,action);return;}
  const x=rect.x+rect.width/2,y=rect.y+rect.height/2,r=rect.width/2;
  const far=Math.ceil(Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y)));
  const clip=(n)=>'circle('+n+'px at '+x+'px '+y+'px)';
  el.style.display='block';
  const timeline=gsap.timeline({onComplete:clear});
  animation.current=timeline;
  if(p==='/'){
   timeline.set(el,{clipPath:clip(far),opacity:1}).call(()=>change(p,action))
    .to(el,{clipPath:clip(r),opacity:0,duration:.43,ease:'power2.out'});
  }else{
   timeline.fromTo(el,{clipPath:clip(r),opacity:.82},{clipPath:clip(far),opacity:1,duration:.34,ease:'power3.inOut'})
    .call(()=>change(p,action)).to(el,{opacity:0,duration:.25});
  }
 }
 function go(e,p){if(e?.metaKey||e?.ctrlKey||e?.shiftKey||e?.altKey)return;e?.preventDefault();const el=e?.currentTarget;
  const rect=el?.classList.contains('portal')?el.getBoundingClientRect():null;
  if(rect){origin.current=el;originRect.current=rect;}
  transition(p,rect);
 }
 function exit(){
  if(orbit){setOrbit(false);return;}
  if(path!=='/'){
   const rect=originRect.current;
   if(history.state?.partyHome){history.go(-history.state.partyHome);return;}
   transition('/',rect,'replace');return;
  }
  if(embed){
   if(window.parent!==window&&(config.pitchOrigin||document.referrer)){try{const origin=new URL(config.pitchOrigin||document.referrer).origin;if(origin!=='null'){window.parent.postMessage({type:'chun-hing:party-box-exit'},origin);window.parent.postMessage({type:'chun-hing:close',editing:false},origin);return;}}catch{ /* Fall back to the configured return address. */ }}
   if(config.pitchReturnUrl){location.assign(config.pitchReturnUrl);return;}
   if(document.referrer&&new URL(document.referrer).origin===location.origin){location.assign(document.referrer);return;}
  }
  setPresent(false);window.scrollTo({top:0,behavior:'instant'});
 }
 const move=(n)=>{const p=routes[(routes.indexOf(path)+n+routes.length)%routes.length];if(p==='/')scroll.current=0;transition(p);if(p==='/')window.scrollTo({top:0,behavior:'instant'});};
 const fullscreen=()=>{if(document.fullscreenElement)document.exitFullscreen?.().catch(()=>{});else document.documentElement.requestFullscreen?.().catch(()=>{});};
 useEffect(()=>{
  const pop=()=>{const p=routes.includes(location.pathname)?location.pathname:'/';pendingScene.current=location.hash.slice(1);if(p===path){if(pendingScene.current)scrollScene(pendingScene.current);return;}transition(p,p==='/'?originRect.current:null,'pop');};
  const key=(e)=>{if(filmOpen)return;if(e.defaultPrevented||e.target.closest?.('input,select,textarea,[contenteditable],dialog[open]'))return;if(e.key==='Escape'){exit();return;}if(!present||e.metaKey||e.ctrlKey||e.altKey)return;
    const k=e.key.toLowerCase();if(e.target.closest?.('button,a,video')&&k===' ')return;
    if(k==='arrowright'||k==='arrowleft'){e.preventDefault();move(k==='arrowright'?1:-1);}
    if(k==='f')fullscreen();
    if(k==='r'){e.preventDefault();replay();}
    if(k==='p'){e.preventDefault();pause();}
    if(k===' '){e.preventDefault();const film=document.querySelector('.module video');if(film&&film.getBoundingClientRect().top<innerHeight)film.paused?film.play().catch(()=>{}):film.pause();else advance();}
  };
  addEventListener('popstate',pop);addEventListener('keydown',key);return()=>{removeEventListener('popstate',pop);removeEventListener('keydown',key);};
 },[path,present,orbit,config,revision,filmOpen]);
 useEffect(()=>{document.title=labels[routes.indexOf(path)]+' — CHUN HING PARTY BOX';},[path]);
 return <div className={['app',present?'present':'',paused?'pitch-paused':'',embed?'embed':'',path!=='/'?'inner':'',filmOpen?'film-playing':''].join(' ')}>
 <header className="site-bar"><a href={internal('/')} onClick={e=>{if(e.metaKey||e.ctrlKey)return;e.preventDefault();if(path!=='/')exit();else window.scrollTo({top:0,behavior:'smooth'});}} className="brand"><Dots/><span>CHUN HING<span className="brand-sub">PARTY BOX.</span></span></a><div>{(path!=='/'||embed)&&<button onClick={exit}>EXIT ↖</button>}<button aria-pressed={present} className="mode" onClick={()=>setPresent(x=>!x)}>{present?'EXPLORE':'PRESENT'} <span>↗</span></button></div></header>
 <div ref={home} hidden={path!=='/'}><Home key={'home'+revision} go={go} active={path==='/'&&!filmOpen} onWatch={()=>campaignFilm.current.play()} config={config} orbit={orbit} setOrbit={setOrbit}/></div>
 {path!=='/'&&<Suspense fallback={<main className="loading">CHUN HING <Dots/></main>}><Modules key={path+revision} path={path} config={config} go={go} present={present} onReady={moduleReady}/></Suspense>}
 {present&&<nav className="pitch-nav" aria-label="Presentation">{routes.map((p,i)=><button aria-current={path===p?'page':undefined} aria-label={labels[i]} key={p} onClick={()=>{if(p==='/')scroll.current=0;transition(p);if(p==='/')window.scrollTo({top:0,behavior:'instant'});}}>{String(i+1).padStart(2,'0')} <span>{labels[i]}</span></button>)}<button onClick={fullscreen} aria-label="Fullscreen">⛶</button>
 <label className="pitch-scenes"><span>場景</span><select aria-label="簡報場景" value={activeScene} onChange={e=>jumpScene(e.target.value.replace(/^brief-/,''))}><option value="" disabled>選擇場景</option><optgroup label="演講重點">{pitchBrief.map(id=><option key={'brief-'+id} value={'brief-'+id}>{sceneIds.find(([key])=>key===id)[1]}</option>)}</optgroup>{Object.entries(scenes).map(([route,items])=><optgroup label={labels[routes.indexOf(route)]} key={route}>{items.map(([id,title])=><option value={id} key={id}>{title}</option>)}</optgroup>)}</select></label>
 <button onClick={pause} aria-label="暫停或繼續動畫" aria-pressed={paused}>{paused?'▶':'Ⅱ'}</button><button onClick={previous} aria-label="上一步">←</button><button onClick={replay} aria-label="重播場景">↺</button><button onClick={advance} aria-label="下一步">→</button></nav>}
 <CampaignFilm ref={campaignFilm} prepare={path==='/'||present} onActive={setFilmOpen}/>
 <div ref={cloak} className="transition" aria-hidden="true"/>
 </div>;
}
createRoot(document.getElementById('root')).render(<App/>);
