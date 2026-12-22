import * as THREE from 'three';
import {createScene,wave,pl} from './scene.js';
import {roll,hex} from './fish.js';
import {bindInput,mv} from './input.js';
import * as UI from './ui.js';

const sc=createScene(document.getElementById('c')),S=UI.S;
const HINT='Kéo màn hình để xoay, giữ để nạp lực và quăng cần về hướng đang nhìn';
let st='idle',tm=0,t=0,power=0,dir=1,hold=false,cur=null,prog=0,ten=0,surge=0,nextSurge=2,luck=0,waitT=0,playing=false;
const bp=sc.bob.position,from=new THREE.Vector3(),to=new THREE.Vector3(),dock=new THREE.Vector3();
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const fwd=()=>({x:Math.sin(pl.yaw),z:-Math.cos(pl.yaw)});

function reset(m){st='idle';tm=0;hold=false;sc.bob.visible=false;sc.fish.visible=false;
 UI.show('fight',false);UI.show('power',false);UI.show('card',false);UI.msg(m||HINT)}

function down(){
 if(st==='idle'){st='charge';power=0;dir=1;UI.show('power',true);UI.msg('Thả tay khi thanh chạy vào vùng cam')}
 else if(st==='wait')reset('Kéo lên sớm quá, cá chưa cắn!');
 else if(st==='bite')startFight();
 else if(st==='fight')hold=true;
 else if(st==='show'&&tm>.8)reset();
}
function up(){if(st==='charge')cast();else if(st==='fight')hold=false}
function cast(){
 const zone=power>.68&&power<.86,w=sc.where(),f=fwd(),d=8+power*22;
 luck=(S.bait-1)*1.2+(zone?2.5:0);
 from.copy(sc.tip());to.set(w.x+f.x*d+(Math.random()-.5)*3,0,w.z+f.z*d+(Math.random()-.5)*3);
 st='cast';tm=0;UI.show('power',false);UI.msg(zone?'Trúng vùng cam! May mắn tăng mạnh':'Quăng cần!');
 sc.bob.visible=true;
}
function startFight(){
 const w=sc.where(),f=fwd();dock.set(w.x+f.x*2.5,.2,w.z+f.z*2.5);
 st='fight';tm=0;prog=.3;ten=.2;hold=true;surge=0;nextSurge=1.5;
 sc.setFish(cur);sc.fish.visible=true;UI.show('fight',true);UI.msg('Giữ để cuộn dây, nhả ra khi cá giật!');
}
function caught(){
 st='show';tm=0;hold=false;sc.bob.visible=false;UI.show('fight',false);
 S.bagN++;S.bagV+=cur.price;S.best=Math.max(S.best,cur.kg);UI.save();UI.hud();
 const w=sc.where(),f=fwd();sc.fish.position.set(w.x+f.x*3,w.y+3.2,w.z+f.z*3);sc.fish.rotation.set(0,0,0);
 sc.burst(cur.t,sc.fish.position);UI.card(cur,hex(cur.t));
 UI.msg(cur.i>=4?'CÁ KHỦNG!':'Bắt được rồi!');
}

function movePlayer(dt){
 let tf=pl.yaw,k=0;const m=Math.hypot(mv.x,mv.y);
 if(m>.12&&st!=='charge'&&st!=='cast'&&st!=='fight'){
  const f=fwd(),r={x:Math.cos(pl.yaw),z:Math.sin(pl.yaw)};k=Math.min(1,m);
  const dx=(f.x*-mv.y+r.x*mv.x)/m,dz=(f.z*-mv.y+r.z*mv.x)/m;
  pl.x=clamp(pl.x+dx*2.6*k*dt,-1.4,1.4);pl.z=clamp(pl.z+dz*2.6*k*dt,-3.4,1.8);tf=Math.atan2(dx,-dz);
 }
 pl.walk+=(k-pl.walk)*Math.min(1,dt*10);
 const d=Math.atan2(Math.sin(tf-pl.face),Math.cos(tf-pl.face));pl.face+=d*Math.min(1,dt*10);
 pl.yaw+=mv.rot*1.8*dt;
}

function update(dt){
 tm+=dt;movePlayer(dt);
 if(st!=='charge'&&st!=='cast')pl.pose*=Math.max(0,1-dt*6);
 if(st==='charge'){power+=dir*1.3*dt;if(power>=1){power=1;dir=-1}if(power<=0){power=0;dir=1}UI.setPower(power);pl.pose=power*.8}
 else if(st==='cast'){const k=Math.min(tm/.8,1);pl.pose=.8-1.2*k;from.copy(sc.tip());bp.lerpVectors(from,to,k);bp.y+=Math.sin(k*Math.PI)*5;
  if(k>=1){st='wait';tm=0;waitT=1.5+Math.random()*3.5;UI.msg('Đợi cá cắn...')}}
 else if(st==='wait'){bp.y=wave(bp.x,bp.z,t)+.1;
  if(tm>=waitT){st='bite';tm=0;cur=roll(luck);UI.msg('CÁ CẮN! BẤM NGAY!','warn')}}
 else if(st==='bite'){bp.y=wave(bp.x,bp.z,t)-.3+Math.sin(t*35)*.08;if(tm>1.3)reset('Cá thoát mất rồi!')}
 else if(st==='fight'){
  const p=cur.t.p,rod=S.rod,sg=surge>0;
  nextSurge-=dt;if(nextSurge<=0){surge=.7;nextSurge=1.5+Math.random()*2/p;UI.msg('NHẢ RA! Cá giật mạnh!','warn')}
  if(sg){surge-=dt;if(surge<=0)UI.msg('Giữ để cuộn dây!')}
  if(hold){prog+=(.2+.05*rod)*dt/(.5+cur.t.s*.35);
   ten+=(.15+.4*p)*(sg?2.2:1)/(1+.2*(rod-1))*dt}
  else ten-=.5*dt;
  prog-=(hold?.03:.04+.1*p)*(sg?2.5:1)*dt;ten=Math.max(0,ten);
  UI.setBars(Math.max(0,prog),Math.min(1,ten));
  bp.lerpVectors(to,dock,clamp(prog,0,1));bp.y=wave(bp.x,bp.z,t)+.1;
  sc.fish.position.set(bp.x+Math.cos(t*1.6)*1.8,-.9,bp.z+Math.sin(t*1.6)*1.8);
  sc.fish.rotation.y=-t*1.6;
  if(ten>=1)reset('Đứt dây! Hãy nhả ra khi cá giật');
  else if(prog<=0)reset('Cá thoát mất rồi!');
  else if(prog>=1)caught();
 }
 else if(st==='show'){sc.fish.rotation.y+=dt*1.5;if(tm>3)reset()}
}

let last=performance.now();
function loop(now){const dt=Math.min(.05,(now-last)/1000);last=now;t+=dt;
 if(playing)update(dt);sc.render(t,dt);requestAnimationFrame(loop)}

UI.initUI();
bindInput({down,up,enabled:()=>playing&&!UI.shopOpen(),
 look:(dx,dy)=>{pl.yaw+=dx*.006;pl.pitch=clamp(pl.pitch+dy*.004,.05,.8)},
 canLook:()=>st!=='fight',cancel:()=>{if(st==='charge')reset()}});
const begin=()=>{document.getElementById('start').classList.add('hide');UI.show('hud',true);UI.show('joy',true);playing=true;reset()};
document.getElementById('goFull').onclick=async()=>{await UI.toggleFull();begin()};
document.getElementById('goPlay').onclick=begin;
requestAnimationFrame(loop);
