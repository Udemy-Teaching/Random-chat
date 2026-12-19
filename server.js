const http=require('http'),fs=require('fs'),path=require('path');
const {WebSocketServer}=require('ws');
const PORT=process.env.PORT||3000;
const server=http.createServer((req,res)=>{
 if(req.url==='/health'){res.writeHead(200,{'Content-Type':'text/plain'});return res.end('ok');}
 const file=path.join(__dirname,'public','index.html');
 fs.readFile(file,(e,d)=>{if(e){res.writeHead(500);return res.end('error');}
 res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'});res.end(d);});
});
const wss=new WebSocketServer({server,maxPayload:4096});
let waiting=null; const pairs=new Map(); let online=0;
const send=(ws,o)=>{if(ws&&ws.readyState===1)ws.send(JSON.stringify(o));};
const broadcast=()=>wss.clients.forEach(c=>send(c,{type:'online',count:online}));
function unpair(ws,notify=true){const p=pairs.get(ws);if(p){pairs.delete(ws);pairs.delete(p);if(notify)send(p,{type:'partner_left'});}if(waiting===ws)waiting=null;}
function findPartner(ws){unpair(ws);if(waiting&&waiting!==ws&&waiting.readyState===1){const p=waiting;waiting=null;pairs.set(ws,p);pairs.set(p,ws);send(ws,{type:'matched'});send(p,{type:'matched'});}else{waiting=ws;send(ws,{type:'waiting'});}}
wss.on('connection',ws=>{online++;broadcast();ws.msgTimes=[];
 ws.on('message',raw=>{let m;try{m=JSON.parse(raw);}catch{return;}
  if(m.type==='find')return findPartner(ws);
  if(m.type==='stop'){unpair(ws);return send(ws,{type:'stopped'});}
  if(m.type==='typing'){const p=pairs.get(ws);if(p)send(p,{type:'typing'});return;}
  if(m.type==='msg'){const p=pairs.get(ws);if(!p)return;
   const now=Date.now();ws.msgTimes=ws.msgTimes.filter(t=>now-t<10000);
   if(ws.msgTimes.length>=20)return send(ws,{type:'system',text:'Slow down a little.'});
   ws.msgTimes.push(now);
   const text=String(m.text||'').slice(0,1000).trim();if(text)send(p,{type:'msg',text});}
 });
 ws.on('close',()=>{online--;unpair(ws);broadcast();});
 ws.on('error',()=>{});
});
setInterval(()=>wss.clients.forEach(c=>{if(c.readyState===1)c.ping();}),30000);
server.listen(PORT,()=>console.log('Stranger Chat on '+PORT));
