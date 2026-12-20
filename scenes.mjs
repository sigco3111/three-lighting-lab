import * as T from './three-vendor.mjs';
import {GLTFLoader} from './gltf-loader.mjs';

const paths = new URL('./assets/', import.meta.url);
const modelLoader = new GLTFLoader();
const textureLoader = new T.TextureLoader();
const modelCache = new Map();
const textureCache = new Map();
const hex = value => new T.Color(value);
function memo(cache, key, fn) {
  if (!cache.has(key)) cache.set(key, fn().catch(error => {cache.delete(key);throw error;}));
  return cache.get(key);
}
const rawModel = name => memo(modelCache, name, async () => (await modelLoader.loadAsync(new URL(`${name}.glb`,paths).href)).scene);
function tex(name, x, y, isColor) {
  const key = `${name}:${x}:${y}:${isColor}`;
  return memo(textureCache, key, async () => {
    const t = await textureLoader.loadAsync(new URL(`${name}.webp`,paths).href);
    t.colorSpace = isColor ? T.SRGBColorSpace : T.NoColorSpace;
    t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(x,y); t.anisotropy = 4;
    return t;
  });
}
const mat = (color, more={}) => new T.MeshStandardMaterial({color, roughness:.78, ...more});
async function surface(id, color, repeat, options={}) {
  const {normal=.6, ...rest}=options;
  const [map,normalMap] = await Promise.all([tex(`${id}_diff`, ...repeat, true),tex(`${id}_nor_gl`,...repeat,false)]);
  return mat(color,{map,normalMap,normalScale:new T.Vector2(normal,normal),...rest});
}
function mesh(s,g,m,x,y,z) {const o=new T.Mesh(g,m);o.position.set(x,y,z);o.receiveShadow=true;s.add(o);return o;}
function box(s,m,x,y,z,w,h,d){return mesh(s,new T.BoxGeometry(w,h,d),m,x,y,z);}
function disc(s,m,x,y,z,r,h,r2=r){return mesh(s,new T.CylinderGeometry(r,r2,h,72),m,x,y,z);}
function plane(s,m,x,y,z,w,h,rx=0,ry=0){const p=mesh(s,new T.PlaneGeometry(w,h),m,x,y,z);p.rotation.set(rx,ry,0);return p;}
function key(s,color,intensity,pos,target=[0,1.5,0],shadow=false) {
  const l=new T.DirectionalLight(color,intensity);l.position.fromArray(pos);l.target.position.fromArray(target);
  if(shadow){l.castShadow=true;l.shadow.mapSize.set(512,512);Object.assign(l.shadow.camera,{left:-4,right:4,top:4,bottom:-4,near:.1,far:24});l.shadow.normalBias=.018;l.shadow.bias=-.00015;}
  s.add(l,l.target); return l;
}
function scene(bg, sky, ground, intensity) {
  const s=new T.Scene();s.background=hex(bg);s.add(new T.HemisphereLight(sky,ground,intensity)); return s;
}
function place(s,original,{height,width,at=[0,0,0],yaw=0,material,shadow=true}={}) {
  const group=new T.Group(), model=original.clone(true);group.add(model);
  model.rotation.y+=yaw;model.updateWorldMatrix(true,true);
  const bounds=new T.Box3().setFromObject(model),size=bounds.getSize(new T.Vector3()),c=bounds.getCenter(new T.Vector3());
  model.position.sub(new T.Vector3(c.x,bounds.min.y,c.z));
  const scale=height ? height/size.y : width ? width/size.x : 1;
  group.position.fromArray(at);group.scale.setScalar(scale);
  model.traverse(o=>{if(!o.isMesh)return;o.castShadow=shadow;o.receiveShadow=true;if(material)o.material=Array.isArray(o.material)?o.material.map(material):material(o.material);});
  s.add(group);return group;
}
function cyc(s,m,{back=-3.6,floor=8,rad=2,width=20,height=7}={}) {
  const pts=[[floor,0],[back+rad,0]];
  for(let i=1;i<=24;i++) {const a=i*Math.PI/48;pts.push([back+rad-rad*Math.sin(a),rad-rad*Math.cos(a)]);}
  pts.push([back,height]); const p=[], uv=[], indices=[];
  let sum=0;
  pts.forEach(([z,y],i)=>{
    if(i)sum+=Math.hypot(z-pts[i-1][0],y-pts[i-1][1]);
    p.push(-width/2,y,z,width/2,y,z);uv.push(0,sum/8,1,sum/8);
    if(i){const k=i*2;indices.push(k-2,k-1,k,k,k-1,k+1);}
  });
  const g=new T.BufferGeometry();g.setAttribute('position', new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();
  return mesh(s,g,m,0,0,0);
}
function environment(renderer) {
  const set=new T.Scene();set.background=hex('#a6a5a0');
  function card(color,p,size,target=[0,0,0]){
    const o=new T.Mesh(new T.PlaneGeometry(...size),new T.MeshBasicMaterial({color,toneMapped:false,side:T.DoubleSide}));o.position.fromArray(p);o.lookAt(...target);set.add(o);
  }
  card(0xffffff,[0,5,0],[6,2.7]);
  card(new T.Color(3.5,3.4,3.1),[-4,1,2],[2.5,5]);
  card(new T.Color(2.25,2.65,3.2),[3.5,1,-2],[1.3,5]);
  card(0xe3e9f1,[0,1,4],[5,2]);
  card(0x343941,[0,0,-5],[6,4]);
  const p=new T.PMREMGenerator(renderer);const target=p.fromScene(set,.035,.1,22);
  set.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose();}});p.dispose();return target;
}
function sign(s,{x,y,z,yaw=0,w,h,main,sub,color,vertical=false}) {
  const canvas=document.createElement('canvas');canvas.width=vertical?160:512;canvas.height=vertical?512:160;
  const ctx=canvas.getContext('2d'), W=canvas.width,H=canvas.height;
  ctx.fillStyle=vertical?'#1a1224':'#101724';ctx.fillRect(0,0,W,H);
  ctx.strokeStyle=color;ctx.lineWidth=4;ctx.strokeRect(9,9,W-18,H-18);
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.shadowColor=color;ctx.shadowBlur=14;ctx.fillStyle=color;
  if(vertical){ctx.font='800 65px system-ui';[...main].forEach((c,i)=>ctx.fillText(c,W/2,65+i*83));}
  else{ctx.font='800 73px system-ui';ctx.fillText(main,W/2,72);ctx.shadowBlur=0;ctx.font='600 20px monospace';ctx.fillText(sub,W/2,127);}
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  return plane(s,new T.MeshBasicMaterial({map,color:'#ccccd6'}),x,y,z,w,h,0,yaw);
}

