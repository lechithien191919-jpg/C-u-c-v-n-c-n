import {S,save,hud,show} from './ui.js';
export const adm={on:false,god:false,kill:false,cd:false};
const $=id=>document.getElementById(id);
const HASH='a8ffc1e8e5d57ab496cb12eed85007c5bd768c5a88593268250b020a4122d6c7'; // SHA-256 của mật khẩu
const sha=async s=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))]
 .map(b=>b.toString(16).padStart(2,'0')).join('');
const fill=()=>{$('adMoney').value=Math.round(S.money);$('adLv').value=S.lv;$('adRod').value=S.rod;$('adBait').value=S.bait};
const num=(id,a,b,d)=>{const v=parseInt($(id).value);return isNaN(v)?d:Math.max(a,Math.min(b,v))};
export function initAdmin(){
 $('adBtn').onclick=()=>{show('shop',false);show('admin',true);$('adPass').value='';show('adLogin',!adm.on);show('adMain',adm.on);if(adm.on)fill()};
 $('adClose').onclick=()=>{show('admin',false);show('shop',true);hud()};
 $('adGo').onclick=async()=>{
  if(!(window.crypto&&crypto.subtle)){alert('Cần mở game bằng HTTPS để dùng admin');return}
  if(await sha($('adPass').value)===HASH){adm.on=true;show('adLogin',false);show('adMain',true);fill()}
  else{alert('Sai mật khẩu');$('adPass').value=''}};
 $('adApply').onclick=()=>{
  S.money=num('adMoney',0,1e12,S.money);const lv=num('adLv',1,30,S.lv);
  if(lv!==S.lv){S.lv=lv;S.xp=0}
  S.rod=num('adRod',1,10,S.rod);S.bait=num('adBait',1,8,S.bait);save();hud();fill()};
 ['God','Kill','Cd'].forEach(k=>{$('ad'+k).onchange=e=>{adm[k.toLowerCase()]=e.target.checked}});
 $('adReset').onclick=()=>{if(confirm('Xoá toàn bộ tiến trình?')){try{localStorage.removeItem('cavancan_v1')}catch(e){}location.reload()}};
}
