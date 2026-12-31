/* Mazalmadrit, public outdoor climbing structures. OSM footprints and
   municipal 12 m / approximately 4 m heights retained. Independent
   procedural reddish artificial-rock approximation; no copied texture,
   surveyed climbing lines, interior, or access detail. */
const rock317=(()=>{
 const ids={'428043830':{height:12,corners:9,cx:1589.723169595707,cz:-243.069917292846},
             '428043838':{height:3.9,corners:4,cx:1579.463342517335,cz:-229.552175008554}};
 const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.96,flatShading:true,side:T.FrontSide});
 material.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 vRock317;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvRock317=position;');
  shader.fragmentShader=`varying vec3 vRock317;
  float hr317(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float nr317(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hr317(i),hr317(i+vec2(1.,0.)),f.x),mix(hr317(i+vec2(0.,1.)),hr317(i+1.),f.x),f.y);}
  `+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  vec2 rp=vec2(vRock317.x*.83+vRock317.z*.61,vRock317.y);
  float layered317=nr317(rp*vec2(2.4,.53));
  float fleck317=nr317(rp*vec2(22.,15.));
  float aa317=1.-smoothstep(.2,1.3,max(fwidth(rp.x*22.),fwidth(rp.y*15.)));
  diffuseColor.rgb*=.87+.22*layered317+.10*(fleck317-.5)*aa317;
  `);
 };
 let records=[];
 const seedNoise=(a,b)=>{const v=Math.sin(a*127.1+b*311.7)*43758.5453;return v-Math.floor(v)};
 function emit(id,q,k,foot,h,dir){
  const cfg=ids[id];if(!cfg||q.length!==cfg.corners||Math.abs(h-cfg.height)>.005)throw Error('Mazalmadrit source guard '+id);
  const tower=id==='428043830',cx=cfg.cx,cz=cfg.cz,base=k.cy;
  const edge=[];q.forEach((p,i)=>{
   const n=q[(i+1)%q.length],count=Math.max(2,Math.ceil(Math.hypot(n[0]-p[0],n[1]-p[1])/.76));
   for(let j=0;j<count;j++){let t=j/count;edge.push([p[0]+(n[0]-p[0])*t,p[1]+(n[1]-p[1])*t]);}
  });
  const levels=tower?[0,.08,.19,.32,.45,.56,.67,.78,.88,.95,1]:[0,.12,.27,.39,.52,.65,.78,.91,1];
  const scale=tower?[1,.92,.89,.93,.87,.91,.85,.82,.96,.93,.89]:[1,.86,.80,.83,.78,.86,.99,.97,.94];
  const crown=edge.map(([x,z],i)=>tower?(.85+.13*((x-cx)>0?1:0)+.025*seedNoise(i,79)):(.81+.19*seedNoise(i,79))),maxCrown=Math.max(...crown);
  const rings=levels.map((t,j)=>edge.map(([x,z],i)=>{
    const a=j?Math.min(1,scale[j]-.045*seedNoise(i,j)-.018*Math.cos(i*.9+j*.8)):1;
    const dy=j===0?foot:base+h*t*(1-(1-crown[i]/maxCrown)*Math.pow(t,3));
    const px=cx+(x-cx)*a,pz=cz+(z-cz)*a;
    if(j&& !inside(px,pz,q))throw Error('Mazalmadrit visual escapes plan '+id);
    return [px,dy,pz];
  }));
  const pos=[],col=[],holds=[],bands=[0xb3826e,0xb68b77,0xa47464,0xb79b84,0x966d60,0xbe947b,0xb17b67];
  function tri(a,b,c,shade,top=false){
   const pa=new T.Vector3(...a),pb=new T.Vector3(...b),pc=new T.Vector3(...c);
   const v=pb.clone().sub(pa).cross(pc.clone().sub(pa));if(v.lengthSq()<1e-10)return;
   if(top&&v.y<0){[b,c]=[c,b];v.negate();}
   const rgb=new T.Color(shade);for(const p of [a,b,c]){pos.push(...p);col.push(rgb.r,rgb.g,rgb.b);}
  }
  for(let j=1;j<rings.length;j++)for(let i=0;i<edge.length;i++){
   const n=(i+1)%edge.length,a=rings[j-1][i],b=rings[j-1][n],c=rings[j][n],d=rings[j][i];
   const shade=bands[(Math.floor(i/3)+Math.floor(j/2))%bands.length],shade2=new T.Color(shade).multiplyScalar(.92+.15*seedNoise(i,j)).getHex();
   if(dir>0){tri(a,c,b,shade);tri(a,d,c,shade2);}else{tri(a,b,c,shade);tri(a,c,d,shade2);}
   // Representative scattered holds; not actual numbered climbing routes.
   if(j>2&&j<rings.length-2&&seedNoise(i,j+21)>.46){
    const t=.32+.34*seedNoise(j,i+80),u=.28+.44*seedNoise(i+25,j);
    const center=[0,1,2].map(n=>a[n]*(1-t)*(1-u)+b[n]*t*(1-u)+c[n]*t*u+d[n]*(1-t)*u);
    const tangent=new T.Vector3(b[0]-a[0],0,b[2]-a[2]).normalize(),normal=new T.Vector3(tangent.z*dir,0,-tangent.x*dir),up=new T.Vector3(0,1,0);
    const p0=new T.Vector3(...center).addScaledVector(normal,.025),r=.045+.045*seedNoise(i,j+31),peak=p0.clone().addScaledVector(normal,r*.7);
    const p=[p0.clone().addScaledVector(tangent,r),p0.clone().addScaledVector(up,r*.8),p0.clone().addScaledVector(tangent,-r),p0.clone().addScaledVector(up,-r*.8)];
    if([peak,...p].every(v=>inside(v.x,v.z,q))){
     const colors=[0xc99465,0xbab5a0,0x827d6a,0xb28672],hold=colors[(i+j)%colors.length];
     for(let k=0;k<4;k++){
      const a=p[k],b=p[(k+1)%4],n=b.clone().sub(a).cross(peak.clone().sub(a));if(n.dot(normal)>0)tri(a.toArray(),b.toArray(),peak.toArray(),hold);else tri(b.toArray(),a.toArray(),peak.toArray(),hold);
     }holds.push([peak.x,peak.y,peak.z]);
    }
   }
  }
  const cap=rings.at(-1),faces=T.ShapeUtils.triangulateShape(cap.map(p=>new T.Vector2(p[0],p[2])),[]);
  for(let i=0;i<faces.length;i++){const f=faces[i];tri(cap[f[0]],cap[f[1]],cap[f[2]],bands[(i+3)%bands.length],true);}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();
  const mesh=new T.Mesh(g,material);mesh.name='Mazalmadrit317 · '+id;mesh.castShadow=true;mesh.receiveShadow=true;scene.add(mesh);
  records.push({id,q,base,foot,height:h,vertices:pos.length/3,holds:holds.length,levels:levels.length,bounds:[g.boundingBox.min.toArray(),g.boundingBox.max.toArray()]});
  return mesh;
 }
 return {ids,emit,records};
})();
