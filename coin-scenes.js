import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

// Every supporting illustration is a lit mesh in the shared journey renderer.
export function createCoinScenes(scene,page){
 const geometries=new Set(),materials=[],models=new Map();
 const mat=color=>{const m=new THREE.MeshStandardMaterial({color,roughness:.5,metalness:.12});materials.push(m);return m;};
 const paper=mat(0xeef4df),mint=mat(0xb5d693),green=mat(0x4f7c57),dark=mat(0x244c39),gold=mat(0xc9a957);
 function mesh(g,m,parent,x=0,y=0,z=0){geometries.add(g);const object=new THREE.Mesh(g,m);object.position.set(x,y,z);parent.add(object);return object;}
 function box(w,h,d,m,parent,x=0,y=0,z=0){return mesh(new RoundedBoxGeometry(w,h,d,3,Math.min(.06,w/4,h/4,d/4)),m,parent,x,y,z);}
 function receipt(parent,x=0,y=0,z=0){
  const g=new THREE.Group();parent.add(g);g.position.set(x,y,z);box(.85,1.12,.09,paper,g);
  for(let i=0;i<3;i++)box(i===1?.4:.58,.035,.018,green,g,-.03,.32-i*.15,.06);
  const a=box(.17,.06,.025,green,g,-.12,-.27,.07);a.rotation.z=-.65;
  const b=box(.30,.06,.025,green,g,.04,-.22,.07);b.rotation.z=.75;
  return g;
 }
 function person(parent,x){
  const g=new THREE.Group();parent.add(g);g.position.x=x;
  mesh(new THREE.SphereGeometry(.22,24,16),gold,g,0,.42,0);
  box(.48,.55,.32,green,g,0,-.02,0);
  for(const s of [-1,1]){box(.13,.4,.14,dark,g,s*.13,-.46,0);box(.17,.1,.23,dark,g,s*.13,-.71,.05);}
 }
 for(const name of ['payment','records','team','insights','access','finish']){
  const g=new THREE.Group();g.rotation.set(.25,-.32,0);scene.add(g);models.set(name,g);
  if(name==='payment')receipt(g);
  if(name==='records'){
   for(let i=0;i<3;i++)box(1.5,.17,1.04,[dark,green,mint][i],g,0,-.40+i*.19,-i*.08);
   const a=receipt(g,-.25,.35,.28);a.rotation.z=-.17;a.scale.setScalar(.75);
  }
  if(name==='team'){person(g,-.48);person(g,.48);box(1.8,.10,.85,paper,g,0,-.8,0);}
  if(name==='insights'){
   box(1.8,.12,.9,paper,g,0,-.65,0);
   for(let i=0;i<3;i++)box(.36,.55+i*.36,.42,[mint,green,dark][i],g,(i-1)*.57,-.59+(.55+i*.36)/2,0);
  }
  if(name==='access'){
   box(1.6,1.2,1.0,paper,g,0,-.1,0);box(.34,.78,.06,dark,g,0,-.3,.53);
   for(const x of [-.5,.5])box(.23,.3,.06,green,g,x,.08,.53);
   const roof=mesh(new THREE.ConeGeometry(1.23,.75,4),green,g,0,.89,0);roof.rotation.y=Math.PI/4;
   box(2,.12,1.5,dark,g,0,-.78,0);
  }
  if(name==='finish'){
   mesh(new THREE.CylinderGeometry(.8,.86,.18,48),mint,g).rotation.x=Math.PI/2;
   const a=box(.43,.13,.13,dark,g,-.22,-.08,.14);a.rotation.z=-.7;
   const b=box(.82,.13,.13,dark,g,.18,.07,.14);b.rotation.z=.8;
  }
 }
 return {
  update(width,height){
   for(const [name,g] of models){
    const anchor=page.querySelector('[data-coin-anchor="'+name+'"]');
    if(!anchor){g.visible=false;continue;}
    const r=anchor.getBoundingClientRect();g.visible=r.bottom>0&&r.top<height&&r.width>0;
    if(!g.visible)continue;
    const size=Math.min(r.width,r.height)*(name==='payment'?.58:.48);
    g.position.set(r.left+r.width/2-width/2,height/2-r.top-r.height*.46,-40);g.scale.setScalar(size);
    anchor.dataset.model3d='true';
   }
  },
  hide(){for(const g of models.values())g.visible=false;},
  destroy(){for(const g of models.values())g.removeFromParent();for(const g of geometries)g.dispose();for(const m of materials)m.dispose();page.querySelectorAll('[data-model3d]').forEach(el=>delete el.dataset.model3d);}
 };
}
