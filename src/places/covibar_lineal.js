/* Four-level Covibar bars: eligibility is cartographic, not a survey of openings. */
const covibarLineal=(()=>{
 const pilot=new Set(('666041760 666043956 666046428 666046429 666198014 666198857 666198866 666198886 666201937 666201938 666201939 666201940 666201941 666202369 666202376 666204371 666204373 666204374 666204375 666204376 666205253 666205254 666205255 666205921 666205934 666205935 669296953 669296954 669296955 669296956 669296957 669298540 669298542 669298546').split(' '));
 const area=q=>Math.abs(q.reduce((sum,[x,z],i)=>{
  const [u,v]=q[(i+1)%q.length];return sum+x*v-z*u;
 },0))*.5;
 const ids=new Map(),excluded=[];
 const group=[0xb17a63,0xad755d,0xb47d65,0xa9735d,0xbc866b];
 const personalHues=[0xbe8a6c,0xaf7963,0xb68468];
 for(const [q,height,kind,id,profile,floors] of D.b){
  if(!pilot.has(id))continue;
  const L=Math.max(...q.map((p,i)=>projected(p,q[(i+1)%q.length]))),a=area(q);
  const x=q.reduce((s,p)=>s+p[0],0)/q.length,z=q.reduce((s,p)=>s+p[1],0)/q.length;
  const record={id,a:+a.toFixed(2),L:+L.toFixed(2),x,z,height,floors,corners:q.length};
  // Keep the 0/3-level annexes, short end pieces and irregular wings as they are.
  if(profile!=='apartments'||kind||floors!==4||height!==12.9||a<350||a>385||L<33||L>35.6
    ||(D.coreFacade?.[id]?.[0]||4)!==4||D.roofTiers?.[id]){excluded.push(record);continue;}
  const palette=x<0||z>-458?personalHues:group;
  ids.set(id,{...record,color:palette[Number(id.slice(-3))%palette.length],sills:0});
 }
 return {ids,excluded};
})();
