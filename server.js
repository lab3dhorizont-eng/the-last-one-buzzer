const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const os = require("os");
const path = require("path");

const app = express();
const server = http.createServer(app);
const io = new Server(server);
app.use(express.static(path.join(__dirname, "public")));

let players = [];
let first = null;
let active = false;
let nextId = 1;

function state() {
  io.emit("state", { players, first, active });
}
io.on("connection", socket => {
  socket.emit("state", { players, first, active });
  socket.on("join", rawName => {
    const name = String(rawName || "").trim().slice(0, 20);
    if (!name) return;
    let p = players.find(x => x.socketId === socket.id);
    if (!p) {
      p = { id: nextId++, name, socketId: socket.id, joinedAt: Date.now() };
      players.push(p);
    } else p.name = name;
    socket.data.playerId = p.id;
    state();
    socket.emit("joined", { id: p.id, name: p.name });
  });
  socket.on("buzz", () => {
    const p = players.find(x => x.socketId === socket.id);
    if (!p || !active || first) return;
    first = { id: p.id, name: p.name, at: Date.now() };
    state();
  });
  socket.on("host:start", () => { active = true; first = null; state(); });
  socket.on("host:reset", () => { first = null; active = false; state(); });
  socket.on("host:clear", () => { players = []; first = null; active = false; state(); });
  socket.on("disconnect", () => {
    // Keep joined contestants visible during a round; mark is implicit in socket connection.
  });
});

function lanAddress() {
  const nets = os.networkInterfaces();
  for (const list of Object.values(nets)) for (const n of (list || []))
    if (n.family === "IPv4" && !n.internal) return n.address;
  return "localhost";
}
const PORT = process.env.PORT || 3000;
server.listen(PORT, "0.0.0.0", () => {
  console.log("\\nTHE LAST ONE BUZZER pronto!");
  console.log("Pannello conduttore: http://localhost:" + PORT);
  console.log("Indirizzo telefoni/OBS: http://" + lanAddress() + ":" + PORT + "\\n");
});
