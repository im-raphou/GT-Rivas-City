/* Fixed direct scene children only. Building, road, parcel and terrain
   geometry already lives in world coordinates. Preserve all matrix values,
   and let animated scene children keep their default update behavior. */
const rivasStaticMatrices=(()=>{
 const eligible=o=>o.parent===scene&&o.isMesh&&o.children.length===0&&(
  o.name==='CORE TERRAIN'||o.name==='EXPANDED TERRAIN'||o.name.startsWith('A3 SURFACE ')||
  o.name.startsWith('DRIVABLE ')||o.name.startsWith('FACADE DETAIL ')||o.name.startsWith('Parcelas · '));
 // Root must be the fixed identity transform; never freeze another scene
 // or any moving object. Keep scene.matrixWorldAutoUpdate true so its
 // dynamic children continue to update normally.
 scene.updateMatrixWorld(true);
 const identity=new T.Matrix4();
 if(!scene.matrix.equals(identity)||!scene.matrixWorld.equals(identity))return {enabled:false,count:0};
 const chosen=scene.children.filter(eligible);
 if(!scene.matrixAutoUpdate||!scene.matrixWorldAutoUpdate||chosen.some(o=>!o.matrixAutoUpdate||!o.matrixWorldAutoUpdate))return {enabled:false,count:0};
 for(const o of chosen){o.matrixAutoUpdate=false;o.matrixWorldAutoUpdate=false;}
 scene.matrixAutoUpdate=false;
 return {enabled:true,count:chosen.length};
})();
