// Учебный сервер для проверки тестовой версии «Основы». НЕ для пациентов: данные в памяти, без шифрования и проверки пользователей.
// Запуск: node server-mock/mock.js → http://localhost:8787 ; в config.js укажите apiBase: "/api/v1". Пароль сотрудника: test
const http=require('http'),fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'..');
const db={patients:{},appeals:[],messages:{},cal:[],reminders:[],feedback:[],diary:[],events:[]};let n=0;
const json=(res,code,o)=>{res.writeHead(code,{'Content-Type':'application/json'});res.end(o==null?'':JSON.stringify(o));};
http.createServer((req,res)=>{let body='';req.on('data',c=>body+=c);req.on('end',()=>{
 const u=new URL(req.url,'http://x'); const b=body?JSON.parse(body):{}; const auth=(req.headers.authorization||'').replace('Bearer ','');
 if(u.pathname.startsWith('/api/v1')){ const p=u.pathname.slice(7); const m=req.method;
  if(p==='/auth/patient/register'){const id='u'+(++n);db.patients[id]={id,account:b,state:null};return json(res,200,{token:'T-'+id,id});}
  // Вход по телефону: в учебном сервере СМС не отправляется; код «0000» — ошибка (для проверки), любой другой из 4 цифр подходит
  if(p==='/auth/sms'){return json(res,200,{ok:1});}
  if(p==='/auth/verify'){if(!/^\d{4}$/.test(b.code||'')||b.code==='0000')return json(res,401,{});let x=Object.values(db.patients).find(q=>q.account.phone===b.phone);if(!x){const id='u'+(++n);x=db.patients[id]={id,account:{phone:b.phone,name:''},state:null,coTasks:[]};}return json(res,200,{token:'T-'+x.id,id:x.id});}
  if(p==='/auth/staff/login'){return b.password==='test'?json(res,200,{token:'STAFF'}):json(res,401,{});}
  const pid=auth.startsWith('T-')?auth.slice(2):null;
  if(p.startsWith('/me')){ if(!pid||!db.patients[pid])return json(res,401,{});
   if(p==='/me/state'&&m==='PUT'){db.patients[pid].state=b.state;return json(res,204);}
   if(p==='/me/state'&&m==='GET')return json(res,200,{state:db.patients[pid].state});
   if(p==='/me/appeals'){db.appeals.push({id:'a'+(++n),pid,ch:b.channel==='ai_escalation'?'Чат · ИИ → куратор':b.channel==='diary'?'Дневник симптомов':b.channel==='route'?'Маршрут':b.channel,text:b.text,hot:!!b.hot,open:true,when:'сейчас',transcript:b.transcript});return json(res,200,{ok:1});}
   if(p==='/me/messages'&&m==='GET')return json(res,200,{items:db.messages[pid]||[]});
   if(p==='/me/messages'&&m==='POST'){(db.messages[pid]=db.messages[pid]||[]).push({from:'patient',text:b.text});db.appeals.push({id:'a'+(++n),pid,ch:'Открытая линия',text:b.text,hot:false,open:true,when:'сейчас'});return json(res,200,{ok:1});}
   if(p==='/me/reminders'){db.reminders.push(Object.assign({pid},b));return json(res,200,{ok:1});}
   if(p==='/me/feedback'){db.feedback.push(b);return json(res,200,{ok:1});}
   if(p==='/me/diary'){db.diary.push(b);return json(res,200,{ok:1});}
   if(p==='/me/events'){db.events.push(b);return json(res,200,{ok:1});}
   if(p==='/me/coordinator-task'){const x=db.patients[pid];(x.coTasks=x.coTasks||[]).push(b);return json(res,200,{ok:1});}
  }
  // Чтение документа: учебный сервер файлы НЕ читает и НЕ хранит — тело запроса сразу отбрасывается
  if(p==='/ai/doc-scan'){return json(res,200,{type:'unreadable'});}
  if(p.startsWith('/curator')){ if(auth!=='STAFF')return json(res,401,{});
   if(p==='/curator/patients')return json(res,200,{items:Object.values(db.patients).map(x=>({coTasks:x.coTasks||[],id:x.id,name:x.account.name||(x.state&&x.state.account&&x.state.account.name)||'Пациент',city:x.account.city,kind:'Нога · голень справа',sec:false,stage:1,total:11,day:3,last:'сегодня',flags:[],hot:false,streak:0,docs:'0 из 12',goal:x.state&&x.state.goal,phone:x.account.phone}))});
   if(p==='/curator/appeals')return json(res,200,{items:db.appeals});
   if(p==='/curator/calendar'&&m==='GET')return json(res,200,{items:db.cal});
   if(p==='/curator/calendar'&&m==='POST'){db.cal.push({d:'+30',t:'—',who:b.patientId,what:b.what});return json(res,200,{ok:1});}
   let mr=p.match(/^\/curator\/patients\/(.+)\/route$/); if(mr&&m==='POST'){const st=db.patients[mr[1]]&&db.patients[mr[1]].state; if(!st)return json(res,404,{}); st.flow=st.flow||{}; st.flow.st=st.flow.st||{}; const key=b.stage??b.step; st.flow.st[key]=Object.assign({},st.flow.st[key],{st:b.status,src:b.source,conf:b.confirmed?1:0,date:new Date().toISOString().slice(0,10)}); return json(res,200,{ok:1});}
   let mc=p.match(/^\/curator\/patients\/(.+)\/coordinator-tasks\/(.+)\/close$/); if(mc){const x=db.patients[mc[1]];(x&&x.coTasks||[]).forEach(t=>{if(t.id===mc[2])t.open=0;});return json(res,200,{ok:1});}
   let mm=p.match(/^\/curator\/patients\/(.+)\/state$/); if(mm)return json(res,200,{state:db.patients[mm[1]].state});
   mm=p.match(/^\/curator\/appeals\/(.+)\/(reply|close)$/); if(mm){const a=db.appeals.find(x=>x.id===mm[1]); if(mm[2]==='close')a.open=false; else (db.messages[a.pid]=db.messages[a.pid]||[]).push({from:'curator',author:'Куратор',text:b.text}); return json(res,200,{ok:1});}
  }
  if(p==='/__db')return json(res,200,db);
  return json(res,404,{});
 }
 let f=path.join(ROOT,decodeURIComponent(u.pathname==='/'?'/index.html':u.pathname)); if(!fs.existsSync(f)){res.writeHead(404);return res.end();}
 const ext=path.extname(f); res.writeHead(200,{'Content-Type':{'.html':'text/html; charset=utf-8','.js':'text/javascript','.json':'application/json','.webmanifest':'application/manifest+json','.jpg':'image/jpeg','.png':'image/png','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.webp':'image/webp','.woff2':'font/woff2','.woff':'font/woff','.gif':'image/gif'}[ext]||'application/octet-stream'}); fs.createReadStream(f).pipe(res);
});}).listen(8787,()=>console.log('mock on 8787'));
