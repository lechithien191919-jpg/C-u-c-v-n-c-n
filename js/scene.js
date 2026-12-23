import * as THREE from 'three';
import {ISL} from './fish.js';
export const wave=(x,z,t)=>Math.sin(x*.25+t*1.2)*.22+Math.cos(z*.2+t*1.5)*.2;
// rod/arm: góc cần và tay khi tung chiêu (null = tự động); aura, shake, zoom: hiệu ứng chiêu
export const pl={x:0,z:0,yaw:0,pitch:.3,face:0,walk:0,pose:0,rod:null,arm:null,aura:0,shake:0,zoom:0};
export const IC={x:0,z:4};

export function createScene(canvas){
 const R=new THREE.WebGLRenderer({canvas,antialias:true});
 R.setPixelRatio(Math.min(devicePixelRatio||1,2));
 const S=new THREE.Scene(),V=THREE.Vector3;
 const g=document.createElement('canvas');g.width=2;g.height=256;const x=g.getContext('2d');
 const sky=new THREE.CanvasTexture(g);sky.colorSpace=THREE.SRGBColorSpace;S.background=sky;
 function paint(c){const h='#'+c.toString(16).padStart(6,'0'),gr=x.createLinearGradient(0,0,0,256);
  gr.addColorStop(0,'#1b2a6b');gr.addColorStop(.6,h);gr.addColorStop(1,h);x.fillStyle=gr;x.fillRect(0,0,2,256);sky.needsUpdate=true}
 S.fog=new THREE.Fog(0xffb98a,30,150);
 const hemi=new THREE.HemisphereLight(0xffd9b0,0x234a6a,1.1);S.add(hemi);
 const sun=new THREE.DirectionalLight(0xffe0b0,1.8);sun.position.set(-30,25,-40);S.add(sun);
 const disc=new THREE.Mesh(new THREE.SphereGeometry(7,24,16),new THREE.MeshBasicMaterial({color:0xfff2c0,fog:false}));
 disc.position.set(-30,10,-130);S.add(disc);
 const wg=new THREE.PlaneGeometry(260,260,70,70);wg.rotateX(-Math.PI/2);const wp=wg.attributes.position;
 const wm=new THREE.MeshStandardMaterial({color:0x1d6fa5,flatShading:true,roughness:.3,metalness:.1,transparent:true,opacity:.88});
 S.add(new THREE.Mesh(wg,wm));
 const mk=(geo,c,r=.8)=>new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color:c,roughness:r}));
 const box=(w,h,d,c)=>mk(new THREE.BoxGeometry(w,h,d),c,.6);

 // Đảo
 const sandM=new THREE.MeshStandardMaterial({roughness:.95}),grassM=new THREE.MeshStandardMaterial({roughness:.9});
 const sand=new THREE.Mesh(new THREE.CylinderGeometry(9.5,10.5,1,28),sandM);sand.position.set(IC.x,-.15,IC.z);
 const grass=new THREE.Mesh(new THREE.CylinderGeometry(7.5,7.9,.2,28),grassM);grass.position.set(IC.x,.45,IC.z);
 S.add(sand,grass);
 const trees=[];
 for(let k=0;k<8;k++){const a=Math.PI*(.12+.76*k/7),r=6.3+(k%2)*.8,tr=new THREE.Group();
  const tk=mk(new THREE.CylinderGeometry(.14,.24,3,8),0x7a4e2a);tk.position.y=1.5;
  const lf=mk(new THREE.SphereGeometry(1.2,10,8),0x2f9e4f);lf.scale.y=.45;lf.position.y=3.1;
  tr.add(tk,lf);tr.position.set(IC.x+Math.cos(a)*r,.5,IC.z+Math.sin(a)*r);tr.rotation.y=k;S.add(tr);trees.push(tr)}
 const rock=mk(new THREE.DodecahedronGeometry(.8,0),0x7d8590);rock.position.set(IC.x+4.5,.7,IC.z-3);S.add(rock);

 // Nhân vật kiểu Roblox (1 stud = u). Gốc ở chân, nhìn về -z
 const u=.38,SK=0xf5cd30,JK=0xff7a1a,PT=0x24324f,HAT=0x2f7f9f;
 const P=new THREE.Group(),body=new THREE.Group();P.add(body);S.add(P);
 const legs=[-1,1].map(s=>{const l=new THREE.Group();l.position.set(s*.5*u,2*u,0);
  const m=box(u,2*u,u,PT);m.position.y=-u;l.add(m);body.add(l);return l});
 const torso=box(2*u,2*u,u,JK);torso.position.y=3*u;body.add(torso);
 const arm=s=>{const a=new THREE.Group();a.position.set(s*1.5*u,4*u,0);
  const m=box(u,2*u,u,JK);m.position.y=-u;const h=box(u,.6*u,u,SK);h.position.y=-1.7*u;a.add(m,h);body.add(a);return a};
 const armL=arm(-1),armR=arm(1);
 const head=new THREE.Group();head.position.y=4.6*u;body.add(head);
 head.add(box(1.3*u,1.2*u,1.2*u,SK));
 const fc=document.createElement('canvas');fc.width=fc.height=64;const fx=fc.getContext('2d');
 fx.fillStyle='#111';fx.fillRect(16,20,7,12);fx.fillRect(41,20,7,12);
 fx.lineWidth=5;fx.strokeStyle='#111';fx.beginPath();fx.arc(32,34,15,.25*Math.PI,.75*Math.PI);fx.stroke();
 const face=new THREE.Mesh(new THREE.PlaneGeometry(1.1*u,1.1*u),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(fc),transparent:true}));
 face.position.set(0,0,-.61*u);face.rotation.y=Math.PI;head.add(face);
 const crown=mk(new THREE.CylinderGeometry(.6*u,.65*u,.5*u,16),HAT);crown.position.y=.75*u;
 const brim=mk(new THREE.CylinderGeometry(1.05*u,1.05*u,.1*u,20),HAT);brim.position.y=.5*u;
 const band=mk(new THREE.CylinderGeometry(.67*u,.67*u,.14*u,16),0xffffff);band.position.y=.62*u;
 head.add(crown,brim,band);
 const pack=box(.9*u,1.2*u,.5*u,0x3f8f5a);pack.position.set(0,3.2*u,.75*u);body.add(pack);
 const rg=new THREE.Group();rg.position.set(1.5*u+.05,2.3*u,-.3);body.add(rg);
 const rm=mk(new THREE.CylinderGeometry(.02,.045,3.6,8),0x222222);rm.position.y=1.8;
 const hd=mk(new THREE.CylinderGeometry(.055,.055,.45,8),0xb5651d);hd.position.y=.2;
 const reel=mk(new THREE.CylinderGeometry(.07,.07,.06,10),0xcccccc);reel.rotation.z=Math.PI/2;reel.position.set(-.08,.35,0);
 const tipO=new THREE.Object3D();tipO.position.y=3.6;rg.add(rm,hd,reel,tipO);
 // Hào quang chiêu cuối
 const aura=new THREE.Mesh(new THREE.SphereGeometry(1.3,20,14),new THREE.MeshBasicMaterial({color:0xffc928,transparent:true,opacity:.28,
  blending:THREE.AdditiveBlending,depthWrite:false}));aura.visible=false;S.add(aura);

 const bob=new THREE.Mesh(new THREE.SphereGeometry(.2,12,10),new THREE.MeshStandardMaterial({color:0xff3b3b,emissive:0x661111}));
 bob.visible=false;S.add(bob);
 const lp=new Float32Array(20*3),lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.BufferAttribute(lp,3));
 const line=new THREE.Line(lg,new THREE.LineBasicMaterial({color:0xffffff}));line.frustumCulled=false;S.add(line);
 const fish=new THREE.Group(),fm=new THREE.MeshStandardMaterial({roughness:.35,metalness:.3});
 const fb=new THREE.Mesh(new THREE.SphereGeometry(1,20,14),fm);fb.scale.set(1.7,.65,.5);
 const tail=new THREE.Mesh(new THREE.ConeGeometry(.55,1,4),fm);tail.rotation.z=-Math.PI/2;tail.position.x=-1.9;tail.scale.z=.4;
 const fin=new THREE.Mesh(new THREE.ConeGeometry(.35,.8,4),fm);fin.position.y=.7;fin.scale.z=.3;
 const eyeM=new THREE.MeshBasicMaterial({color:0x111111});
 [.28,-.28].forEach(z=>{const e=new THREE.Mesh(new THREE.SphereGeometry(.1,8,6),eyeM);e.position.set(1.15,.22,z);fish.add(e)});
 fish.add(fb,tail,fin);fish.visible=false;S.add(fish);
 let rainbow=false;
 // Vết nứt + sóng xung kích
 const cr=new THREE.Group();cr.visible=false;S.add(cr);
 for(let i=0;i<10;i++){const a=i*Math.PI/5,m=box(.14,.05,2.6+(i%3),0x1a1208);
  m.position.set(Math.sin(a)*1.5,0,Math.cos(a)*1.5);m.rotation.y=a;cr.add(m)}
 const ring=new THREE.Mesh(new THREE.RingGeometry(.85,1,40).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0xffd23f,
  transparent:true,side:THREE.DoubleSide,depthWrite:false}));ring.visible=false;S.add(ring);let ringT=0;
 // Hạt nổ
 const N=160,pp=new Float32Array(N*3),pc=new Float32Array(N*3),pv=new Float32Array(N*3);let life=0;
 const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.BufferAttribute(pp,3));
 pg.setAttribute('color',new THREE.BufferAttribute(pc,3));
 const pm=new THREE.PointsMaterial({size:.4,vertexColors:true,transparent:true,depthWrite:false});
 const pts=new THREE.Points(pg,pm);pts.frustumCulled=false;pts.visible=false;S.add(pts);

 const cam=new THREE.PerspectiveCamera(58,1,.1,400);
 function resize(){const w=innerWidth,h=innerHeight;R.setSize(w,h,false);cam.aspect=w/h;
  cam.fov=cam.aspect<1?80:58;cam.updateProjectionMatrix()}
 addEventListener('resize',resize);resize();

 function setIsland(i){const I=ISL[i];sandM.color.setHex(I.sand);grassM.color.setHex(I.grass);wm.color.setHex(I.water);
  S.fog.color.setHex(I.fog);hemi.color.setHex(I.fog);paint(I.fog);trees.forEach((t,k)=>t.visible=k<I.trees)}
 const tip=()=>tipO.getWorldPosition(new V()),where=()=>P.position.clone();
 function setFish(r){const c=r.t.c;rainbow=c<0;if(!rainbow)fm.color.setHex(c);fish.scale.setScalar(.45+r.t.s*.4)}
 function burst(t,p){const col=new THREE.Color();
  for(let i=0;i<N;i++){pp.set([p.x,p.y,p.z],i*3);
   const a=Math.random()*6.283,b=Math.random()*3.14,v=3+Math.random()*6;
   pv.set([Math.cos(a)*Math.sin(b)*v,Math.cos(b)*v+3,Math.sin(a)*Math.sin(b)*v],i*3);
   t.c<0?col.setHSL(Math.random(),1,.6):col.setHex(t.c);pc.set([col.r,col.g,col.b],i*3)}
  life=1.6;pts.visible=true}
 const cracks=(x,z,k)=>{cr.visible=k>0;cr.position.set(x,.6,z);cr.scale.setScalar(Math.max(.001,k))};
 const slam=(x,z)=>{ring.position.set(x,.65,z);ringT=.8;burst({c:0xffd23f},new V(x,1,z))};
 function render(t,dt){
  for(let i=0;i<wp.count;i++)wp.setY(i,wave(wp.getX(i),wp.getZ(i),t));wp.needsUpdate=true;
  const A=t*9,w=pl.walk;
  P.position.set(pl.x,.55,pl.z);P.rotation.y=-pl.face;
  legs[0].rotation.x=Math.sin(A)*.6*w;legs[1].rotation.x=-Math.sin(A)*.6*w;
  armL.rotation.x=pl.arm!==null?pl.arm:.5-Math.sin(A)*.5*w;armR.rotation.x=pl.arm!==null?pl.arm:1.2;
  body.position.y=Math.abs(Math.sin(A))*.05*w;head.rotation.y=Math.sin(t*.7)*.1*(1-w);
  rg.rotation.x=pl.rod!==null?pl.rod:-1.02+pl.pose*.8;
  aura.visible=pl.aura>.01;aura.scale.setScalar(Math.max(.01,pl.aura));aura.position.set(pl.x,P.position.y+.9,pl.z);
  if(ringT>0){ringT-=dt;const k=1-Math.max(0,ringT)/.8;ring.visible=true;ring.scale.setScalar(.5+k*14);ring.material.opacity=1-k;if(ringT<=0)ring.visible=false}
  S.updateMatrixWorld();
  const Pw=P.position,fx2=Math.sin(pl.yaw),fz=-Math.cos(pl.yaw),D=(cam.aspect<1?8:6.5)*(1-pl.zoom),cp=Math.cos(pl.pitch),sp=Math.sin(pl.pitch);
  const sh=pl.shake;
  cam.position.set(Pw.x-fx2*D*cp+(Math.random()-.5)*sh,Pw.y+1.8+D*sp+(Math.random()-.5)*sh,Pw.z-fz*D*cp+(Math.random()-.5)*sh);
  cam.lookAt(Pw.x+fx2*8,Pw.y+1.3,Pw.z+fz*8);
  if(rainbow)fm.color.setHSL((t*.6)%1,1,.55);
  line.visible=bob.visible;
  if(bob.visible){const a=tip(),b=bob.position,sag=Math.min(2,a.distanceTo(b)*.08);
   for(let i=0;i<20;i++){const k=i/19;lp.set([a.x+(b.x-a.x)*k,a.y+(b.y-a.y)*k-Math.sin(k*Math.PI)*sag,a.z+(b.z-a.z)*k],i*3)}
   lg.attributes.position.needsUpdate=true}
  if(life>0){life-=dt;for(let i=0;i<N;i++){pv[i*3+1]-=7*dt;for(let j=0;j<3;j++)pp[i*3+j]+=pv[i*3+j]*dt}
   pg.attributes.position.needsUpdate=true;pm.opacity=Math.min(1,life);if(life<=0)pts.visible=false}
  R.render(S,cam)}
 return{bob,fish,tip,where,burst,setFish,setIsland,cracks,slam,render};
}
