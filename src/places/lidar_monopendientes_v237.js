/* Single roof plane validated against reserved LiDAR samples. */
const lidarMono237Data={"1491756830":[2.7,1,0.16417,-0.0719],"242967614":[6.4,2,0.14702,-0.13743],"242967831":[5.8,2,0.20289,0.20504],"242967872":[4.9,2,0.09161,0.11701]};
const lidarMono237Audit=[];
function lidarMono237Fit(id,q,y){
 const a=lidarMono237Data[id];if(!a)return null;const sx=a[2],sz=a[3],x0=q[0][0],z0=q[0][1];const h=p=>(p[0]-x0)*sx+(p[1]-z0)*sz,lo=Math.min(...q.map(h));return {id,q,y,mono:true,roofY:p=>y+h(p)-lo,rise:Math.max(...q.map(h))-lo};
}
