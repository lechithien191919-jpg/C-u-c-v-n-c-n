import * as THREE from 'three';
import {createScene,wave,pl,IC} from './scene.js';
import {roll,hex,ISL} from './fish.js';
import {bindInput,mv} from './input.js';
import * as UI from './ui.js';

const sc=createScene(document.getElementById('c')),S=UI.S;
const HINT='Kéo màn hình để xoay, giữ để nạp lực rồi thả để quăng cần';
let st='idle',tm=0,t=0,power=0,dir=1,cur=null,hp=0,dist=0,luck=0,waitT=0,playing=false,warn=0,stun=0,frz=0,nextBoss=5;
const cd=[0,0,0],CD=[6,8,12],UNL=[1,3,6];
const bp=sc.bob.position,from=new THREE.Vector3(),to=new THREE.Vector3(),dock=new THREE.Vector3();
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const fwd=()=>({x:Math.sin(pl.yaw),z:-Math.cos(pl.yaw)});
const dmg=()=>1+S.rod*.5;

function reset(m){st='idle';tm=0;warn=stun=frz=0;sc.bob.visible=false;sc.fish.visible=false;
 ['fight','power','card','skills'].forEach(i=>UI.show(i,false));UI.msg(m||HINT)}

function hit(){
 if(stun>0)return;
 if(warn>0){stun=1.5;warn=0;UI.msg('Dính đòn boss! Bị choáng','warn');return}
 hp-=dmg();dist=Math.max(0,dist-.03);pl.pose=.9;
}
function skill(k){
 if(st!=='fight'||S.lv<UNL[k]||cd[k]>0||stun>0)return;cd[k]=CD[k];
 if(k===0){dist=Math.max(0,dist-.35);UI.msg('Kéo gần!')}
 else if(k===1){hp-=dmg()*8;UI.msg('Đòn mạnh!')}
 else{frz=3;UI.msg('Cá bị làm chậm!')}
}
function down(){
 if(st==='idle'){st='charge';power=0;dir=1;UI.show('power',true);UI.msg('Thả tay khi thanh chạy vào vùng cam')}
 else if(st==='wait')reset('Kéo lên sớm quá, cá chưa cắn!');
 else if(st==='bite')startFight();
 else if(st==='fight')hit();
 else if(st==='show'&&tm>.8)reset();
}
function up(){if(st==='charge')cast()}
function cast(){
 const zone=power>.68&&power<.86,w=sc.where(),f=fwd(),d=8+power*22;
 luck=(S.bait-1)*1.2+(zone?2.5:0);
 from.copy(sc.tip());to.set(w.x+f.x*d+(Math.random()-.5)*3,0,w.z+f.z*d+(Math.random()-.5)*3);
 st='cast';tm=0;UI.show('power',false);UI.msg(zone?'Trúng vùng cam! May mắn tăng mạnh':'Quăng cần!');
 sc.bob.visible=true;
}
function startFight(){
 const w=sc.where(),f=fwd();dock.set(w.x+f.x*2.5,.2,w.z+f.z*2.5);
 st='fight';tm=0;hp=cur.hp;dist=.3;warn=stun=frz=0;nextBoss=5;
 sc.setFish(cur);sc.fish.visible=true;UI.show('fight',true);UI.show('skills',true);
 UI.msg(cur.i>=4?'BOSS! Bấm liên tục, nín tay khi có cảnh báo':'Bấm liên tục để đánh cá!');
}
function caught(){
 st='show';tm=0;sc.bob.visible=false;UI.show('fight',false);UI.show('skills',false);
 const xp=Math.round(5+Math.sqrt(cur.kg)*(1+cur.i*.5)),oldLv=S.lv;
 S.bagN++;S.bagV+=cur.price;S.best=Math.max(S.best,cur.kg);const up=UI.addXp(xp);
 const w=sc.where(),f=fwd();sc.fish.position.set(w.x+f.x*3,w.y+3.2,w.z+f.z*3);sc.fish.rotation.set(0,0,0);
 sc.burst(cur.t,sc.fish.position);UI.card(cur,hex(cur.t),xp);
 const isl=ISL.findIndex(I=>I.lv>oldLv&&I.lv<=S.lv);
 UI.msg(up?`LÊN CẤP ${S.lv}!`+(isl>=0?` Mở khóa ${ISL[isl].n}`:''):cur.i>=4?'CÁ KHỦNG!':'Bắt được rồi!');
}

