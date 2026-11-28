import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

// A modelled miniature office: two people, a desk, laptop and receipt terminal.
// All objects are meshes in the same lit WebGL scene as the travelling coin.
export function createCoinStage(scene){
 const group=new THREE.Group();scene.add(group);group.rotation.set(.26,-.28,0);
 const geometries=new Set(),materials=[];
 const material=(color,roughness=.55,metalness=0)=>{const m=new THREE.MeshStandardMaterial({color,roughness,metalness});materials.push(m);return m;};
 const cream=material(0xe7efd9),paper=material(0xfffbed),green=material(0x426e50),dark=material(0x183e32),gold=material(0xd9ad51,.3,.4),skin=material(0xc68d64),navy=material(0x283f3a),metal=material(0x718b7a,.3,.55),black=material(0x162c27),mint=material(0xc5e69c);
 function mesh(geometry,mat,parent,x=0,y=0,z=0){geometries.add(geometry);const m=new THREE.Mesh(geometry,mat);m.position.set(x,y,z);parent.add(m);return m;}
 function box(w,h,d,mat,parent,x=0,y=0,z=0,r=.04){return mesh(new RoundedBoxGeometry(w,h,d,3,Math.min(r,w/3,h/3,d/3)),mat,parent,x,y,z);}
 function sphere(r,mat,parent,x,y,z){return mesh(new THREE.SphereGeometry(r,24,16),mat,parent,x,y,z);}
 function cylinder(r1,r2,h,mat,parent,x,y,z){return mesh(new THREE.CylinderGeometry(r1,r2,h,32),mat,parent,x,y,z);}
 function limb(a,b,r,mat,parent){const start=new THREE.Vector3(...a),end=new THREE.Vector3(...b),m=cylinder(r,r,start.distanceTo(end),mat,parent,0,0,0);m.position.copy(start).add(end).multiplyScalar(.5);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),end.sub(start).normalize());return m;}
 // Broad bevelled base and inset floor give the models a shared physical set.
 cylinder(2.24,2.32,.16,dark,group,0,-1.24,0);
 cylinder(2.2,2.2,.055,cream,group,0,-1.13,0);
 const floorShadow=material(0xb5c2a8);
 const desk=new THREE.Group();group.add(desk);desk.position.set(-.55,0,.15);
 box(2.05,.12,.98,green,desk,0,-.25,0,.05);
 box(2.12,.055,1.03,cream,desk,0,-.16,0);
 for(const x of [-.87,.87])for(const z of [-.35,.35])box(.085,.88,.085,metal,desk,x,-.71,z);
 // Drawers, handles and a paper stack underneath the desktop.
 box(.55,.55,.66,green,desk,-.62,-.52,-.03);
 for(const y of [-.36,-.54,-.72]){box(.48,.012,.015,dark,desk,-.62,y,.307);box(.15,.025,.035,gold,desk,-.62,y+.05,.33);}
 for(let i=0;i<4;i++)box(.4,.018,.3,paper,desk,.59,-.115+i*.02,.18);
 // Open laptop with bezel, keyboard, hinge and three dimensional screen graph.
 const laptop=new THREE.Group();desk.add(laptop);laptop.position.set(.05,-.10,-.03);laptop.rotation.y=.12;
 box(.79,.045,.52,metal,laptop,0,0,0);
 cylinder(.035,.035,.72,black,laptop,0,.025,-.23).rotation.z=Math.PI/2;
 for(let row=0;row<3;row++)for(let col=0;col<7;col++)box(.065,.012,.047,black,laptop,(col-3)*.092,.028,-.10+row*.07,.008);
 box(.19,.009,.10,cream,laptop,0,.028,.17,.01);
 const screen=new THREE.Group();laptop.add(screen);screen.position.set(0,.31,-.24);screen.rotation.x=-.15;
 box(.81,.57,.055,black,screen);box(.72,.46,.012,dark,screen,0,0,.036);
 for(let i=0;i<3;i++)box(.19,.018,.014,mint,screen,-.19,.15-i*.055,.05,.006);
 const bars=[.10,.19,.29].map((h,i)=>box(.10,h,.022,[green,mint,gold][i],screen,-.20+i*.20,h/2-.18,.055));
 sphere(.012,metal,screen,0,.25,.032);
 // Receipt printer: sloping body, feed slot, keypad and emerging receipt.
 const printer=new THREE.Group();desk.add(printer);printer.position.set(-.68,.02,.15);printer.rotation.y=-.17;
 box(.43,.27,.48,dark,printer,0,.04,0);
 box(.35,.055,.12,metal,printer,0,.20,-.12);
 box(.28,.018,.03,black,printer,0,.19,-.04);
 const receipt=new THREE.Group();printer.add(receipt);receipt.position.set(0,.23,-.055);receipt.rotation.x=-.18;
 box(.24,.40,.012,paper,receipt,0,.16,0,.003);
 for(let i=0;i<5;i++)box(i===4?.10:.17,.009,.009,green,receipt,0,.29-i*.052,.012,.002);
 for(let i=0;i<3;i++)box(.055,.015,.045,i===2?gold:metal,printer,(i-1)*.085,.185,.10,.008);
 // Coin tray and a rubber payment stamp with a handle and metal shaft.
 box(.46,.04,.39,gold,desk,.64,-.10,.03);
 box(.37,.014,.30,green,desk,.64,-.072,.03);
 const stamp=new THREE.Group();desk.add(stamp);stamp.position.set(.66,.0,.34);
 box(.24,.07,.17,dark,stamp);cylinder(.035,.035,.19,metal,stamp,0,.12,0);sphere(.085,green,stamp,0,.24,0);
 function person(x,z,worker=false){
  const body=new THREE.Group();group.add(body);body.position.set(x,-1.09,z);
  for(const s of [-1,1]){box(.18,.16,.33,black,body,s*.14,.08,.05);limb([s*.14,.16,0],[s*.14,.70,0],.085,navy,body);}
  box(.57,.57,.34,worker?gold:green,body,0,1.00,0,.10);
  cylinder(.075,.075,.13,skin,body,0,1.33,0);
  const head=new THREE.Group();body.add(head);head.position.y=1.56;
  mesh(new THREE.CapsuleGeometry(.17,.09,6,20),skin,head);
  sphere(.043,skin,head,0,-.015,.17);
  for(const s of [-1,1]){sphere(.013,black,head,s*.065,.025,.15);sphere(.043,skin,head,s*.17,0,0);}
  if(worker){
   const hat=mesh(new THREE.SphereGeometry(.215,32,16,0,Math.PI*2,0,Math.PI/2),gold,head,0,.10,0);
   cylinder(.25,.25,.035,gold,head,0,.11,0);box(.04,.10,.34,gold,head,0,.22,0);
   for(const s of [-1,1])box(.045,.45,.018,mint,body,s*.16,1.02,.18,.005);
   box(.50,.045,.018,mint,body,0,.86,.18,.005);
  }else{
   mesh(new THREE.SphereGeometry(.18,24,16,0,Math.PI*2,0,Math.PI*.52),dark,head,0,.06,-.01);
   box(.055,.32,.018,gold,body,0,1.04,.18,.006);
  }
  const handRig=new THREE.Group();body.add(handRig);handRig.position.set(-.27,1.18,0);
  limb([0,0,0],[-.20,-.21,.13],.075,worker?gold:green,handRig);
  limb([-.20,-.21,.13],[-.43,-.18,.31],.06,skin,handRig);
  sphere(.078,skin,handRig,-.43,-.18,.31);
  limb([.27,1.18,0],[.36,.90,.14],.075,worker?gold:green,body);
  limb([.36,.90,.14],[.28,.84,.32],.06,skin,body);
  sphere(.075,skin,body,.28,.84,.32);
  return {body,head,handRig};
 }
 const accountant=person(-.80,-.51);accountant.body.rotation.y=.10;
 const worker=person(1.30,.20,true);worker.body.rotation.y=-.3;
 // A chair and backrest distinguish the office worker from the payee.
 box(.57,.09,.52,dark,group,-.8,-.45,-.65);box(.57,.58,.09,green,group,-.8,-.09,-.90,.08);
 cylinder(.045,.045,.60,metal,group,-.8,-.78,-.65);
 for(const s of [-1,1])limb([-.8,-1.05,-.65],[-.8+s*.38,-1.05,-.50],.025,metal,group);
 // Plant and loose folders complete the small office rather than floating icons.
 cylinder(.16,.12,.24,green,group,-1.75,-.96,-.44);
 for(let i=0;i<5;i++){const leaf=mesh(new THREE.SphereGeometry(.10,12,8),mint,group,-1.75+Math.sin(i*2)*.12,-.64+(i%2)*.12,-.44+Math.cos(i*2)*.10);leaf.scale.set(.6,2.2,.4);leaf.rotation.z=(i-2)*.35;}
 for(let i=0;i<2;i++)box(.44,.07,.34,i?green:gold,group,1.55,-1.03+i*.08,-.55);
 const shadow=mesh(new THREE.CircleGeometry(1.96,64),floorShadow,group,0,-1.096,0);shadow.rotation.x=-Math.PI/2;
 const labels=['Coin stamps the payment','Payment reaches the right person','Your records become a clear picture'];
 const targets=[new THREE.Vector3(.10,.08,.60),new THREE.Vector3(.64,.12,.68),new THREE.Vector3(-.50,.80,.36)];
 const projected=new THREE.Vector3();
 let start=null,lastAnchor=null,originalCaption='';
 function hide(){group.visible=false;start=null;if(lastAnchor){delete lastAnchor.dataset.coinStage;delete lastAnchor.dataset.coinAction;const caption=lastAnchor.querySelector(':scope > span');if(caption)caption.textContent=originalCaption;}lastAnchor=null;}
 return {
  update({anchor,point,time,width,height,blend}){
   if(anchor!==lastAnchor){hide();start=time;lastAnchor=anchor;originalCaption=anchor.querySelector(':scope > span')?.textContent||'';}
   const cycle=((time-start)/2800)%3,index=Math.floor(cycle),phase=cycle-index,unit=point.size*.83;
   group.position.set(point.x-width/2,height/2-point.y,-8);group.scale.setScalar(unit);group.visible=true;
   const pulse=Math.sin(phase*Math.PI),travel=THREE.MathUtils.smoothstep(phase,0,.32);
   accountant.head.rotation.y=.12+Math.sin(time*.0006)*.14;
   worker.head.rotation.y=-.12+Math.sin(time*.0007)*.12;
   worker.handRig.rotation.z=index===1?-.25-pulse*.26:-.10;
   accountant.handRig.rotation.x=index===0?-pulse*.3:0;
   stamp.position.y=index===0?.08+Math.abs(Math.sin(phase*Math.PI*2))*.19:.08;
   receipt.scale.y=index===0?.6+phase*.4:1;
   bars.forEach((bar,i)=>{const h=[.10,.19,.29][i],growth=index===2?.2+.8*Math.min(1,phase*3):1;bar.scale.y=growth;bar.position.y=h*growth/2-.18;});
   projected.copy(targets[(index+2)%3]).lerp(targets[index],travel);projected.y+=Math.sin(travel*Math.PI)*.55;
   projected.applyEuler(group.rotation).multiplyScalar(unit);
   const caption=anchor.querySelector(':scope > span');if(caption&&caption.textContent!==labels[index])caption.textContent=labels[index];
   anchor.dataset.coinAction=['stamp','pay','insight'][index];
   return {x:projected.x*blend,y:projected.y*blend,z:(projected.z+12)*blend,spin:phase*Math.PI*2*blend};
  },
  hide,
  destroy(){hide();group.removeFromParent();for(const g of geometries)g.dispose();for(const m of materials)m.dispose();}
 };
}
