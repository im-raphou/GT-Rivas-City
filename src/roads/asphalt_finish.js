/* Shared world-space road and paving finish. A single small deterministic atlas,
 * no image downloads, continuous world coordinates, mip filtering on mobile/PC. */
const urbanAsphaltColor=0x555b64;
const roadFinishAtlas542=(()=>{
 let tex=null,builds=0;
 function hash(x,y,seed){let z=Math.imul(x+seed,0x1f123bb5)^Math.imul(y+seed*3,0x5f356495);z=Math.imul(z^(z>>>15),0x2c1b3c6d);z=Math.imul(z^(z>>>12),0x297a2d39);return ((z^(z>>>15))>>>0)/4294967295;}
 function periodic(x,y,n,seed){const ix=Math.floor(x),iy=Math.floor(y),fx=x-ix,fy=y-iy,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy),h=(a,b)=>hash((a%n+n)%n,(b%n+n)%n,seed);return (h(ix,iy)*(1-u)+h(ix+1,iy)*u)*(1-v)+(h(ix,iy+1)*(1-u)+h(ix+1,iy+1)*u)*v;}
 function get(){
  if(tex)return tex;
  const size=128,bytes=new Uint8Array(size*size*4),clamp=x=>Math.max(0,Math.min(255,Math.round(x*255)));
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
   const i=(y*size+x)*4,a=hash(x,y,431),b=hash(x,y,733),mid=periodic(x/5.3333333333,y/5.3333333333,24,541),low=periodic(x/16,y/16,8,701),coarse=periodic(x/32,y/32,4,829);
   bytes[i]=clamp(a*.58+b*.14+mid*.28);bytes[i+1]=clamp(low*.68+coarse*.32);bytes[i+2]=clamp(hash(x,y,163));bytes[i+3]=255;
  }
  tex=new T.DataTexture(bytes,size,size,T.RGBAFormat,T.UnsignedByteType);tex.name='Road finish 542 · procedural aggregate';tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true;builds++;return tex;
 }
 return {get,stats:()=>({created:!!tex,builds,width:tex?.image?.width||0,height:tex?.image?.height||0,bytes:tex?.image?.data?.byteLength||0})};
})();
// Exact program family: identical GLSL and atlas uniform share a cache key.
const roadFinishProgram654=new WeakMap();
function makeRoadFinish(kind){
 const apply=shader=>{
  shader.uniforms.roadFinishAtlas542={value:roadFinishAtlas542.get()};
  shader.vertexShader='varying vec2 asphaltPos;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvec4 rf542p=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nrf542p=instanceMatrix*rf542p;\n#endif\nasphaltPos=(modelMatrix*rf542p).xz;');
  shader.fragmentShader='varying vec2 asphaltPos; uniform sampler2D roadFinishAtlas542;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec2 r542uv=asphaltPos*.32;
   vec3 r542fine=texture2D(roadFinishAtlas542,r542uv).rgb;
   vec3 r542broad=texture2D(roadFinishAtlas542,asphaltPos*.037).rgb;
   float r542grain=r542fine.r-.5;
   float r542patch=r542broad.g-.5;
   diffuseColor.rgb*=1.+${kind==='asphalt'||kind==='service'?'0.36*r542grain+.13*r542patch':kind==='concrete'?'0.17*r542grain+.08*r542patch':'0.22*r542grain+.10*r542patch'};
   ${kind==='pavers'?`vec2 r542grid=asphaltPos/vec2(.34,.21);
   r542grid.x+=mod(floor(r542grid.y),2.)*.5;
   vec2 r542edge=min(fract(r542grid),1.-fract(r542grid));
   vec2 r542aa=max(fwidth(r542grid),vec2(.004));
   float r542joint=1.-min(smoothstep(.018-r542aa.x*.5,.047+r542aa.x*.5,r542edge.x),smoothstep(.022-r542aa.y*.5,.058+r542aa.y*.5,r542edge.y));
   float r542fade=1.-smoothstep(.18,.75,max(r542aa.x,r542aa.y));
   float r542stone=texture2D(roadFinishAtlas542,(floor(r542grid)+.5)/128.).b-.5;
   diffuseColor.rgb*=1.+r542fade*(r542stone*.16-r542joint*.31);`:''}
  `);
 };
 const family=kind==='asphalt'||kind==='service'?'asphalt':kind==='concrete'?'concrete':kind==='pavers'?'pavers':'granular';
 roadFinishProgram654.set(apply,family);return apply;
}
