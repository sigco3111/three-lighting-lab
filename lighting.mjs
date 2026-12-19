/** Three Lighting Lab 0.1.0 • Three.js r183 API • local +Y up, camera normally +Z. */
const set = [
 ['sunset-rim','인물','노을 역광','Sunset Rim','#ff9755','뒤에서 들어오는 따뜻한 빛으로 피사체의 가장자리를 분리합니다.','실루엣 뒤에서 비추는 스포트라이트'],
 ['rembrandt','인물','렘브란트 조명','Rembrandt Key','#ffd3a2','얼굴 한쪽에 그림자를 두고 반대편 볼에 작은 빛을 남기는 조명입니다.','비스듬한 키 라이트와 약한 필 라이트'],
 ['window-shafts','영화','창으로 드는 빛줄기','Window Shafts','#ffd59d','어두운 방에 사선으로 들어오는 빛의 기둥을 만듭니다.','두 면을 교차한 가벼운 빛줄기 셰이더'],
 ['water-caustics','영화','물결 빛무늬','Water Caustics','#53e5dc','흐르는 수면이 바닥에 그리는 밝은 물결 무늬입니다.','바닥 평면에 그리는 절차적 패턴'],
 ['wet-neon','도시','젖은 도로의 네온','Wet Neon','#ff59b1','네온 간판의 빛이 젖은 길 위로 길게 번집니다.','포인트 라이트와 노면 반사 근사'],
 ['lightning','도시','번개','Lightning','#b1c7ff','갈라진 광선과 함께 도시를 한 번 밝힙니다. 시작할 때 자동으로 번쩍이지 않습니다.','수동 단발 점등과 분기 선분'],
 ['high-key','제품','하이키','High Key','#fff0d4','여러 방향에서 부드럽게 비추고 그림자 대비를 줄입니다.','키·필·림 3점 조명'],
 ['star-glint','제품','별 모양 반짝임','Star Glint','#ffe1a4','제품 모서리의 하이라이트를 별 모양으로 그립니다.','카메라를 향하는 빌보드 셰이더']
];
export const PRESETS = Object.freeze(set.map(([id,category,name,en,color,description,method])=>Object.freeze({id,category,name,en,color,description,method})));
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
   l.position.fromArray(p);if(type==='spot'){l.target.position.fromArray(target);pivot.add(l.target);} pivot.add(l);lights.push([l,power]);return l;
 }
 function plane(w,h,fragment,add=true){
   const g=new THREE.PlaneGeometry(w,h); const m=new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:FS(fragment),uniforms:{uTint:{value:tint},uTime:{value:0},uStrength:{value:1}},transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:add?THREE.AdditiveBlending:THREE.NormalBlending,toneMapped:false});const mesh=new THREE.Mesh(g,m);pivot.add(mesh);geometries.push(g);mats.push(m);return mesh;
 }
 const halo=`void main(){vec2 p=(vUv-.5)*2.;float a=exp(-dot(p,p)*7.)*(1.-smoothstep(.38,1.,length(p)));gl_FragColor=vec4(uTint,a*uStrength*.58);}`;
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
 }
 function renderState(camera){
   root.visible=enabled; pivot.rotation.y=angle*Math.PI/180;
   let factor=strength;
   if(id==='lightning'){
    const d=time-flashAt; factor*=d>=0&&d<1.65?(still?.65:Math.exp(-2.65*d)):.39;
    bolt.visible=enabled;bolt.children[0].material.opacity=Math.min(1,factor*(d<1.65?1.1:.67));
   }
   for(const [l,p] of lights)l.intensity=p*factor;
   for(const m of mats)if(m.uniforms){m.uniforms.uStrength.value=factor;m.uniforms.uTime.value=still?0:time;}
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
   dispose(){if(disposed)return;disposed=true;root.removeFromParent();for(const [l] of lights)l.shadow?.dispose();geometries.forEach(g=>g.dispose());mats.forEach(m=>m.dispose());root.clear();}
 };
 return api.configure(options);
}
