/* Turning space edges traced against IGN PNOA, EPSG:25830
   bounds 453825,4468060,454260,4468590, 1305 x 1590.
   These are paved envelopes, not new road axes or parking permissions. */
const bohemiosAprons=(()=>{
 const [E,N,a,b,c,d]=CITYWIDE.georef,det=a*d-b*c;
 const loc=([u,v])=>{const x=453825+u/3-E,z=4468590-v/3-N;return [(x*d-z*c)/det,(z*a-x*b)/det];};
 const surveys=[
  ['norte',[[872,826],[876,818],[883,815],[894,815],[905,820],[913,829],[927,850],[932,875],[945,897],[941,908],[931,891],[919,875],[910,875],[902,872],[892,860],[881,844]]],
  ['sur',[[1084,1162],[1099,1153],[1112,1181],[1121,1193],[1136,1192],[1145,1197],[1153,1210],[1161,1230],[1170,1248],[1169,1256],[1161,1263],[1152,1269],[1144,1270],[1136,1266],[1127,1256],[1119,1243],[1110,1225],[1099,1203],[1099,1194]]],
  ['cruce',[[1008,1059],[1017,1053],[1019,1045],[1024,1041],[1029,1047],[1041,1043],[1047,1049],[1038,1055],[1037,1061],[1038,1066],[1031,1070],[1027,1064],[1020,1064],[1012,1069]]]
 ];
 const polygons=surveys.map(([name,pixels])=>{
  const q=pixels.map(loc);
  const xs=q.map(p=>p[0]),zs=q.map(p=>p[1]);
  return {name,q,bounds:[Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs)]};
 });
 const has=(x,z)=>polygons.some(({q,bounds:[l,t,r,b]})=>x>=l&&x<=r&&z>=t&&z<=b&&fundInside(x,z,q));
 return {polygons,has,loc};
})();
