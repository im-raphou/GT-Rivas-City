import http from 'node:http';
import fs from 'node:fs/promises';
import { createReadStream } from 'node:fs';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { WebSocket, WebSocketServer } from 'ws';

// Single ephemeral room. No account, chat, identity, persistence, or remote physics.
const PORT = Number(process.env.PORT ?? 8787);
const HOST = process.env.HOST ?? '127.0.0.1';
const WEB = fileURLToPath(new URL('../docs/', import.meta.url));
const PROTOCOL = 1;
const CAPACITY = 16;
const TICK = 100;
const MODELS = new Set(['hatch','coupe','gt','kumo','regente','offroad']);
const LOOPBACK = new Set(['localhost', '127.0.0.1', '[::1]']);
const extraOrigins = new Set((process.env.RIVAS_ORIGINS ?? '').split(',').map(s=>s.trim()).filter(Boolean).map(s=>new URL(s).origin));
const hosts = new Set([...extraOrigins].map(s=>new URL(s).host));
const mime = {'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.jpg':'image/jpeg','.txt':'text/plain; charset=utf-8'};
const round = (n, f=100)=>Math.round(n*f)/f;
const number = (n,min,max)=>typeof n==='number' && Number.isFinite(n) && n>=min && n<=max;
const acceptHost = raw=>{
  if(typeof raw!=='string')return false;
  try {const u=new URL('http://'+raw);return u.host===raw && (LOOPBACK.has(u.hostname)||hosts.has(raw));} catch {return false;}
};

function validPose(m) {
  if(m?.t!=='pose'||(m.kind!=='car'&&m.kind!=='foot')||typeof m.out!=='boolean')return null;
  if(!number(m.x,-2750,4050)||!number(m.z,-4000,4400)||!number(m.y,-200,550)||!number(m.yaw,-3.15,3.15))return null;
  const pose={kind:m.kind,out:m.out,x:round(m.x),y:round(m.y),z:round(m.z),yaw:round(m.yaw,1000)};
  if(m.kind==='car'){
    if(!MODELS.has(m.model)||!number(m.speed,-35,115)||!number(m.pitch,-1.2,1.2)||!number(m.roll,-1.2,1.2)||
      !Number.isInteger(m.color)||!number(m.color,0,0xffffff)||typeof m.lights!=='boolean'||typeof m.brake!=='boolean')return null;
    Object.assign(pose,{model:m.model,speed:round(m.speed),pitch:round(m.pitch,1000),roll:round(m.roll,1000),
      color:m.color,lights:m.lights,brake:m.brake});
  }
  return pose;
}
const peers=new Map();
let serial=0;
const wss=new WebSocketServer({noServer:true,maxPayload:1024,perMessageDeflate:false});
const server=http.createServer(async(req,res)=>{
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Referrer-Policy','no-referrer');
  if(!acceptHost(req.headers.host)){res.writeHead(400).end();return;}
  if(req.method!=='GET'&&req.method!=='HEAD'){res.writeHead(405,{'Allow':'GET, HEAD'}).end();return;}
  const path=(req.url??'').split('?')[0];
  if(path==='/salud'){
    res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'});
    res.end(req.method==='HEAD'?undefined:JSON.stringify({ok:true,protocol:PROTOCOL,players:peers.size,capacity:CAPACITY}));return;
  }
  const route=path==='/'?'index.html':path.slice(1);
  if(!/^(?:index\.html|movil\.html|(?:assets|datos|media)\/[a-zA-Z0-9._-]+)$/.test(route)){
    res.writeHead(404).end();return;
  }
  const file=resolve(WEB,route),type=mime[extname(route)];
  if(!type||!file.startsWith(resolve(WEB)+sep)){res.writeHead(404).end();return;}
  try{
    const stat=await fs.stat(file);
    if(!stat.isFile()){res.writeHead(404).end();return;}
    res.writeHead(200,{'Content-Type':type,'Content-Length':stat.size,'Cache-Control':'no-cache'});
    if(req.method==='HEAD')res.end();
    else createReadStream(file).on('error',()=>res.destroy()).pipe(res);
  }catch{res.writeHead(404).end();}
});
server.on('upgrade',(req,socket,head)=>{
  const origin=req.headers.origin;
  const deny=(status)=>{socket.end('HTTP/1.1 '+status+'\r\nConnection: close\r\nContent-Length: 0\r\n\r\n');};
  if(req.url!=='/rivas-online'||!acceptHost(req.headers.host))return deny('404 Not Found');
  if(!extraOrigins.has(origin)&&!LOOPBACK.has((()=>{try{return new URL(origin).hostname;}catch{return '';}})()))return deny('403 Forbidden');
  if(!extraOrigins.has(origin)&&origin!=='http://'+req.headers.host&&origin!=='https://'+req.headers.host)return deny('403 Forbidden');
  if(peers.size>=CAPACITY)return deny('503 Service Unavailable');
  wss.handleUpgrade(req,socket,head,ws=>wss.emit('connection',ws));
});
wss.on('connection',ws=>{
  const id=++serial;
  const peer={id,pose:null,at:0,alive:true,tokens:22,credit:Date.now(),bad:0,ready:false};
  peers.set(ws,peer);
  ws.on('error',()=>ws.terminate());
  ws.on('close',()=>peers.delete(ws));
  ws.on('pong',()=>{peer.alive=true;});
  const hello=setTimeout(()=>{if(!peer.ready)ws.close(1008,'Versión no identificada');},4500);
  ws.on('close',()=>clearTimeout(hello));
  ws.on('message',(message,binary)=>{
    const at=Date.now();
    peer.tokens=Math.min(22,peer.tokens+(at-peer.credit)*.018);
    peer.credit=at;
    if(--peer.tokens<0){ws.close(1008,'Demasiados mensajes');return;}
    let m;
    try{if(binary)throw new Error();m=JSON.parse(message);}catch{if(++peer.bad>=4)ws.close(1008,'Mensaje inválido');return;}
    if(!peer.ready){
      if(m?.t!=='join'||m.v!==PROTOCOL){ws.close(1008,'Versión no compatible');return;}
      peer.ready=true;
      ws.send(JSON.stringify({t:'welcome',id,capacity:CAPACITY}));
      return;
    }
    const pose=validPose(m);
    if(!pose){if(++peer.bad>=4)ws.close(1008,'Posición inválida');return;}
    peer.at=at;
    peer.pose=pose;
  });
});
const snapshot=setInterval(()=>{
  const at=Date.now(),live=[...peers.values()].filter(p=>p.ready);
  if(!live.length)return;
  const packet=JSON.stringify({t:'frame',count:live.length,players:live.filter(p=>p.pose?.out&&at-p.at<3200).map(p=>[p.id,p.pose])});
  for(const [ws,p] of peers)if(p.ready&&ws.readyState===WebSocket.OPEN){
    if(ws.bufferedAmount>64*1024){ws.terminate();continue;}
    ws.send(packet);
  }
},TICK);
const heartbeat=setInterval(()=>{
  for(const [ws,p] of peers){
    if(!p.alive){ws.terminate();continue;}
    p.alive=false;ws.ping();
  }
},12000);
server.listen(PORT,HOST,()=>console.log('Rivas online en http://'+HOST+':'+server.address().port));
const stop=()=>{
  clearInterval(snapshot);clearInterval(heartbeat);
  for(const ws of peers.keys())ws.terminate();
  wss.close();server.close();
};
process.on('SIGINT',stop);
process.on('SIGTERM',stop);