function movePlayer(dt){
 let tf=pl.yaw,k=0;const m=Math.hypot(mv.x,mv.y);
 if(m>.12&&st!=='charge'&&st!=='cast'&&st!=='fight'){
  const f=fwd(),r={x:Math.cos(pl.yaw),z:Math.sin(pl.yaw)};k=Math.min(1,m);
  const dx=(f.x*-mv.y+r.x*mv.x)/m,dz=(f.z*-mv.y+r.z*mv.x)/m;
  pl.x+=dx*2.8*k*dt;pl.z+=dz*2.8*k*dt;tf=Math.atan2(dx,-dz);
  const ox=pl.x-IC.x,oz=pl.z-IC.z,o=Math.hypot(ox,oz);if(o>6.6){pl.x=IC.x+ox/o*6.6;pl.z=IC.z+oz/o*6.6}
 }
 pl.walk+=(k-pl.walk)*Math.min(1,dt*10);
 const d=Math.atan2(Math.sin(tf-pl.face),Math.cos(tf-pl.face));pl.face+=d*Math.min(1,dt*10);
 pl.yaw+=mv.rot*1.8*dt;
}

function update(dt){
 tm+=dt;movePlayer(dt);for(let i=0;i<3;i++)cd[i]=Math.max(0,cd[i]-dt);
 if(st!=='charge'&&st!=='cast')pl.pose*=Math.max(0,1-dt*6);
 if(st==='charge'){power+=dir*1.3*dt;if(power>=1){power=1;dir=-1}if(power<=0){power=0;dir=1}UI.setPower(power);pl.pose=power*.8}
 else if(st==='cast'){const k=Math.min(tm/.8,1);pl.pose=.8-1.2*k;from.copy(sc.tip());bp.lerpVectors(from,to,k);bp.y+=Math.sin(k*Math.PI)*5;
  if(k>=1){st='wait';tm=0;waitT=1.5+Math.random()*3.5;UI.msg('Đợi cá cắn...')}}
 else if(st==='wait'){bp.y=wave(bp.x,bp.z,t)+.1;
  if(tm>=waitT){st='bite';tm=0;cur=roll(luck,S.isl);UI.msg('CÁ CẮN! BẤM NGAY!','warn')}}
 else if(st==='bite'){bp.y=wave(bp.x,bp.z,t)-.3+Math.sin(t*35)*.08;if(tm>1.3)reset('Cá thoát mất rồi!')}
 else if(st==='fight'){
  stun-=dt;frz-=dt;
  if(cur.i>=4){nextBoss-=dt;
   if(nextBoss<=0&&warn<=0){warn=1.2;nextBoss=5+Math.random()*3;UI.msg('BOSS SẮP RA ĐÒN! ĐỪNG BẤM!','warn')}
   if(warn>0){warn-=dt;if(warn<=0)UI.msg('Bấm liên tục!')}}
  if(frz<=0)dist+=(.05+.1*cur.t.p)/(1+.15*(S.rod-1))*dt;
  UI.setBars(hp/cur.hp,dist);UI.skills(cd,UNL);
  const k=clamp(1-dist,0,1);
  bp.lerpVectors(to,dock,1-k*.9);bp.y=wave(bp.x,bp.z,t)+.1;
  sc.fish.position.set(bp.x+Math.cos(t*1.6)*1.8,-.9,bp.z+Math.sin(t*1.6)*1.8);sc.fish.rotation.y=-t*1.6;
  if(dist>=1)reset('Đứt dây! Dùng kỹ năng Z để kéo cá lại gần');
  else if(hp<=0)caught();
 }
 else if(st==='show'){sc.fish.rotation.y+=dt*1.5;if(tm>3)reset()}
}

let last=performance.now();
function loop(now){const dt=Math.min(.05,(now-last)/1000);last=now;t+=dt;
 if(playing)update(dt);sc.render(t,dt);requestAnimationFrame(loop)}

function goIsland(i){S.isl=i;UI.save();sc.setIsland(i);pl.x=IC.x;pl.z=IC.z-2;UI.hud();reset('Đến '+ISL[i].n)}
UI.hooks.island=goIsland;
UI.initUI();sc.setIsland(S.isl);pl.x=IC.x;pl.z=IC.z-2;
bindInput({down,up,enabled:()=>playing&&!UI.shopOpen(),
 look:(dx,dy)=>{pl.yaw+=dx*.006;pl.pitch=clamp(pl.pitch+dy*.004,.05,.8)},
 canLook:()=>st!=='fight',cancel:()=>{if(st==='charge')reset()}});
addEventListener('keydown',e=>{const k='KeyZ KeyX KeyC'.split(' ').indexOf(e.code);if(k>=0&&!e.repeat)skill(k)});
document.querySelectorAll('#skills button').forEach((b,k)=>b.onclick=()=>skill(k));
const begin=()=>{document.getElementById('start').classList.add('hide');UI.show('hud',true);UI.show('joy',true);playing=true;reset()};
document.getElementById('goFull').onclick=async()=>{await UI.toggleFull();begin()};
document.getElementById('goPlay').onclick=begin;
requestAnimationFrame(loop);
