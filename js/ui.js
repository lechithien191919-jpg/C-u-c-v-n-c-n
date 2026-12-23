import {ISL} from './fish.js';
const $=id=>document.getElementById(id);
const KEY='cavancan_v1';
let d={};try{d=JSON.parse(localStorage.getItem(KEY))||{}}catch(e){}
export const S=Object.assign({money:0,rod:1,bait:1,bagN:0,bagV:0,best:0,xp:0,lv:1,isl:0},d);
export const hooks={};
export const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const f=n=>Math.round(n).toLocaleString('vi-VN');
const rodC=()=>Math.round(120*2.3**(S.rod-1)),baitC=()=>Math.round(90*2.1**(S.bait-1));
export const need=l=>Math.round(40*l**1.7);
let open=false;
export const shopOpen=()=>open;
export const msg=(t,c='')=>{const m=$('msg');m.textContent=t;m.className=c};
export const show=(id,on)=>$(id).classList.toggle('hide',!on);
export const setPower=p=>{$('power').lastElementChild.style.width=p*100+'%'};
export const setBars=(hp,dist)=>{$('prog').style.width=Math.max(0,hp)*100+'%';
 const t=$('ten');t.style.width=Math.min(1,dist)*100+'%';t.style.background=`hsl(${120-Math.min(1,dist)*120},85%,52%)`};
export function skills(cd,UNL){document.querySelectorAll('#skills button').forEach((b,k)=>{
 const lock=S.lv<UNL[k];b.disabled=lock||cd[k]>0;b.textContent=lock?'Lv'+UNL[k]:cd[k]>0?Math.ceil(cd[k]):'ZXCV'[k]})}
export function addXp(n){S.xp+=n;let up=false;
 while(S.lv<30&&S.xp>=need(S.lv)){S.xp-=need(S.lv);S.lv++;up=true}save();hud();return up}
export function card(r,color,xp){
 const c=$('card');c.style.setProperty('--tier',color);c.classList.toggle('rainbow',r.i===5);
 c.innerHTML=`<h3>${r.name}</h3><p>Hạng ${r.t.n}</p><p>${f(r.kg)} kg · ${f(r.price)} xu · +${xp} XP</p>`;show('card',true)}
export function hud(){
 $('money').textContent='Xu '+f(S.money);$('bag').textContent='Giỏ '+S.bagN+' ('+f(S.bagV)+')';
 $('lv').textContent=`Lv ${S.lv} · ${S.xp}/${need(S.lv)} XP`;
 $('sellInfo').textContent=`Giỏ cá: ${S.bagN} con, trị giá ${f(S.bagV)} xu`;$('sell').disabled=!S.bagN;
 $('rodInfo').textContent=`Cần câu cấp ${S.rod}/10: đánh mạnh hơn, cá khó chạy hơn`;
 $('upRod').textContent=S.rod>=10?'Đã tối đa':`Nâng cần: ${f(rodC())} xu`;$('upRod').disabled=S.rod>=10||S.money<rodC();
 $('baitInfo').textContent=`Mồi câu cấp ${S.bait}/8: dễ ra cá hiếm hơn`;
 $('upBait').textContent=S.bait>=8?'Đã tối đa':`Nâng mồi: ${f(baitC())} xu`;$('upBait').disabled=S.bait>=8||S.money<baitC();
 const box=$('isl');box.innerHTML='';
 ISL.forEach((I,i)=>{const b=document.createElement('button');
  b.textContent=`${I.n} (Lv ${I.lv})`+(i===S.isl?' ✓':'');b.disabled=S.lv<I.lv||i===S.isl;
  b.onclick=()=>{open=false;show('shop',false);hooks.island(i)};box.appendChild(b)});
}
export async function toggleFull(){
 const d=document.documentElement;
 try{if(document.fullscreenElement||document.webkitFullscreenElement)await(document.exitFullscreen||document.webkitExitFullscreen).call(document);
 else{const r=d.requestFullscreen||d.webkitRequestFullscreen;if(r)await r.call(d)}}catch(e){}
}
export function initUI(){
 $('shopBtn').onclick=()=>{open=true;hud();show('shop',true)};
 $('closeShop').onclick=()=>{open=false;show('shop',false)};
 $('sell').onclick=()=>{S.money+=S.bagV;S.bagN=0;S.bagV=0;save();hud()};
 $('upRod').onclick=()=>{if(S.money>=rodC()){S.money-=rodC();S.rod++;save();hud()}};
 $('upBait').onclick=()=>{if(S.money>=baitC()){S.money-=baitC();S.bait++;save();hud()}};
 $('exp').onclick=()=>{const c=btoa(unescape(encodeURIComponent(JSON.stringify(S))));
  try{navigator.clipboard.writeText(c)}catch(e){}prompt('Mã lưu (đã chép nếu trình duyệt cho phép):',c)};
 $('imp').onclick=()=>{const c=prompt('Dán mã lưu vào đây:');if(!c)return;
  try{Object.assign(S,JSON.parse(decodeURIComponent(escape(atob(c.trim())))));save();hud();hooks.island(S.isl)}
  catch(e){alert('Mã lưu không hợp lệ')}};
 $('fsBtn').onclick=toggleFull;hud();
}
