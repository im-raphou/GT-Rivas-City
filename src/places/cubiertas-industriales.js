// Finishes for the PNOA-validated industrial roofs only. The existing
// triangular cap and vertex colours are unchanged. A zero attribute leaves
// every other roof on the exact original material path.
roofsMaterial.onBeforeCompile=shader=>{
 shader.vertexShader='attribute float roofSeamAngle; varying float vRoofSeam; varying vec2 vRoofXZ;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvRoofSeam=roofSeamAngle;vRoofXZ=position.xz;');
 shader.fragmentShader='varying float vRoofSeam; varying vec2 vRoofXZ;\n'+shader.fragmentShader
 .replace('#include <color_fragment>',`#include <color_fragment>
 if(vRoofSeam>.5){
  float angle=vRoofSeam-4.;
  vec2 axis=vec2(cos(angle),sin(angle)),across=vec2(-axis.y,axis.x);
  float u=dot(vRoofXZ,axis),v=dot(vRoofXZ,across);
  float d=abs(fract(v/1.65+.5)-.5)*1.65;
  float du=abs(fract(u/7.5+.5)-.5)*7.5;
  float av=max(.012,fwidth(v)*.65),au=max(.012,fwidth(u)*.65);
  float seam=(1.-smoothstep(max(.015,.095-av),.095+av,d))*(1.-smoothstep(.38,1.3,fwidth(v)));
  float joint=(1.-smoothstep(max(.025,.19-au),.19+au,du))*(1.-smoothstep(1.0,5.,fwidth(u)));
  float panel=(.5+.5*cos(v*3.14159265/1.65))*(1.-smoothstep(.45,1.65,fwidth(v)));
  diffuseColor.rgb*=1.+.045*(panel-.5)-.18*seam-.11*joint;
 }
 `);
};
roofsMaterial.customProgramCacheKey=()=> 'rivas-roof-sheet-169';
