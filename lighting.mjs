/** Three Lighting Lab 1.0.0 • Three.js r183 API • local +Y up, camera normally +Z. */
const set = [
 ['sunset-rim','인물','노을 역광','Sunset Rim','#ff9755','뒤에서 들어오는 따뜻한 빛으로 피사체의 가장자리를 분리합니다.','실루엣 뒤에서 비추는 스포트라이트'],
 ['rembrandt','인물','렘브란트 조명','Rembrandt Key','#ffd3a2','얼굴 한쪽에 그림자를 두고 반대편 볼에 작은 빛을 남기는 조명입니다.','비스듬한 키 라이트와 약한 필 라이트'],
 ['window-shafts','영화','창으로 드는 빛줄기','Window Shafts','#ffd59d','어두운 방에 사선으로 들어오는 빛의 기둥을 만듭니다.','두 면을 교차한 가벼운 빛줄기 셰이더'],
 ['water-caustics','영화','물결 빛무늬','Water Caustics','#53e5dc','흐르는 수면이 바닥에 그리는 밝은 물결 무늬입니다.','바닥 평면에 그리는 절차적 패턴'],
 ['wet-neon','도시','젖은 도로의 네온','Wet Neon','#ff59b1','네온 간판의 빛이 젖은 길 위로 길게 번집니다.','포인트 라이트와 노면 반사 근사'],
 ['lightning','도시','번개','Lightning','#b1c7ff','갈라진 광선과 함께 도시를 한 번 밝힙니다. 시작할 때 자동으로 번쩍이지 않습니다.','수동 단발 점등과 분기 선분'],
 ['high-key','제품','하이키','High Key','#fff0d4','여러 방향에서 부드럽게 비추고 그림자 대비를 줄입니다.','키·필·림 3점 조명'],
 ['star-glint','제품','별 모양 반짝임','Star Glint','#ffe1a4','제품 모서리의 하이라이트를 별 모양으로 그립니다.','카메라를 향하는 빌보드 셰이더'],
 ['hard-side','인물','강한 측광','Hard Side Light','#fff1da','얼굴 옆에서 날카롭게 비춰 코와 광대의 입체감을 살립니다.','좁은 측면 키와 단단한 그림자'],
 ['two-tone-neon','인물','투톤 네온','Two-tone Neon','#32f3ff','청록 키와 자홍 보조광이 얼굴의 양쪽을 나눕니다.','서로 다른 색의 교차 조명'],
 ['soft-diffused','인물','부드러운 확산광','Soft Diffused Light','#fff0dd','넓은 발광면을 흉내 내 피부와 석재에 부드러운 명암을 만듭니다.','넓게 퍼지는 키, 필과 부드러운 접촉 그림자'],
 ['overhead','인물','탑라이트','Overhead Light','#fff4dd','정수리 위에서 비춰 눈두덩과 턱 아래에 그림자를 만듭니다.','수직에 가까운 스포트와 바닥 빛 웅덩이'],
 ['blue-moon','인물','푸른 달빛','Blue Moonlight','#679dff','어두운 세트에 낮고 차가운 달빛을 비춥니다.','냉색 측면 키와 낮은 필'],
 ['blind-shadows','인물','블라인드 그림자','Blind Shadows','#ffd193','창 블라인드 사이로 들어온 빛이 얼굴과 벽에 줄을 그립니다.','스포트 투영 마스크로 표면에 줄무늬 투영'],
 ['dappled-sun','인물','나뭇잎 사이 햇빛','Dappled Sunlight','#ffe2a0','잎 사이로 비치는 빛이 얼굴과 벽에 불규칙한 무늬를 만듭니다.','절차적 잎 그림자 투영 마스크'],
 ['amber-rim','영화','호박색 림라이트','Amber Rim Light','#ffad50','뒤쪽의 호박색 빛이 어둠 속 피사체 윤곽을 드러냅니다.','후방 림과 좁은 가장자리 조명'],
 ['deep-red-wash','영화','짙은 붉은 조명','Deep Red Wash','#ff2039','달아오른 붉은빛이 방과 소품 전체를 감쌉니다.','적색 키와 넓은 반사광'],
 ['candlelight','영화','촛불','Candlelight','#ff9b33','작은 불꽃 근처에만 따뜻한 빛이 닿고 멀리서는 빠르게 약해집니다.','부드럽게 흔들리는 점광원과 불꽃 빌보드'],
 ['eye-slit','영화','눈가를 가르는 빛','Slit Light on Eyes','#e1eaff','눈높이에 맞춘 얇은 빛 띠가 얼굴을 가릅니다.','얇은 수평 슬릿을 실제 표면에 투영'],
 ['blue-haze','영화','푸른 연무','Soft Blue Haze','#5f9dff','역광에 부옇게 드러난 푸른 안개가 앞뒤 공간을 나눕니다.','깊이가 다른 반투명 산란 평면과 냉색 키'],
 ['green-fluorescent','영화','녹색 형광등','Green Fluorescent','#75ee9e','천장 형광등 특유의 녹색 빛과 직선 하이라이트를 만듭니다.','긴 발광 튜브와 세 점광원'],
 ['anamorphic-flare','영화','수평 플레어','Anamorphic Flare','#6ab4ff','강한 빛을 카메라로 바라볼 때 생기는 가느다란 수평 번짐입니다.','카메라를 향한 분리형 렌즈 플레어'],
 ['pastel-sunrise','도시','파스텔 해돋이','Pastel Sunrise','#ffb6a6','핑크빛 하늘을 배경으로 아침 햇빛이 건물 위쪽에 닿습니다.','낮은 방향광과 연한 여명 그라데이션'],
 ['midday-sun','도시','한낮의 직사광','Hard Midday Sun','#fff7e3','높은 태양이 짧고 또렷한 건물 그림자를 만듭니다.','그림자 맵을 쓰는 높은 방향광'],
 ['fiery-sunset','도시','붉은 석양','Fiery Sunset','#ff7e34','골목 먼 쪽의 낮은 태양이 따뜻한 역광과 긴 그림자를 만듭니다.','낮은 방향광과 태양 원반'],
 ['blue-hour','도시','해 진 뒤 푸른빛','Blue Hour','#5d82ff','푸른 하늘 아래 건물 외벽과 따뜻한 가로등을 대비시킵니다.','차가운 채움광과 따뜻한 가로등'],
 ['traffic-trails','도시','차량 빛 궤적','Traffic Light Trails','#ff3355','장노출 사진처럼 차량 불빛을 길게 남깁니다.','깊이 있는 곡선 궤적과 노면 반사 근사'],
 ['fog-streetlights','도시','안개 속 가로등','Streetlights in Fog','#ffb263','안개에 퍼지는 가로등과 그 바로 아래의 빛 웅덩이를 보여 줍니다.','깊이별 헤일로와 바닥 스포트'],
 ['rain-headlights','도시','빗속 헤드라이트','Headlights in Rain','#d9eaff','헤드라이트 앞에서 빗방울과 젖은 도로가 드러납니다.','두 헤드라이트, 반사 띠와 움직이는 빗줄기'],
 ['low-key','제품','로우키','Low-Key Lighting','#ffe5c4','검은 배경에서 제품 가장자리 한두 곳만 골라 보입니다.','좁은 림 두 개와 낮은 정면광'],
 ['gold-transmission','제품','황금빛 투과광','Golden Transmitted Light','#ffb54c','뒤에서 비춘 따뜻한 빛이 유리병과 액체를 통해 보입니다.','투과 재질에 맞춘 후방광과 접지 빛'],
 ['prism-dispersion','제품','프리즘 무지개','Prism Dispersion','#fff2e2','프리즘을 지난 빛처럼 색이 갈라져 유리와 받침에 닿습니다.','절차적 스펙트럼 띠와 분리된 색의 조명'],
 ['hard-diagonal','제품','사선의 강한 그림자','Hard Diagonal Shadows','#ffe0a8','낮은 각도의 강한 빛이 받침 위로 긴 사선 그림자를 만듭니다.','그림자 맵이 켜진 좁은 사선 키'],
 ['red-halo','제품','붉은 후광','Red Halo Backdrop','#ff2649','제품 뒤 원형 붉은빛으로 윤곽을 떼어 냅니다.','뒤쪽 원형 헤일로와 적색 림'],
 ['blue-underlight','제품','푸른 하부 조명','Blue Underlighting','#29baff','받침 쪽에서 위로 빛을 올려 투명한 두꺼운 바닥을 살립니다.','낮은 점광원과 바닥 원형 발광 근사'],
 ['gold-bokeh','제품','황금빛 보케','Golden Bokeh','#ffc878','제품 뒤 초점 밖에 둥근 황금빛 반점이 퍼집니다.','깊이가 다른 반투명 보케 빌보드']
];
const order = 'sunset-rim hard-side two-tone-neon soft-diffused rembrandt overhead blue-moon blind-shadows dappled-sun window-shafts amber-rim deep-red-wash candlelight eye-slit blue-haze green-fluorescent water-caustics anamorphic-flare pastel-sunrise midday-sun fiery-sunset blue-hour wet-neon traffic-trails fog-streetlights lightning rain-headlights high-key low-key gold-transmission prism-dispersion star-glint hard-diagonal red-halo blue-underlight gold-bokeh'.split(' ');
const animated = new Set('water-caustics wet-neon star-glint candlelight blue-haze anamorphic-flare rain-headlights'.split(' '));
const metadata = new Map(set.map(([id,category,name,en,color,description,method]) => [id,Object.freeze({id,category,name,en,color,description,method,animated:animated.has(id)})]));
export const PRESETS = Object.freeze(order.map(id=>metadata.get(id)));
const VS=`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`;
const FS=(code)=>`uniform vec3 uTint;uniform float uTime,uStrength;varying vec2 vUv;${code}`;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
/** Attach to a Scene or Group. Call update(elapsedSeconds, camera) before render; call dispose() when done. */
export function createLightingPreset(THREE, parent, id, options={}){
 const spec=PRESETS.find(p=>p.id===id); if(!spec)throw new RangeError(`Unknown lighting preset: ${id}`);
 const root=new THREE.Group(), pivot=new THREE.Group(); root.name=`lighting:${id}`;root.add(pivot);parent.add(root);
 const origin=options.origin??[0,0,0]; Array.isArray(origin)?root.position.fromArray(origin):root.position.copy(origin);
 const lights=[], mats=[], geometries=[], overlays=[]; const tint=new THREE.Color(spec.color), world=new THREE.Quaternion(), view=new THREE.Quaternion();
 let enabled=true, strength=1, angle=0, time=0, disposed=false, flashAt=-Infinity, still=!!options.reducedMotion;
 function light(type,power,color,p,target=[0,1.45,0]){
   const l=type==='spot'?new THREE.SpotLight(color,power,24,.54,.75,2):new THREE.PointLight(color,power,22,2);
   l.position.fromArray(p);if(type==='spot'){l.target.position.fromArray(target);pivot.add(l.target);} pivot.add(l);lights.push([l,power,color===tint]);return l;
 }
 function plane(w,h,fragment,add=true){
   const g=new THREE.PlaneGeometry(w,h); const m=new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:FS(fragment),uniforms:{uTint:{value:tint},uTime:{value:0},uStrength:{value:1}},transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:add?THREE.AdditiveBlending:THREE.NormalBlending,toneMapped:false});const mesh=new THREE.Mesh(g,m);pivot.add(mesh);geometries.push(g);mats.push(m);return mesh;
 }
 const halo=`void main(){vec2 p=(vUv-.5)*2.;float a=exp(-dot(p,p)*7.)*(1.-smoothstep(.38,1.,length(p)));gl_FragColor=vec4(uTint,a*uStrength*.58);}`;
 const maps=[], emissives=[];
 function use(g,m,p=[0,0,0]){
   const o=new THREE.Mesh(g,m);o.position.fromArray(p);pivot.add(o);geometries.push(g);mats.push(m);return o;
 }
 function shadow(l, extent){
   l.castShadow=true;l.shadow.mapSize.set(1024,1024);l.shadow.normalBias=.021;l.shadow.bias=-.00018;l.shadow.radius=2;
   if(extent){Object.assign(l.shadow.camera,{left:-extent,right:extent,top:extent,bottom:-extent,near:.2,far:62});l.shadow.camera.updateProjectionMatrix();}
   return l;
 }
 function sun(power,color,p,target=[0,0,-3],extent){
   const l=new THREE.DirectionalLight(color,power);l.position.fromArray(p);l.target.position.fromArray(target);pivot.add(l,l.target);lights.push([l,power,color===tint]);return extent?shadow(l,extent):l;
 }
 function spot(power,color,p,target,cone=.55,soft=.5,cast=false){
   const l=light('spot',power,color,p,target);l.angle=cone;l.penumbra=soft;return cast?shadow(l):l;
 }
 function billboard(w,h,shader,p,gain=1){
   const o=plane(w,h,shader);o.position.fromArray(p);o.material.userData.gain=gain;overlays.push(o);return o;
 }
 function pool(w,h,p,gain=1,turn=0){
   const o=plane(w,h,halo);o.position.fromArray(p);o.rotation.x=-Math.PI/2;o.rotateZ(turn);o.material.userData.gain=gain;return o;
 }
 function tube(path,radius,color,opacity){
   const curve=new THREE.CatmullRomCurve3(path.map(x=>new THREE.Vector3(...x)));
   const material=new THREE.MeshBasicMaterial({color,transparent:true,opacity,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false});
   emissives.push([material,opacity,color===tint]);return use(new THREE.TubeGeometry(curve,36,radius,5,false),material);
 }
 const haze=`void main(){vec2 p=(vUv-.5)*2.;float d=dot(p,p);float curl=.69+.16*sin(9.*p.x+6.*p.y+uTime*.6)+.15*cos(p.x*13.-p.y*7.-uTime*.35);float a=exp(-d*2.9)*(1.-smoothstep(.45,1.,length(p)));gl_FragColor=vec4(uTint,a*curl*.61*uStrength);}`;
 const sunDisc=`void main(){vec2 p=(vUv-.5)*2.;float d=length(p);float core=1.-smoothstep(.12,.134,d);float a=core+exp(-7.*d)*.7;gl_FragColor=vec4(mix(uTint,vec3(1.,.94,.74),core*.82),min(1.,a*uStrength));}`;
 const glowy=`void main(){vec2 p=(vUv-.5)*2.;float d=length(p);float c=1.-smoothstep(.39,.64,d);float r=exp(-17.*abs(d-.50))*.36;gl_FragColor=vec4(mix(uTint,vec3(1.,.88,.63),c*.56),(c*.51+r)*uStrength*(1.-smoothstep(.63,1.,d)));}`;
 const reflection=`void main(){vec2 p=vUv;float j=.062*sin(p.y*117.+uTime*2.)+.052*sin(p.y*237.);float core=exp(-15.*abs(p.x-.5+j));float wave=.36+.64*abs(sin(p.y*146.+2.*sin(p.y*75.)));float f=(1.-smoothstep(.22,.98,p.y))*smoothstep(0.,.15,p.y);gl_FragColor=vec4(uTint,core*wave*f*uStrength*.91);}`;
 function pattern(l,type){
   const n=128,pixels=new Uint8Array(n*n*4);let seed=2139;
   function rand(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296;}
   const leaves=Array.from({length:68},()=>[rand(),rand(),.027+rand()*.085, .012+rand()*.031,rand()*Math.PI]);
   let sine,cosine;
   for(const leaf of leaves){leaf.push(Math.sin(leaf[4]),Math.cos(leaf[4]));}
   for(let y=0;y<n;y++)for(let x=0;x<n;x++){
     const u=(x+.5)/n,v=(y+.5)/n;let a=1;
     if(type==='blind'){const z=(v+.27*u)*8.7;a=.075+.925*clamp((Math.sin(z*6.283)-.07)*6+.5,0,1);}
     if(type==='slit'){a=.015+.985*clamp((.044-Math.abs(v-.5))*165,0,1);}
     if(type==='leaf'){
       for(const [lx,ly,rx,ry,,ss,cc] of leaves){const dx=u-lx,dy=v-ly;sine=(dx*cc-dy*ss)/rx;cosine=(dx*ss+dy*cc)/ry;a=Math.min(a,.07+.93*clamp((Math.hypot(sine,cosine)-.8)*3.4,0,1));}
       a*=.76+.24*Math.abs(Math.sin(u*22.+v*23.));
     }
     const j=(y*n+x)*4, value=Math.round(a*255);pixels.set([value,value,value,255],j);
   }
   const map=new THREE.DataTexture(pixels,n,n,THREE.RGBAFormat);map.magFilter=THREE.LinearFilter;map.minFilter=THREE.LinearFilter;map.needsUpdate=true;l.map=map;maps.push(map);
 }
 let bolt=null;
 switch(id){
 case 'sunset-rim':{
   light('spot',400,tint,[2,3,-3]);light('point',58,tint,[-2,.9,-1.8]);
   const h=plane(5.1,5.1,halo);h.position.set(.9,1.52,-2.35);break;}
 case 'rembrandt':{
   const key=light('spot',465,tint,[-3.1,3.6,2.2],[0,2,0]);key.angle=.53;key.penumbra=.68;key.castShadow=true;key.shadow.mapSize.set(512,512);key.shadow.normalBias=.028;key.shadow.bias=-.00015;
   light('point',8,'#a7c8ff',[2,1.5,.8]);break;}
 case 'window-shafts':{
   light('spot',185,tint,[-2.5,3.6,-1.55],[.6,0,1]);
   const beam=`void main(){float x=(vUv.x-.5)*2.;float y=vUv.y;float spread=mix(1.,.52,y);float core=exp(-5.*pow(x/spread,2.));float edge=(1.-smoothstep(.64,1.,abs(x)/spread));float fade=smoothstep(0.,.18,y)*(1.-smoothstep(.87,1.,y));float slat=.75+.25*sin(vUv.x*43.+y*3.);gl_FragColor=vec4(uTint,core*edge*fade*slat*.67*uStrength);}`;
   const a=new THREE.Vector3(...(options.beamStart??[-2.05,3.48,-1.17])),b=new THREE.Vector3(...(options.beamEnd??[1.82,.08,1.52])),d=a.clone().sub(b);
   for(let i=0;i<2;i++){const m=plane(2.30,d.length(),beam);m.position.copy(a).lerp(b,.5);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());m.rotateY(i*Math.PI/2);}
   break;}
 case 'water-caustics':{
   light('point',73,tint,[0,2.4,.2]);
   const water=plane(10,10,`vec2 rnd(vec2 p){return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5453);}
 void main(){vec2 q=vUv*15.;q+=vec2(sin(q.y*.8+uTime*.8),cos(q.x*.7-uTime*.6))*.36;vec2 cell=floor(q),uv=fract(q);float a=10.,b=10.;for(int x=-1;x<=1;x++){for(int y=-1;y<=1;y++){vec2 n=vec2(float(x),float(y));vec2 o=.5+.38*sin(uTime*.75+6.28*rnd(cell+n));float r=length(n+o-uv);if(r<a){b=a;a=r;}else{b=min(b,r);}}}float edge=exp(-13.*abs(b-a));float fade=(1.-smoothstep(.20,.5,length(vUv-.5)));gl_FragColor=vec4(uTint,(edge*.46+.06)*fade*min(1.7,uStrength));}`);water.rotation.x=-Math.PI/2;water.position.y=.026;
   // A smaller second projection on the backdrop makes the caustic presentation legible from low angles.
   if(options.backdrop){const back=plane(6.5,3.2,water.material.fragmentShader.slice(water.material.fragmentShader.indexOf('vec2 rnd')));back.position.set(0,1.55,-2.18);}break;}
 case 'wet-neon':{
   light('point',128,tint,[-2,1.5,-1.25]);light('point',115,'#488cff',[2,1.35,-.65]);
   const refl=`void main(){vec2 p=vUv;float rip=sin(p.y*115.+uTime*1.5)*.08+sin(p.y*231.)*.05;float x=(p.x-.5)+rip*(.4+p.y);float st=exp(-13.*abs(x));float bands=.46+.54*pow(abs(sin(p.y*83.+sin(p.y*183.))),2.);float fade=smoothstep(0.,.19,p.y)*(1.-smoothstep(.47,1.,p.y));gl_FragColor=vec4(uTint,st*bands*fade*.91*uStrength);}`;
   for (const [x,z,c] of [[-1.83,1.03,tint],[1.78,1.1,new THREE.Color('#36a0ff')]]){const r=plane(2.05,5.5,refl);r.rotation.x=-Math.PI/2;r.position.set(x,.035,z);r.material.uniforms.uTint.value=c;}
   break;}
 case 'lightning':{
   light('point',230,tint,[0,4.15,-1.6]);light('point',68,tint,[-1.7,2,1]);
   bolt=new THREE.Group();pivot.add(bolt);
   const segments=[];const chain=[[.83,5.8,-2.5],[.44,4.96,-2.42],[-.03,4.64,-2.42],[.23,4.16,-2.39],[-.4,3.85,-2.36],[-.25,3.37,-2.32],[-1.06,2.91,-2.31],[-.89,2.51,-2.29]];
   for(let i=1;i<chain.length;i++)segments.push([chain[i-1],chain[i],.029]);
   for(const [a,b] of [[chain[1],[1.13,4.55,-2.4]],[[1.13,4.55,-2.4],[1.69,4.36,-2.4]],[[1.69,4.36,-2.4],[1.86,3.9,-2.38]],[chain[3],[-.64,4.31,-2.45]],[[-.64,4.31,-2.45],[-1.38,3.89,-2.39]],[chain[5],[.68,3.23,-2.35]],[[.68,3.23,-2.35],[1.23,2.81,-2.35]]])segments.push([a,b,.013]);
   const mat=new THREE.MeshBasicMaterial({color:tint,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false});mats.push(mat);
   for(const [a,b,r] of segments){const p=new THREE.Vector3(...a),q=new THREE.Vector3(...b),axis=q.clone().sub(p);const g=new THREE.CylinderGeometry(r*.7,r,axis.length(),5);const s=new THREE.Mesh(g,mat);s.position.copy(p).lerp(q,.5);s.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),axis.normalize());bolt.add(s);geometries.push(g);}
   const h=plane(5.7,5.7,halo);h.position.set(.0,3.5,-2.52);break;}
 case 'high-key':
   light('spot',330,tint,[-3,4,3]);light('spot',280,'#deecff',[3,3.1,2]);light('spot',280,'#fffaf2',[0,4,-3]);light('point',44,'#e0f2ff',[0,3,.4]);break;
 case 'star-glint':{
   light('spot',168,tint,[2.4,3.4,2],[.2,1.8,0]);
   for (const [x,y,z,size,k] of (options.glints??[[.54,2.30,.36,1.05,1],[-.52,1.82,.52,.60,.65],[.47,1.29,.64,.43,.45]])){
    const star=plane(size,size,`void main(){vec2 p=abs((vUv-.5)*2.);float d=length(p);float axis=(exp(-p.x*51.-p.y*5.)+exp(-p.y*51.-p.x*5.));float core=exp(-d*13.)*1.25;float diag=exp(-abs(p.x-p.y)*60.-d*13.)*.62;float pulse=.79+.21*sin(uTime*1.9+${(x*6).toFixed(2)});gl_FragColor=vec4(mix(uTint,vec3(1.),exp(-d*9.)),(core+axis+diag)*pulse*${k.toFixed(2)}*uStrength*(1.-smoothstep(.25,1.,d)));}`);star.position.set(x,y,z);overlays.push(star);
   }break;}
 case 'hard-side':
   spot(192,tint,[-3.45,2.7,1.0],[0,1.97,.16],.49,.07,true);light('point',6,'#798eb7',[2.1,2.31,1.1]);break;
 case 'two-tone-neon':
   spot(141,tint,[-2.55,2.42,2],[0,1.96,0],.61,.68);spot(155,'#ff2793',[2.62,2.35,.7],[0,1.9,0],.57,.71);
   billboard(4,3,halo,[-1.15,1.7,-2.7],.65);break;
 case 'soft-diffused':
   sun(2.6,tint,[-3,5,6],[0,1.8,0]);sun(1.0,'#e2eaff',[4,3,4]);sun(.83,'#f8dce0',[1,4,-3]);break;
 case 'overhead':
   spot(175,tint,[.10,4.74,.31],[0,.1,0],.43,.42,true);light('point',9,'#a7aecc',[.8,1.25,2.25]);pool(3.9,3.9,[0,.023,0],.50);break;
 case 'blue-moon':
   spot(343,tint,[-2.25,3.76,1.6],[0,1.85,0],.61,.62,true);sun(.42,'#314ab7',[2,2,-5]);billboard(4.8,4.2,haze,[-.65,1.8,-2.72],.48);break;
 case 'blind-shadows':
   pattern(spot(440,tint,[-1.65,2.68,2.65],[0,1.92,0],.59,.40,true),'blind');break;
 case 'dappled-sun':
   pattern(spot(444,tint,[-1.4,3.68,2.62],[0,1.85,0],.64,.53,true),'leaf');sun(.33,'#9fca95',[0,3,4]);break;
 case 'amber-rim':
   spot(355,tint,[1.3,2.75,-1.5],[.53,1,.48],.39,.49,true);spot(174,'#ff8046',[-1.8,1.3,-1.3],[.53,1,.48],.47,.71);break;
 case 'deep-red-wash':
   spot(285,tint,[-2,2.85,1],[.5,1,.48],.70,.75);sun(1.3,tint,[2,3,-2]);billboard(5,3.7,haze,[.23,1.84,-2.2],.73);break;
 case 'candlelight':{
   const p=options.flamePosition??[-.56,1.15,.28];light('point',26,tint,[p[0],p[1]+.04,p[2]+.06]);light('point',13,'#f68330',[p[0],p[1]+.53,p[2]-.14]);
   billboard(.69,.69,halo,p,.73);
   const flame=`void main(){vec2 p=vUv-.5;p.x+=.045*sin(uTime*5.+p.y*13.);float taper=mix(1.55,.54,vUv.y);float d=length(vec2(p.x*2./taper,p.y*1.8));float f=1.-smoothstep(.26,.53,d);float hot=1.-smoothstep(0.,.43,length(vec2(p.x*3.5,p.y*2.)));gl_FragColor=vec4(mix(uTint,vec3(1.,.98,.66),hot),f*min(uStrength,1.3));}`;
   billboard(.155,.285,flame,p);
   for(const dx of [-.245,.245]){const q=[p[0]+dx,p[1]-.115,p[2]-dx*.10];billboard(.127,.23,flame,q,.87);billboard(.43,.43,halo,q,.48);}
   break;}
 case 'eye-slit':{
   const [x,y,z]=options.eyeTarget??[0,1.99,.12];pattern(spot(121,tint,[x-.32,y+.03,z+3.15],[x,y,z],.45,.48,true),'slit');break;}
 case 'blue-haze':
   spot(128,tint,[-2.28,2.59,-1.87],[.6,.2,2],.68,.70);billboard(6,4.8,haze,[-.9,2,-1.92],.77);billboard(6,2.8,haze,[.52,.74,1.1],.53);light('point',40,'#447da9',[1,2.4,3]);break;
 case 'green-fluorescent':{
   const x=.27,y=3.79,z=-.55;
   tube([[x-1.25,y,z],[x,y,z],[x+1.25,y,z]],.041,tint,.99);
   tube([[x-1.27,y,z],[x,y,z],[x+1.27,y,z]],.073,tint,.25);
   for(const a of [-.92,0,.92])light('point',31,tint,[x+a,y-.18,z]);
   spot(113,tint,[x,y-.1,z],[.53,.36,.48],.74,.55);break;}
 case 'anamorphic-flare':{
   const p=options.flareAt??[-1.24,2.51,-1.95];
   light('point',106,tint,[p[0],p[1],p[2]+.12]);
   const flare=billboard(8.65,1.30,`void main(){vec2 p=(vUv-.5)*2.;float x=abs(p.x),y=abs(p.y);float core=exp(-length(p*vec2(7.,1.))*10.);float line=exp(-y*32.-x*1.8);float scatter=exp(-y*18.-x*4.);float ghost=exp(-30.*length((p-vec2(.33,-.16))*vec2(2.3,1.)));float drift=.8+.2*sin(uTime*.8);gl_FragColor=vec4(mix(uTint,vec3(.90,.97,1.),core),(.92*line+.40*scatter+core+.33*ghost)*drift*uStrength*(1.-smoothstep(.70,1.,x)));}`,p,.83);flare.material.depthTest=false;flare.renderOrder=10;break;}
 case 'pastel-sunrise':
   sun(3.6,tint,[-8,8,-15],[0,0,-5],13);sun(.89,'#c2ccff',[1,11,3]);billboard(18,9,halo,[0,3.45,-17],1.40);break;
 case 'midday-sun':
   sun(4.75,tint,[-5,17,2],[0,0,-5],13);sun(.86,'#aab8fa',[4,9,-8]);break;
 case 'fiery-sunset':
   sun(4.15,tint,[2.2,3.9,-17],[0,0,-3],15);billboard(12,12,sunDisc,[.1,4.1,-16.1],1.29);billboard(17,8,haze,[.1,3.6,-16.8],1.15);break;
 case 'blue-hour':
   sun(1.51,tint,[3,14,-4]);for(const [x,y,z] of [[-2.11,2.62,-3.8],[2.16,2.62,-5.3],[-2.11,2.62,2.25]]){light('point',31,'#ffb269',[x,y,z]);const o=billboard(1.22,1.22,halo,[x,y,z+.06],.67);o.material.uniforms.uTint.value=new THREE.Color('#ffb269');}break;
 case 'traffic-trails':{
   for(const [x,c,z] of [[-.71,tint,4],[-1.06,tint,5],[.86,'#dfecff',3],[1.16,'#dfecff',2.6]]){
    const p=[[x,.42,-11],[x-.12,.43,-2.2],[x+.09,.45,1.5],[x+.34,.46,z]];
    tube(p,.031,c,.97);tube(p,.075,c,.27);const q=plane(1.4,12.9,reflection);q.rotation.x=-Math.PI/2;q.position.set(x,.022,-2.4);q.material.uniforms.uTint.value=c===tint?tint:new THREE.Color(c);q.material.userData.gain=.78;
   }
   light('point',43,tint,[-.88,.7,1.55]);light('point',33,'#cbe4ff',[1,.64,0]);break;}
 case 'fog-streetlights':{
   for(const [x,z,scale] of [[-2.11,2.25,1],[2.16,-5.31,.87],[-2.11,-3.8,.78],[2.2,-10.25,.66]]){
     spot(57*scale,tint,[x,2.67,z],[x*.72,0,z+.22],.57,.82);billboard(4.4*scale,4*scale,haze,[x,2.59,z+.04],.80);billboard(1.42,1.42,halo,[x,2.68,z+.07],1.13);pool(3.45,3.55,[x*.76,.025,z],.73*scale);
   }break;}
 case 'rain-headlights':{
   for(const [x,y,z] of (options.headlights??[[.47,.46,.32],[1.08,.46,.49]])){
    spot(81,tint,[x,y,z],[x*.48,.04,z+3.35],.42,.66);billboard(1.15,.66,halo,[x,y,z+.06],.93);
    const r=plane(1.58,5.1,reflection);r.position.set(x,.024,z+2.1);r.rotation.x=-Math.PI/2;r.material.userData.gain=1.08;
   }
   billboard(11,6,`float hash(vec2 p){return fract(sin(dot(p,vec2(211.7,109.1)))*43758.5453);}void main(){vec2 p=vUv;p.x-=p.y*.14;vec2 q=p*vec2(93.,27.);q.y+=uTime*19.;vec2 c=floor(q),f=fract(q);float rnd=hash(c);float a=1.-smoothstep(.013,.061,abs(f.x-.12-.73*rnd));a*=smoothstep(.12,.38,f.y)*(1.-smoothstep(.60,.93,f.y));a*=step(.59,rnd)*(.32+.68*rnd);float fade=smoothstep(0.,.14,vUv.y)*(1.-smoothstep(.81,1.,vUv.y));gl_FragColor=vec4(uTint,a*fade*uStrength*.69);}`, [0,2.50,2.15],1);
   break;}
 case 'low-key':
   spot(167,tint,[-2.60,2.92,-1.41],[0,1.42,0],.41,.39);spot(86,'#c8d7ff',[2.60,2.22,-1.08],[0,1.31,0],.38,.65);break;
 case 'gold-transmission':
   spot(210,tint,[.3,1.56,-1.78],[0,1.1,0],.45,.57);billboard(3.68,3.68,halo,[.12,1.20,-.73],1.18);pool(2.00,2.82,[.06,.451,.21],.72,-.16);break;
 case 'prism-dispersion':{
   spot(161,tint,[-1.95,3.2,1.47],[0,1.39,0],.49,.58);
   const spectral=`vec3 spectrum(float h){return clamp(abs(mod(h*6.+vec3(0.,4.,2.),6.)-3.)-1.,0.,1.);}void main(){vec2 p=vUv;float band=.28+.5*p.x;float d=(p.y-band)/.28;float a=(1.-smoothstep(.17,.5,abs(d)))*smoothstep(.02,.20,p.x)*(1.-smoothstep(.80,.99,p.x));vec3 rgb=spectrum(clamp(.60-d*.78,0.,.79));gl_FragColor=vec4(mix(rgb,rgb*uTint,.32),a*.72*uStrength);}`;
   const r=plane(7,4,spectral);r.position.set(.1,1.34,-2.5);
   const table=plane(5.3,3.2,spectral);table.position.set(0,.455,.42);table.rotation.x=-Math.PI/2;
   light('point',36,'#fb4d66',[-1.2,1.21,.56]);light('point',40,'#69cfff',[1.27,1.23,.33]);break;}
 case 'hard-diagonal':
   spot(484,tint,[-3.4,3.20,2.6],[0,.55,-.29],.58,.07,true);break;
 case 'red-halo':
   spot(158,tint,[.2,1.60,-1.65],[0,1.43,0],.59,.45);billboard(5.40,5.40,halo,[0,1.37,-1.65],2.5);light('point',42,tint,[0,1.2,-2.86]);break;
 case 'blue-underlight':
   light('point',36,tint,[0,.56,.44]);light('point',28,tint,[.12,.60,-.23]);pool(2.65,2.65,[0,.454,0],1.36);billboard(2.5,2.5,halo,[0,.54,-.54],1.18);break;
 case 'gold-bokeh':{
   light('point',108,tint,[-1.7,2.9,1.7]);spot(105,'#f7e4cb',[1.54,2.87,-1.7],[0,1.09,0],.61,.61);
   const spots=[[-1.75,2.62,.42,1],[-1.22,2.84,.29,.68],[-.62,2.51,.76,.91],[.64,2.53,.53,.7],[1.38,2.82,.31,.72],[1.67,2.04,.73,.81],[-1.88,1.65,.51,.82],[-1.39,.89,.61,.72],[1.12,1.23,.48,.91],[1.85,.9,.29,.61],[-1.63,3.18,.55,.63],[.13,3.00,.44,.63],[1.20,1.87,.28,.88],[2.04,1.48,.36,.64],[-.85,1.59,.55,.45]];
   spots.forEach(([x,y,size,gain],i)=>billboard(size,size,glowy,[x,y,-2.1-i%3*.32],gain));break;}

 }
 function renderState(camera){
   root.visible=enabled; pivot.rotation.y=angle*Math.PI/180;
   let factor=strength;
   if(id==='lightning'){
    const d=time-flashAt; factor*=d>=0&&d<1.65?(still?.65:Math.exp(-2.65*d)):.39;
    bolt.visible=enabled;bolt.children[0].material.opacity=Math.min(1,factor*(d<1.65?1.1:.67));
   }
   if(id==='candlelight'&&!still)factor*=.90+.058*Math.sin(time*5.2)+.034*Math.sin(time*7.5);
   for(const [l,p,tinted] of lights){l.intensity=p*factor;if(tinted)l.color.copy(tint);}
   for(const [m,opacity,tinted] of emissives){m.opacity=Math.min(1,opacity*factor);if(tinted)m.color.copy(tint);}
   for(const m of mats)if(m.uniforms){m.uniforms.uStrength.value=factor*(m.userData.gain??1);m.uniforms.uTime.value=still?0:time;}
   if(camera&&overlays.length){pivot.getWorldQuaternion(world).invert().multiply(camera.getWorldQuaternion(view));for(const m of overlays)m.quaternion.copy(world);}
 }
 const api={id,root,configure(settings={}){
   if(disposed)return api;
   if(settings.enabled!==undefined)enabled=Boolean(settings.enabled);
   if(Number.isFinite(settings.strength))strength=clamp(settings.strength,0,2);
   if(Number.isFinite(settings.angle))angle=clamp(settings.angle,-180,180);
   if(typeof settings.color==='string'&&/^#[0-9a-f]{6}$/i.test(settings.color))tint.set(settings.color);
   if(settings.reducedMotion!==undefined)still=Boolean(settings.reducedMotion);
   renderState();return api;},
   trigger(){if(!disposed&&enabled&&id==='lightning')flashAt=time;return api;},
   update(t,camera){if(!disposed){if(Number.isFinite(t))time=t;renderState(camera);}return api;},
   dispose(){if(disposed)return;disposed=true;root.removeFromParent();for(const [l] of lights)l.shadow?.dispose();maps.forEach(m=>m.dispose());geometries.forEach(g=>g.dispose());mats.forEach(m=>m.dispose());root.clear();}
 };
 return api.configure(options);
}
