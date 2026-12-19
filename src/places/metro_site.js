const metroExterior=(()=>{
 const b=D.b.find(b=>b[2]==='metro');if(!b)return null;
 const [q]=b,[cx,cz]=[-9.49,-1312.93],base=heightAt(cx,cz)+.10, radius=16.2;
 const normal=new T.Vector2(-.961,-.276), westTheta=Math.atan2(normal.y,normal.x);
 const colors={brick:0xbc8364,brickDark:0xab735e,glass:0x54666b,glassLight:0x657983,metal:0xaeb6b8,canopy:0xe5e5dd,soffit:0x687275};
 const s=(a,b,t)=>a+(b-a)*t;
 function point(angle,r,y){return [cx+Math.cos(angle)*r,y,cz+Math.sin(angle)*r];}
 function surf(hex,arr){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(arr,3));g.computeVertexNormals();const obj=new T.Mesh(g,mat(hex));obj.castShadow=true;obj.receiveShadow=true;scene.add(obj);return obj;}
 function ring(y0,y1,r,c0,c1=c0,entry=false){
  const aa=[],bb=[],N=84;for(let i=0;i<N;i++){
   const a=westTheta+(i-N/2)*Math.PI*2/N,b=westTheta+(i+1-N/2)*Math.PI*2/N;
   const core=(aa0)=>Math.abs(Math.atan2(Math.sin(aa0-westTheta),Math.cos(aa0-westTheta)))<.34;
   const part=(entry&&core((a+b)*.5)?bb:(i%4===0&&c1!==c0?bb:aa));
   const A=point(a,r,y0),B=point(b,r,y0),C=point(b,r,y1),J=point(a,r,y1);
   part.push(...A,...C,...B,...A,...J,...C);
  }
  if(aa.length)surf(c0,aa);if(bb.length)surf(entry?colors.glass:c1,bb);
 }
 const [l,r]=[Math.min(...q.map(a=>a[0])),Math.max(...q.map(a=>a[0]))],t=Math.min(...q.map(a=>a[1])),bZ=Math.max(...q.map(a=>a[1]));
 blocks.push({q,l,r,t,b:bZ,kind:'metro'});
 ring(base-.33,base+3.22,radius,colors.brick,colors.brickDark,true);
 ring(base+3.22,base+4.30,radius-.16,colors.glass,colors.glassLight);
 ring(base+3.10,base+3.26,radius+.07,colors.metal);
 for(let i=0;i<42;i++){
  const a=westTheta+i*Math.PI*2/42,[x,y,z]=point(a,radius-.08,base+3.76);
  recordBox(colors.metal,x,y,z,.076,1.08,.087,-a+Math.PI*.5);
 }
 const profile=[[0,base+4.23],[14.5,base+4.18],[16.4,base+4.28],[18.06,base+4.72],[17.71,base+4.97],[15.4,base+5.25],[9.2,base+5.63],[3.00,base+5.80],[0,base+5.84]].map(([r,y])=>new T.Vector2(r,y-base));
 const geom=new T.LatheGeometry(profile,84), dome=new T.Mesh(geom,mat(colors.canopy));dome.position.set(cx,base,cz);dome.castShadow=true;dome.receiveShadow=true;scene.add(dome);
 ring(base+4.61,base+4.74,17.92,colors.soffit);
 const tang=[normal.y,-normal.x],front=[cx+normal.x*radius,cz+normal.y*radius];
 const entrance={a:[front[0]-tang[0]*5.85,front[1]-tang[1]*5.85],b:[front[0]+tang[0]*5.85,front[1]+tang[1]*5.85],dx:tang[0],dz:tang[1],nx:normal.x,nz:normal.y,L:11.7};
 const u=entrance.L*.5;
 edgeBox(0x59636a,entrance,u,base+1.52,.045,10.05,3.02,.16);
 edgeBox(0x3e555d,entrance,u,base+1.40,.15,9.74,2.79,.084);
 for(let i=0;i<8;i++)edgeBox(colors.metal,entrance,u+(i/7-.5)*9.78,base+1.48,.21,.091,2.95,.095);
 edgeBox(colors.metal,entrance,u,base+1.48,.24,9.75,.046,.09);
 for(const a of [-1.22,-.95,.95,1.22])edgeBox(0xd8dcd5,entrance,u+a,base+1.17,.23,.082,.039,.127);
 edgeBox(0x1e3d6c,entrance,u,base+2.99,.23,7.23,.54,.10);
 sign('Rivas Urbanizaciones',entrance,u,base+3.00,.288,6.91,.54,'#f9f7ed');
 const M=document.createElement('canvas');M.width=M.height=256;
 const g=M.getContext('2d');g.fillStyle='#be2536';g.beginPath();g.moveTo(128,18);g.lineTo(239,128);g.lineTo(128,239);g.lineTo(17,128);g.closePath();g.fill();g.strokeStyle='#f8efd9';g.lineWidth=7;g.stroke();
 g.fillStyle='#26457d';g.fillRect(44,100,168,56);g.fillStyle='#fffef4';g.font='800 44px system-ui';g.textAlign='center';g.fillText('Metro',128,143);
 mural(M,entrance,u,base+4.14,.28,1.63,1.63);
 const [sx,sz]=[-35.8,-1318.2],sy=heightAt(sx,sz);
 recordBox(0x647778,sx,sy+2.46,sz,2.05,.16,4.35,-.28);
 for(const a of [-1.7,1.7])recordBox(0x667979,sx-.36,sy+1.26,sz+a,.10,2.47,.10,-.28);
 recordBox(0x929f98,sx-.34,sy+1.14,sz,.06,2.15,3.50,-.28);
 recordBox(0x526260,sx+.05,sy+.52,sz,.41,.105,2.52,-.28);
 return {x:cx,z:cz,loc:[-37,-1313.4],front:[...front],width:radius*2};
})();
