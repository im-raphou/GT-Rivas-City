import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import WebSocket from 'ws';

test('sala compartida: poses, aislamiento por origen, bajas y aforo',async t=>{
  const server=spawn(process.execPath,['online.mjs'],{cwd:new URL('.',import.meta.url),env:{...process.env,PORT:'0',HOST:'127.0.0.1',RIVAS_ORIGINS:''}});
  t.after(()=>server.kill());
  const [line]=await once(server.stdout,'data');
  const origin=String(line).trim().split(' ').at(-1),url=origin.replace(/^http/,'ws')+'/rivas-online';
  const client=async(v=1)=>{
    const ws=new WebSocket(url,{origin});const data=[];
    t.after(()=>ws.terminate());
    ws.on('message',m=>data.push(JSON.parse(m)));
    await once(ws,'open');ws.send(JSON.stringify({t:'join',v}));return [ws,data];
  };
  const poll=async fn=>{
    for(let i=0;i<60;i++){const value=fn();if(value)return value;await new Promise(r=>setTimeout(r,45));}
    assert.fail('No llegó el estado esperado');
  };
  assert.equal((await fetch(origin+'/')).status,200);
  assert.equal((await fetch(origin+'/movil.html')).status,200);
  assert.equal((await fetch(origin+'/assets/online.mjs')).status,404);
  assert.equal((await fetch(origin+'/README.md')).status,404);
  const external=new WebSocket(url,{origin:'https://example.invalid'});
  const [externalError]=await once(external,'error');
  assert.match(externalError.message,/403/);
  const [badVersion]=await client(0);
  assert.equal((await once(badVersion,'close'))[0],1008);
  const [a,ma]=await client(),[b,mb]=await client();
  const aw=await poll(()=>ma.find(m=>m.t==='welcome'));
  const bw=await poll(()=>mb.find(m=>m.t==='welcome'));
  assert.notEqual(aw.id,bw.id);
  const pose={t:'pose',kind:'car',out:true,model:'kumo',color:0x9abbfe,lights:true,brake:false,pitch:.012,roll:0,speed:14,x:188.71,y:-1,z:-23,yaw:1.04};
  a.send(JSON.stringify({...pose,id:bw.id}));
  b.send(JSON.stringify({t:'pose',kind:'foot',out:true,x:188.95,y:-1,z:-22,yaw:.61}));
  const observed=await poll(()=>mb.find(m=>m.count===2&&m.players.find(([id,p])=>id===aw.id&&p.x===188.71)));
  assert.equal(observed.players.find(([id])=>id===aw.id)[1].model,'kumo');
  assert.ok(await poll(()=>ma.find(m=>m.count===2&&m.players.find(([id,p])=>id===bw.id&&p.kind==='foot'))));
  a.send(JSON.stringify({...pose,out:false}));
  let mark=mb.length;
  assert.ok(await poll(()=>mb.slice(mark).find(m=>m.count===2&&!m.players.some(([id])=>id===aw.id))));
  for(let i=0;i<4;i++)a.send(JSON.stringify({...pose,x:88888}));
  assert.equal((await once(a,'close'))[0],1008);
  mark=mb.length;
  assert.ok(await poll(()=>mb.slice(mark).find(m=>m.count===1)));
  const others=await Promise.all(Array.from({length:15},()=>client()));
  for(const [,data] of others)assert.ok(await poll(()=>data.find(m=>m.t==='welcome')));
  const full=new WebSocket(url,{origin});assert.match((await once(full,'error'))[0].message,/503/);
  assert.equal((await (await fetch(origin+'/salud')).json()).players,16);
});
