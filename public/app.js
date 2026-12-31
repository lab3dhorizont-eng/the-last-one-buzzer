const socket = io();
const params = new URLSearchParams(location.search);
const mode = params.get("view");
const host = document.getElementById("host"), player = document.getElementById("player"), display = document.getElementById("display");
const isDisplay = mode === "display";
if (isDisplay) { host.classList.add("hidden"); display.classList.remove("hidden"); }
else if (mode === "join") { host.classList.add("hidden"); player.classList.remove("hidden"); }
const base = location.origin;
if (!isDisplay && !params.has("view")) {
  const url = base + "/?view=join";
  document.getElementById("joinurl").textContent = url;
  document.getElementById("obsurl").textContent = base + "/?view=display";
  if (window.QRCode) new QRCode(document.getElementById("qr"), {text:url,width:116,height:116});
}
let myName = "";
document.getElementById("join")?.addEventListener("click", () => {
  const name = document.getElementById("name").value.trim();
  if (!name) return alert("Scrivi il tuo nome!");
  myName = name; socket.emit("join", name);
});
socket.on("joined", d => {
  document.getElementById("joinedmsg").textContent = "Sei dentro, " + d.name + "! Aspetta il via.";
});
document.getElementById("buzz")?.addEventListener("click", () => socket.emit("buzz"));
document.getElementById("start")?.addEventListener("click", () => socket.emit("host:start"));
document.getElementById("reset")?.addEventListener("click", () => socket.emit("host:reset"));
document.getElementById("clear")?.addEventListener("click", () => { if(confirm("Vuoi cancellare tutti i concorrenti e iniziare una nuova partita?")) socket.emit("host:clear"); });
socket.on("state", s => {
  if (document.getElementById("count")) {
    document.getElementById("count").textContent = s.players.length;
    document.getElementById("status").textContent = s.first ? "PREMUTO" : (s.active ? "ATTIVO" : "IN ATTESA");
    document.getElementById("players").innerHTML = s.players.map(p => `<li>${escapeHtml(p.name)}</li>`).join("");
    document.querySelector("#hostwinner strong").textContent = s.first ? s.first.name : "—";
  }
  const b = document.getElementById("buzz");
  if (b) {
    b.disabled = !s.active || !!s.first || !myName;
    document.getElementById("playerhint").textContent = s.first ? (s.first.name === myName ? "HAI PREMUTO PER PRIMO!" : "Ha premuto per primo: " + s.first.name) : (s.active ? "PREMI ORA!" : "Aspetta che il conduttore inizi il round.");
  }
  if (isDisplay) {
    document.getElementById("displaystate").textContent = s.first ? "IL PRIMO A PREMERE È" : (s.active ? "BUZZER ATTIVO" : "IN ATTESA DEL ROUND");
    document.getElementById("displayname").textContent = s.first ? s.first.name : (s.active ? "PREMI!" : "—");
  }
});
function escapeHtml(v) { return String(v).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
