 function rivasGallery(){
  const o=base('rivas'),r=o.root,upper=3.48,well=[-4.94,4.94,-23.25,-6.8],railColor=0x869994;
  o.zone=[[-10.25,10.25,-35.15,1.08]];o.roof=8.5;o.link={kind:'bambu',x:8.38,z:-17.1,r:2.1,h:0};
  const stairs={a:-2.42,b:2.42,n:-31.8,s:-23.25,yn:upper};
  o.stair=stairs;o.upperVoid=well;
  tile(0,-16.9,21.10,37.18,'#8a8b81')(r);
  const ceiling=m(0x404a4e,.52,.18);
  box(0,7.89,-17.05,21.0,.29,37.4,ceiling,r);
  for(const z of [-32.2,-26.5,-21,-15.7,-9.6,-4.2]){
   wall(0,7.56,z,21.13,.28,.14,r,0x939d9d);
   strip(0,7.48,z,10.8,.22,0xe5f1ed,r);
  }
  for(const x of [-10.41,10.41]){
   wall(x,3.98,-17.10,.23,7.98,37.2,r,0xc3c5bf);
   for(let j=0;j<8;j++){
    const z=-1.42-j*4.43, s=Math.sign(x),l=x-.19*s;
    for(const y of [0,upper]){
     const skip=y===0&&x>0&&z<-14.3&&z>-19.9;
     if(!skip){
      wall(l,y+1.43,z,.08,2.85,3.92,r,j%2?0x4a696a:0x5c7067);
      wall(l-s*.07,y+1.46,z,.059,2.74,.043,r,0x858c83);
      wall(l-s*.088,y+2.77,z,.093,.092,3.94,r,0xa0aaa2);
      wall(l-s*.086,y+2.89,z,.17,.052,3.20,r,0xf6e2b6);
      if(j%3===0)sign(['GALERÍA','SERVICIOS','LOCALES'][j%3],l-s*.103,y+3.00,z,2.70,.22,r,{bg:'#434f50',size:82},-s*Math.PI/2);
     }
    }
   }
   for(const z of [-33.9,-26.65,-19.58,-12.49,-5.30,.64]){
    pole(x*.64,2.95,z,.16,5.90,m(0xb7bfbb,.43,.20),r);
    o.solid.push([x*.64-.15,x*.64+.15,z-.15,z+.15]);
   }
  }
  for(const x of [-7.75,7.75]){
   const deck=tile(x,-15.03,5.55,33.42,'#b7b4a7');deck(r);r.children.at(-1).position.y+=upper;
   wall(x,upper-.18,-15.03,5.55,.31,33.40,r,0x9ba5a4);
  }
  for(const [z,len] of [[-2.95,7.72],[-33.12,2.54]]){
   tile(0,z,10.24,len,'#b3b0a7')(r);r.children.at(-1).position.y+=upper;
   wall(0,upper-.16,z,10.41,.29,len,r,0x9ba5a4);
  }
  const railGlass=new T.MeshStandardMaterial({color:0x91c1be,roughness:.19,metalness:.10,transparent:true,opacity:.27,depthWrite:false,side:T.DoubleSide});
  for(const x of [-4.94,4.94]){
   box(x,upper+.52,-15.12,.029,.87,16.42,railGlass,r);
   box(x,upper+1.04,-15.12,.086,.07,16.43,m(railColor,.32,.49),r);
   for(let z=-23.0;z<=-6.9;z+=.84)box(x,upper+.50,z,.056,1.0,.047,m(railColor,.42,.35),r);
   wall(x,upper-.20,-15.1,.10,.41,16.4,r,0xa3aca9);
   for(let z=-22.5;z<-7;z+=1.55){
    const vent=pole(x-(Math.sign(x)*.06),upper-.18,z,.09,.028,m(0x485c5d,.41,.30),r);
    vent.rotation.z=Math.PI/2;
   }
  }
  box(0,upper+.52,-6.81,9.91,.85,.031,railGlass,r);wall(0,upper+1.01,-6.81,9.9,.072,.089,r,railColor);
  const steps=18,dz=(stairs.n-stairs.s)/steps,cStep=m(0x9a9f98,.48,.12);
  for(let i=0;i<steps;i++){
   const h=(i+1)*upper/steps,z=stairs.s+(i+.5)*dz;
   box(0,h*.5,z,4.89,h,-dz+.018,cStep,r);
   box(0,h+.011,z-dz*.43,4.83,.028,.083,m(0x515b59,.62),r);
  }
  for(const x of [stairs.a,stairs.b]){
   rod([x,.92,stairs.s],[x,upper+.92,stairs.n],.085,m(railColor,.44,.32),r);
   for(let k=0;k<=7;k++)wall(x,.51+k/7*upper,stairs.s+k/7*(stairs.n-stairs.s),.065,1.02,.051,r,railColor);
  }
  for(const x of [-3.62,3.62])wall(x,upper-.16,-27.51,2.34,.33,8.57,r,0x9fa7a5);
  wall(0,4.20,-35.39,21,8.4,.22,r,0xb4bbb5);
  wall(0,3.92,1.27,21,7.84,.18,r,glass);frameDiv(0,1.16,7.6,20.80,r);
  sign('RIVAS CENTRO',0,6.42,-35.18,7.12,.48,r,{bg:null,fg:'#324947',size:122});
  sign('GALERÍA ALTA',0,upper+2.46,-34.96,4.63,.32,r,{bg:'#556362',size:94});
  sign('SALIDA A LA PLAZA',0,2.72,1.12,4.63,.36,r,{bg:'#435d56',size:87},Math.PI);
  const bX=10.14,bZ=-17.12;
  wall(bX,1.53,bZ,.12,3.12,3.91,r,0x262b29);
  wall(bX-.072,2.53,bZ,.090,.065,3.68,r,0x767654);
  sign('BAMBÚ',bX-.136,2.72,bZ,2.83,.46,r,{bg:'#282c26',fg:'#f0d99e',size:132},-Math.PI/2);
  sign('B-27',bX-.141,1.97,bZ+1.21,.64,.18,r,{bg:null,fg:'#ccd1ba',size:92},-Math.PI/2);
  light(8.7,2.93,-17.1,0xe1b270,17,6,r);
  bench(-6.47,-11.72,2.17,Math.PI/2,r);bench(6.39,-22.3,2.12,Math.PI/2,r);
  for(const z of [-5.4,-12.95,-22.18,-29.65])light(0,6.85,z,0xf4f8e9,51,14,r);
  return o;
 }
 function bambuOld(){
  const o=base('bambu'),r=o.root;o.zone=[[-6.2,6.2,-17.74,1.2]];o.roof=4.15;
  o.link={kind:'rivas',x:0,z:.18,r:1.55,h:0};o.start=[0,-2.14];
  r.background=new T.Color(0x100d17);r.fog=new T.Fog(0x100d17,15,34);r.children[0].intensity=.24;r.children[1].intensity=.08;
  tile(0,-8.22,13.2,19.5,'#464246')(r);
  for(const x of [-6.48,6.48]){wall(x,2.08,-8.38,.22,4.20,19.55,r,0x171b1b);}
  for(const z of [-18.12,1.42])wall(0,2.08,z,13.42,4.2,.22,r,0x202221);
  wall(0,4.19,-8.2,13.42,.25,19.72,r,0x181b1c);
  for(const z of [-16.12,-12.67,-9.10,-5.60,-2.14]){
   wall(0,3.87,z,12.77,.16,.12,r,0x39393a);
   for(const x of [-4.51,4.51])strip(x,3.79,z,.48,.12,x<0?0xd760ab:0x73c0cd,r);
  }
  const bamboo=m(0xb1884a,.76),node=m(0x8c6438,.81);
  for(const x of [-6.26,6.26])for(let i=0;i<44;i++){
   const z=.9-i*.418,h=3.52+(i%7)*.043;
   const o=pole(x,h*.5,z,.042+(i%3)*.008,h,bamboo,r);o.rotation.z=(i%5-2)*.048;
   for(let j=1;j<=6;j++)pole(x,h*j/7,z,.050,.055,node,r);
  }
  // Old Rivas Centro bar: lighting, bamboo and the panda motif, not a measured floor plan.
  const stageY=.35;
  box(0,stageY*.5,-16.62,7.72,stageY,2.62,m(0x424044),r);o.solid.push([-3.8,3.8,-17.8,-15.4]);
  box(0,.99,-16.10,3.2,1.28,.84,m(0x28282d),r);
  const display=lit(0x80557e,.92);
  box(0,2.61,-18.0,6.42,1.89,.054,display,r);
  sign('BAMBÚ',0,2.82,-17.963,5.42,.78,r,{bg:null,fg:'#fff0cd',size:145});
  sign('RIVAS',0,2.19,-17.957,3.30,.37,r,{bg:null,fg:'#ffe0e7',size:122});
  for(const x of [-3.85,3.85]){
   box(x,1.78,-17.46,.60,2.51,.45,m(0x151617),r);
   strip(x,2.81,-17.19,.33,.06,0x776a94,r);
  }
  box(4.91,.59,-8.9,1.41,1.18,8.21,m(0x4e3e3a),r);
  box(4.87,1.22,-8.9,1.65,.12,8.46,m(0x9d7958,.46),r);
  box(4.12,.91,-8.9,.045,.051,8.12,lit(0xbc66a1,.54),r);
  o.solid.push([4.04,6.20,-13.31,-4.63]);
  for(let i=0;i<17;i++)pole(5.96,1.50+(i%3)*.30,-12.67+i*.42,.067+(i%3)*.017,.25,m([0x626e48,0x7d4a36,0x547775][i%3]),r);
  const pandaCanvas=document.createElement('canvas');pandaCanvas.width=pandaCanvas.height=256;
  const g=pandaCanvas.getContext('2d');
  function oval(x,y,rX,rY,col,a=0){g.beginPath();g.ellipse(x,y,rX,rY,a,0,Math.PI*2);g.fillStyle=col;g.fill();}
  oval(71,73,28,30,'#171920');oval(185,73,28,30,'#171920');oval(128,133,91,75,'#efe3d5');oval(92,131,19,23,'#191821',.40);oval(165,131,19,23,'#191821',-.40);oval(129,153,13,9,'#171920');oval(91,127,4,5,'#f9eee2');oval(166,127,4,5,'#f9eee2');
  const tx=new T.CanvasTexture(pandaCanvas);tx.colorSpace=T.SRGBColorSpace;
  const pl=new T.Mesh(new T.PlaneGeometry(1.34,1.34),new T.MeshBasicMaterial({map:tx,alphaTest:.1,transparent:true,side:T.DoubleSide}));pl.position.set(-6.105,2.4,-7.2);pl.rotation.y=Math.PI/2;r.add(pl);
  for(const z of [-12.64,-8.67,-4.31]){
   box(-5.41,.34,z,1.36,.68,1.72,m(0x523d50),r);o.solid.push([-6.08,-4.73,z-.80,z+.80]);
   strip(-5.40,.703,z,1.33,1.66,0x4e3e54,r);
  }
  sign('GALERÍA',0,2.78,1.265,3.0,.40,r,{bg:'#425a50',size:104},Math.PI);
  light(2.85,3.11,-2.86,0x7797d5,11,9,r);light(-4.42,3.12,-8.01,0xef5098,21,13,r);
  light(3.12,3.12,-10.65,0xa75eab,23,11,r);light(-2.01,3.53,-16.05,0xb1468b,29,15,r);
  light(2.76,3.13,-13.95,0x629cc7,24,12,r);
  return o;
 }
