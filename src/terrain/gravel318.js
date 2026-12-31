/* Categorical hand-traced public gravel, not a resampled orthophoto. 
   A small local mask, feathered inward, changes only ground material. */
const gravel318=(()=>{
 if(bakedMask364){const r=maskMeta364.get('gravel');return {texture:textureMask364('gravel'),enable:{value:1},rect:new T.Vector4(...r.rect),canvas:null,mask:null};}
 const pts=gravel318Data.flat(2),xs=pts.map(p=>p[0]),zs=pts.map(p=>p[1]),x0=Math.floor(Math.min(...xs))-2,z0=Math.floor(Math.min(...zs))-2,x1=Math.ceil(Math.max(...xs))+2,z1=Math.ceil(Math.max(...zs))+2;
 const w=x1-x0,h=z1-z0,N=Math.max(64,Math.ceil(w*4)),M=Math.max(64,Math.ceil(h*4)),mask=document.createElement('canvas'),out=document.createElement('canvas');
 mask.width=out.width=N;mask.height=out.height=M;const g=mask.getContext('2d'),d=out.getContext('2d');g.fillStyle='#fff';
 for(const poly of gravel318Data){g.beginPath();for(const rr of poly){rr.forEach(([x,z],i)=>{const u=(x-x0)/w*N,v=(z-z0)/h*M;i?g.lineTo(u,v):g.moveTo(u,v);});g.closePath();}g.fill('evenodd');}
 const raw=g.getImageData(0,0,N,M).data,dist=new Float32Array(N*M);
 for(let i=0;i<dist.length;i++)dist[i]=raw[i*4+3]>127?1e6:0;
 const diag=Math.SQRT2;
 for(let y=0;y<M;y++)for(let x=0;x<N;x++){const k=y*N+x;if(!dist[k])continue;dist[k]=Math.min(dist[k],x?dist[k-1]+1:0,y?dist[k-N]+1:0,x&&y?dist[k-N-1]+diag:1e6,x<N-1&&y?dist[k-N+1]+diag:1e6);}
 for(let y=M-1;y>=0;y--)for(let x=N-1;x>=0;x--){const k=y*N+x;if(!dist[k])continue;dist[k]=Math.min(dist[k],x<N-1?dist[k+1]+1:0,y<M-1?dist[k+N]+1:0,x<N-1&&y<M-1?dist[k+N+1]+diag:1e6,x&&y<M-1?dist[k+N-1]+diag:1e6);}
 const img=d.createImageData(N,M);
 for(let i=0;i<dist.length;i++){const t=Math.max(0,Math.min(1,(dist[i]-.95)/2.8)),v=Math.round(255*t*t*(3-2*t)),k=i*4;img.data[k]=img.data[k+1]=img.data[k+2]=v;img.data[k+3]=255;}
 d.putImageData(img,0,0);
 const texture=new T.CanvasTexture(out);texture.colorSpace=T.NoColorSpace;texture.generateMipmaps=false;texture.minFilter=T.LinearFilter;texture.magFilter=T.LinearFilter;
 return {texture,enable:{value:1},rect:new T.Vector4(x0,z0,w,h),canvas:globalThis.__RIVAS_QA===true?out:null,mask:globalThis.__RIVAS_QA===true?mask:null};
})();
