// Các hạng cá: n=tên hạng, c=màu (-1 = cầu vồng), w=độ phổ biến, k=cân nặng, m=giá/kg, p=sức giật, s=kích thước
export const TIERS=[
 {n:'Thường',c:0xaab4bf,w:50,k:[1,8],m:2,p:.3,s:.5},
 {n:'Hiếm',c:0x4cd964,w:28,k:[8,60],m:3,p:.45,s:.7},
 {n:'Quý',c:0x3aa0ff,w:14,k:[60,400],m:5,p:.6,s:1},
 {n:'Sử thi',c:0xb050ff,w:6,k:[400,2000],m:8,p:.75,s:1.5},
 {n:'Huyền thoại',c:0xff9a1f,w:2,k:[2000,8000],m:12,p:.9,s:2.2},
 {n:'Vạn cân',c:-1,w:.5,k:[10000,15000],m:20,p:1.05,s:3.2}];
const NAMES=[['Cá rô','Cá chép','Cá nục','Cá mòi'],['Cá thu','Cá hồng','Cá bớp'],
 ['Cá ngừ đại dương','Cá mú khổng lồ'],['Cá mập trắng','Cá kiếm'],
 ['Cá đuối quỷ','Thủy quái Kraken'],['Hải long Leviathan','Cá voi hoàng kim']];
export const hex=t=>t.c<0?'#ff4fd8':'#'+t.c.toString(16).padStart(6,'0');
export function roll(luck){
 const w=TIERS.map((t,i)=>t.w*(i<2?1/(1+luck*.25):1+luck*i*.3));
 let r=Math.random()*w.reduce((a,b)=>a+b),i=0;
 while(i<w.length-1&&r>w[i]){r-=w[i];i++}
 const t=TIERS[i],kg=Math.round(t.k[0]+Math.random()*(t.k[1]-t.k[0]));
 return{i,t,kg,name:NAMES[i][Math.random()*NAMES[i].length|0],price:Math.round(kg*t.m)};
}
