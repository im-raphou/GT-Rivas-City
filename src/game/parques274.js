if(mobileLite) await liteYield('Preparando parques y pistas…');
/* Append after established gardens and hedges to avoid altering their eligibility. */
// Share the already built, read-only parcel predicate with public street furniture.
let plotContains288=null,plotSurveyGrid370=null;
/* Exact point-in-parcel guard: keep the original outer-ring and hole tests,
 * reject rows by the same conservative bound used to index the grid and
 * avoid allocating a slice of the holes on every query. */
const parcelMaskStats789=globalThis.rivasParcelMask789={plots:0,queries:0,compared:0,legacyMs:0,fastMs:0};
function makeParcelMask789(rows){
 const grid=surveyGrid(12);for(const q of rows){const B=canonicalBounds793(q[0]);grid.add(B,[B,q]);parcelMaskStats789.plots++;}
 function old(x,z){return grid.at(x,z).some(([,q])=>fundInside(x,z,q[0])&&!q.slice(1).some(r=>fundInside(x,z,r)));}
 function fast(x,z){for(const row of grid.at(x,z)){const B=row[0],q=row[1];if(x<B[0]||x>B[2]||z<B[1]||z>B[3]||!fundInside(x,z,q[0]))continue;let hole=false;for(let i=1;i<q.length;i++)if(fundInside(x,z,q[i])){hole=true;break;}if(!hole)return true;}return false;}
 const query=globalThis.__RIVAS_PARCEL_BASELINE789__===true?old:globalThis.__RIVAS_PARCEL_COMPARE789__===true?(x,z)=>{const a=fast(x,z),b=old(x,z);parcelMaskStats789.compared++;if(a!==b)throw Error('Parcel guard mismatch');return a;}:fast;
 return {grid,query};
}

function releasePlotSurvey370(){if(!mobileStream||globalThis.__RIVAS_QA===true)return;if(plotSurveyGrid370)plotSurveyGrid370.clear();plotSurveyGrid370=null;plotContains288=null;delete publicFurniture288.inPlot;}
const parques274=(()=>{
 if(publicParks398){const mask=makeParcelMask789(readUrbanPlots289().plots);plotSurveyGrid370=mask.grid;plotContains288=mask.query;return Object.entries(parques274Data).map(([k,v])=>greenStream363.group('parques274:'+k,v,'Parque · '+k+' · '));}

 const prior=[...D.t,...EXPANSION.t,...coreTrees.positions,...almendrosTrees.out.map(t=>[t.x,t.z]),
 ...expansionBuildings.courtyardTrees.map(t=>t.p),...mappedFurniture209.accepted.tree.map(r=>[r.x,r.z]),
 ...olivarPartija.trees.map(t=>[t.x,t.z]),...gardenEdges105.placed,...pareadosStreetEdges.green.placed,
 ...[covibarEntorno,covibarNorthStreet,covibarComplexGround,partijaGround,clarinGround,santaMartaGround,choperaCourtGround,...westGreen,...cycleNet198,suresteGround].flatMap(a=>a.trees.map(t=>[t.x,t.z,t.r||1.7])),
 ...[jardines227,jardines250,jardines251,jardines253,jardines267].flatMap(a=>a.items.map(t=>[t.x,t.z,t.r])),
 ...hedges270.pieces.map(t=>[t.x,t.z,Math.max(t.length*.65,t.width*.8)])];
 const occupied=surveyGrid(8),occupy=(x,z,r)=>occupied.add([x-r-4,z-r-4,x+r+4,z+r+4],{x,z,r});
 for(const p of prior)if(p&&Number.isFinite(p[0])&&Number.isFinite(p[1]))occupy(p[0],p[1],Number.isFinite(p[2])?p[2]:1.7);
 const mask=makeParcelMask789(readUrbanPlots289().plots);if(mobileStream&&globalThis.__RIVAS_QA!==true)plotSurveyGrid370=mask.grid;
 const inPlot=mask.query;
 plotContains288=inPlot;
 const roots=Object.entries(parques274Data).map(([k,v])=>{
  const crowns=v.crowns.filter(([x,z,r])=>!occupied.at(x,z).some(t=>Math.hypot(x-t.x,z-t.z)<Math.max(3,r*.75+t.r*.68))&&!inPlot(x,z)
    &&Array.from({length:8},(_,i)=>[x+Math.sin(i*Math.PI/4)*r*.65,z+Math.cos(i*Math.PI/4)*r*.65]).every(([x,z])=>!inPlot(x,z)&&clear(x,z,true)&&!curbGrid.carriageway(x,z)&&!curbGrid.surfaceBlocked(x,z)));
  const g=makeCovibarEntorno({...v,crowns},'Parque · '+k+' · ','oeste158-'+k+'-',true,false,true);
  for(const t of g.trees)occupy(t.x,t.z,t.r);return g;
 });return roots;
})();
