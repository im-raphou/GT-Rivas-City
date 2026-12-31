/* Shared hips on 23 recognizable pareados. Render the original two outlines,
   with continuous roof planes across the mapped median wall and no overhang. */
const pareadosSurAudit=[];
const pareadosPalette={
 graphite:{wall:0xbaad9c,roof:[0x9b9180,0x8e8477,0xa39b8d,0x8f8577]},
 sand:{wall:0xc2b19a,roof:[0xb2a38e,0x9d8c75,0xa69985,0xa1927f]},
 warmgray:{wall:0xbba690,roof:[0xa09481,0x948778,0xa79983,0x9a8b7b]},
 terracotta:{wall:0xc2a285,roof:[0xba7953,0xa36348,0xb36f47,0xad7554]},
 oesteGrafito:{wall:0xb8b5aa,roof:[0x63696e,0x73797d,0x555d64,0x687078]}
};
function pareadoRoofProfile(id,q,overrideSource=null,overrideY=null){
 const source=overrideSource||pareadosSurData[id];if(!source)return null;
 const [family,tone,[u,v],[l,r,t,b],eave,rise,end,levels,ids]=source;
 const centerS=(l+r)*.5,centerT=(t+b)*.5;
 const base=heightAt(centerS*u-centerT*v,centerS*v+centerT*u),y=overrideY??(base+eave);
 const planes=p=>{
  const [x,z]=p,s=x*u+z*v,h=-x*v+z*u;
  return [(h-t)*2/(b-t),(b-h)*2/(b-t),(s-l)/end,(r-s)/end];
 };
 const h=p=>y+rise*clampN(Math.min(...planes(p)),0,1);
 function clip(poly,i,j){
  if(!poly.length)return poly;
  const F=p=>{const s=planes(p);return s[j]-s[i];};
  const out=[];let a=poly.at(-1),d=F(a);
  for(const p of poly){
   const f=F(p);
   if((d>=0)!==(f>=0)){
    const k=d/(d-f);out.push([a[0]+k*(p[0]-a[0]),a[1]+k*(p[1]-a[1])]);
   }
   if(f>=0)out.push(p);a=p;d=f;
  }
  return out;
 }
 function cuts(A,B){
  const a=planes(A),b=planes(B),times=[0,1];
  for(let i=0;i<4;i++)for(let j=i+1;j<4;j++){
   const k=a[i]-a[j],d=b[i]-b[j];if(k*d>=0)continue;
   const t=k/(k-d);if(t>.0001&&t<.9999)times.push(t);
  }
  times.sort((a,b)=>a-b);
  return times.filter((t,i)=>!i||t-times[i-1]>.0001);
 }
 const {roof:colors,wall}=pareadosPalette[tone],faces=[];
 function render(out){
  const basis=T.ShapeUtils.triangulateShape(q.map(p=>new T.Vector2(...p)),[]);
  for(let k=0;k<4;k++){
   const c=new T.Color(colors[k]);
   for(const ix of basis){
    let part=ix.map(i=>q[i]);
    for(let i=0;i<4;i++)if(i!==k)part=clip(part,k,i);
    for(let j=1;j<part.length-1;j++){
     const [a,b,d]=[part[0],part[j],part[j+1]];
     const A=(b[0]-a[0])*(d[1]-a[1])-(b[1]-a[1])*(d[0]-a[0]);if(Math.abs(A)<1e-8)continue;
     const Y=[h(a),h(b),h(d)];
     const q=A>0?[[a,Y[0]],[d,Y[2]],[b,Y[1]]]:[[a,Y[0]],[b,Y[1]],[d,Y[2]]];
     for(const [[x,z],y] of q)out.push(x,y,z,c.r,c.g,c.b);
     faces.push({x:(a[0]+b[0]+d[0])/3,z:(a[1]+b[1]+d[1])/3,y:(Y[0]+Y[1]+Y[2])/3,area:Math.abs(A)*.5,plane:k});
    }
   }
  }
 }
 return {id,q,family,tone,y,rise,levels,ids,h,axis:[u,v],wall,cuts,render,faces};
}
