import * as THREE from 'three';

// Miniature objects share the travelling coin's renderer and lighting.
export function createCoinStage(scene){
 const group=new THREE.Group();scene.add(group);
 const geometries=[],materials=[];
 const material=color=>{const m=new THREE.MeshStandardMaterial({color,roughness:.4,metalness:.12});materials.push(m);return m;};
 const paper=material(0xf0f6df),green=material(0x477653),dark=material(0x234c38),gold=material(0xd5b663);
 function mesh(geometry,mat,parent,x=0,y=0,z=0){geometries.push(geometry);const m=new THREE.Mesh(geometry,mat);m.position.set(x,y,z);parent.add(m);return m;}
 function box(w,h,d,mat,parent,x,y,z=0){return mesh(new THREE.BoxGeometry(w,h,d),mat,parent,x,y,z);}
 const receipt=new THREE.Group();group.add(receipt);receipt.position.set(-.9,.12,0);receipt.rotation.set(-.16,.3,-.16);
 box(.68,.92,.09,paper,receipt,0,0);
 for(let i=0;i<3;i++)box(i===1?.28:.43,.025,.018,green,receipt,-.04,.28-i*.13,.06);
 const check=new THREE.Group();receipt.add(check);check.position.set(0,-.23,.08);
 const tickA=box(.16,.045,.03,green,check,-.08,0);tickA.rotation.z=-.7;
 const tickB=box(.3,.045,.03,green,check,.07,.065);tickB.rotation.z=.8;
 const person=new THREE.Group();group.add(person);person.position.set(.9,.14,0);
 mesh(new THREE.SphereGeometry(.19,24,16),gold,person,0,.28,.02);
 mesh(new THREE.CylinderGeometry(.19,.32,.48,32),green,person,0,-.14,0);
 const base=mesh(new THREE.CylinderGeometry(.46,.5,.09,40),paper,person,0,-.44,0);base.rotation.x=.4;
 const chart=new THREE.Group();group.add(chart);chart.position.set(0,-.94,0);chart.rotation.set(-.12,-.18,0);
 box(1.13,.09,.5,paper,chart,0,-.24);
 const bars=[.3,.5,.76].map((h,i)=>box(.22,h,.24,[green,gold,dark][i],chart,(i-1)*.33,h/2-.2));
 const ring=mesh(new THREE.TorusGeometry(.43,.018,8,48),gold,group,0,0,-.12);
 const labels=['Coin stamps the payment','Payment reaches the right person','Your records become a clear picture'];
 let start=null,lastAnchor=null,originalCaption='';
 function hide(){group.visible=false;start=null;if(lastAnchor){delete lastAnchor.dataset.coinStage;delete lastAnchor.dataset.coinAction;const caption=lastAnchor.querySelector(':scope > span');if(caption)caption.textContent=originalCaption;}lastAnchor=null;}
 return {
  update({anchor,point,time,width,height,blend}){
   if(anchor!==lastAnchor){hide();start=time;lastAnchor=anchor;originalCaption=anchor.querySelector(':scope > span')?.textContent||'';}
   const cycle=((time-start)/2800)%3,index=Math.floor(cycle),phase=cycle-index;
   const unit=point.size*.95;
   group.position.set(point.x-width/2,height/2-point.y,-8);group.scale.setScalar(unit);
   group.visible=true;
   const pulse=Math.sin(phase*Math.PI),targets=[[-.9,.12],[.9,.14],[0,-.94]],target=targets[index],previous=targets[(index+2)%3];
   const travel=THREE.MathUtils.smoothstep(phase,0,.3);
   receipt.rotation.y=.3+Math.sin(time*.0007)*.12;
   person.rotation.y=Math.sin(time*.0008)*.2;
   check.scale.setScalar(index===0?.65+pulse*.45:1);
   bars.forEach((bar,i)=>{const h=[.3,.5,.76][i],growth=index===2?.3+.7*Math.min(1,phase*3):1;bar.scale.y=growth;bar.position.y=h*growth/2-.2;});
   ring.position.set(target[0],target[1],-.12);ring.scale.setScalar(.7+pulse*.5);
   const caption=anchor.querySelector(':scope > span');
   if(caption&&caption.textContent!==labels[index])caption.textContent=labels[index];
   anchor.dataset.coinAction=['stamp','pay','insight'][index];
   return {x:THREE.MathUtils.lerp(previous[0],target[0],travel)*unit*blend,y:(THREE.MathUtils.lerp(previous[1],target[1],travel)+.55+Math.sin(travel*Math.PI)*.6+Math.abs(Math.sin(phase*Math.PI*2))*.2)*unit*blend,spin:phase*Math.PI*2*blend};
  },
  hide,
  destroy(){group.removeFromParent();for(const g of geometries)g.dispose();for(const m of materials)m.dispose();}
 };
}