const originalPresets=new Set(['sunset-rim','rembrandt','window-shafts','water-caustics','wet-neon','lightning','high-key','star-glint']);
const exposures={
 'hard-side':[.12,.11], 'two-tone-neon':[.13,.13], 'soft-diffused':[.83,.45], 'overhead':[.17,.13], 'blue-moon':[.14,.16], 'blind-shadows':[.25,.21], 'dappled-sun':[.49,.26],
 'amber-rim':[.16,.12], 'deep-red-wash':[.13,.12], 'candlelight':[.14,.12], 'eye-slit':[.105,.075], 'blue-haze':[.43,.37], 'green-fluorescent':[.38,.26], 'anamorphic-flare':[.32,.25],
 'pastel-sunrise':[1.55,.38, .36,'#ffb3ad','#dec1e4','#697aa5',.026],
 'midday-sun':[2.1,.20,.41,'#d9e8f2','#8ab8e7','#3b6aab',.021],
 'fiery-sunset':[1.10,.16,.42,'#e48755','#a85664','#392d49',.029],
 'blue-hour':[.98,.40,.29,'#495b95','#29477b','#121e41',.036],
 'traffic-trails':[.41,.43,.24,'#2e2942','#26213f','#111630',.038],
 'fog-streetlights':[.44,.23,.23,'#56433d','#4e3e4c','#221e30',.103],
 'rain-headlights':[.41,.31,.23,'#354058','#283b56','#131e32',.071],
 'low-key':[.10,.082,.29], 'gold-transmission':[.25,.20,.37], 'prism-dispersion':[.33,.31,.34], 'hard-diagonal':[.51,.29,.52], 'red-halo':[.16,.15,.32], 'blue-underlight':[.16,.17,.34], 'gold-bokeh':[.28,.27,.37],
};
const productBackdrops={
 'low-key':'#192027','gold-transmission':'#3a302d','prism-dispersion':'#53617b','hard-diagonal':'#98846f','red-halo':'#3b2936','blue-underlight':'#1a2c41','gold-bokeh':'#4f423a',
};
const cityGrades=new Map();
function citySky(id,colors){
 if(!cityGrades.has(id)){
  const canvas=document.createElement('canvas');canvas.width=32;canvas.height=256;
  const c=canvas.getContext('2d'),g=c.createLinearGradient(0,0,0,256);g.addColorStop(0,colors[2]);g.addColorStop(.52,colors[1]);g.addColorStop(.78,colors[0]);g.addColorStop(1,colors[0]);c.fillStyle=g;c.fillRect(0,0,32,256);
  const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;cityGrades.set(id,tex);
 }return cityGrades.get(id);
}
function configureGrade(active,id,settings){
 const s=active.scene,g=active.grade, spec=exposures[id], weight=settings.enabled===false||!spec?0:Math.min(1,settings.strength??1);
 const lerp=(a,b)=>a+(b-a)*weight;
 for(const [l,original] of g.lights)l.intensity=spec?original*lerp(1,l.isHemisphereLight?spec[0]:spec[1]):original;
 s.environmentIntensity=spec&&spec[2]!=null?lerp(g.environment,spec[2]):g.environment;
 if(s.fog){
  s.background=weight>.005&&spec?.length>3?citySky(id,spec.slice(3,6)):g.background;
  s.fog.color.copy(g.fog);s.fog.density=weight>.005&&spec.length>3?lerp(g.density,spec[6]):g.density;
  if(weight>.005&&spec.length>3)s.fog.color.lerp(hex(spec[3]),weight);
 }
 if(active.glassStudy){const {liquid,shell}=active.glassStudy;liquid.emissiveIntensity=lerp(.11,id==='gold-transmission'?.72:id==='blue-underlight'?.34:.11);liquid.emissive.set(id==='blue-underlight'&&weight>.005?'#277bab':'#b66316');shell.castShadow=id==='hard-diagonal'&&weight>.005;}
 if(active.studioWall){active.studioWall.color.copy(g.wall);if(weight&&productBackdrops[id])active.studioWall.color.lerp(hex(productBackdrops[id]),weight);}
}
function bottle(s){
 const glass=new T.MeshPhysicalMaterial({color:'#f3ebda',roughness:.13,metalness:0,transmission:.95,thickness:.26,ior:1.46,clearcoat:.88,clearcoatRoughness:.13,attenuationColor:hex('#efcc8d'),attenuationDistance:3.8,envMapIntensity:1.13});
 const liquid=new T.MeshPhysicalMaterial({color:'#c58b35',emissive:'#b66316',emissiveIntensity:.11,roughness:.15,metalness:.13,clearcoat:.80,clearcoatRoughness:.16,envMapIntensity:1.2});
 const dark=mat('#262832',{metalness:.75,roughness:.24}),brass=mat('#ad8050',{metalness:.75,roughness:.26}),paper=mat('#e9dfc7',{roughness:.69});
 const group=new T.Group();group.position.y=.453;group.rotation.y=-.19;s.add(group);
 function rounded(w,h,r,d,m,y,bevel){
  const x=-w/2, y0=-h/2, xx=w/2, yy=h/2;
  const shape=new T.Shape();shape.moveTo(x+r,y0);shape.lineTo(xx-r,y0);shape.quadraticCurveTo(xx,y0,xx,y0+r);shape.lineTo(xx,yy-r);shape.quadraticCurveTo(xx,yy,xx-r,yy);shape.lineTo(x+r,yy);shape.quadraticCurveTo(x,yy,x,yy-r);shape.lineTo(x,y0+r);shape.quadraticCurveTo(x,y0,x+r,y0);
  const geometry=new T.ExtrudeGeometry(shape,{steps:1,depth:d,bevelEnabled:bevel>0,bevelThickness:bevel,bevelSize:bevel,bevelSegments:4,curveSegments:8});geometry.translate(0,0,-d/2);
  const o=mesh(group,geometry,m,0,y,0);return o;
 }
 const shell=rounded(1.02,1.15,.13,.42,glass,.682,.083);
 rounded(.95,.54,.10,.33,liquid,.454,.031);
 rounded(.91,.086,.04,.42,glass,.08,.059);
 disc(group,glass,0,1.293,0,.18,.106);disc(group,brass,0,1.369,0,.198,.068);
 disc(group,dark,0,1.505,0,.218,.245,.207).castShadow=true;
 for(const y of [1.405,1.435,1.608])disc(group,brass,0,y,0,.219,.015);
 const label=document.createElement('canvas');label.width=352;label.height=224;const c=label.getContext('2d');
 c.fillStyle='#e5d7ba';c.fillRect(0,0,352,224);c.strokeStyle='#926539';c.lineWidth=3;c.strokeRect(16,16,320,192);c.textAlign='center';c.fillStyle='#302926';
 c.font='italic 34px Georgia';c.fillText('Atelier',176,77);c.font='600 57px Georgia';c.fillText('AMBRE',176,137);c.font='18px monospace';c.fillText('EXTRAIT · N° 04',176,177);
 const map=new T.CanvasTexture(label);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;paper.map=map;
 const plaque=plane(group,paper,0,.76,.302,.582,.369);plaque.renderOrder=4;
 return {liquid,shell};
}

