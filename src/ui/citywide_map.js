/* Coarse municipality overview. Never spawn the player outside the terrain/road detail rectangle. */
const cityMap=(()=>{
 const d=CITYWIDE,btn=$('#citywide'),tiles=document.createElement('canvas');tiles.width=d.cols;tiles.height=d.rows;
 const g=tiles.getContext('2d'),im=g.createImageData(d.cols,d.rows),h=atob(d.h),mask=atob(d.mask);let pos=0,above=0;
 for(let j=0;j<d.rows;j++){
  let previous=above;
  for(let i=0;i<d.cols;i++){
   let f=0,k=0,v;do{v=h.charCodeAt(pos++);f|=(v&127)<<k;k+=7;}while(v&128);
   previous+=(f>>>1)^-(f&1);if(i===0)above=previous;
   const n=j*d.cols+i,px=n*4,t=Math.max(0,Math.min(1,(previous*.1-520)/179));
   if((mask.charCodeAt(n>>3)>>(n&7))&1)im.data.set([Math.round(35+104*t),Math.round(64+72*t),Math.round(53+41*t),255],px);
  }
 }
 g.putImageData(im,0,0);
 const [l,t,w,hgt]=[d.x0,d.z0,(d.cols-1)*d.step,(d.rows-1)*d.step],S=(size-48)/Math.max(w,hgt),cx=(size-S*w)/2,cy=(size-S*hgt)/2;
 const screen=(x,z)=>[cx+(x-l)*S,cy+(z-t)*S];
 const plot=g=>{
  g.fillStyle='#192823';g.fillRect(0,0,size,size);
  g.drawImage(tiles,cx-d.step*S*.5,cy-d.step*S*.5,d.cols*d.step*S,d.rows*d.step*S);
  for(const q of d.rings){
   g.beginPath();q.forEach(([x,z],i)=>{const a=screen(x,z);i?g.lineTo(...a):g.moveTo(...a);});g.closePath();g.strokeStyle='#c9d8bd';g.lineWidth=1.4;g.stroke();
  }
  const [a,b]=screen(left,top),[c,e]=screen(right,bottom);
  g.fillStyle='#eed89b22';g.fillRect(a,b,c-a,e-b);g.strokeStyle='#ffe0a3';g.lineWidth=3.1;g.strokeRect(a,b,c-a,e-b);
  g.fillStyle='#fbefda';g.font='800 16px system-ui';g.fillText('RIVAS / RELIEVE MUNICIPAL',14,20);
  g.font='800 11px system-ui';g.fillText('RECUADRO DORADO: ZONA JUGABLE',14,size-20);
  g.fillStyle='#adc4b0';g.fillText('IGN / OSM · MDT, MUESTRA DE 50 M',14,size-6);
  g.fillStyle='#fbefda';g.fillText('N ↑',size-32,21);
  const [x,z]=playerXZ(),[i,j]=screen(x,z);g.fillStyle='#ffcb6e';g.beginPath();g.arc(i,j,5.2,0,Math.PI*2);g.fill();
 };
 let active=false;
 const set=on=>{active=on;btn.setAttribute('aria-pressed',String(on));if(on){setMap(true);note.textContent='Pulsa la zona jugable para ir o marcar una ruta';}else refreshMapNote();};
 btn.addEventListener('click',()=>set(!active));
 function pick(px,pz){return [l+(px-cx)/S,t+(pz-cy)/S];}
 return {get active(){return active;},set,plot,pick};
})();
