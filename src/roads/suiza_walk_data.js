/* Visual PNOA tracing, not surveyed curb elevation. */
const suizaSurvey=(()=>{
 const [E,N,a,b,c,d]=CITYWIDE.georef,det=a*d-b*c;
 const loc=([x,y])=>{const u=455775+x/4-E,v=4464580-y/4-N;return [(u*d-v*c)/det,(v*a-u*b)/det];};
 const walk=[[679,458],[754,631],[856,874]].map(loc);
 // The continuous paved verge lies between the roadway and the walkway;
 // visible cars identify the use but do not determine individual stalls.
 const axis=EXPANSION.r.find(r=>r[3]==='Calle de Suiza')[0];
 // Public compacted path visible toward Norway Street (mapped path, not a new crossing).
 const north=EXPANSION.r[EXPANSION.rTags.findIndex(t=>t[0]==='1431358035')]?.[0]??[];
 // Individually separable public crowns; the trunk and dimensions are estimates.
 const crowns=[[643,357,3.8,8.0],[674,383,2.7,6.1],[846,346,5.2,9.3]].map(([x,y,r,h])=>[...loc([x,y]),r,h]);
 return {walk,width:1.6,axis,north,crowns};
})();
