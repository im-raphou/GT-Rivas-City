/* Indicative plain text exterior plaques for three exact public OSM business
   shell associations. Representative street-facing positions, not surveyed
   signage or logos. No door, access, collision or other geometry introduced. */
const commerceSigns313=(()=>{
 const records=[],meshes=[],rejected=[],by=new Map(EXPANSION.b.map(r=>[r[3],r])),blockQ=new Set(blocks.map(o=>o.q));
 for(const r of commerceSigns313Data){
  const b=by.get(r.id);if(!b||!blockQ.has(b[0])){rejected.push({id:r.id,why:'footprint'});continue;}
  const [q,h]=b,a=q[r.edge],v=q[(r.edge+1)%q.length],dx=v[0]-a[0],dz=v[1]-a[1],L=Math.hypot(dx,dz);
  if(L<r.width+1){rejected.push({id:r.id,why:'width'});continue;}
  const orient=Math.sign(q.reduce((s,[x,z],i)=>{const [u,w]=q[(i+1)%q.length];return s+x*w-z*u;},0))||1;
  const nx=dz/L*orient,nz=-dx/L*orient,rx=nz,rz=-nx,x=a[0]+dx*r.t,z=a[1]+dz*r.t,y=datumOf(q).cy+h*r.relativeHeight;
  const cx=x+.065*nx,cz=z+.065*nz,vtx=(u,v)=>[cx+rx*u,y+v,cz+rz*u];
  const vertices=[vtx(-r.width/2,-r.height/2),vtx(r.width/2,-r.height/2),vtx(r.width/2,r.height/2),vtx(-r.width/2,r.height/2)];
  const c=document.createElement('canvas');c.width=768;c.height=Math.round(768*r.height/r.width);const g=c.getContext('2d');g.fillStyle=r.bg;g.fillRect(0,0,c.width,c.height);g.fillStyle=r.fg;g.textAlign='center';g.textBaseline='middle';
  let font=Math.round(c.height*.64);while(font>22){g.font='800 '+font+'px Arial, sans-serif';if(g.measureText(r.name).width<c.width*.94)break;font--;}g.fillText(r.name,c.width/2,c.height/2,c.width*.94);
  const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;const mat=new T.MeshStandardMaterial({map:texture,roughness:.72,side:T.FrontSide});
  const p=[],uv=[],coords=[[0,0],[1,0],[1,1],[0,1]];
  for(const i of [0,1,2,0,2,3]){p.push(...vertices[i]);uv.push(...coords[i]);}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals();geo.computeBoundingSphere();
  const mesh=new T.Mesh(geo,mat);mesh.name='Comercio313 · '+r.id;mesh.receiveShadow=true;scene.add(mesh);meshes.push(mesh);records.push({...r,x:cx,z:cz,y,nx,nz,rx,rz,vertices});
 }
 return {records,meshes,rejected};
})();
