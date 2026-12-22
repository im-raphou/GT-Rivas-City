/* Shared world-space finish keeps separate approach meshes visually continuous. */
const urbanAsphaltColor=0x555b64;
function makeRoadFinish(kind){
 return shader=>{
    shader.vertexShader='varying vec2 asphaltPos;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nasphaltPos=position.xz;');
    shader.fragmentShader='varying vec2 asphaltPos;\nfloat roadHash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }\n'+shader.fragmentShader
     .replace('#include <color_fragment>',`#include <color_fragment>
      float aa=1.-smoothstep(.2,.8,max(length(dFdx(asphaltPos))*16.,length(dFdy(asphaltPos))*16.));
      float gr=mix(roadHash(floor(asphaltPos*26.)),roadHash(floor(asphaltPos*115.)),.33)-.5;
      float shade=sin(asphaltPos.x*.083+asphaltPos.y*.029)*sin(asphaltPos.y*.104-asphaltPos.x*.032);
      diffuseColor.rgb*=1.+aa*gr*.35+.032*shade;
      ${kind==='pavers'?'vec2 grout=abs(fract(asphaltPos/vec2(.34,.21))-.5);diffuseColor.rgb*=1.-aa*.22*smoothstep(.42,.49,max(grout.x,grout.y));':''}`);
   };
}
