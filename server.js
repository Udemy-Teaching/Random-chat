const http=require('http');
const {WebSocketServer}=require('ws');
const PORT=process.env.PORT||3000;
// Page is embedded so the whole site is flat files (no folders) —
// that makes uploading to GitHub from a phone actually work.
const PAGE="<!doctype html><html lang=\"en\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">\n<title>Stranger Chat \u2014 Anonymous Text Chat</title>\n<style>\n*{box-sizing:border-box}body{margin:0;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:#0f1220;color:#eef0ff;display:flex;flex-direction:column;height:100dvh}\nheader{padding:14px 18px;display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #262b45}\nh1{font-size:20px;margin:0}h1 span{color:#7c8cff}#online{font-size:13px;color:#9aa3c7}\n#chat{flex:1;overflow-y:auto;padding:18px;display:flex;flex-direction:column;gap:8px;max-width:760px;width:100%;margin:0 auto}\n.sys{align-self:center;color:#9aa3c7;font-size:13px;text-align:center;max-width:90%}\n.bubble{max-width:78%;padding:10px 14px;border-radius:18px;line-height:1.4;word-wrap:break-word;white-space:pre-wrap}\n.me{align-self:flex-end;background:#4f63ff;color:#fff;border-bottom-right-radius:4px}\n.them{align-self:flex-start;background:#222842;border-bottom-left-radius:4px}\n#typing{height:20px;font-size:12px;color:#9aa3c7;max-width:760px;width:100%;margin:0 auto;padding:0 18px}\nfooter{padding:12px;border-top:1px solid #262b45}\n.row{max-width:760px;margin:0 auto;display:flex;gap:8px}\nbutton{border:0;border-radius:12px;padding:12px 16px;font-weight:600;cursor:pointer;font-size:15px}\n#next{background:#2a3050;color:#eef0ff}#report{background:transparent;color:#ff8f8f;border:1px solid #5a2b35;padding:12px 10px}#send{background:#4f63ff;color:#fff}\ninput{flex:1;border:1px solid #333a5e;background:#171b30;color:#eef0ff;border-radius:12px;padding:12px;font-size:16px;outline:none}\nbutton:disabled,input:disabled{opacity:.45;cursor:not-allowed}\n#gate{position:fixed;inset:0;background:rgba(8,10,20,.94);display:flex;align-items:center;justify-content:center;padding:20px;z-index:5}\n.card{background:#171b30;border:1px solid #2c3358;border-radius:20px;padding:28px;max-width:420px;text-align:center}\n.card p{color:#b9c0dd;line-height:1.55;font-size:14px}\n#start{background:#4f63ff;color:#fff;width:100%;padding:14px;font-size:16px}\n</style></head><body>\n<div id=\"gate\"><div class=\"card\"><h1>Stranger <span>Chat</span></h1>\n<p>Anonymous text chat with a random stranger. No sign-up, no video, chats are not saved.</p>\n<p><b>18+ only.</b> Never share your name, phone, address, photos or passwords. Anyone can say anything \u2014 leave any chat instantly with <b>Next</b>, or tap <b>Report</b> to end it and block that stranger from matching you again.</p>\n<button id=\"start\">I am 18+ \u2014 Start chatting</button></div></div>\n<header><h1>Stranger <span>Chat</span></h1><div id=\"online\">connecting\u2026</div></header>\n<div id=\"chat\"></div><div id=\"typing\"></div>\n<footer><div class=\"row\"><button id=\"next\" disabled>Next</button><button id=\"report\" disabled title=\"End this chat and block this stranger\">Report</button>\n<input id=\"box\" placeholder=\"Type a message\u2026\" maxlength=\"1000\" disabled autocomplete=\"off\">\n<button id=\"send\" disabled>Send</button></div></footer>\n<script>\nconst chat=document.getElementById('chat'),box=document.getElementById('box'),sendB=document.getElementById('send'),nextB=document.getElementById('next'),reportB=document.getElementById('report'),typing=document.getElementById('typing');\nlet ws,matched=false,typingTimer;\nfunction add(text,cls){const d=document.createElement('div');d.className=cls;d.textContent=text;chat.appendChild(d);chat.scrollTop=chat.scrollHeight;}\nfunction setState(on){matched=on;box.disabled=!on;sendB.disabled=!on;nextB.disabled=false;reportB.disabled=!on;if(on)box.focus();}\nfunction connect(){ws=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host);\n ws.onopen=()=>{add('Looking for a stranger\u2026','sys');ws.send(JSON.stringify({type:'find'}));};\n ws.onmessage=e=>{const m=JSON.parse(e.data);\n  if(m.type==='online')document.getElementById('online').textContent=m.count+' online';\n  if(m.type==='waiting')add('Waiting for someone to join\u2026','sys');\n  if(m.type==='matched'){add('You are now chatting with a random stranger. Say hi!','sys');setState(true);}\n  if(m.type==='msg'){typing.textContent='';add(m.text,'bubble them');}\n  if(m.type==='typing'){typing.textContent='Stranger is typing\u2026';clearTimeout(typingTimer);typingTimer=setTimeout(()=>typing.textContent='',1500);}\n  if(m.type==='partner_left'){add('Stranger disconnected. Tap Next for someone new.','sys');setState(false);}\n  if(m.type==='system')add(m.text,'sys');};\n ws.onclose=()=>{add('Connection lost. Refresh to reconnect.','sys');setState(false);nextB.disabled=true;};}\ndocument.getElementById('start').onclick=()=>{document.getElementById('gate').remove();connect();};\nfunction sendMsg(){const t=box.value.trim();if(!t||!matched)return;add(t,'bubble me');ws.send(JSON.stringify({type:'msg',text:t}));box.value='';}\nsendB.onclick=sendMsg;\nbox.addEventListener('keydown',e=>{if(e.key==='Enter')sendMsg();});\nlet lastTyping=0;box.addEventListener('input',()=>{const n=Date.now();if(matched&&n-lastTyping>1500){lastTyping=n;ws.send(JSON.stringify({type:'typing'}));}});\nreportB.onclick=()=>{if(!matched)return;ws.send(JSON.stringify({type:'report'}));chat.innerHTML='';typing.textContent='';setState(false);add('Reported. That stranger is blocked from matching you again. Looking for someone new\u2026','sys');ws.send(JSON.stringify({type:'find'}));};\nnextB.onclick=()=>{chat.innerHTML='';typing.textContent='';setState(false);add('Looking for a stranger\u2026','sys');ws.send(JSON.stringify({type:'find'}));};\n</script></body></html>\n";
const server=http.createServer((req,res)=>{
 if(req.url==='/health'){res.writeHead(200,{'Content-Type':'text/plain'});return res.end('ok');}
 res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'});
 res.end(PAGE);
});
const wss=new WebSocketServer({server,maxPayload:4096});
const pairs=new Map(); let queue=[]; let online=0; let nextId=1;
const blockedPairs=new Set();          // "idA|idB" who must not rematch after a report
const reportLog=new Map();             // ip -> [timestamps]; 3 reports in an hour = 1h match ban
const bannedUntil=new Map();           // ip -> timestamp
const send=(ws,o)=>{if(ws&&ws.readyState===1)ws.send(JSON.stringify(o));};
const broadcast=()=>wss.clients.forEach(c=>send(c,{type:'online',count:online}));
const pairKey=(a,b)=>a.id<b.id?a.id+'|'+b.id:b.id+'|'+a.id;
function unpair(ws,notify=true){const p=pairs.get(ws);if(p){pairs.delete(ws);pairs.delete(p);if(notify)send(p,{type:'partner_left'});}queue=queue.filter(q=>q!==ws);}
function findPartner(ws){
 unpair(ws,false);
 if((bannedUntil.get(ws.ip)||0)>Date.now())return send(ws,{type:'system',text:'You have been reported several times, so matching is paused for a while. Try again later.'});
 const i=queue.findIndex(q=>q!==ws&&q.readyState===1&&!blockedPairs.has(pairKey(ws,q))&&(bannedUntil.get(q.ip)||0)<=Date.now());
 if(i>=0){const p=queue.splice(i,1)[0];pairs.set(ws,p);pairs.set(p,ws);send(ws,{type:'matched'});send(p,{type:'matched'});}
 else{if(!queue.includes(ws))queue.push(ws);send(ws,{type:'waiting'});}
}
wss.on('connection',(ws,req)=>{
 online++;broadcast();ws.msgTimes=[];ws.id=nextId++;
 ws.ip=String(req.headers['x-forwarded-for']||req.socket.remoteAddress||'').split(',')[0].trim();
 ws.on('message',raw=>{let m;try{m=JSON.parse(raw);}catch{return;}
  if(m.type==='find')return findPartner(ws);
  if(m.type==='stop'){unpair(ws);return send(ws,{type:'stopped'});}
  if(m.type==='report'){const p=pairs.get(ws);if(!p)return;
   blockedPairs.add(pairKey(ws,p));
   const now=Date.now();const log=(reportLog.get(p.ip)||[]).filter(t=>now-t<3600000);log.push(now);reportLog.set(p.ip,log);
   if(log.length>=3)bannedUntil.set(p.ip,now+3600000);
   unpair(ws,false);send(p,{type:'partner_left'});return;}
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
