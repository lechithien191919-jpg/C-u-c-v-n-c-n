const $=id=>document.getElementById(id);
const KEY='cavancan_v1';
let d={};try{d=JSON.parse(localStorage.getItem(KEY))||{}}catch(e){}
export const S=Object.assign({money:0,rod:1,bait:1,bagN:0,bagV:0,best:0},d);
export const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const f=n=>Math.round(n).toLocaleString('vi-VN');
const rodC=()=>Math.round(120*2.3**(S.rod-1)),baitC=()=>Math.round(90*2.1**(S.bait-1));
let open=false;
export const shopOpen=()=>open;
export const msg=(t,c='')=>{const m=$('msg');m.textContent=t;m.className=c};
export const show=(id,on)=>$(id).classList.toggle('hide',!on);
export const setPower=p=>{$('power').lastElementChild.style.width=p*100+'%'};
export const setBars=(pr,te)=>{$('prog').style.width=pr*100+'%';
 const t=$('ten');t.style.width=te*100+'%';t.style.background=`hsl(${120-te*120},85%,52%)`};
export function card(r,color){
 const c=$('card');c.style.setProperty('--tier',color);c.classList.toggle('rainbow',r.i===5);
 c.innerHTML=`<h3>${r.name}</h3><p>Hạng ${r.t.n}</p><p>${f(r.kg)} kg · ${f(r.price)} xu</p>`;show('card',true)}
export function hud(){
 $('money').textContent='Xu '+f(S.money);$('bag').textContent='Giỏ '+S.bagN+' ('+f(S.bagV)+')';
 $('sellInfo').textContent=`Giỏ cá: ${S.bagN} con, trị giá ${f(S.bagV)} xu`;$('sell').disabled=!S.bagN;
 $('rodInfo').textContent=`Cần câu cấp ${S.rod}/10: cuộn nhanh hơn, dây chịu lực tốt hơn`;
 $('upRod').textContent=S.rod>=10?'Đã tối đa':`Nâng cần: ${f(rodC())} xu`;$('upRod').disabled=S.rod>=10||S.money<rodC();
 $('baitInfo').textContent=`Mồi câu cấp ${S.bait}/8: dễ ra cá hiếm hơn`;
 $('upBait').textContent=S.bait>=8?'Đã tối đa':`Nâng mồi: ${f(baitC())} xu`;$('upBait').disabled=S.bait>=8||S.money<baitC();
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
 $('fsBtn').onclick=toggleFull;hud();
}
