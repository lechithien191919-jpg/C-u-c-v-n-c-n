import * as THREE from 'three';
export const wave=(x,z,t)=>Math.sin(x*.25+t*1.2)*.22+Math.cos(z*.2+t*1.5)*.2;

export function createScene(canvas){
 const R=new THREE.WebGLRenderer({canvas,antialias:true});
 R.setPixelRatio(Math.min(devicePixelRatio||1,2));
 const S=new THREE.Scene();
 // Bầu trời hoàng hôn
 const g=document.createElement('canvas');g.width=2;g.height=256;const x=g.getContext('2d');
 const gr=x.createLinearGradient(0,0,0,256);
 [[0,'#1b2a6b'],[.45,'#ff7e5f'],[.6,'#ffd29a'],[1,'#ffd29a']].forEach(a=>gr.addColorStop(...a));
 x.fillStyle=gr;x.fillRect(0,0,2,256);
 const sky=new THREE.CanvasTexture(g);sky.colorSpace=THREE.SRGBColorSpace;S.background=sky;
 S.fog=new THREE.Fog(0xffb98a,30,150);
 S.add(new THREE.HemisphereLight(0xffd9b0,0x234a6a,1.1));
 const sun=new THREE.DirectionalLight(0xffe0b0,1.8);sun.position.set(-30,25,-40);S.add(sun);
 const disc=new THREE.Mesh(new THREE.SphereGeometry(7,24,16),new THREE.MeshBasicMaterial({color:0xfff2c0,fog:false}));
 disc.position.set(-30,10,-130);S.add(disc);
 // Biển
 const wg=new THREE.PlaneGeometry(260,260,70,70);wg.rotateX(-Math.PI/2);const wp=wg.attributes.position;
 const water=new THREE.Mesh(wg,new THREE.MeshStandardMaterial({color:0x1d6fa5,flatShading:true,roughness:.3,
  metalness:.1,transparent:true,opacity:.88}));S.add(water);
 // Thuyền + cần câu
 const boat=new THREE.Group(),mat=c=>new THREE.MeshStandardMaterial({color:c,roughness:.7});
 const hull=new THREE.Mesh(new THREE.BoxGeometry(2.8,.9,5.4),mat(0x8a5a33));hull.position.y=.1;
 const deck=new THREE.Mesh(new THREE.BoxGeometry(2.4,.2,5),mat(0xc99a62));deck.position.y=.6;
 const cabin=new THREE.Mesh(new THREE.BoxGeometry(1.8,1.4,1.4),mat(0xf2efe6));cabin.position.set(-.3,1.4,1.6);
 const roof=new THREE.Mesh(new THREE.BoxGeometry(2.1,.2,1.7),mat(0xff6b6b));roof.position.set(-.3,2.2,1.6);
 const tipL=new THREE.Vector3(1.1,3.4,-3.2),baseL=new THREE.Vector3(.9,.9,-.6);
 const rod=new THREE.Mesh(new THREE.CylinderGeometry(.04,.09,baseL.distanceTo(tipL),8),mat(0x2b2b2b));
 rod.position.copy(baseL).lerp(tipL,.5);rod.lookAt(tipL);rod.rotateX(Math.PI/2);
 boat.add(hull,deck,cabin,roof,rod);boat.position.z=-1;S.add(boat);
 // Phao + dây
 const bob=new THREE.Mesh(new THREE.SphereGeometry(.2,12,10),new THREE.MeshStandardMaterial({color:0xff3b3b,emissive:0x661111}));
 bob.visible=false;S.add(bob);
 const lp=new Float32Array(20*3),lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.BufferAttribute(lp,3));
 const line=new THREE.Line(lg,new THREE.LineBasicMaterial({color:0xffffff}));line.frustumCulled=false;S.add(line);
 // Con cá
 const fish=new THREE.Group(),fm=new THREE.MeshStandardMaterial({roughness:.35,metalness:.3});
 const body=new THREE.Mesh(new THREE.SphereGeometry(1,20,14),fm);body.scale.set(1.7,.65,.5);
 const tail=new THREE.Mesh(new THREE.ConeGeometry(.55,1,4),fm);tail.rotation.z=-Math.PI/2;tail.position.x=-1.9;tail.scale.z=.4;
 const fin=new THREE.Mesh(new THREE.ConeGeometry(.35,.8,4),fm);fin.position.y=.7;fin.scale.z=.3;
 const eyeM=new THREE.MeshBasicMaterial({color:0x111111});
 [.28,-.28].forEach(z=>{const e=new THREE.Mesh(new THREE.SphereGeometry(.1,8,6),eyeM);e.position.set(1.15,.22,z);fish.add(e)});
 fish.add(body,tail,fin);fish.visible=false;S.add(fish);
 let rainbow=false;
 // Hạt nổ
 const N=160,pp=new Float32Array(N*3),pc=new Float32Array(N*3),pv=new Float32Array(N*3);let life=0;
 const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.BufferAttribute(pp,3));
 pg.setAttribute('color',new THREE.BufferAttribute(pc,3));
 const pm=new THREE.PointsMaterial({size:.4,vertexColors:true,transparent:true,depthWrite:false});
 const pts=new THREE.Points(pg,pm);pts.frustumCulled=false;pts.visible=false;S.add(pts);

 const cam=new THREE.PerspectiveCamera(58,1,.1,400);
 function resize(){const w=innerWidth,h=innerHeight;R.setSize(w,h,false);cam.aspect=w/h;
  cam.fov=cam.aspect<1?80:58;cam.position.set(0,4.4,cam.aspect<1?10:8.5);cam.updateProjectionMatrix()}
 addEventListener('resize',resize);resize();

 const tip=()=>boat.localToWorld(tipL.clone());
 function setFish(r){const c=r.t.c;rainbow=c<0;if(!rainbow)fm.color.setHex(c);fm.emissive.setHex(0x000000);
  fish.scale.setScalar(.45+r.t.s*.4)}
 function burst(t,p){const col=new THREE.Color();
  for(let i=0;i<N;i++){pp.set([p.x,p.y,p.z],i*3);
   const a=Math.random()*6.283,b=Math.random()*3.14,v=3+Math.random()*6;
   pv.set([Math.cos(a)*Math.sin(b)*v,Math.cos(b)*v+3,Math.sin(a)*Math.sin(b)*v],i*3);
   t.c<0?col.setHSL(Math.random(),1,.6):col.setHex(t.c);pc.set([col.r,col.g,col.b],i*3)}
  life=1.6;pts.visible=true}
 function render(t,dt){
  for(let i=0;i<wp.count;i++)wp.setY(i,wave(wp.getX(i),wp.getZ(i),t));wp.needsUpdate=true;
  boat.position.y=wave(0,0,t)*.8;boat.rotation.z=Math.sin(t*1.1)*.03;boat.rotation.x=Math.cos(t*.9)*.02;
  cam.position.x=Math.sin(t*.3)*.4;cam.lookAt(0,1.2,-12);
  if(rainbow)fm.color.setHSL((t*.6)%1,1,.55);
  line.visible=bob.visible;
  if(bob.visible){const a=tip(),b=bob.position,sag=Math.min(2,a.distanceTo(b)*.08);
   for(let i=0;i<20;i++){const k=i/19;lp.set([a.x+(b.x-a.x)*k,a.y+(b.y-a.y)*k-Math.sin(k*Math.PI)*sag,a.z+(b.z-a.z)*k],i*3)}
   lg.attributes.position.needsUpdate=true}
  if(life>0){life-=dt;for(let i=0;i<N;i++){pv[i*3+1]-=7*dt;for(let j=0;j<3;j++)pp[i*3+j]+=pv[i*3+j]*dt}
   pg.attributes.position.needsUpdate=true;pm.opacity=Math.min(1,life);if(life<=0)pts.visible=false}
  R.render(S,cam)}
 return{bob,fish,tip,burst,setFish,render,boat};
}
