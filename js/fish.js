// n=tên hạng, c=màu (-1 = cầu vồng), w=độ phổ biến, k=cân nặng, m=giá/kg, p=sức chạy, s=kích thước
export const TIERS=[
 {n:'Thường',c:0xaab4bf,w:50,k:[1,8],m:2,p:.3,s:.5},
 {n:'Hiếm',c:0x4cd964,w:28,k:[8,60],m:3,p:.45,s:.7},
 {n:'Quý',c:0x3aa0ff,w:14,k:[60,400],m:5,p:.6,s:1},
 {n:'Sử thi',c:0xb050ff,w:6,k:[400,2000],m:8,p:.75,s:1.5},
 {n:'Huyền thoại',c:0xff9a1f,w:2,k:[2000,8000],m:12,p:.9,s:2.2},
 {n:'Vạn cân',c:-1,w:.5,k:[10000,15000],m:20,p:1.05,s:3.2}];
export const HP=[8,16,32,60,110,260]; // máu cá theo hạng
// lv=level mở đảo, max=hạng cá cao nhất xuất hiện, trees=số cây dừa
export const ISL=[
 {n:'Đảo Khởi Đầu',lv:1,sand:0xe8d28f,grass:0x58a55c,water:0x1d6fa5,fog:0xffb98a,trees:4,max:2},
 {n:'Đảo San Hô',lv:5,sand:0xf2e2b6,grass:0x3fbf8f,water:0x16a5b0,fog:0xbfeee0,trees:6,max:3},
 {n:'Đảo Hang Động',lv:10,sand:0x9a8a7a,grass:0x4a6a52,water:0x15506e,fog:0x8aa0b8,trees:3,max:4},
 {n:'Đảo Cảng Cũ',lv:15,sand:0xb08d6a,grass:0x6d8a3a,water:0x2a4a8a,fog:0xe0a080,trees:5,max:5},
 {n:'Hồ Trung Tâm',lv:20,sand:0xdcd0ff,grass:0xb06ad8,water:0x4a2a9a,fog:0xd0a0ff,trees:8,max:5}];
const NAMES=[['Cá rô','Cá chép','Cá nục','Cá mòi'],['Cá thu','Cá hồng','Cá bớp'],
 ['Cá ngừ đại dương','Cá mú khổng lồ'],['Cá mập trắng','Cá kiếm'],
 ['Cá đuối quỷ','Thủy quái Kraken'],['Hải long Leviathan','Cá voi hoàng kim']];
export const hex=t=>t.c<0?'#ff4fd8':'#'+t.c.toString(16).padStart(6,'0');
export function roll(luck,isl){
 const mx=ISL[isl].max;
 const w=TIERS.map((t,i)=>i>mx?0:t.w*(i<2?1/(1+luck*.25):1+luck*i*.3)*(1+isl*.15*i));
 let r=Math.random()*w.reduce((a,b)=>a+b),i=0;
 while(i<w.length-1&&r>w[i]){r-=w[i];i++}
 const t=TIERS[i],kg=Math.round(t.k[0]+Math.random()*(t.k[1]-t.k[0]));
 return{i,t,kg,hp:HP[i],name:NAMES[i][Math.random()*NAMES[i].length|0],price:Math.round(kg*t.m)};
}