export function makeScenes(renderer) {
  let studio;
  const addEnvironment=(s,intensity)=>{studio??=environment(renderer);s.environment=studio.texture;s.environmentIntensity=intensity;};
  const builders={portrait,fern:()=>portrait(true),cinema,candle:()=>cinema('candle'),slit:()=>cinema('slit'),street,rain:()=>street(true),product,bottle:()=>product(true)};
  const route={인물:'portrait',영화:'cinema',도시:'street',제품:'bottle'};
  const sceneKey=({id,category})=>({'dappled-sun':'fern','candlelight':'candle','eye-slit':'slit','rain-headlights':'rain','high-key':'product','star-glint':'product'}[id]??route[category]);
  function study(active,preset){
    const {id,category}=preset; const keep=originalPresets.has(id), a=active;
    if(keep)return a;
    const views={
      'hard-side':[[.18,2.42,4.92],[0,1.82,0],33,38],
      'two-tone-neon':[[.27,2.45,5.35],[0,1.74,0],33,38],
      'soft-diffused':[[.67,2.30,5.65],[0,1.73,0],32,38],
      'overhead':[[.53,2.39,5.09],[0,1.77,0],34,39],
      'blue-moon':[[.55,2.43,5.30],[0,1.78,0],33,39],
      'blind-shadows':[[.38,2.30,5.28],[0,1.76,0],33,39],
      'dappled-sun':[[.58,2.37,5.66],[-.14,1.66,0],36,42],
      'amber-rim':[[1.00,1.83,4.78],[.46,1.17,.25],32,39],
      'deep-red-wash':[[1.03,2.08,5.78],[-.10,1.63,-.3],37,43],
      'candlelight':[[1.26,1.70,4.45],[.05,1.02,.08],32,39],
      'eye-slit':[[.65,2.29,4.76],[.42,1.77,.25],29,34],
      'blue-haze':[[1.21,2.11,6.11],[-.38,1.59,-.28],38,45],
      'green-fluorescent':[[.94,1.94,5.97],[-.10,1.91,-.25],42,48],
      'anamorphic-flare':[[1.32,1.91,5.97],[-.22,1.63,-.16],39,45],
      'pastel-sunrise':[[-.30,3.05,7.25],[0,2.28,-4],44,51],
      'midday-sun':[[.25,3.95,7.19],[0,2.26,-4.5],45,52],
      'fiery-sunset':[[-.20,2.25,6.45],[0,2.27,-4],44,51],
      'blue-hour':[[-.29,2.64,7],[0,2.23,-3.25],44,50],
      'traffic-trails':[[-.23,2.61,7.32],[0,1.25,-4.7],45,52],
      'fog-streetlights':[[.18,2.34,6.85],[0,1.84,-4],43,49],
      'rain-headlights':[[.19,1.81,5.35],[.28,1.27,-1.5],42,50],
      'hard-diagonal':[[.55,2.51,5.15],[.14,1.12,0],34,42],
    };
    const [cam,look,fov,mobileFov]=views[id]??[a.cam,a.look,a.fov,a.mobileFov];
    return {...a,cam,look,fov,mobileFov};
  }
  async function load(key){
    if(!Object.hasOwn(builders,key))throw new RangeError('Unknown demo scene');
    const active=await builders[key](), s=active.scene;
    active.grade={lights:s.children.filter(x=>x.isLight).map(l=>[l,l.intensity]),background:s.background,environment:s.environmentIntensity,fog:s.fog?.color.clone(),density:s.fog?.density,wall:active.studioWall?.color.clone()};
    return active;
  }
  function label(p){const k=sceneKey(p);return {portrait:'대리석 흉상 · 인물 스튜디오',fern:'대리석 흉상 · 양치식물',cinema:'세라믹 화병 · 영화 세트',candle:'황동 촛대 · 세라믹 화병',slit:'대리석 흉상 · 영화 세트',street:'상가 골목 · 아스팔트',rain:'정면 헤드라이트 · 젖은 골목',product:'빈티지 카메라 · 제품 스튜디오',bottle:'앰버 유리병 · 대리석 스튜디오'}[k];}
  return {sceneKey,study,load,configureGrade,label};
  async function portrait(withFern=false){
    const [bust,plaster]=await Promise.all([rawModel('marble_bust_01'),surface('plaster_grey_04','#48434e',[3,3],{normal:.32})]);
    const s=scene('#191925','#c7d8ff','#5d4446',.61);
    cyc(s,plaster,{back:-3.9,rad:1.8});
    key(s,'#f4ddcf',.88,[2.3,3.9,5],[0,1.8,0],true);
    key(s,'#adbeed',.23,[-4,2.8,1]);
    const base=mat('#2d313b',{roughness:.46}), trim=mat('#997351',{roughness:.4,metalness:.56});
    disc(s,base,0,.27,0,.91,.54,.97);disc(s,trim,0,.545,0,.912,.013);
    disc(s,base,0,.588,0,.865,.076,.917);disc(s,trim,0,.047,0,.961,.022);
    place(s,bust,{height:2.27,yaw:.15,at:[0,.626,0]});
    if(withFern){const fern=await rawModel('fern_02');
      place(s,fern,{height:1.38,at:[-1.28,.14,.68],yaw:-.55});
      place(s,fern,{height:.94,at:[1.53,.12,-.49],yaw:1.13});
      const planter=mat('#504837',{roughness:.73});disc(s,planter,-1.28,.105,.68,.33,.21,.25);disc(s,planter,1.53,.087,-.49,.22,.174,.18);
    }
    return {scene:s,cam:[.47,2.43,5.88],look:[0,1.72,0],fov:34,mobileFov:38};
  }
  async function cinema(mode){
    const [vase,stone,plaster,brick]=await Promise.all([rawModel('antique_ceramic_vase_01'),surface('sandstone_blocks_05','#aaa097',[2.4,1.6],{normal:.78}),surface('plaster_grey_04','#b5ada1',[2.2,1.4],{normal:.52}),surface('plaster_brick_01','#aaa095',[1.6,1.5],{normal:.85})]);
    const s=scene('#454e58','#b7d1e6','#655849',.48);
    const floor=plane(s,stone,0,0,1.4,10,9,-Math.PI/2);floor.receiveShadow=true;
    const w1=plane(s,plaster,1.07,2.08,-2.33,4.69,4.16);w1.receiveShadow=true;
    plane(s,plaster,-3.48,2.08,-2.33,.83,4.16);
    plane(s,plaster,-2.18,.65,-2.33,1.78,1.30);
    plane(s,plaster,-2.18,3.87,-2.33,1.78,.58);
    plane(s,brick,-3.88,2.07,-.07,4.55,4.14,0,Math.PI/2);
    plane(s,brick,3.40,2.07,-.07,4.55,4.14,0,-Math.PI/2);
    plane(s,plaster,-.24,4.15,1.0,7.5,6.76,Math.PI/2);
    const oak=mat('#504137',{roughness:.79}), lip=mat('#706050',{roughness:.75});
    for(const z of [-1.69,.73,3.12])box(s,oak,-.24,3.98,z,7.2,.25,.23);
    box(s,lip,-.24,.235,-2.28,7.2,.17,.11);
    for(const x of [-3.22,-1.1,2.94])box(s,oak,x,2.05,-2.19,.15,4.08,.12);
    const reveal=mat('#8f7c63'), frame=mat('#302923',{roughness:.55}), glaze=new T.MeshBasicMaterial({color:'#6b8098'});
    box(s,reveal,-2.18,1.32,-2.24,1.93,.13,.65);box(s,reveal,-2.18,3.55,-2.26,1.86,.14,.38);
    for(const x of [-3.09,-1.28])box(s,reveal,x,2.46,-2.29,.13,2.18,.32);
    box(s,glaze,-2.18,2.44,-2.53,1.8,2.18,.02);
    for(const x of [-2.64,-2.18,-1.72])box(s,frame,x,2.45,-2.43,.036,2.12,.058);
    box(s,frame,-2.18,2.45,-2.43,1.75,.045,.059);
    const plinth=mat('#78746b',{roughness:.87});
    box(s,plinth,.53,.13,.48,1.27,.26,1.23).castShadow=true;
    box(s,mat('#bbb2a0'),.53,.274,.48,1.34,.028,1.31);
    const fx={beamStart:[-2.14,3.10,-2.13],beamEnd:[1.42,.04,1.73],backdrop:true};
    if(mode==='slit'){
      place(s,await rawModel('marble_bust_01'),{height:2.15,at:[.53,.29,.48],yaw:.09});
      fx.eyeTarget=[.48,1.88,.68];
    }else if(mode==='candle'){
      place(s,vase,{height:1.18,at:[.66,.29,.48],yaw:-.43});
      const brass=await rawModel('brass_candleholders');place(s,brass,{height:.91,at:[-.50,.14,.53],yaw:.13});fx.flamePosition=[-.49,1.12,.56];
      disc(s,mat('#59463b',{roughness:.65}),-.50,.07,.53,.40,.14,.39);
    }else place(s,vase,{height:1.28,at:[.53,.29,.48],yaw:-.43});
    key(s,'#d9def4',.5,[1.8,3,4],[0,0,0],true);
    key(s,'#bed8ff',.32,[-2.52,3.1,-1.92],[.4,.4,1]);
    return {scene:s,cam:[1.42,2.20,6.45],look:[-.37,1.79,-.24],fov:39,mobileFov:46,fx};
  }
  async function street(facing=false){
    const names=['building-a','building-c','building-g','building-i','building-skyscraper-c','building-skyscraper-d','detail-awning','sedanSports'];
    const [asphalt, brick,...objs]=await Promise.all([surface('asphalt_02','#5e6580',[4,7],{normal:.60,roughness:.29}),surface('plaster_brick_01','#797180',[2.6,1.4],{normal:.62}),...names.map(rawModel)]);
    const s=scene('#17233c','#a1bdf1','#493950',.90);s.fog=new T.FogExp2('#283751',.051);
    addEnvironment(s,.29);key(s,'#a1baf2',.82,[1,7,-4]);key(s,'#bba0ba',.24,[-4,5,3]);
    plane(s,asphalt,0,.008,-4,14,29,-Math.PI/2);
    const curb=mat('#aaa3a5',{roughness:.66}),roadPaint=mat('#a8a391',{roughness:.69});
    for(const x of [-1,1]){
      box(s,curb,x*2.68,.034,-2, .16,.068,20);box(s,brick,x*4.15,.041,-2,2.8,.082,20);
      box(s,roadPaint,x*2.25,.012,-3,.026,.002,17);
    }
    for(let i=0;i<7;i++)box(s,roadPaint,0,.011,4.12-i*1.6,.054,.002,.59);
    const grade=(c,intensity=.1)=>m=>{let n=m.clone();n.color.multiply(hex(c));n.roughness=.69;n.envMapIntensity=intensity;return n;};
    for(const [i,x,z,yaw,height,c] of [[0,-4.51,-.66,1.54,3.55,'#7890a8'],[1,4.67,-.85,-1.54,3.75,'#9299b5'],[2,-4.22,-4.20,1.56,5.38,'#8495a3'],[3,4.56,-4.69,-1.56,5.96,'#8190ae'],[4,-3.7,-8.12,.1,7.25,'#596e91'],[5,3.62,-9.1,-.15,7.55,'#61728f'],[4,-.90,-13.3,0,5.60,'#697692'],[2,1.48,-14.6,.25,4.60,'#79839b']]){
      place(s,objs[i],{height,yaw,at:[x,.077,z],material:grade(c)});
    }
    place(s,objs[6],{width:1.25,at:[-2.89,1.7,-.91],yaw:1.57,material:grade('#988293')});
    sign(s,{x:-2.63,y:1.61,z:-.61,yaw:.2,w:.36,h:1.23,main:'NOVA',color:'#ff85bc',vertical:true});
    sign(s,{x:2.22,y:1.72,z:-.85,yaw:-.47,w:.89,h:.27,main:'MOTEL',sub:'OPEN ALL NIGHT',color:'#8cdbff'});
    const lamp=mat('#363546',{metalness:.48});const glow=new T.MeshBasicMaterial({color:'#a6c8e7'});
    for(const [x,z] of [[-2.53,-3.80],[2.59,-5.31],[-2.53,2.25],[2.61,-10.25]]){
      disc(s,lamp,x,1.37,z,.034,2.71);box(s,lamp,x-Math.sign(x)*.22,2.71,z,.49,.045,.051);box(s,glow,x-Math.sign(x)*.42,2.685,z,.25,.035,.115);
    }
    const carMat=m=>{
      const n=m.clone();n.metalness=.10;n.roughness=.52;
      if(m.name==='paintRed'){n.color.set('#9b243f');n.roughness=.27;n.metalness=.33;}
      if(m.name==='window'){n.color.set('#253246');n.roughness=.18;n.metalness=.31;}
      if(m.name==='lightFront'&&facing){n.color.set('#dde6e9');n.emissive.set('#bcc9e9');n.emissiveIntensity=.15;}
      if(m.name==='lightBack'){n.color.set('#d13a44');n.emissive.set('#b52834');n.emissiveIntensity=.85;}
      if(m.name==='carTire'){n.color.set('#232731');n.metalness=.03;n.roughness=.82;}
      return n;
    };
    const car=place(s,objs[7],{height:.96,yaw:facing?Math.PI-.13:-.37,at:facing?[.59,.025,-.45]:[.71,.025,-.26],material:carMat});
    car.updateWorldMatrix(true,true);const headlights=[-.41,.41].map(x=>car.children[0].localToWorld(new T.Vector3(x,.64,-1.14)).toArray());
    return {scene:s,cam:[-.29,2.24,6.55],look:[0,1.89,-2.05],fov:44,mobileFov:50,fx:facing?{headlights}:undefined};
  }
  async function product(withBottle=false){
    if(withBottle){
      const [plaster,marble]=await Promise.all([surface('plaster_grey_04','#87918f',[2,2],{normal:.17,roughness:.72}),surface('marble_01','#8d8a7d',[1.2,1.2],{normal:.33,roughness:.32,metalness:.13})]);
      const s=scene('#545f68','#e0eaef','#776753',.88);cyc(s,plaster,{back:-3.22,rad:1.9});addEnvironment(s,.59);
      key(s,'#fff0d9',1.22,[-3.5,4.1,4.3],[0,1.12,0],true);key(s,'#b1cee4',.58,[3.1,4.0,-1.4]);
      const trim=mat('#6d5641',{metalness:.59,roughness:.34});disc(s,trim,0,.228,0,1.42,.446,1.49);disc(s,marble,0,.404,0,1.44,.092,1.45);
      const glassStudy=bottle(s);
      return {scene:s,cam:[.46,2.17,4.62],look:[0,1.19,0],fov:34,mobileFov:41,studioWall:plaster,glassStudy};
    }
    const [camera,plaster]=await Promise.all([rawModel('vintage_video_camera'),surface('plaster_grey_04','#9da9a9',[3,3],{normal:.13,roughness:.81})]);
    const s=scene('#606e72','#e9f1ec','#776c5b',1.02);
    cyc(s,plaster,{back:-3.90,rad:2});addEnvironment(s,.47);
    key(s,'#fff3d9',1.45,[-3.1,4.4,4.5],[0,1.3,0],true);key(s,'#b5d3ea',.55,[3,3,-2]);
    const pad=mat('#272c31',{roughness:.44}),top=mat('#5a6867',{roughness:.43}),trim=mat('#9e8a68',{metalness:.71,roughness:.29});
    disc(s,pad,0,.187,0,1.34,.374,1.38);disc(s,top,0,.390,0,1.31,.035);
    disc(s,trim,0,.339,0,1.341,.018);
    place(s,camera,{height:1.77,yaw:-.69,at:[0,.413,0]});
    return {scene:s,cam:[.62,2.41,5.18],look:[0,1.25,0],fov:34,mobileFov:39,fx:{glints:[[-.28,1.83,.51,.78,1],[.36,1.66,.53,.47,.65],[.64,1.26,.40,.41,.48]]}};
  }
}
