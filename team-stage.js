import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

// A separate collaboration vignette, styled from the supplied clothing references.
// The people, embroidery, plaid, bag and tablet are actual lit meshes/textures.
export function createTeamStage(scene){
 const group=new THREE.Group();scene.add(group);group.rotation.set(.16,-.12,0);
 const geometries=new Set(),materials=new Set(),textures=new Set();
 const mat=(color,roughness=.75)=>{const m=new THREE.MeshStandardMaterial({color,roughness});materials.add(m);return m;};
 const cream=mat(0xf0ead8),forest=mat(0x174e40),mint=mat(0x82dec0),gold=mat(0xe8be65),skin=mat(0xb97f59),hair=mat(0x191a20),denim=mat(0x365a7b),black=mat(0x253032),white=mat(0xfff7e8);
 function mesh(g,m,parent,x=0,y=0,z=0){geometries.add(g);const o=new THREE.Mesh(g,m);o.position.set(x,y,z);parent.add(o);return o;}
 const box=(w,h,d,m,p,x=0,y=0,z=0,r=.04)=>mesh(new RoundedBoxGeometry(w,h,d,3,Math.min(r,w/3,h/3,d/3)),m,p,x,y,z);
 function ball(r,m,p,x=0,y=0,z=0,s=[1,1,1]){const o=mesh(new THREE.SphereGeometry(r,24,16),m,p,x,y,z);o.scale.set(...s);return o;}
 const cylinder=(r1,r2,h,m,p,x=0,y=0,z=0)=>mesh(new THREE.CylinderGeometry(r1,r2,h,32),m,p,x,y,z);
 function line(points,r,m,p){return mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(a=>new THREE.Vector3(...a))),24,r,8,false),m,p);}
 function fabric(type){
  const c=document.createElement('canvas');c.width=c.height=256;const ctx=c.getContext('2d');
  if(type==='kurta'){
   ctx.fillStyle='#c44a58';ctx.fillRect(0,0,256,256);ctx.strokeStyle='#edb49e';ctx.lineWidth=2;
   for(let x=0;x<=256;x+=32)for(let y=0;y<=256;y+=32){ctx.strokeRect(x+2,y+2,28,28);ctx.beginPath();ctx.moveTo(x+16,y+7);ctx.lineTo(x+24,y+16);ctx.lineTo(x+16,y+25);ctx.lineTo(x+8,y+16);ctx.closePath();ctx.stroke();}
  }else{
   ctx.fillStyle='#27333a';ctx.fillRect(0,0,256,256);
   for(let n=0;n<256;n+=64){ctx.fillStyle='#795b49';ctx.fillRect(n,0,8,256);ctx.fillRect(0,n,256,8);ctx.fillStyle='#baa28a';ctx.fillRect(n+12,0,2,256);ctx.fillRect(0,n+12,256,2);ctx.fillStyle='#48515b';ctx.fillRect(n+30,0,14,256);ctx.fillRect(0,n+30,256,14);}
  }
  const texture=new THREE.CanvasTexture(c);texture.colorSpace=THREE.SRGBColorSpace;textures.add(texture);
  const m=mat(0xffffff);m.map=texture;return m;
 }
 const red=fabric('kurta'),plaid=fabric('plaid');
 // An elongated shared project plinth replaces the office desk and printer.
 const base=cylinder(2.3,2.34,.14,forest,group,0,-1.20,0);base.scale.z=.66;
 const top=cylinder(2.26,2.26,.045,cream,group,0,-1.10,0);top.scale.z=.66;
 const path=line([[-1.2,-1.067,.5],[-.6,-1.067,.8],[.6,-1.067,.8],[1.2,-1.067,.5]],.014,mint,group);
 const rigs=[];
 function person(female,x){
  const body=new THREE.Group();group.add(body);body.position.set(x,-1.07,.1);body.rotation.y=female?.16:-.16;
  for(const side of [-1,1]){
   box(.17,.13,.32,female?cream:black,body,side*.13,.07,.07);
   cylinder(.078,.09,.58,denim,body,side*.13,.40,0);
  }
  if(female)cylinder(.23,.32,.82,red,body,0,.92,0);
  else box(.57,.62,.35,plaid,body,0,1.04,0,.10);
  cylinder(.075,.085,.15,skin,body,0,1.38,0);
  const head=new THREE.Group();body.add(head);head.position.y=1.63;
  if(female)ball(.235,hair,head,0,-.16,-.09,[1,2.05,.72]);
  ball(.20,skin,head,0,0,.015,[.90,1.17,.89]);
  for(const side of [-1,1]){
   ball(.04,skin,head,side*.175,-.01,0);
   ball(.017,hair,head,side*.068,.035,.171,[1,1,.5]);
   line([[side*.038,.080,.173],[side*.068,.09,.176],[side*.096,.078,.162]],.009,hair,head);
  }
  ball(.035,skin,head,0,-.005,.185,[.8,1.1,1]);
  const smile=mesh(new THREE.TorusGeometry(.055,.007,8,24,Math.PI*.8),female?mat(0x9b4250):white,head,0,-.075,.181);smile.rotation.z=Math.PI*1.1;
  if(female){
   ball(.21,hair,head,-.015,.14,-.06,[1,.65,.87]);
   ball(.09,hair,head,-.17,-.08,-.025,[.65,2.7,.8]);
   ball(.08,hair,head,.17,-.10,-.055,[.65,2.8,.8]);
   for(const side of [-1,1])ball(.018,gold,head,side*.19,-.065,.02,[.6,1.5,.6]);
   box(.035,.32,.018,gold,body,0,1.17,.244,.005);
   const bag=new THREE.Group();body.add(bag);bag.position.set(-.34,.83,.01);bag.rotation.z=-.12;
   box(.26,.36,.16,black,bag,0,0,0,.06);
   line([[-.09,.12,0],[-.08,.55,0],[.03,.62,0],[.10,.12,0]],.018,black,bag);
   box(.06,.035,.012,gold,bag,0,.04,.087,.005);
  }else{
   const beard=ball(.181,hair,head,0,-.085,.012,[1,.69,.87]);
   ball(.146,skin,head,0,-.043,.080,[1,.48,.72]);
   // Re-add a bright smile in front of the beard.
   const mouth=mesh(new THREE.TorusGeometry(.054,.008,8,24,Math.PI*.8),white,head,0,-.089,.179);mouth.rotation.z=Math.PI*1.1;
   ball(.21,hair,head,0,.14,-.055,[1.08,.73,.94]);
   for(let i=0;i<30;i++){const a=i*2.399,r=.18*Math.sqrt((i+.5)/30);ball(.045+(i%3)*.007,hair,head,Math.cos(a)*r,.20+Math.sqrt(Math.max(0,.036-r*r))*.55,Math.sin(a)*r-.04);}
   for(let i=0;i<4;i++)ball(.014,cream,body,0,.85+i*.12,.185);
   box(.14,.14,.012,plaid,body,.15,1.11,.185,.01);
  }
  const arms=[-1,1].map(side=>{
   const upper=cylinder(.077,.09,1,female?red:plaid,body),fore=cylinder(.061,.072,1,skin,body),hand=ball(.072,skin,body);
   return {side,upper,fore,hand};
  });
  const rig={body,head,arms,female,x};rigs.push(rig);return rig;
 }
 const woman=person(true,-1.10),man=person(false,1.12);
 // A shared tablet with raised transaction rows and a confirmation badge.
 const tablet=new THREE.Group();group.add(tablet);tablet.position.set(0,.05,.45);tablet.rotation.set(-.12,0,-.035);
 box(.83,1.02,.085,black,tablet,0,0,0,.06);
 box(.73,.88,.018,forest,tablet,0,0,.052,.04);
 box(.36,.035,.015,mint,tablet,-.10,.31,.067,.008);
 for(let i=0;i<3;i++){box(.39,.022,.012,cream,tablet,-.07,.16-i*.11,.069,.005);box(.10,.025,.015,gold,tablet,.23,.16-i*.11,.07,.005);}
 const confirm=new THREE.Group();tablet.add(confirm);confirm.position.set(.10,-.28,.09);
 mesh(new THREE.CircleGeometry(.17,40),mint,confirm);
 line([[-.08,0,.012],[-.025,-.05,.012],[.085,.07,.012]],.018,forest,confirm);
 const badge=new THREE.Group();group.add(badge);badge.position.set(0,1.05,-.25);
 box(.84,.32,.08,forest,badge,0,0,0,.07);
 for(let i=0;i<3;i++)ball(.028,mint,badge,-.22+i*.22,0,.05);
 // Small architectural model gives the interaction a project context.
 const house=new THREE.Group();group.add(house);house.position.set(0,-.97,-.62);
 box(.62,.40,.45,white,house,0,.18,0);
 const roof=mesh(new THREE.ConeGeometry(.51,.30,4),mat(0x6f9f89),house,0,.52,0);roof.rotation.y=Math.PI/4;
 box(.12,.23,.014,forest,house,0,.10,.233);
 for(const side of [-1,1])box(.10,.11,.015,mint,house,side*.20,.25,.235);
 const up=new THREE.Vector3(0,1,0),delta=new THREE.Vector3(),projected=new THREE.Vector3();
 function pose(rig,targets){
  for(let i=0;i<2;i++){
   const arm=rig.arms[i],target=new THREE.Vector3(...targets[i]).sub(rig.body.position).applyAxisAngle(up,-rig.body.rotation.y);
   const shoulder=new THREE.Vector3(arm.side*.27,1.24,0),elbow=shoulder.clone().lerp(target,.47);elbow.z+=.15;elbow.y-=.12;
   for(const [part,a,b] of [[arm.upper,shoulder,elbow],[arm.fore,elbow,target]]){delta.subVectors(b,a);part.position.copy(a).add(b).multiplyScalar(.5);part.scale.y=delta.length();part.quaternion.setFromUnitVectors(up,delta.normalize());}
   arm.hand.position.copy(target);
  }
 }
 let lastAnchor=null,start=0,wasCarrying=false,originalCaption='';
 function hide(){group.visible=false;wasCarrying=false;if(lastAnchor){for(const key of ['coinStage','coinAction','teamAction'])delete lastAnchor.dataset[key];const caption=lastAnchor.querySelector(':scope > span');if(caption)caption.textContent=originalCaption;}lastAnchor=null;}
 const ease=(a,b,t)=>THREE.MathUtils.smoothstep(t,a,b);
 return {
  update({anchor,point,time,width,height,blend,carrying=true,reduced=false}){
   if(anchor!==lastAnchor){hide();lastAnchor=anchor;originalCaption=anchor.querySelector(':scope > span')?.textContent||'';}
   if(carrying&&!wasCarrying)start=time;wasCarrying=carrying;
   const t=reduced?8:carrying?((time-start)/1000)%14:0;
   const share=ease(0,2,t)*(1-ease(11,14,t)),review=ease(3,5,t)*(1-ease(10,13,t)),approved=ease(6,7.5,t)*(1-ease(10,12,t));
   const idle=reduced?0:Math.sin(time*.0015)*.012,unit=point.size*.92;
   group.position.set(point.x-width/2,height/2-point.y,-8);group.scale.setScalar(unit);group.visible=true;
   group.rotation.y=-.12+(reduced?0:Math.sin(time*.00045)*.035);
   woman.body.position.y=-1.07+idle;man.body.position.y=-1.07-idle*.7;
   woman.head.rotation.set(.03*share,.12+review*.12,-.04+idle);
   man.head.rotation.set(.09*review,-.16-review*.12,.025-idle);
   tablet.rotation.z=-.035+share*.065;tablet.position.y=.05+share*.07;
   pose(woman,[[-1.40,-.18,.23],[-.38,.08+share*.14,.50]]);
   pose(man,[[.35,.15+review*.05,.58],[1.43,-.15,.25]]);
   confirm.scale.setScalar(.001+approved*.999);badge.scale.setScalar(.80+approved*.20);badge.position.y=.95+approved*.12;
   const action=t<3?'sharing':t<6?'reviewing':t<11?'approved':'ready';
   anchor.dataset.coinStage='3d';anchor.dataset.teamAction=action;anchor.dataset.coinAction=action;
   const caption=anchor.querySelector(':scope > span'),label={sharing:'She shares the project payment.',reviewing:'He checks the details. Both stay in sync.',approved:'Approved together. Recorded in Billtrac.',ready:'One project. Two people. A shared picture.'}[action];
   if(caption&&caption.textContent!==label)caption.textContent=label;
   projected.set(-.38+share*.38,.44+Math.sin(share*Math.PI)*.15,.68).applyEuler(group.rotation).multiplyScalar(unit);
   return {x:projected.x*blend,y:projected.y*blend,z:(projected.z-8)*blend,spin:share*.6,scale:.32*(1-approved),moving:carrying&&!reduced};
  },hide,
  destroy(){hide();group.removeFromParent();for(const g of geometries)g.dispose();for(const m of materials)m.dispose();for(const t of textures)t.dispose();}
 };
}
