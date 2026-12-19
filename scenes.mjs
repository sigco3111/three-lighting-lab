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

export function makeScenes(renderer) {
  let studio;
  const addEnvironment=(s,intensity)=>{studio??=environment(renderer);s.environment=studio.texture;s.environmentIntensity=intensity;};
  return [portrait,cinema,street,product];
  async function portrait(){
    const [bust,plaster]=await Promise.all([rawModel('marble_bust_01'),surface('plaster_grey_04','#48434e',[3,3],{normal:.32})]);
    const s=scene('#191925','#c7d8ff','#5d4446',.61);
    cyc(s,plaster,{back:-3.9,rad:1.8});
    key(s,'#f4ddcf',.88,[2.3,3.9,5],[0,1.8,0],true);
    key(s,'#adbeed',.23,[-4,2.8,1]);
    const base=mat('#2d313b',{roughness:.46}), trim=mat('#997351',{roughness:.4,metalness:.56});
    disc(s,base,0,.27,0,.91,.54,.97);disc(s,trim,0,.545,0,.912,.013);
    disc(s,base,0,.588,0,.865,.076,.917);disc(s,trim,0,.047,0,.961,.022);
    place(s,bust,{height:2.27,yaw:.15,at:[0,.626,0]});
    return {scene:s,cam:[.47,2.43,5.88],look:[0,1.72,0],fov:34,mobileFov:38};
  }
  async function cinema(){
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
    place(s,vase,{height:1.28,at:[.53,.29,.48],yaw:-.43});
    key(s,'#d9def4',.5,[1.8,3,4],[0,0,0],true);
    key(s,'#bed8ff',.32,[-2.52,3.1,-1.92],[.4,.4,1]);
    return {scene:s,cam:[1.42,2.20,6.45],look:[-.37,1.79,-.24],fov:39,mobileFov:46,fx:{beamStart:[-2.14,3.10,-2.13],beamEnd:[1.42,.04,1.73],backdrop:true}};
  }
  async function street(){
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
      if(m.name==='lightBack'){n.color.set('#d13a44');n.emissive.set('#b52834');n.emissiveIntensity=.85;}
      if(m.name==='carTire'){n.color.set('#232731');n.metalness=.03;n.roughness=.82;}
      return n;
    };
    place(s,objs[7],{height:.96,yaw:-.37,at:[.71,.025,-.26],material:carMat});
    return {scene:s,cam:[-.29,2.24,6.55],look:[0,1.89,-2.05],fov:44,mobileFov:50};
  }
  async function product(){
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
