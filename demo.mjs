import {createLightingPreset,PRESETS} from './lighting.mjs';

const $=id=>document.getElementById(id);
const viewport=$('viewport');
let engine, current=0, enabled=true;
let state={strength:1,angle:0,color:PRESETS[0].color};
const codes=['PORTRAIT','CINEMA','CITY','PRODUCT'];
const labels=['인물 스튜디오','영화 세트','야간 도시','제품 스튜디오'];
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
 $('on').setAttribute('aria-pressed',String(enabled));$('off').setAttribute('aria-pressed',String(!enabled));$('monitor-state').textContent=engine?(enabled?'EFFECT ON':'EFFECT OFF'):'STILL IMAGE';
 $('flash').disabled=!enabled||!engine;engine?.update({...state,enabled,reducedMotion:reduced.matches});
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

function initialize(THREE){
 const r=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:'low-power'});
 r.setClearColor(0x141722);r.outputColorSpace=THREE.SRGBColorSpace;r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.07;
 r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFShadowMap;r.domElement.setAttribute('aria-label','조명 변화가 표시되는 3D 장면');r.domElement.setAttribute('role','img');
 const camera=new THREE.PerspectiveCamera(38,1,.1,100);
 const scenes=[portrait(),cinema(),street(),product()];
 let active=scenes[0],fx,need=true,selected=0,start=performance.now(),animateUntil=0;
 let frame=0;
 viewport.prepend(r.domElement);$('static').hidden=true;
 function resize(){
  const w=viewport.clientWidth,h=viewport.clientHeight;if(!w||!h)return;
  r.setPixelRatio(Math.min(devicePixelRatio,w<600?1.35:1.65));r.setSize(w,h,false);camera.aspect=w/h;
  camera.fov=active.fov+(w/h<1.55?4:0);camera.updateProjectionMatrix();need=true;
 }
 new ResizeObserver(resize).observe(viewport);resize();
 r.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();cancelAnimationFrame(frame);showFallback();});
 r.domElement.addEventListener('webglcontextrestored',()=>{engine=api;setPreview(true);need=true;frame=requestAnimationFrame(tick);});
 function apply(t){fx?.update(t,camera);r.render(active.scene,camera);}
 function tick(ts){
  const t=(ts-start)/1000;
  if(!document.hidden && (need||(enabled && ((!reduced.matches&&[3,4,7].includes(selected))||t<animateUntil)))){apply(t);need=false;}
  frame=requestAnimationFrame(tick);
 }
 const api={select(n){
  selected=n;fx?.dispose();active=scenes[Math.floor(n/2)];camera.position.fromArray(active.cam);camera.lookAt(...active.look);
  fx=createLightingPreset(THREE,active.scene,PRESETS[n].id,{reducedMotion:reduced.matches,backdrop:true});animateUntil=0;resize();
 },update(o){fx?.configure(o);need=true;},flash(){const t=(performance.now()-start)/1000;if(t<animateUntil)return;fx?.update(t,camera).trigger();animateUntil=t+1.7;need=true;}};
 frame=requestAnimationFrame(tick); return api;

 function m(color,extra={}){return new THREE.MeshStandardMaterial({color,roughness:.73,...extra});}
 function base(color,ground,hemi=.91){
  const scene=new THREE.Scene();scene.background=new THREE.Color(color);
  const h=new THREE.HemisphereLight(0xe7f0ff,0x403a46,hemi);scene.add(h);
  const fill=new THREE.DirectionalLight(0xffe8d1,.40);fill.position.set(.5,3,5);scene.add(fill);
  const f=add(scene,new THREE.PlaneGeometry(32,24),m(ground),0,0,0);f.rotation.x=-Math.PI/2;f.receiveShadow=true;
  return scene;
 }
 function add(s,g,mat,x,y,z){const o=new THREE.Mesh(g,mat);o.position.set(x,y,z);s.add(o);return o;}
 function box(s,mat,x,y,z,w,h,d){return add(s,new THREE.BoxGeometry(w,h,d),mat,x,y,z);}
 function cyl(s,mat,x,y,z,rt,rb,h,n=32){return add(s,new THREE.CylinderGeometry(rt,rb,h,n),mat,x,y,z);}
 function sphere(s,mat,x,y,z,sx,sy,sz,detail=24){const o=add(s,new THREE.SphereGeometry(1,detail,16),mat,x,y,z);o.scale.set(sx,sy,sz);return o;}
 function disc(s,mat,x,y,z,r,h){return cyl(s,mat,x,y,z,r,r,h,64);}
 function portrait(){
  const s=base('#181b26','#252d38',.65);
  const floor=m('#465466'), clay=m('#ba8d72',{roughness:.78}),skin=m('#b87d5e'),inner=m('#884d3e'),hair=m('#272237'),coat=m('#37586b',{roughness:.87}),dark=m('#152533'),lining=m('#ead2a9'),bronze=m('#9a7860',{metalness:.35});
  const back=add(s,new THREE.PlaneGeometry(24,10),m('#28253a'),0,4,-3.9);back.receiveShadow=true;
  const ring=add(s,new THREE.TorusGeometry(2.09,.017,5,96),m('#8a6a58'),0,2.2,-3.60);ring.rotation.y=.024;
  disc(s,bronze,0,.22,0,1.35,.42);disc(s,floor,0,.45,0,1.38,.10);disc(s,dark,0,.052,0,1.49,.065);
  const bust=new THREE.Group();s.add(bust);bust.rotation.y=-.085;
  sphere(bust,coat,0,.97,0,1.18,.49,.57);
  cyl(bust,coat,0,1.15,0,.72,.97,.73,18);
  cyl(bust,lining,0,1.47,.045,.29,.45,.33,20);
  cyl(bust,skin,0,1.64,0,.29,.32,.65,22);
  const head=sphere(bust,clay,0,2.17,0,.60,.81,.545,32);head.castShadow=true;head.receiveShadow=true;
  sphere(bust,skin,0,1.94,.18,.48,.40,.41);
  for(const x of [-.59,.59]){sphere(bust,skin,x,2.15,-.035,.116,.181,.129);sphere(bust,inner,x,2.15,.045,.073,.113,.061);}
  const cap=add(bust,new THREE.SphereGeometry(1,26,18,0,Math.PI*2,0,1.38),hair,0,2.21,-.045);cap.scale.set(.635,.83,.565);cap.rotation.x=-.17;
  for(let i=0;i<7;i++){
   const x=-.42+i*.128; const q=sphere(bust,hair,x,2.64+Math.sin(i*.45)*.065,.295+(1-Math.abs(x))*.042,.16,.26,.225,16);q.rotation.z=-.58+i*.034;
  }
  for(const x of [-.235,.235]){
   sphere(bust,inner,x,2.235,.465,.151,.069,.074,16);sphere(bust,dark,x,2.24,.515,.103,.031,.027,16);sphere(bust,lining,x+.029,2.25,.539,.018,.011,.009,12);
   const brow=sphere(bust,hair,x,2.345,.48,.143,.045,.056,16);brow.rotation.z=x*.27;
  }
  const nose=add(bust,new THREE.IcosahedronGeometry(1,1),clay,0,2.14,.536);nose.scale.set(.105,.185,.17);nose.castShadow=true;
  sphere(bust,inner,0,1.965,.545,.164,.043,.045,16);sphere(bust,skin,0,1.937,.525,.154,.039,.05,16);
  for(const x of [-.25,.25]){const lapel=box(bust,dark,x,.99,.45,.17,.68,.077);lapel.rotation.z=-x*2.1;}
  for(const o of bust.children){o.castShadow=true;o.receiveShadow=true;}
  return {scene:s,cam:[.35,2.45,6.9],look:[0,1.72,0],fov:35};
 }
 function cinema(){
  const s=base('#151924','#263139',.48),wall=m('#344651'),edge=m('#645847'),stone=m('#6b8b93');
  box(s,wall,0,1.92,-2.43,8,4,.36).receiveShadow=true;
  box(s,wall,-3.75,1.95,-.37,.38,4,4.2).receiveShadow=true;
  box(s,wall,3.75,1.95,-.65,.38,4,3.9).receiveShadow=true;
  const frame=m('#8b7f64'), glass=new THREE.MeshBasicMaterial({color:'#7a8a8d'});
  box(s,glass,-2.18,2.80,-2.21,2.03,1.98,.02);
  box(s,frame,-2.18,3.81,-2.16,2.1,.12,.12);box(s,frame,-2.18,1.81,-2.16,2.1,.13,.12);
  for(const x of [-3.24,-2.18,-1.11])box(s,frame,x,2.81,-2.15,.11,2,.12);
  box(s,frame,-2.18,2.77,-2.15,2.1,.10,.10);
  for(let x=-3;x<=3;x++)for(let z=-2;z<=4;z++)box(s,m((x+z)%2?'#353f42':'#3d494d'),x,.006,z,.986,.024,.986);
  for (const x of [-3.25,3.25]){box(s,edge,x,.12,-1.87,.46,.25,.48);cyl(s,stone,x,1.13,-1.87,.16,.20,1.94,8);box(s,edge,x,2.16,-1.87,.36,.19,.36);}
  disc(s,edge,.18,.17,.14,.90,.30);disc(s,stone,.18,.33,.14,.85,.08);
  const shape=[ [.00,0],[.31,.06],[.46,.23],[.48,.61],[.38,.96],[.23,1.28],[.285,1.42],[.22,1.46],[.00,1.46] ];
  const urn=add(s,new THREE.LatheGeometry(shape.map(([x,y])=>new THREE.Vector2(x,y)),38),m('#9d8571'),.18,.38,.14);urn.castShadow=true;
  return {scene:s,cam:[2.35,2.45,7.6],look:[0,1.72,-.1],fov:40};
 }
 function street(){
  const s=base('#0b1527','#1b2737',.54);s.fog=new THREE.Fog('#102034',10,23);
  const asphalt=m('#283346',{roughness:.38}), stone=m('#505464'), plaster=m('#36435a'), sp=m('#a97e56');
  box(s,asphalt,0,.005,0,9,.027,16);for(const x of [-2.94,2.94]){box(s,stone,x,.075,.7,1.24,.17,12);box(s,plaster,x*.82,.111,.7,.10,.08,12);}
  for(let i=0;i<5;i++)box(s,sp,0,.026,3.15-i*1.33,.075,.008,.57);
  for(let side of [-1,1])for(let i=0;i<4;i++){
   const x=side*(3.48+i*.05),z=1.33-i*2.07,height=[2.98,4.42,3.2,4.72][(i+(side===1?1:0))%4]??3.8;
   box(s,m(['#30364b','#262b42','#3e455b','#2d344b'][i]),x,height/2,z,1.56,height,1.88);
   box(s,m('#4b4d63'),x,height,z,1.61,.12,1.93);
   for(let j=0;j<3;j++)for(let k=0;k<2;k++){
    const c=(i+j+k)%4===0?'#a47961':(i+j+k)%3===0?'#4f7190':'#171d31';
    box(s,new THREE.MeshBasicMaterial({color:c}),x-side*.79,.71+j*.65,z-.57+k*.83,.025,.32,.34);
   }
  }
  const mag=new THREE.MeshBasicMaterial({color:'#a13d75'}), cyan=new THREE.MeshBasicMaterial({color:'#3b79a3'});const shade=m('#101420');
  for(const [x,y,z,neon] of [[-2.55,1.42,-.15,mag],[2.55,1.50,-.75,cyan]]){
   box(s,shade,x,y,z,.27,.89,.43);box(s,neon,x,y,z+.222,.17,.66,.021);
   box(s,neon,x,y+.55,z+.223,.235,.06,.021);
   for(let i=0;i<3;i++)box(s,shade,x,y+.22-i*.2,z+.239,.20,.027,.020);
  }
  for(let i=0;i<6;i++){
   const height=2.6+Math.sin(i*7.15)*1.1;
   box(s,plaster,(i-2.5)*1.15,height/2,-7.3-i%2,height*.29,height,1.08);
  }
  return {scene:s,cam:[.14,2.17,7.5],look:[0,2.3,-1.2],fov:43};
 }
 function product(){
  const s=base('#606f72','#59686c',.96);const backdrop=add(s,new THREE.PlaneGeometry(24,11),m('#809c9d'),0,3,-3.8);backdrop.receiveShadow=true;
  const terraz=m('#b7bbb2'), dark=m('#252c36',{roughness:.42}), jade=m('#387675',{roughness:.29,metalness:.12}), gold=m('#bc875b',{roughness:.31,metalness:.39}), label=m('#e2c397',{roughness:.83});
  disc(s,dark,0,.035,0,1.58,.06);disc(s,terraz,0,.24,0,1.51,.40);disc(s,jade,0,.46,0,1.495,.049);
  const p=[[0,0],[.51,0],[.61,.08],[.63,.24],[.63,1.14],[.60,1.29],[.51,1.44],[.32,1.52],[.30,1.61],[0,1.61]];
  const jar=add(s,new THREE.LatheGeometry(p.map(([x,y])=>new THREE.Vector2(x,y)),42),jade,0,.49,0);jar.castShadow=true;
  disc(s,gold,0,2.085,0,.34,.10);disc(s,dark,0,2.237,0,.325,.23);disc(s,gold,0,2.371,0,.32,.05);
  for(let i=0;i<24;i++){const a=i*Math.PI/12;const notch=box(s,gold,Math.sin(a)*.324,2.236,Math.cos(a)*.324,.014,.159,.014);notch.rotation.y=a;}
  const band=add(s,new THREE.CylinderGeometry(.636,.636,.54,36,1,true,-.72,1.44),label,0,1.29,0);
  const emblem=add(s,new THREE.TorusGeometry(.11,.011,6,24),jade,0,1.34,.64);
  for(let i=0;i<3;i++)box(s,jade,0,1.19-i*.065,.645,.27-i*.05,.013,.006);
  const second=add(s,new THREE.IcosahedronGeometry(.36,1),gold,1.58,.38,-.33);second.rotation.set(.35,.5,0);
  return {scene:s,cam:[.50,2.60,6.63],look:[0,1.48,0],fov:34};
 }
}
function setPreview(isLive){
 const c=viewport.querySelector('canvas'); if(c)c.hidden=!isLive;$('static').hidden=isLive;$('fallback').hidden=isLive;
 $('signal').textContent=isLive?'LIVE / WEBGL2':'STATIC / WEBGL2 OFF';$('on').disabled=!isLive;$('off').disabled=!isLive;$('strength').disabled=!isLive;$('angle').disabled=!isLive;$('tint').disabled=!isLive;
 if(!isLive){$('static').alt='노을 역광 예시 정지 이미지';$('plate').textContent='01 / PORTRAIT';$('fallback').textContent='3D를 사용할 수 없어 노을 역광 예시를 표시합니다. 프리셋 정보와 코드는 확인할 수 있습니다.';}
}
function showFallback(){engine=undefined;setPreview(false);update();}
try{
 if(!window.WebGL2RenderingContext)throw new Error('WebGL2 unavailable');
 const THREE=await import('./three-vendor.mjs');engine=initialize(THREE);setPreview(true);select(current);
}catch(e){console.info('Lighting Lab uses the still-image fallback:',e.message);showFallback();}
