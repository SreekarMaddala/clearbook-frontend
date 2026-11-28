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
 function person(x,z){
  const body=new THREE.Group();group.add(body);body.position.set(x,-1.09,z);
  for(const s of [-1,1]){box(.18,.16,.33,black,body,s*.14,.08,.05);limb([s*.14,.16,0],[s*.14,.70,0],.085,navy,body);}
  box(.57,.57,.34,green,body,0,1.00,0,.10);
  cylinder(.075,.075,.13,skin,body,0,1.33,0);
  const head=new THREE.Group();body.add(head);head.position.y=1.56;
  mesh(new THREE.CapsuleGeometry(.17,.09,6,20),skin,head);
  sphere(.043,skin,head,0,-.015,.17);
  for(const s of [-1,1]){sphere(.013,black,head,s*.065,.025,.15);sphere(.043,skin,head,s*.17,0,0);}
  mesh(new THREE.SphereGeometry(.18,24,16,0,Math.PI*2,0,Math.PI*.52),dark,head,0,.06,-.01);
  box(.055,.32,.018,gold,body,0,1.04,.18,.006);
  const handRig=new THREE.Group();body.add(handRig);handRig.position.set(-.27,1.18,0);
  limb([0,0,0],[-.20,-.21,.13],.075,green,handRig);
  limb([-.20,-.21,.13],[-.43,-.18,.31],.06,skin,handRig);
  sphere(.078,skin,handRig,-.43,-.18,.31);
  limb([.27,1.18,0],[.36,.90,.14],.075,green,body);
  limb([.36,.90,.14],[.28,.84,.32],.06,skin,body);
  sphere(.075,skin,body,.28,.84,.32);
  return {body,head,handRig};
 }
 const accountant=person(-.80,-.51);accountant.body.rotation.y=.10;
 // Photo-inspired character, kept as a fully rigged mesh rather than a portrait.
 const shirt=material(0x191a1a,.86),hair=material(0x171b1c,.88),denim=material(0x304757,.9),
  complexion=material(0xb87950,.7),beard=material(0x262321,.95),blue=material(0x16394f),
  lens=material(0x10191a,.12,.35),trim=material(0xba8a4e,.65);
 const character=new THREE.Group();group.add(character);character.position.set(1.27,-1.09,.35);character.rotation.y=-.16;character.scale.setScalar(1.17);
 for(const side of [-1,1]){
  box(.21,.15,.36,black,character,side*.15,.08,.06);
  limb([side*.15,.17,0],[side*.15,.70,0],.10,denim,character);
 }
 box(.67,.64,.39,shirt,character,0,1.02,0,.12);
 cylinder(.10,.10,.16,complexion,character,0,1.38,0);
 const collar=mesh(new THREE.TorusGeometry(.12,.025,8,32),black,character,0,1.35,0);collar.rotation.x=Math.PI/2;
 const portrait=new THREE.Group();character.add(portrait);portrait.position.set(0,1.62,0);
 const face=mesh(new THREE.CapsuleGeometry(.19,.11,8,32),complexion,portrait);face.scale.set(1,1.03,.91);
 for(const side of [-1,1])sphere(.048,complexion,portrait,side*.19,-.015,0);
 sphere(.045,complexion,portrait,0,-.005,.185);
 const jaw=sphere(.174,beard,portrait,0,-.09,.012);jaw.scale.set(1,.72,.97);
 const cheeks=sphere(.145,complexion,portrait,0,-.038,.08);cheeks.scale.set(1,.51,.79);
 // A swept silhouette made from rounded curls, with no image texture needed.
 const crown=sphere(.213,hair,portrait,0,.135,-.035);crown.scale.set(1.12,.82,.98);
 for(let i=0;i<36;i++){
  const angle=i*2.399,rad=.18*Math.sqrt((i+.5)/36);
  const curl=sphere(.045+(i%3)*.007,hair,portrait,Math.cos(angle)*rad-.018,.20+Math.sqrt(Math.max(0,.04-rad*rad))*.45,Math.sin(angle)*rad-.035);
  curl.scale.set(1.05,.85,1);
 }
 for(const side of [-1,1]){
  const glasses=new THREE.Group();portrait.add(glasses);glasses.position.set(side*.097,.055,.171);glasses.rotation.z=side*.05;
  box(.181,.111,.031,hair,glasses,0,0,0,.026);
  box(.151,.081,.009,lens,glasses,0,0,.019,.02);
  const highlight=box(.057,.009,.004,metal,glasses,-.027,.024,.026,.002);highlight.rotation.z=.35;
  box(.022,.025,.15,hair,portrait,side*.187,.06,.095,.006);
 }
 box(.055,.022,.028,hair,portrait,0,.062,.19,.005);
 const smile=mesh(new THREE.TorusGeometry(.061,.009,8,24,Math.PI*.8),paper,portrait,0,-.085,.184);smile.rotation.z=Math.PI*1.1;
 // The black tee's gold-and-blue chest emblem and patterned sleeve bands.
 mesh(new THREE.CircleGeometry(.132,40),gold,character,0,1.01,.205);
 mesh(new THREE.CircleGeometry(.105,40),blue,character,0,1.01,.209);
 for(const angle of [-.72,.72]){const stripe=box(.045,.225,.008,gold,character,0,1.01,.216,.006);stripe.rotation.z=angle;}
 const arms=[-1,1].map(side=>{
  cylinder(.13,.13,.22,shirt,character,side*.34,1.16,0);
  cylinder(.134,.134,.055,trim,character,side*.34,1.06,0);
  for(let i=0;i<8;i++)sphere(.014,gold,character,side*.34+Math.cos(i*Math.PI/4)*.13,1.06,Math.sin(i*Math.PI/4)*.13);
  const upper=cylinder(.085,.09,1,complexion,character,0,0,0),fore=cylinder(.071,.082,1,complexion,character,0,0,0);
  const elbow=sphere(.087,complexion,character,0,0,0),hand=sphere(.088,complexion,character,0,0,0);
  hand.scale.set(1,.8,1.1);
  return {side,upper,fore,elbow,hand};
 });
 const armUp=new THREE.Vector3(0,1,0),armDelta=new THREE.Vector3();
 function poseCharacter(leftTarget,rightTarget){
  arms.forEach((arm,i)=>{
   const target=(i===0?leftTarget:rightTarget).clone().sub(character.position).applyAxisAngle(armUp,-character.rotation.y).divideScalar(1.17);
   const shoulder=new THREE.Vector3(arm.side*.34,1.12,0);
   const elbow=shoulder.clone().lerp(target,.48);elbow.z+=.14;elbow.y-=.13;
   for(const [part,a,b] of [[arm.upper,shoulder,elbow],[arm.fore,elbow,target]]){
    armDelta.subVectors(b,a);part.position.copy(a).add(b).multiplyScalar(.5);part.scale.y=armDelta.length();part.quaternion.setFromUnitVectors(armUp,armDelta.normalize());
   }
   arm.elbow.position.copy(elbow);arm.hand.position.copy(target);
  });
 }
 // A chair and backrest distinguish the office worker from the payee.
 box(.57,.09,.52,dark,group,-.8,-.45,-.65);box(.57,.58,.09,green,group,-.8,-.09,-.90,.08);
 cylinder(.045,.045,.60,metal,group,-.8,-.78,-.65);
 for(const s of [-1,1])limb([-.8,-1.05,-.65],[-.8+s*.38,-1.05,-.50],.025,metal,group);
 // Plant and loose folders complete the small office rather than floating icons.
 cylinder(.16,.12,.24,green,group,-1.75,-.96,-.44);
 for(let i=0;i<5;i++){const leaf=mesh(new THREE.SphereGeometry(.10,12,8),mint,group,-1.75+Math.sin(i*2)*.12,-.64+(i%2)*.12,-.44+Math.cos(i*2)*.10);leaf.scale.set(.6,2.2,.4);leaf.rotation.z=(i-2)*.35;}
 for(let i=0;i<2;i++)box(.44,.07,.34,i?green:gold,group,1.55,-1.03+i*.08,-.55);
 const shadow=mesh(new THREE.CircleGeometry(1.96,64),floorShadow,group,0,-1.096,0);shadow.rotation.x=-Math.PI/2;
 const labels=['He stamps the payment','Payment reaches the right person','Your records become a clear picture'];
 const targets=[new THREE.Vector3(.10,.08,.60),new THREE.Vector3(.64,.12,.68),new THREE.Vector3(-.50,.80,.36)];
 const projected=new THREE.Vector3();
 let start=null,lastAnchor=null,originalCaption='';
 function hide(){group.visible=false;start=null;if(lastAnchor){delete lastAnchor.dataset.coinStage;delete lastAnchor.dataset.coinAction;delete lastAnchor.dataset.characterAction;const caption=lastAnchor.querySelector(':scope > span');if(caption)caption.textContent=originalCaption;}lastAnchor=null;}
 return {
  update({anchor,point,time,width,height,blend}){
   if(anchor!==lastAnchor){hide();start=time;lastAnchor=anchor;originalCaption=anchor.querySelector(':scope > span')?.textContent||'';}
   const cycle=((time-start)/2800)%3,index=Math.floor(cycle),phase=cycle-index,unit=point.size*.83;
   group.position.set(point.x-width/2,height/2-point.y,-8);group.scale.setScalar(unit);group.visible=true;
   const pulse=Math.sin(phase*Math.PI),travel=THREE.MathUtils.smoothstep(phase,0,.32);
   const places=[[.98,.35],[1.27,.35],[.48,-.1]],previous=places[(index+2)%3],next=places[index];
   character.position.set(THREE.MathUtils.lerp(previous[0],next[0],travel),-1.09+Math.sin(travel*Math.PI)*.035,THREE.MathUtils.lerp(previous[1],next[1],travel));
   accountant.head.rotation.y=.12+Math.sin(time*.0006)*.14;
   portrait.rotation.set(index===2?.16:.02,index===1?-.24:-.38,Math.sin(time*.001)*.035);
   const typing=Math.sin(time*.022)*.035;
   const stampY=.06+Math.abs(Math.sin(phase*Math.PI*2))*.19;
   const leftHand=index===0?new THREE.Vector3(.11,stampY+.24,.49):index===1?new THREE.Vector3(.64,.12,.68):new THREE.Vector3(-.24,-.02+typing,.27);
   const rightHand=index===2?new THREE.Vector3(.02,-.03-typing,.33):new THREE.Vector3(1.12,-.16,.60);
   poseCharacter(leftHand,rightHand);
   anchor.dataset.characterAction=['stamping','receiving','typing'][index];
   accountant.handRig.rotation.x=index===0?-pulse*.3:0;
   stamp.position.y=index===0?stampY:.08;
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
