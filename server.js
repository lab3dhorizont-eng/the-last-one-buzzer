const express=require("express"),http=require("http"),path=require("path");
const {Server}=require("socket.io"); const app=express(),server=http.createServer(app),io=new Server(server);
app.use(express.static(path.join(__dirname,"public")));
let players=[],first=null,active=false,nextId=1,scene="waiting";
let challenge={title:"PROSSIMA SFIDA",description:"Preparati a giocare!"},secondsLeft=30,timerEndsAt=null,timerInterval=null;
const snapshot=()=>({players,first,active,scene,challenge,secondsLeft,timerEndsAt});
const state=()=>io.emit("state",snapshot());
function stopTimer(){if(timerInterval)clearInterval(timerInterval);timerInterval=null;timerEndsAt=null;}
function startTimer(n){stopTimer();secondsLeft=Math.max(1,Math.min(600,Number(n)||30));timerEndsAt=Date.now()+secondsLeft*1000;timerInterval=setInterval(()=>{secondsLeft=Math.max(0,Math.ceil((timerEndsAt-Date.now())/1000));if(!secondsLeft)stopTimer();state();},250);state();}
io.on("connection",s=>{
 s.emit("state",snapshot());
 s.on("join",raw=>{let name=String(raw||"").trim().slice(0,20);if(!name)return;let p=players.find(x=>x.socketId===s.id);if(!p){p={id:nextId++,name,socketId:s.id};players.push(p);}else p.name=name;s.data.playerId=p.id;state();s.emit("joined",{id:p.id,name:p.name});});
 s.on("buzz",()=>{let p=players.find(x=>x.socketId===s.id);if(!p||!active||first)return;first={id:p.id,name:p.name,at:Date.now()};scene="buzzer";state();});
 s.on("host:start",()=>{active=true;first=null;scene="buzzer";state();});
 s.on("host:reset",()=>{first=null;active=false;scene="waiting";stopTimer();state();});
 s.on("host:clear",()=>{players=[];first=null;active=false;scene="waiting";stopTimer();state();});
 s.on("host:scene",v=>{if(!["waiting","challenge","buzzer","elimination","winner"].includes(v))return;scene=v;if(v!=="buzzer")active=false;state();});
 s.on("host:challenge",d=>{challenge={title:String(d?.title||"PROSSIMA SFIDA").slice(0,70),description:String(d?.description||"").slice(0,180)};scene="challenge";active=false;state();});
 s.on("host:timer",startTimer);s.on("host:timer:stop",()=>{stopTimer();secondsLeft=0;state();});
});
server.listen(process.env.PORT||3000,"0.0.0.0",()=>console.log("THE LAST ONE BUZZER REGIA pronto"));
