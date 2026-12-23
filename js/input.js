export const mv={x:0,y:0,rot:0};
// Nút #act hoặc phím Space = down/up. Kéo vùng trống = xoay camera. Joystick + WASD = di chuyển
export function bindInput({down,up,enabled,look}){
 let held=false,drag=null,jx=0,jy=0,jid=null;const k={};
 const D=()=>{if(!held&&enabled()){held=true;down()}},U=()=>{if(held){held=false;up()}};
 const upd=()=>{mv.x=jx||((k.r||0)-(k.l||0));mv.y=jy||((k.d||0)-(k.u||0));mv.rot=(k.e||0)-(k.q||0)};
 const act=document.getElementById('act');
 act.addEventListener('pointerdown',e=>{e.preventDefault();try{act.setPointerCapture(e.pointerId)}catch(_){}D()});
 act.addEventListener('pointerup',U);act.addEventListener('pointercancel',U);
 addEventListener('pointerdown',e=>{if(e.target.closest('.ui'))return;drag={id:e.pointerId,x:e.clientX,y:e.clientY}});
 addEventListener('pointermove',e=>{if(drag&&e.pointerId===drag.id&&enabled()){look(e.clientX-drag.x,e.clientY-drag.y);drag.x=e.clientX;drag.y=e.clientY}});
 const de=e=>{if(drag&&e.pointerId===drag.id)drag=null};
 addEventListener('pointerup',de);addEventListener('pointercancel',de);
 addEventListener('blur',()=>{U();for(const a in k)k[a]=0;upd()});
 const key=e=>{if(e.target.tagName==='INPUT')return;
  const on=e.type==='keydown',v=on?1:0,c=e.code;
  if(c==='Space'){e.preventDefault();if(!e.repeat)on?D():U();return}
  if(c==='KeyW')k.u=v;else if(c==='KeyS')k.d=v;else if(c==='KeyA')k.l=v;else if(c==='KeyD')k.r=v;
  else if(c==='ArrowLeft')k.q=v;else if(c==='ArrowRight')k.e=v;else return;upd()};
 addEventListener('keydown',key);addEventListener('keyup',key);
 const joy=document.getElementById('joy'),knob=joy.firstElementChild;
 const jm=e=>{const r=joy.getBoundingClientRect(),R=r.width/2;
  let dx=e.clientX-r.left-R,dy=e.clientY-r.top-R;const m=Math.hypot(dx,dy);if(m>R){dx*=R/m;dy*=R/m}
  jx=dx/R;jy=dy/R;knob.style.transform=`translate(${dx}px,${dy}px)`;upd()};
 joy.addEventListener('pointerdown',e=>{jid=e.pointerId;joy.setPointerCapture(jid);jm(e)});
 joy.addEventListener('pointermove',e=>{if(e.pointerId===jid)jm(e)});
 const je=e=>{if(e.pointerId===jid){jid=null;jx=jy=0;knob.style.transform='';upd()}};
 joy.addEventListener('pointerup',je);joy.addEventListener('pointercancel',je);
}
