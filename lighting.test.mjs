import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from './three-vendor.mjs';
import {PRESETS,createLightingPreset} from './lighting.mjs';

test('36 unique presets, nine per category and stable early-release IDs',()=>{
 const ids=PRESETS.map(p=>p.id);
 assert.equal(ids.length,36);assert.equal(new Set(ids).size,36);
 for(const category of ['인물','영화','도시','제품'])assert.equal(PRESETS.filter(p=>p.category===category).length,9);
 for(const id of ['sunset-rim','rembrandt','window-shafts','water-caustics','wet-neon','lightning','high-key','star-glint'])assert(ids.includes(id));
 assert.throws(()=>createLightingPreset(THREE,new THREE.Scene(),'missing'),RangeError);
});

for(const {id} of PRESETS)test(`${id}: configures independently and cleans up`,()=>{
 const scene=new THREE.Scene(), existing=new THREE.PointLight(), camera=new THREE.PerspectiveCamera();
 scene.add(existing);
 const fx=createLightingPreset(THREE,scene,id,{origin:[2,1,-1],reducedMotion:true});
 assert.equal(fx.root.parent,scene);assert.deepEqual(fx.root.position.toArray(),[2,1,-1]);
 const getLights=()=>{const ls=[];fx.root.traverse(o=>{if(o.isLight)ls.push(o);});return ls;};
 const lights=getLights();assert(lights.length>0);assert(lights.some(l=>l.intensity>0));
 const baseline=lights.map(l=>l.intensity);
 fx.configure({strength:0,color:'#126e94',angle:30}).update(2,camera);
 assert(lights.every(l=>l.intensity===0));assert(lights.some(l=>l.color.getHexString()==='126e94'));
 assert(Math.abs(fx.root.children[0].rotation.y-Math.PI/6)<1e-9);
 fx.configure({strength:1,enabled:false}).update(3,camera);assert.equal(fx.root.visible,false);
 fx.configure({enabled:true});assert.equal(fx.root.visible,true);
 if(id==='lightning'){fx.trigger().update(3,camera);assert(lights[0].intensity>baseline[0]);fx.update(6,camera);assert.equal(lights[0].intensity,baseline[0]);}
 fx.dispose();fx.dispose();assert.deepEqual(scene.children,[existing]);
});
