/* Expansion height decoder + geometry. Insert before terrain.js's baseHeight definition. */
function makeExpandedHeight(E,H,legacyFn) {
 const raw=atob(E.h), q=new Int16Array(E.cols*E.rows);
 let pos=0,above=0;
 for(let j=0;j<E.rows;j++){
  let previous=above;
  for(let i=0;i<E.cols;i++){
   let f=0,k=0,v;do{v=raw.charCodeAt(pos++);f|=(v&127)<<k;k+=7;}while(v&128);
   previous+=(f>>>1)^-(f&1);if(i===0)above=previous;
   q[j*E.cols+i]=previous;
  }
 }
 if(pos!==raw.length||E.origin!==H.origin)throw Error('MDE de ampliación incompatible');
 const core=[H.x0,H.z0,H.x0+(H.cols-1)*H.step,H.z0+(H.rows-1)*H.step];
 const clampH=(v,a,b)=>Math.max(a,Math.min(v,b));
 const coarse=(x,z)=>{
  const u=clampH((x-E.x0)/E.step,0,E.cols-1.00001);
  const v=clampH((z-E.z0)/E.step,0,E.rows-1.00001);
  const i=Math.floor(u),j=Math.floor(v),fx=u-i,fz=v-j,k=j*E.cols+i;
  const a=q[k],b=q[k+E.cols],c=q[k+E.cols+1],d=q[k+1];
  return (fx+fz<1?a+(d-a)*fx+(b-a)*fz:c+(b-c)*(1-fx)+(d-c)*(1-fz))*E.quantM;
 };
 const get=(x,z)=>{
  // Inside the legacy extent no clamp or blend is necessary.
  if(x>=core[0]&&x<=core[2]&&z>=core[1]&&z<=core[3])return legacyFn(x,z);
  const p=clampH(x,core[0],core[2]),rz=clampH(z,core[1],core[3]);
  const dx=x-p,dz=z-rz;
  // A component strictly over the blend distance is a conservative proof.
  // Boundary and diagonal cases retain the exact original hypot calculation.
  if(dx>95||dx< -95||dz>95||dz< -95){const y=coarse(x,z);return y!==0?y:y+0*(legacyFn(p,rz)-coarse(p,rz));}
  const u=Math.min(1,Math.hypot(dx,dz)/95);
  if(u===1){const y=coarse(x,z);return y!==0?y:y+0*(legacyFn(p,rz)-coarse(p,rz));}
  return coarse(x,z)+(1-u*u*(3-2*u))*(legacyFn(p,rz)-coarse(p,rz));
 };
 return {get,core,coarse};
}
const mobileTerrainTints367=[];
/* Call after v30 terrain mesh: addExpandedTerrain(T,scene,heightAt,expHeight.core,D.bounds). */
// Exact contact query against the already-rendered expanded terrain. Index
// only cell offsets; retain the mesh's existing typed arrays, never duplicate them.
let expandedGround742=null;
function makeExpandedContact742(grids,parts){
 const cell=(a,v)=>{let l=0,r=a.length-1;while(l+1<r){const m=(l+r)>>>1;if(a[m]<=v)l=m;else r=m;}return l;};
 const sample=(x,z)=>{
  if(!Number.isFinite(x)||!Number.isFinite(z))return null;
  let best=null;
  for(const g of grids){const {xs,zs,offsets}=g,cols=xs.length-1;if(x<xs[0]-.0002||x>xs[cols]+.0002||z<zs[0]-.0002||z>zs[zs.length-1]+.0002)continue;
   const ix=cell(xs,x),iz=cell(zs,z);
   // At an exact shared edge, Float32 world positions can fall on either
   // neighboring triangle. Query that neighboring cell only at the edge.
   const x0=ix>0&&Math.abs(x-xs[ix])<.0002?ix-1:ix,x1=ix+1<cols&&Math.abs(x-xs[ix+1])<.0002?ix+1:ix;
   const z0=iz>0&&Math.abs(z-zs[iz])<.0002?iz-1:iz,z1=iz+1<zs.length-1&&Math.abs(z-zs[iz+1])<.0002?iz+1:iz;
   for(let j=z0;j<=z1;j++)for(let i=x0;i<=x1;i++){
    const o=(j*cols+i)*3,{pos,index}=parts[offsets[o]];
    for(let n=offsets[o+1];n<offsets[o+2];n+=3){
     const a=index[n]*3,b=index[n+1]*3,c=index[n+2]*3,dx=pos[b]-pos[a],dz=pos[b+2]-pos[a+2],fx=pos[c]-pos[a],fz=pos[c+2]-pos[a+2],px=x-pos[a],pz=z-pos[a+2],det=dx*fz-dz*fx;
     if(Math.abs(det)<1e-10)continue;
     const u=(px*fz-pz*fx)/det,v=(dx*pz-dz*px)/det;
     if(u<-.00001||v<-.00001||u+v>1.00001)continue;
     const h=pos[a+1]+u*(pos[b+1]-pos[a+1])+v*(pos[c+1]-pos[a+1]);if(best===null||h>best)best=h;
    }
   }
  }
  return best;
 };
 return {sample,stats:()=>({cells:grids.reduce((n,g)=>n+g.offsets.length/3,0),indexBytes:grids.reduce((n,g)=>n+g.offsets.byteLength,0),parts:parts.length})};
}

