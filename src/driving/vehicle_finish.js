/* Original studio/environment gradients. Applies only to the cars. */
let vehicleFinishMap;
function vehicleFinish(){
 if(vehicleFinishMap)return vehicleFinishMap;
 const c=document.createElement('canvas');c.width=192;c.height=96;
 const g=c.getContext('2d'),im=g.createImageData(c.width,c.height);
 for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++){
  const t=y/(c.height-1),u=x/c.width,div=(a,b)=>Math.min(Math.abs(a-b),1-Math.abs(a-b));
  const top=Math.max(0,1-t/.51),land=(1-Math.exp(-Math.max(0,t-.49)*15));
  const lift=.75*Math.exp(-(div(u,.19)**2/.006+(t-.315)**2/.0024));
  const rim=.37*Math.exp(-(div(u,.70)**2/.008+(t-.37)**2/.0044));
  const horizon=.09*Math.exp(-((t-.495)**2/.003));
  const base=(.29+top*.24-land*.14)+lift+rim+horizon,i=(y*c.width+x)*4;
  im.data[i]=Math.round(255*Math.min(1,base*.97+lift*.07));
  im.data[i+1]=Math.round(255*Math.min(1,base*1.03));
  im.data[i+2]=Math.round(255*Math.min(1,base*1.13-rim*.10));im.data[i+3]=255;
 }
 g.putImageData(im,0,0);
 const tex=new T.CanvasTexture(c);tex.mapping=T.EquirectangularReflectionMapping;tex.colorSpace=T.SRGBColorSpace;
 const b=new T.PMREMGenerator(renderer);vehicleFinishMap=b.fromEquirectangular(tex).texture;b.dispose();tex.dispose();return vehicleFinishMap;
}
