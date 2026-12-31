/* Plain text, indicative signage for mapped business/building associations.
   No copied logos, real shopfront geometry or entrance/access inferred. */
const commerceSigns211=(()=>{
 const data=commerceSigns211Data,rows=new Map([...D.b,...EXPANSION.b].map(r=>[r[3],r])),blockQ=new Set(blocks.map(b=>b.q));
 const records=[],rejected=[],W=2048,H=1024,iw=256,ih=96,cols=8,atlas=document.createElement('canvas');
 atlas.width=W;atlas.height=H;const ctx=atlas.getContext('2d');ctx.clearRect(0,0,W,H);
 const tex=new T.CanvasTexture(atlas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
 const mat=new T.MeshStandardMaterial({map:tex,roughness:.65,side:T.FrontSide});
 // New signs use a compact independent page. The original atlas dimensions,
 // texels, UVs and batches remain exactly as before.
 const originalPage658={W,H,cols,ctx,tex,mat},batches=new Map(),used=new Map();let extra658=null,extraIndex658=0;
 function extraPage658(){
  if(extra658)return extra658;
  const c=document.createElement('canvas'),cols=4,W=cols*iw,count=data.filter(r=>r.new658===true).length;
  const H=2**Math.ceil(Math.log2(Math.max(ih,Math.ceil(count/cols)*ih)));c.width=W;c.height=H;
  const ctx=c.getContext('2d');ctx.clearRect(0,0,W,H);const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
  const mat=new T.MeshStandardMaterial({map:tex,roughness:.65,side:T.FrontSide});extra658={W,H,cols,ctx,tex,mat};return extra658;
 }
 let pageNew692=null,indexNew692=0;
 function page692(){
  if(pageNew692)return pageNew692;
  const c=document.createElement('canvas'),cols=4,W=cols*iw,H=128;c.width=W;c.height=H;
  const ctx=c.getContext('2d');ctx.clearRect(0,0,W,H);const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
  const mat=new T.MeshStandardMaterial({map:tex,roughness:.65,side:T.FrontSide});pageNew692={W,H,cols,ctx,tex,mat};return pageNew692;
 }
 let pageNew791=null,indexNew791=0;
 function page791(){
  if(pageNew791)return pageNew791;
  const c=document.createElement('canvas'),cols=4,W=cols*iw,H=256;c.width=W;c.height=H;
  const ctx=c.getContext('2d');ctx.clearRect(0,0,W,H);const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
  const mat=new T.MeshStandardMaterial({map:tex,roughness:.65,side:T.FrontSide});pageNew791={W,H,cols,ctx,tex,mat};return pageNew791;
 }
 let pageNew815=null,indexNew815=0;
 function page815(){
  if(pageNew815)return pageNew815;
  const c=document.createElement('canvas'),cols=2,W=cols*iw,H=128;c.width=W;c.height=H;
  const ctx=c.getContext('2d');ctx.clearRect(0,0,W,H);const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
  const mat=new T.MeshStandardMaterial({map:tex,roughness:.65,side:T.FrontSide});pageNew815={W,H,cols,ctx,tex,mat};return pageNew815;
 }
 function tile(text,kind,index,style566,spec587,page658=originalPage658){
  const {W,H,cols,ctx}=page658;
  const u=(index%cols)*iw,v=Math.floor(index/cols)*ih;
  ctx.fillStyle=style566||(/^(restaurant|fast_food|cafe|bar|ice_cream)$/.test(kind)?'#364d42':/car|repair|parts|motor/.test(kind)?'#24313e':'#53483c');
  ctx.fillRect(u,v,iw,ih);
  ctx.strokeStyle=spec587?.border587||'#e7e2cf';ctx.lineWidth=spec587?.border587?6:2;ctx.strokeRect(u+4,v+4,iw-8,ih-8);
  ctx.fillStyle='#fff9e7';ctx.textAlign='center';ctx.textBaseline='middle';
  let lines=[text];if(text.length>24&&text.includes(' ')){
   const words=text.split(' ');let best=1e9,split=0;
   for(let i=1;i<words.length;i++){const a=words.slice(0,i).join(' '),b=words.slice(i).join(' '),v=Math.abs(a.length-b.length);if(v<best){best=v;split=i;}}
   if(split)lines=[words.slice(0,split).join(' '),words.slice(split).join(' ')];
  }
  let font=spec587?.font587??(lines.length===1?30:24);while(font>12){ctx.font='600 '+font+'px Arial, sans-serif';if(lines.every(s=>ctx.measureText(s).width<iw-24))break;font--;}
  lines.forEach((s,i)=>ctx.fillText(s,u+iw/2,v+ih/2+(i-(lines.length-1)/2)*(font+4),iw-20));
  return [(u+2)/W,1-(v+ih-2)/H,(u+iw-2)/W,1-(v+2)/H];
 }
 for(const rec of data){
  const r=rows.get(rec.building);if(!r||!blockQ.has(r[0])){rejected.push({id:rec.osm,reason:'different runtime footprint'});continue;}
  const [q,h]=r,a=q[rec.edge],b=q[(rec.edge+1)%q.length];if(!a||!b)continue;
  const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);if(L<rec.width+.25)continue;
  const dir=Math.sign(q.reduce((s,[x,z],i)=>{const [u,v]=q[(i+1)%q.length];return s+x*v-z*u;},0))||1;
  const ux=dx/L,uz=dz/L,nx=uz*dir,nz=-ux*dir,t=rec.t;
  const x=a[0]+dx*t,z=a[1]+dz*t;
  const base=heightAt(x+nx*.65,z+nz*.65),y=base+Math.min(rec.offset587??2.62,h-.70),w=rec.width,hg=rec.height587??Math.min(.76,w*.27);
  if(!Number.isFinite(y)||y-base<1.6){rejected.push({id:rec.osm,reason:'height'});continue;}
  // Place the sign as a thin panel just in front of the mapped wall,
  // not as a shop entrance. The world wall and colliders stay intact.
  const page658=rec.new815===true?page815():rec.new791===true?page791():rec.new692===true?page692():rec.new658===true?extraPage658():originalPage658;
  const key=Math.floor(x/192)+':'+Math.floor(z/192)+(rec.new815===true?':extra815':rec.new791===true?':extra791':rec.new692===true?':extra692':rec.new658===true?':extra658':'');
  if(!batches.has(key))batches.set(key,{p:[],uv:[],records:[],page658});
  const group=batches.get(key),uv=tile(rec.name,rec.category,rec.new815===true?indexNew815++:rec.new791===true?indexNew791++:rec.new692===true?indexNew692++:rec.new658===true?extraIndex658++:records.length,rec.style566,rec,page658);
  const cx=x+nx*.11,cz=z+nz*.11;
  // Plane texture reads correctly outside: right = outward normal rotated toward +x.
  const rx=nz,rz=-nx;
  const v=(u,v)=>[cx+rx*u,y+v,cz+rz*u];
  const vertices=[v(-w/2,-hg/2),v(w/2,-hg/2),v(w/2,hg/2),v(-w/2,hg/2)];
  const coords=[[uv[0],uv[1]],[uv[2],uv[1]],[uv[2],uv[3]],[uv[0],uv[3]]];
  for(const i of [0,1,2,0,2,3]){group.p.push(...vertices[i]);group.uv.push(...coords[i]);}
  const out={...rec,x:cx,z:cz,y,nx,nz,width:w,height:hg,base,vertices,group:key,triangleStart:group.p.length/9-2};
  records.push(out);group.records.push(out);
 }
 const meshes=[];
 for(const [key,g] of batches){
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(g.p,3));geo.setAttribute('uv',new T.Float32BufferAttribute(g.uv,2));geo.computeVertexNormals();geo.computeBoundingSphere();
  const mesh=new T.Mesh(geo,g.page658.mat);mesh.name='OSM211 · Rótulos · '+key;mesh.receiveShadow=true;scene.add(mesh);meshes.push({key,mesh,records:g.records});
 }
 tex.needsUpdate=true;if(extra658)extra658.tex.needsUpdate=true;if(pageNew692)pageNew692.tex.needsUpdate=true;if(pageNew791)pageNew791.tex.needsUpdate=true;if(pageNew815)pageNew815.tex.needsUpdate=true;
 return {records,rejected,meshes,texture:tex,extraTexture658:extra658?.tex??null,extraTexture692:pageNew692?.tex??null,extraTexture791:pageNew791?.tex??null,extraTexture815:pageNew815?.tex??null};
})();
