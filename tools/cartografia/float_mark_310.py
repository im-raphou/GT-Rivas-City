from pathlib import Path
import sys
p=Path(sys.argv[1])/'src/game/covibar_entorno.js';s=p.read_text()
a=" function lay(kind,a,b,c,t,depth=0,known=null){";assert s.count(a)==1
insert="""
 let actualMarkGrid310=null;
 function markFloatSupported310(A,YA,B,YB,C,YC){
  if(!actualMarkGrid310){
   actualMarkGrid310=surveyGrid(4);
   for(const kind of ['courtBlue','courtGreen','courtYellow']){
    const v=verts[kind]||[];for(let i=0;i<v.length;i+=9){
     const u=[Math.fround(v[i]),Math.fround(v[i+1]),Math.fround(v[i+2])],w=[Math.fround(v[i+3]),Math.fround(v[i+4]),Math.fround(v[i+5])],t=[Math.fround(v[i+6]),Math.fround(v[i+7]),Math.fround(v[i+8])];
     actualMarkGrid310.add([Math.min(u[0],w[0],t[0]),Math.min(u[2],w[2],t[2]),Math.max(u[0],w[0],t[0]),Math.max(u[2],w[2],t[2])],[u,w,t]);
    }
   }
  }
  const a=[A[0],YA,A[1]],b=[B[0],YB,B[1]],c=[C[0],YC,C[1]],p=a.map((x,j)=>(x+b[j]+c[j])/3);
  const pts=[a,b,c,p,a.map((x,j)=>(x+b[j])*.5),b.map((x,j)=>(x+c[j])*.5),c.map((x,j)=>(x+a[j])*.5)];
  const ray=new T.Ray(new T.Vector3(),new T.Vector3(0,-1,0)),a3=new T.Vector3(),b3=new T.Vector3(),c3=new T.Vector3(),hit=new T.Vector3();
  return pts.every(([x,y,z])=>{let best=-Infinity;ray.origin.set(x,y+3,z);for(const q of actualMarkGrid310.at(x,z)){if(ray.intersectTriangle(a3.set(...q[0]),b3.set(...q[1]),c3.set(...q[2]),false,hit))best=Math.max(best,hit.y);}return Number.isFinite(best)&&y-best>.004&&y-best<.04;});
 }
"""
s=s.replace(a,insert+a)
a="const YA=Math.fround(ya),YB=Math.fround(yb),YC=Math.fround(yc);";assert s.count(a)==1
s=s.replace(a,a+"\n   if(courts310&&!markFloatSupported310(A,YA,B,YB,C,YC))return;")
p.write_text(s)
