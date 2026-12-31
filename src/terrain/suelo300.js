/* Coarse, source-based dry-substrate class, not an aerial image texture.
   Construct one code-generated categorical mask in local world coordinates.
   Shrink/feather inward only. No surfaces, routes or collision changes. */
const soil300=(()=>{
 if(bakedMask364){const r=maskMeta364.get('soil');return {texture:textureMask364('soil'),enable:{value:1},rect:new T.Vector4(...r.rect),canvas:null,mask:null};}
 const pts=soil300Data.flat(2),xs=pts.map(p=>p[0]),zs=pts.map(p=>p[1]),x0=Math.floor(Math.min(...xs))-2,z0=Math.floor(Math.min(...zs))-2,x1=Math.ceil(Math.max(...xs))+2,z1=Math.ceil(Math.max(...zs))+2;
 const w=x1-x0,h=z1-z0,N=1024,M=Math.max(128,Math.round(N*h/w)),c=document.createElement('canvas'),out=document.createElement('canvas');
 c.width=out.width=N;c.height=out.height=M;const g=c.getContext('2d'),d=out.getContext('2d');
 g.fillStyle='#fff';
 for(const poly of soil300Data){g.beginPath();for(const rr of poly){rr.forEach(([x,z],i)=>{const u=(x-x0)/w*N,v=(z-z0)/h*M;i?g.lineTo(u,v):g.moveTo(u,v);});g.closePath();}g.fill('evenodd');}
 // Smooth inward from the coarse source-cell border. The distance transform
 // is bounded to the actual mask; no new pixels are added outside its support.
 const raw=g.getImageData(0,0,N,M).data,dist=new Float32Array(N*M);
 for(let i=0;i<dist.length;i++)dist[i]=raw[i*4+3]>127?1e6:0;
 const diag=Math.SQRT2;
 for(let y=0;y<M;y++)for(let x=0;x<N;x++){const k=y*N+x;if(!dist[k])continue;dist[k]=Math.min(dist[k],x?dist[k-1]+1:0,y?dist[k-N]+1:0,x&&y?dist[k-N-1]+diag:1e6,x<N-1&&y?dist[k-N+1]+diag:1e6);}
 for(let y=M-1;y>=0;y--)for(let x=N-1;x>=0;x--){const k=y*N+x;if(!dist[k])continue;dist[k]=Math.min(dist[k],x<N-1?dist[k+1]+1:0,y<M-1?dist[k+N]+1:0,x<N-1&&y<M-1?dist[k+N+1]+diag:1e6,x&&y<M-1?dist[k+N-1]+diag:1e6);}
 const img=d.createImageData(N,M);
 for(let i=0;i<dist.length;i++){
  const t=Math.max(0,Math.min(1,(dist[i]-.7)/4.5)),a=Math.round(255*t*t*(3-2*t)),k=i*4;
  img.data[k]=img.data[k+1]=img.data[k+2]=a;img.data[k+3]=255;
 }
 d.putImageData(img,0,0);
 const t=new T.CanvasTexture(out);t.colorSpace=T.NoColorSpace;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;
 return {texture:t,enable:{value:1},rect:new T.Vector4(x0,z0,w,h),canvas:globalThis.__RIVAS_QA===true?out:null,mask:globalThis.__RIVAS_QA===true?c:null};
})();
