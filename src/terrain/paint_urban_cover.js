/* Broad classification of IGN aerial image, with OSM context for hardscape and streets. */
function paintUrbanCover(){
 const d=URBAN_COVER, data=atob(d.values),p=document.createElement('canvas');
 p.width=d.width;p.height=d.height;const g=p.getContext('2d'),im=g.createImageData(d.width,d.height);
 const palette=[[131,121,99,0],[94,112,72,255],[128,126,87,255],[157,137,110,255],[117,117,112,255],[171,164,151,255],[168,136,119,255]];
 for(let i=0;i<d.width*d.height;i++){
  const c=(data.charCodeAt(i>>1)>>(4*(i&1)))&15,[r,g,b,a]=palette[c]||palette[0];
  const n=(((i*214013+2531011)>>>16)&7)-3;
  im.data[i*4]=r+n;im.data[i*4+1]=g+n;im.data[i*4+2]=b+n;im.data[i*4+3]=a;
 }
 g.putImageData(im,0,0);ag.save();ag.imageSmoothingEnabled=true;
 ag.drawImage(p,d.x-d.step*.5,d.z-d.step*.5,d.width*d.step,d.height*d.step);ag.restore();
 return {samples:d.width*d.height,step:d.step,palette:palette.length};
}
const urbanCover=atlasCache698?{samples:URBAN_COVER.width*URBAN_COVER.height,step:URBAN_COVER.step,palette:7}:paintUrbanCover();
