import {createLightingPreset,PRESETS} from './lighting.mjs';

const $=id=>document.getElementById(id);
const viewport=$('viewport');
let engine, current=0, enabled=true, sceneReady=false;
let state={strength:1,angle:0,color:PRESETS[0].color};
const codes=['PORTRAIT','CINEMA','CITY','PRODUCT'];
const labels=['대리석 조각 · 인물 스튜디오','세라믹 화병 · 영화 세트','비 내린 상가 골목','빈티지 카메라 · 제품 스튜디오'];
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const pickButtons=[];
const numbers=i=>String(i+1).padStart(2,'0');
const catalog=$('catalog'), switcher=document.createElement('select');switcher.id='quick';switcher.setAttribute('aria-label','프리셋 고르기');$('scene-label').after(switcher);
for(let j=0;j<4;j++){
 const block=document.createElement('section');block.className='category';const head=document.createElement('header');const cat=document.createElement('span');cat.textContent=PRESETS[j*2].category;const count=document.createElement('span');count.className='mono';count.textContent='02';head.append(cat,count);block.append(head);
 for(let i=j*2;i<j*2+2;i++){
  const p=PRESETS[i], b=document.createElement('button'), no=document.createElement('span'), name=document.createElement('span'), c=document.createElement('span');
  no.textContent=numbers(i);no.className='no';no.setAttribute('aria-hidden','true');name.textContent=p.name;name.className='name';c.className='chip';c.style.setProperty('--chip',p.color);b.append(no,name,c);b.type='button';b.addEventListener('click',()=>{select(i);if(matchMedia('(max-width:620px)').matches)viewport.scrollIntoView({block:'start',behavior:reduced.matches?'instant':'smooth'});});block.append(b);pickButtons.push(b);
  switcher.append(new Option(`${numbers(i)} · ${p.name}`,String(i)));
 }catalog.append(block);
}
switcher.addEventListener('change',()=>select(Number(switcher.value)));
function select(i){
 if(!PRESETS[i])return;
 current=i; enabled=true; state={strength:1,angle:0,color:PRESETS[i].color}; const p=PRESETS[i];
 $('preset-name').textContent=p.name;$('meta').textContent=`${numbers(i)} / ${p.en.toUpperCase()}`;$('description').textContent=p.description;$('tech').textContent=p.method;
 $('plate').textContent=$('fallback').hidden?`${numbers(i)} / ${codes[Math.floor(i/2)]}`:'01 / PORTRAIT';$('scene-label').textContent=$('fallback').hidden?labels[Math.floor(i/2)]:'노을 역광 예시';$('flash').hidden=p.id!=='lightning';$('snippet').hidden=true;
 pickButtons.forEach((b,n)=>b.setAttribute('aria-pressed',String(n===i)));switcher.value=String(i);
 engine?.select(i);update();
}
function update(){
 $('strength').value=String(Math.round(state.strength*100));$('strength-value').value=`${$('strength').value}%`;$('angle').value=String(state.angle);$('angle-value').value=`${state.angle}°`;$('tint').value=state.color;
 $('on').setAttribute('aria-pressed',String(enabled));$('off').setAttribute('aria-pressed',String(!enabled));$('monitor-state').textContent=engine?(sceneReady?(enabled?'EFFECT ON':'EFFECT OFF'):'LOADING / SCENE'):'STILL IMAGE';
 $('flash').disabled=!enabled||!engine||!sceneReady;engine?.update({...state,enabled,reducedMotion:reduced.matches});
}
$('on').addEventListener('click',()=>{enabled=true;update();});$('off').addEventListener('click',()=>{enabled=false;update();});
$('strength').addEventListener('input',e=>{state.strength=e.target.value/100;update();});$('angle').addEventListener('input',e=>{state.angle=Number(e.target.value);update();});$('tint').addEventListener('input',e=>{state.color=e.target.value;update();});
$('reset').addEventListener('click',()=>select(current));$('flash').addEventListener('click',()=>engine?.flash());reduced.addEventListener('change',()=>update());
$('copy').addEventListener('click',async()=>{
 const text=`import { createLightingPreset } from './lighting.mjs';\nconst fx = createLightingPreset(THREE, scene, '${PRESETS[current].id}', ${JSON.stringify(state)});\n// In your render loop (elapsed seconds):\nfx.update(elapsedSeconds, camera);\n// To remove: fx.dispose();`;
 try{await navigator.clipboard.writeText(text);$('feedback').textContent='설정 코드를 복사했습니다.';$('copy').textContent='복사 완료';setTimeout(()=>$('copy').textContent='설정 코드 복사',1300);}
 catch{$('snippet').hidden=false;$('snippet').value=text;$('snippet').focus();$('snippet').select();}
});
select(0);

