// Âm thanh tạo bằng Web Audio, không cần file
let ctx,master,muted=false,amb=null;
export const isMuted=()=>muted;
function ac(){
 if(!ctx){try{ctx=new(window.AudioContext||window.webkitAudioContext)();master=ctx.createGain();
  master.gain.value=muted?0:.6;master.connect(ctx.destination)}catch(e){return null}}
 if(ctx.state==='suspended')ctx.resume();return ctx}
function tone(f,d,type='sine',v=.25,f2=0,delay=0){
 if(muted||!ac())return;const t=ctx.currentTime+delay,o=ctx.createOscillator(),g=ctx.createGain();
 o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);
 g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);
 o.connect(g);g.connect(master);o.start(t);o.stop(t+d+.02)}
function noise(d,v=.3,f0=800,f1=200,type='lowpass',delay=0){
 if(muted||!ac())return;const t=ctx.currentTime+delay,n=Math.floor(ctx.sampleRate*d),
  b=ctx.createBuffer(1,n,ctx.sampleRate),a=b.getChannelData(0);
 for(let i=0;i<n;i++)a[i]=Math.random()*2-1;
 const s=ctx.createBufferSource();s.buffer=b;const fl=ctx.createBiquadFilter();fl.type=type;
 fl.frequency.setValueAtTime(f0,t);fl.frequency.exponentialRampToValueAtTime(f1,t+d);
 const g=ctx.createGain();g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);
 s.connect(fl);fl.connect(g);g.connect(master);s.start(t)}
const arp=(fs,type='triangle',v=.22,step=.1)=>fs.forEach((f,i)=>tone(f,.28,type,v,0,i*step));
export const sfx={
 click:()=>tone(700,.06,'square',.1),
 charge:p=>tone(220+p*700,.09,'triangle',.08),
 cast:()=>noise(.5,.3,400,3500,'bandpass'),
 splash:()=>{noise(.5,.4,3000,300);tone(200,.25,'sine',.25,60)},
 bite:()=>{tone(880,.12,'square',.2);tone(1175,.2,'square',.2,0,.14)},
 hit:()=>tone(260+Math.random()*90,.07,'square',.1,110),
 skill:()=>tone(350,.35,'sawtooth',.18,1300),
 warn:()=>{tone(300,.15,'sawtooth',.22);tone(300,.15,'sawtooth',.22,0,.22)},
 stun:()=>tone(130,.45,'square',.28,45),
 snap:()=>{noise(.25,.4,3500,500,'highpass');tone(160,.35,'sawtooth',.2,40)},
 catch:()=>arp([523,659,784,1047]),
 big:()=>{arp([392,523,659,784,1047,1319],'sawtooth',.16,.11);noise(.8,.2,5000,500)},
 level:()=>arp([659,784,988,1319,1568],'square',.14,.09)
};
export function startAmbient(){ // tiếng sóng biển nền
 if(amb||!ac())return;const n=ctx.sampleRate*2,b=ctx.createBuffer(1,n,ctx.sampleRate),a=b.getChannelData(0);
 let l=0;for(let i=0;i<n;i++){l=l*.98+(Math.random()*2-1)*.1;a[i]=l*4}
 const s=ctx.createBufferSource();s.buffer=b;s.loop=true;
 const f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.value=700;
 amb=ctx.createGain();amb.gain.value=.25;
 const lfo=ctx.createOscillator(),lg=ctx.createGain();lfo.frequency.value=.12;lg.gain.value=.1;
 lfo.connect(lg);lg.connect(amb.gain);s.connect(f);f.connect(amb);amb.connect(master);s.start();lfo.start()}
export function toggleMute(){muted=!muted;if(master)master.gain.value=muted?0:.6;return muted}
