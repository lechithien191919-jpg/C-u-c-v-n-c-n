// Chạm/giữ chuột/phím Space đều quy về 2 hành động: down và up
export function bindInput(down,up,enabled){
 let held=false;
 const D=()=>{if(!held&&enabled()){held=true;down()}},U=()=>{if(held){held=false;up()}};
 addEventListener('pointerdown',e=>{if(!e.target.closest('.ui')){e.preventDefault();D()}});
 addEventListener('pointerup',U);addEventListener('pointercancel',U);addEventListener('blur',U);
 addEventListener('keydown',e=>{if(e.code==='Space'&&!e.repeat){e.preventDefault();D()}});
 addEventListener('keyup',e=>{if(e.code==='Space')U()});
}