// Local, source-checked contact correction. It is exact across the tested
// ordinary roadway and fades smoothly before returning to the original
// surface beyond the audited stretch. Dedicated motor/ramp layers take precedence.
const contactRuns744=[[8.5,[[2557.4158009164466,1283.9872543548358],[2553.7527730317665,1285.5941851921955],[2550.089745147087,1287.201116029555],[2546.426717262407,1288.8080468669145],[2542.7636893777267,1290.4149777042742],[2539.100808112883,1292.0222427118506],[2535.437965467887,1293.6295957402788],[2531.775122822891,1295.236948768707],[2528.1122801778943,1296.8443017971351]]],[8,[[2529.042508092554,1983.8088036517977],[2525.409773003483,1985.483090297697],[2521.7770379144126,1987.157376943596],[2518.1443028253425,1988.831663589495],[2514.511567736272,1990.5059502353943],[2510.8788326472013,1992.1802368812935],[2507.2460975581307,1993.8545235271927],[2503.611009026031,1995.5236481375382],[2499.9646305870956,1997.1680094968706]]],[6,[[2509.0621438045414,2596.596462216777],[2512.7158975607017,2594.9685545138213],[2516.3696513168625,2593.3406468108656],[2520.023405073023,2591.7127391079093],[2523.6872807930536,2590.1079450022257],[2527.361499360006,2588.526768882288],[2531.035717926958,2586.9455927623494],[2534.680080070741,2585.2976707176476]]],[6,[[2501.0639117748215,2347.4365769709098],[2504.729504835973,2345.8355062322985],[2508.3630503947643,2344.1640113330395],[2511.9781195177957,2342.4519145963723],[2515.625677714934,2340.810363763787],[2519.276629355452,2339.176181363135],[2522.92758099597,2337.5419989624834]]],[8,[[2511.6963002623893,1872.5296444637288],[2510.1469176352048,1868.8419062036867],[2508.5975350080203,1865.1541679436446],[2507.0481523808357,1861.4664296836024],[2505.498769753651,1857.77869142356],[2503.9493871264663,1854.090953163518]]],[8,[[2515.38021756901,1998.2848731802908],[2519.018892928078,1996.6235358782026],[2522.657568287146,1994.9621985761141],[2526.2962436462144,1993.300861274026],[2529.9349190052826,1991.6395239719377],[2533.573594364351,1989.9781866698493]]],[8,[[52.79330354251897,-1594.6602899972447],[56.34542878939385,-1596.4994219203306],[59.89755403626873,-1598.3385538434168],[63.44967928314361,-1600.1776857665027],[67.00180453001849,-1602.0168176895886],[70.55392977689337,-1603.8559496126747]]],[6,[[1104.4286562065531,-1586.475844806566],[1107.5690689641522,-1588.9533047380098],[1110.7094817217514,-1591.4307646694535],[1113.8498944793505,-1593.9082246008973],[1116.9903072369495,-1596.385684532341],[1119.6148111640782,-1599.3943370196719]]],[8,[[68.11507600831034,-1611.9359933690912],[64.60897271464052,-1610.0105740136992],[61.102869420970706,-1608.0851546583074],[57.59676612730089,-1606.1597353029156],[54.09066283363108,-1604.2343159475236]]],[6,[[2514.151313435754,2544.588805049412],[2512.5467306314713,2540.9247480050685],[2510.9421478271884,2537.2606909607257],[2509.337565022906,2533.596633916383],[2507.732982218623,2529.9325768720396]]],[8,[[2523.5236958027,46.84683938684111],[2523.817274169108,42.85762746682768],[2524.1108525355157,38.86841554681424],[2524.4044309019237,34.87920362680081],[2524.6980092683316,30.889991706787374]]],[6,[[2548.267052193796,-891.3196162849811],[2545.4209202579805,-888.5090054965704],[2542.5747883221647,-885.6983947081596],[2539.728656386349,-882.887783919749],[2536.8825244505338,-880.0771731313383]]],[6,[[2531.5555975104753,45.622096467585024],[2531.891638663086,41.636236918660586],[2532.227679815697,37.65037736973615],[2532.5637209683073,33.66451782081171],[2532.899762120918,29.67865827188727]]],[6,[[1454.1076782963046,-1599.7599596000848],[1458.0814814001706,-1600.2170032431925],[1462.0552845040365,-1600.6740468863],[1466.0290876079025,-1601.1310905294074],[1470.0028907117685,-1601.588134172515]]],[8,[[2494.3732580367296,1858.5315208141544],[2495.9137617961214,1862.222976918092],[2497.4542655555138,1865.9144330220297],[2498.994769314906,1869.6058891259672],[2500.535273074298,1873.297345229905]]],[6,[[2509.9001535521393,28.556199560813745],[2509.6256650288733,32.54560339630514],[2509.3002169910533,36.53234185959556],[2508.9747689532337,40.519080322886],[2508.649320915414,44.50581878617643]]],[6,[[-43.346107931590936,2738.164053930417],[-39.517449196703986,2737.0221228279197],[-35.727546231810436,2735.7428122648853],[-31.92530544667403,2734.5018275405405],[-28.100826441025077,2733.3299229644977]]],[8,[[2498.7148324140076,192.39346659169254],[2499.4597517252937,188.4634417546625],[2500.2046710365803,184.5334169176325],[2500.9495903478664,180.60339208060248]]],[6,[[2504.795099067622,-405.25680063291446],[2504.53866677245,-409.24857247985074],[2504.282234477278,-413.240344326787],[2504.0258021821064,-417.2321161737233]]],[6,[[2511.36122230321,519.8586849001949],[2514.4569609934856,517.3256231240966],[2517.552699683761,514.7925613479983],[2520.648438374037,512.2594995719]]],[8,[[2505.9023816188324,-257.0406056037897],[2505.6362870445846,-261.03174499969606],[2505.3701924703364,-265.02288439560243],[2505.1040978960887,-269.0140237915088]]],[6,[[2514.1378876281224,-257.55210779076384],[2513.8893123995153,-261.54437661384213],[2513.640737170909,-265.5366454369205],[2513.3921619423018,-269.52891425999877]]],[6,[[2506.315321730621,194.16689777409297],[2507.0591961903715,190.23667503382362],[2507.8030706501227,186.30645229355426],[2508.5469451098734,182.3762295532849]]],[6,[[-646.0119490860989,-1004.1954960076785],[-643.3884779955155,-1007.2149991848374],[-640.7650069049321,-1010.2345023619964],[-638.1415358143487,-1013.2540055391554]]],[8,[[2517.4349412271763,31.354912926966122],[2517.061756931839,35.33746656523813],[2516.6885726365017,39.32002020351013],[2516.3153883411646,43.30257384178214]]],[6,[[965.2701072580371,-1613.2781954390919],[961.8506893926326,-1611.2027240560676],[958.4312715272281,-1609.1272526730434],[955.0118536618236,-1607.0517812900193]]],[6,[[2522.6901899003747,1141.8417845355048],[2521.070386665,1138.1844306452351],[2519.4505834296256,1134.5270767549655],[2517.8307801942515,1130.8697228646959]]],[6,[[32.22713952131943,2702.5444984066025],[35.59190590601163,2700.381549684038],[38.96235353722331,2698.2275290363236],[42.34689504891122,2696.09565691172]]],[6,[[2534.9960119291595,2592.2271312560456],[2533.3468845952693,2588.582905818917],[2531.7269694236475,2584.925814409074],[2530.15170197723,2581.2490587097845]]],[6,[[1564.3527419172583,2673.9146949452215],[1567.0410316212547,2676.876131912299],[1569.8079925964498,2679.7647175457446],[1572.574953571645,2682.65330317919]]],[6,[[2497.905139949173,770.5807214306374],[2501.00224452388,768.0547791674754],[2504.262697722595,765.7447132356687],[2507.6114211016475,763.5570085639667]]],[6,[[2502.839078155835,2337.931452079932],[2501.22272234044,2334.2725733065863],[2499.606366525046,2330.6136945332405]]],[8.5,[[1814.3084921652357,2687.1365141383617],[1811.5389644596337,2684.250389351055],[1808.7694367540319,2681.364264563749]]],[8,[[-4.482489170983939,-1569.7875964703612],[-7.8080354905248655,-1567.5648185514976],[-11.133581810065792,-1565.3420406326338]]],[8,[[2500.846584708123,-332.87225412601066],[2500.580490133875,-336.86339352191703],[2500.3143955596274,-340.85453291782346]]],[6,[[954.7517808370502,-1567.2076288755625],[958.1723124528912,-1569.2812642015137],[961.5928440687321,-1571.3548995274648]]],[6,[[2509.414958284594,-333.40521542925177],[2509.166383055987,-337.39748425233006],[2508.9178078273803,-341.3897530754084]]],[8,[[2497.8250533410014,-266.2791576582133],[2498.1223480695103,-262.2902209772918],[2498.419642798019,-258.30128429637034]]],[8.5,[[2556.4950437278035,1294.1179656689635],[2560.160237213951,1292.5159804289865],[2563.825430700098,1290.9139951890097]]],[8.5,[[-627.3678674301424,-236.41003749834098],[-630.7118011452136,-238.6050562475115],[-634.0557348602848,-240.80007499668199]]],[6,[[1557.3033939769996,-1612.6469575892165],[1561.269822379729,-1613.1641091395572],[1565.2362507824587,-1613.6812606898982]]],[6,[[2497.0008878187705,1806.5727946197983],[2500.674420930071,1804.9900266392722],[2504.3479540413714,1803.407258658746]]],[8,[[1990.5721692667612,2704.125671785523],[1987.6973259445635,2706.9069081783555],[1984.8224826223661,2709.688144571188]]],[6,[[3267.9298324284505,2655.838087545093],[3269.57451515942,2659.484224256401],[3271.2271059847626,2663.1268803702815]]],[8,[[2487.3178135772914,2988.72197856794],[2483.6321114209354,2990.2750994054227],[2479.969665537583,2991.8833562728155]]],[6,[[605.9490658778736,-1591.153078815012],[609.9143800754305,-1590.653452368795],[613.8731756346032,-1590.0807939010547]]]];
const contactZones744=(()=>{
 const step=32,grid=new Map(),key=(x,z)=>x*65536+z+32768;
 for(const row of contactRuns744){const [w,q]=row,r0=w*.5+.35,r1=r0+6;
  for(let i=1;i<q.length;i++){const a=q[i-1],b=q[i],dx=b[0]-a[0],dz=b[1]-a[1],L=dx*dx+dz*dz;if(L<.00001)continue;
   const seg=[a[0],a[1],dx,dz,1/L,r0,r1];
   for(let x=Math.floor((Math.min(a[0],b[0])-r1)/step);x<=Math.floor((Math.max(a[0],b[0])+r1)/step);x++)for(let z=Math.floor((Math.min(a[1],b[1])-r1)/step);z<=Math.floor((Math.max(a[1],b[1])+r1)/step);z++){const k=key(x,z),a=grid.get(k);if(a)a.push(seg);else grid.set(k,[seg]);}
  }
 }
 function weight(x,z){let w=0;for(const [a,b,dx,dz,inv,r0,r1] of grid.get(key(Math.floor(x/step),Math.floor(z/step)))||[]){const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)*inv)),r=Math.hypot(x-a-dx*t,z-b-dz*t);if(r<=r0)return 1;if(r>=r1)continue;const u=(r-r0)/(r1-r0);w=Math.max(w,1-u*u*(3-2*u));}return w;}
 return {weight,stats:()=>({runs:contactRuns744.length,cells:grid.size})};
})();
function contactWeight744(x,z){
 let w=contactZones744.weight(x,z);if(!w||outsideCut(x,z))return 0;
 // Do not alter A-3 or manually modeled ramp support. Smooth the margin.
 for(const [r,u,v] of nearCorridors(x,z,4)){const t=Math.max(0,Math.min(1,(Math.abs(v)-r.half)/4));w=Math.min(w,t*t*(3-2*t));if(!w)break;}
 return w;
}
function contactGround744(x,z){
 const h=heightAt(x,z),w=contactWeight744(x,z);if(!w)return h;
 const y=expandedGround742?.sample(x,z);return y===null||y===undefined?h:h+(y-h)*w;
}

