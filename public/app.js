const socket=io(),params=new URLSearchParams(location.search),mode=params.get("view"),host=document.getElementById("host"),player=document.getElementById("player"),display=document.getElementById("display"),isDisplay=mode==="display";
if(isDisplay){host.classList.add("hidden");display.classList.remove("hidden");}else if(mode==="join"){host.classList.add("hidden");player.classList.remove("hidden");}
if(!isDisplay&&!params.has("view")){const url=location.origin+"/?view=join";document.getElementById("joinurl").textContent=url;document.getElementById("obsurl").textContent=location.origin+"/?view=display";if(window.QRCode)new QRCode(document.getElementById("qr"),{text:url,width:116,height:116});}
let myName="";document.getElementById("join")?.addEventListener("click",()=>{const n=document.getElementById("name").value.trim();if(!n)return alert("Scrivi il tuo nome!");myName=n;socket.emit("join",n);});
socket.on("joined",d=>document.getElementById("joinedmsg").textContent="Sei dentro, "+d.name+"! Aspetta il via.");
document.getElementById("buzz")?.addEventListener("click",()=>socket.emit("buzz"));
document.getElementById("start")?.addEventListener("click",()=>socket.emit("host:start"));
document.getElementById("reset")?.addEventListener("click",()=>socket.emit("host:reset"));
document.getElementById("clear")?.addEventListener("click",()=>{if(confirm("Cancellare tutti i concorrenti?"))socket.emit("host:clear");});
document.querySelectorAll("[data-scene]").forEach(b=>b.addEventListener("click",()=>socket.emit("host:scene",b.dataset.scene)));
document.getElementById("showChallenge")?.addEventListener("click",()=>socket.emit("host:challenge",{title:document.getElementById("challengeTitle").value,description:document.getElementById("challengeDescription").value}));
document.getElementById("startTimer")?.addEventListener("click",()=>socket.emit("host:timer",document.getElementById("timerSeconds").value));
document.getElementById("stopTimer")?.addEventListener("click",()=>socket.emit("host:timer:stop"));
const scenes=["waiting","challenge","buzzer","elimination","winner"];
socket.on("state",s=>{
 if(document.getElementById("count")){document.getElementById("count").textContent=s.players.length;document.getElementById("status").textContent=s.first?"PREMUTO":s.active?"ATTIVO":"IN ATTESA";document.getElementById("players").innerHTML=s.players.map(p=>`<li>${esc(p.name)}</li>`).join("");document.getElementById("hostwinner").textContent=s.first?s.first.name:"—";document.getElementById("currentScene").textContent=({waiting:"ATTESA",challenge:"SFIDA",buzzer:"BUZZER",elimination:"ELIMINAZIONE",winner:"VINCITORE"})[s.scene];}
 const b=document.getElementById("buzz");if(b){b.disabled=!s.active||!!s.first||!myName;document.getElementById("playerhint").textContent=s.first?(s.first.name===myName?"HAI PREMUTO PER PRIMO!":"Ha premuto per primo: "+s.first.name):s.active?"PREMI ORA!":"Aspetta che il conduttore inizi il round.";}
 if(isDisplay){scenes.forEach(n=>document.getElementById("screen"+n[0].toUpperCase()+n.slice(1)).classList.toggle("hidden",s.scene!==n));document.getElementById("displayState").textContent=s.first?"IL PRIMO A PREMERE È":s.active?"BUZZER ATTIVO":"IN ATTESA DEL ROUND";document.getElementById("displayName").textContent=s.first?s.first.name:s.active?"PREMI!":"—";document.getElementById("displayChallenge").textContent=s.challenge.title;document.getElementById("displayDescription").textContent=s.challenge.description;document.getElementById("displayTimer").textContent=s.secondsLeft;document.getElementById("displayTimer").classList.toggle("hidden",!s.timerEndsAt&&s.secondsLeft===30);}
});
function esc(v){return String(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}