function initialize(THREE,makeScenes){
 const r=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:'low-power'});
 r.setClearColor(0x141722);r.outputColorSpace=THREE.SRGBColorSpace;r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.07;
 r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFShadowMap;r.domElement.setAttribute('aria-label','조명 변화가 표시되는 3D 장면');r.domElement.setAttribute('role','img');
 const camera=new THREE.PerspectiveCamera(38,1,.1,100);
 const build=makeScenes(r), scenes=[];
 let active,fx,need=true,selected=0,selection=0,start=performance.now(),animateUntil=0,configured={};
 let frame=0;
 viewport.prepend(r.domElement);$('static').hidden=true;
 function resize(){
  const w=viewport.clientWidth,h=viewport.clientHeight;if(!w||!h)return;
  r.setPixelRatio(Math.min(devicePixelRatio,w<600?1.35:1.65));r.setSize(w,h,false);camera.aspect=w/h;
  if(active)camera.fov=w/h<1.55?active.mobileFov:active.fov;
  camera.updateProjectionMatrix();need=true;
 }
 new ResizeObserver(resize).observe(viewport);resize();
 r.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();cancelAnimationFrame(frame);showFallback();});
 r.domElement.addEventListener('webglcontextrestored',()=>{engine=api;setPreview(true);$('plate').textContent=`${numbers(current)} / ${codes[Math.floor(current/2)]}`;$('scene-label').textContent=labels[Math.floor(current/2)];api.select(current);frame=requestAnimationFrame(tick);});
 function apply(t){if(!active)return;fx?.update(t,camera);r.render(active.scene,camera);}
 function tick(ts){
  const t=(ts-start)/1000;
  if(!document.hidden && sceneReady && (need||animateUntil>0||(enabled&&!reduced.matches&&[3,4,7].includes(selected)))){
   apply(t);need=false;
   // Draw the settled frame even when the last animation frame missed the deadline.
   if(animateUntil>0&&t>=animateUntil)animateUntil=0;
  }
  frame=requestAnimationFrame(tick);
 }
 function setLoad(kind){
  $('loading').hidden=!kind;$('loading').textContent=kind==='error'?'장면을 불러오지 못했습니다. 프리셋을 다시 선택해 주세요.':'3D 장면 불러오는 중';
  viewport.setAttribute('aria-busy',String(kind==='loading'));
  if(kind){r.setRenderTarget(null);r.clear();}
 }
 const api={select(n){
  const item=++selection, index=Math.floor(n/2);selected=n;fx?.dispose();fx=undefined; animateUntil=0;
  function show(result){
   if(item!==selection || engine!==api)return;
   active=result;camera.position.fromArray(active.cam);camera.lookAt(...active.look);
   fx=createLightingPreset(THREE,active.scene,PRESETS[n].id,{reducedMotion:reduced.matches,...active.fx});
   fx.configure(configured);sceneReady=true;setLoad();resize();update();
   apply((performance.now()-start)/1000);
  }
  if(scenes[index]?.scene){show(scenes[index]);return;}
  sceneReady=false;setLoad('loading');
  scenes[index]??=build[index]().then(result=>(scenes[index]=result),error=>{scenes[index]=undefined;throw error;});
  Promise.resolve(scenes[index]).then(show).catch(error=>{
   console.warn('Lighting Lab scene:',error.message);
   if(item===selection && engine===api){sceneReady=false;setLoad('error');$('monitor-state').textContent='SCENE UNAVAILABLE';}
  });
 },update(o){configured=o;fx?.configure(o);need=true;},flash(){const t=(performance.now()-start)/1000;if(!sceneReady||t<animateUntil)return;fx?.update(t,camera).trigger();animateUntil=t+1.7;apply(t);need=true;}};
 frame=requestAnimationFrame(tick); return api;
}
function setPreview(isLive){
 const c=viewport.querySelector('canvas'); if(c)c.hidden=!isLive;$('static').hidden=isLive;$('fallback').hidden=isLive;
 $('signal').textContent=isLive?'LIVE / WEBGL2':'STATIC / WEBGL2 OFF';$('on').disabled=!isLive;$('off').disabled=!isLive;$('strength').disabled=!isLive;$('angle').disabled=!isLive;$('tint').disabled=!isLive;
 if(!isLive){$('loading').hidden=true;viewport.setAttribute('aria-busy','false');$('static').alt='노을 역광 예시 정지 이미지';$('plate').textContent='01 / PORTRAIT';$('fallback').textContent='3D를 사용할 수 없어 노을 역광 예시를 표시합니다. 프리셋 정보와 코드는 확인할 수 있습니다.';}
}
function showFallback(){engine=undefined;sceneReady=false;setPreview(false);update();}
try{
 if(!window.WebGL2RenderingContext)throw new Error('WebGL2 unavailable');
 const [THREE,{makeScenes}]=await Promise.all([import('./three-vendor.mjs'),import('./scenes.mjs')]);engine=initialize(THREE,makeScenes);setPreview(true);select(current);
}catch(e){console.info('Lighting Lab uses the still-image fallback:',e.message);showFallback();}