function addExpandedTerrain(THREE,scene,heightAt,core,extent){
 const [L,T,R,B]=core,[A,C,East,E]=extent;
 const grids742=[],parts742=[];
 const mats=new Map(), step=25, density=5, fineRelief=[cristoRelief,lidarFine235,...lidarFine236,...lidarFine238,...lidarFine241];
 // Four open-interior bands cover the entire complement and meet only at shared edges.
 const rings=[[A,C,East,T],[A,B,East,E],[A,T,L,B],[R,T,East,B]];
 const axes=(a,b,extra)=>[a,...[...Array(Math.max(0,Math.ceil(b/step)-Math.floor(a/step)-1)).keys()].map(i=>(Math.floor(a/step)+i+1)*step),...extra.filter(v=>a<v&&v<b),b].sort((a,b)=>a-b).filter((v,i,arr)=>!i||v!==arr[i-1]);
 const mids=(a,b,origin)=>{const d=b[0]===a[0]?1:0,s=a[d]<b[d]?1:-1,q=[];
  let v=origin+(s>0?Math.floor((a[d]-origin)/density)+1:Math.ceil((a[d]-origin)/density)-1)*density;
  for(;s*(b[d]-v)>.0001;v+=s*density)q.push(d===0?[v,a[1]]:[a[0],v]);return q;};
 const vertIndex798=(x,z,out)=>{
  let row=out.vertices.get(x);
  if(!row){row=new Map();out.vertices.set(x,row);}
  let index=row.get(z);
  if(index!==undefined)return index;
  index=out.pos.length/3;row.set(z,index);
  const y=heightAt(x,z);
  const a=heightAt(x+2,z)-heightAt(x-2,z),b=heightAt(x,z+2)-heightAt(x,z-2),m=Math.hypot(a,4,b);
  out.pos.push(x,y,z);out.norm.push(-a/m,4/m,-b/m);out.uv.push((x-A)/(East-A),1-(z-C)/(E-C));return index;
 };
 const vert=(p,out)=>out.indices.push(vertIndex798(p[0],p[1],out));
 // Same first-use vertex order and six indices, computing the two shared
 // corner lookups only once per ordinary cell. Refined edges unchanged.
 const ordinary766=(x,z,X,Z,out)=>{
  const a=vertIndex798(x,z,out),b=vertIndex798(x,Z,out),c=vertIndex798(X,z,out),d=vertIndex798(X,Z,out);
  out.indices.push(a,b,c,b,d,c);
 };
 let count=0;
 for(const [l,t,r,b] of rings){
  if(l>=r||t>=b)continue;
  const xs=axes(l,r,[L,R]),zs=axes(t,b,[T,B]);
 const offsets742=new Uint32Array((xs.length-1)*(zs.length-1)*3);grids742.push({xs,zs,offsets:offsets742});
  for(let j=0;j<zs.length-1;j++){
   const z=zs[j],Z=zs[j+1],rowPatches580=fineRelief.filter(p=>p.bounds[1]<=Z&&p.bounds[3]>=z);
   for(let i=0;i<xs.length-1;i++){
   const x=xs[i],X=xs[i+1];
   const k=Math.floor((x+x+X)/1500)+','+Math.floor((z+z+Z)/1500);
   let out=mats.get(k);if(!out){out={pos:[],norm:[],uv:[],indices:[],vertices:new Map(),contactId742:parts742.length};parts742.push(null);mats.set(k,out);}
 const contactOffset742=(j*(xs.length-1)+i)*3;offsets742[contactOffset742]=out.contactId742;offsets742[contactOffset742+1]=out.indices.length;
   if(rowPatches580.some(p=>p.contains((x+X)/2,(z+Z)/2))){
    for(let i=x;i<X;i+=5)for(let j=z;j<Z;j+=5){
     const u=Math.min(X,i+5),v=Math.min(Z,j+5);
     ordinary766(i,j,u,v,out);
    }
    offsets742[contactOffset742+2]=out.indices.length;continue;
   }
   // The original edge refinement can only add vertices at a fine-relief or core edge.
   // Conservative rejection of the whole overlapping cell preserves the original exact path.
   if(x!==L&&x!==R&&X!==L&&X!==R&&z!==T&&z!==B&&Z!==T&&Z!==B&&!rowPatches580.some(p=>p.bounds[0]<=X&&p.bounds[2]>=x)){
    ordinary766(x,z,X,Z,out);
    offsets742[contactOffset742+2]=out.indices.length;continue;
   }
   const ring=[[x,z],[x,Z],[X,Z],[X,z]], poly=[];
   for(let p=0;p<4;p++){
    const a=ring[p],b=ring[(p+1)%4];poly.push(a);
    for(const patch of rowPatches580){
     const [cl,ct,cr,cb]=patch.bounds;
     if(a[1]===b[1]&&(a[1]===ct||a[1]===cb)&&Math.min(a[0],b[0])>=cl&&Math.max(a[0],b[0])<=cr)poly.push(...mids(a,b,cl));
     if(a[0]===b[0]&&(a[0]===cl||a[0]===cr)&&Math.min(a[1],b[1])>=ct&&Math.max(a[1],b[1])<=cb)poly.push(...mids(a,b,ct));
    }

    if(a[1]===b[1]&&(a[1]===T||a[1]===B)&&Math.min(a[0],b[0])>=L&&Math.max(a[0],b[0])<=R)poly.push(...mids(a,b,L));
    if(a[0]===b[0]&&(a[0]===L||a[0]===R)&&Math.min(a[1],b[1])>=T&&Math.max(a[1],b[1])<=B)poly.push(...mids(a,b,T));
   }
   if(poly.length===4){
    for(const n of [0,1,3,1,2,3])vert(poly[n],out);
   }else{
    const c=[(x+X)/2,(z+Z)/2];
    for(let n=0;n<poly.length;n++){vert(c,out);vert(poly[n],out);vert(poly[(n+1)%poly.length],out);}
   }
   offsets742[contactOffset742+2]=out.indices.length;
  }
  }
 }
 const tex=document.createElement('canvas'),N=mobileLite?768:touch?1536:2560;tex.width=tex.height=N;
 const ctx=tex.getContext('2d');ctx.scale(N/(East-A),N/(E-C));ctx.translate(-A,-C);
 ctx.fillStyle='#a49c81';ctx.fillRect(A,C,East-A,E-C);ctx.lineJoin='round';ctx.lineCap='round';
 const trace=q=>{ctx.beginPath();q.forEach(([x,z],i)=>i?ctx.lineTo(x,z):ctx.moveTo(x,z));};
 // Built-up blocks sit on compact ground; mapped green space remains green.
 ctx.fillStyle='rgba(185,177,158,.74)';
 for(const [q] of EXPANSION.b){const x=q[0][0],z=q[0][1];ctx.fillRect(x-9,z-9,24,24);}
 ctx.fillStyle='rgba(102,127,82,.65)';
 for(const q of EXPANSION.p){trace(q);ctx.closePath();ctx.fill();}
 const tags=new Map(EXPANSION.r.map((row,i)=>[row,EXPANSION.rTags[i]]));
 for(const row of D.r){
  const [q,w,c]=row,tag=tags.get(row);
  if(tag&&(outerBridges.omit(q,tag[0])||tag[0]==='30111327'))continue;
  if(c==='steps'||c==='footway'||c==='pedestrian'||c==='cycleway'||c==='path'||c==='track'){
   trace(q);ctx.lineWidth=Math.max(c==='track'?2:w,c==='pedestrian'?4:1.55);
   ctx.strokeStyle=c==='track'?'#ad9e7f':c==='path'?'#b4a890':'#bdb5a3';ctx.stroke();continue;
  }
  trace(q);ctx.lineWidth=w+.38;ctx.strokeStyle='#898779';ctx.stroke();
  const surface=tag?.[4],soft=['unpaved','compacted','gravel','ground','dirt'].includes(surface);
  ctx.strokeStyle=soft?'#a69b82':surface==='paving_stones'||c==='living_street'?'#90897f':surface==='concrete'?'#797e7a':c==='service'?'#686b6e':'#555b64';
  ctx.lineWidth=w+.10;ctx.stroke();
 }
 const mapped=new THREE.CanvasTexture(tex);mapped.colorSpace=THREE.SRGBColorSpace;
 mapped.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
 const material=new THREE.MeshStandardMaterial({map:mapped,color:0xffffff,roughness:.98});
 const webkitMobile367=mobileLite&&navigator.vendor==='Apple Computer, Inc.';
 // WebKit can paint black terrain when the standard far shader is compiled
 // at spawn and then reused after a long teleport. Plain textured material
 // renders correctly; keep the local tunnel clip material separately.
 const webkitTerrain367=webkitMobile367?new THREE.MeshBasicMaterial({map:mapped,color:0xffffff}):null;if(webkitTerrain367)mobileTerrainTints367.push(webkitTerrain367);
 // The old globally-unrolled conditional discard misrenders distant terrain
 // on WebKit even outside its bounding box. Keep the existing desktop shader,
 // and give mobile only the tiles intersecting the approach a compact clip.
 const clipBounds367=[2251,3167,2367,3300],clipSegments367=puebloLevels.shaderCuts367.map(q=>new THREE.Vector4(q[0]-2251,q[1]-3167,q[2]-2251,q[3]-3167));
 const compactClip367=`vec2 localPueblo367=farXZ-vec2(2251.,3167.);
 if(localPueblo367.x>0.&&localPueblo367.x<116.&&localPueblo367.y>0.&&localPueblo367.y<133.){
  bool cutPueblo367=false;
  for(int j367=0;j367<${clipSegments367.length};j367++){
   vec4 segment367=puebloSegments367[j367];vec2 pa367=segment367.xy,pv367=segment367.zw-pa367;
   float u367=dot(localPueblo367-pa367,pv367)/dot(pv367,pv367);
   cutPueblo367=cutPueblo367||(u367>-.025&&u367<1.025&&length(localPueblo367-pa367-u367*pv367)<5.275);
  }
  if(cutPueblo367)discard;
 }`;
 const shade367=(shader,clip)=>{
  if(mobileLite&&clip)shader.uniforms.puebloSegments367={value:clipSegments367};
  shader.uniforms.nearAtlas={value:texture};shader.uniforms.nearEdge={value:new THREE.Vector4(L,T,R,B)};
  shader.vertexShader='varying vec2 farXZ;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfarXZ=position.xz;');
  shader.fragmentShader='varying vec2 farXZ; uniform sampler2D nearAtlas; uniform vec4 nearEdge;\n'+(mobileLite&&clip?'uniform vec4 puebloSegments367['+clipSegments367.length+'];\n':'')+'float farHash(vec2 q){return fract(sin(dot(q,vec2(12.9898,78.233)))*43758.5453); }\n'+shader.fragmentShader
   .replace('#include <map_fragment>',`#include <map_fragment>
    ${mobileLite?(clip?compactClip367:''):puebloLevels.glsl('farXZ')}
    vec2 p=farXZ,e=clamp(p,nearEdge.xy,nearEdge.zw),uv=(e-nearEdge.xy)/(nearEdge.zw-nearEdge.xy);
    vec3 n=texture2D(nearAtlas,vec2(uv.x,1.-uv.y)).rgb;
    float blend=smoothstep(0.,24.,length(p-e));
    diffuseColor.rgb=mix(n,diffuseColor.rgb,blend);
    float nm=1.-smoothstep(.17,.95,max(length(dFdx(p))*13.,length(dFdy(p))*13.));
    diffuseColor.rgb*=1.+nm*(farHash(floor(p*22.))-.5)*.24;
  `);
 };
 material.onBeforeCompile=shader=>shade367(shader,false);
 material.customProgramCacheKey=()=>mobileLite?'rivas-outside-paving-mobile367':'rivas-outside-paving-v31';
 const cutMaterial=mobileLite?material.clone():null;if(cutMaterial){cutMaterial.onBeforeCompile=shader=>shade367(shader,true);cutMaterial.customProgramCacheKey=()=> 'rivas-outside-paving-mobile367-clip';}
 for(const out of mats.values()){
  const g=new THREE.BufferGeometry();g.setIndex(out.indices);g.setAttribute('position',new THREE.Float32BufferAttribute(out.pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(out.norm,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(out.uv,2));g.computeBoundingSphere();
  let localMaterial=webkitTerrain367??material;if(cutMaterial){g.computeBoundingBox();const b=g.boundingBox;if(b.max.x>=clipBounds367[0]&&b.min.x<=clipBounds367[2]&&b.max.z>=clipBounds367[1]&&b.min.z<=clipBounds367[3])localMaterial=cutMaterial;}
  const mesh=new THREE.Mesh(g,localMaterial);mesh.name="EXPANDED TERRAIN";mesh.receiveShadow=true;scene.add(mesh);count++;parts742[out.contactId742]={pos:g.attributes.position.array,index:g.index.array};
 }
 expandedGround742=makeExpandedContact742(grids742,parts742);return count;
}
