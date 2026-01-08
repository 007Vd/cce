const express = require("express");
const cors = require("cors");
const http = require("http");
const fs = require("fs");
const path = require("path");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);

/* ===================== PERSISTENCE ===================== */

const DATA_FILE = path.join(__dirname, "../data/rooms.json");

function loadRoomsFromDisk() {
  try {
    if (!fs.existsSync(DATA_FILE)) return {};
    return JSON.parse(fs.readFileSync(DATA_FILE, "utf-8") || "{}");
  } catch (err) {
    console.error("Failed to load rooms:", err);
    return {};
  }
}

function saveRoomsToDisk(data) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
  } catch (err) {
    console.error("Failed to save rooms:", err);
  }
}

// 🔴 SINGLE SOURCE OF TRUTH
const roomStore = loadRoomsFromDisk();

/* ===================== PRESENCE & COLORS ===================== */

const roomUsers = {};
const userColorMap = {};

function getRandomColor() {
  const colors = [
    "#e74c3c",
    "#2ecc71",
    "#3498db",
    "#9b59b6",
    "#f1c40f",
    "#1abc9c",
    "#e67e22",
  ];
  return colors[Math.floor(Math.random() * colors.length)];
}

/* ===================== SOCKET SETUP ===================== */

const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST"],
  },
});

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => res.send("Backend running"));
app.get("/api/health", (req, res) =>
  res.json({ status: "ok", message: "Backend is healthy" })
);

io.on("connection", (socket) => {
  console.log("User connected:", socket.id);
  userColorMap[socket.id] = getRandomColor();

  /* ===================== JOIN ROOM ===================== */
  socket.on("join-room", (roomId) => {
    socket.join(roomId);

    // presence
    if (!roomUsers[roomId]) roomUsers[roomId] = new Set();
    roomUsers[roomId].add(socket.id);

    // persistence init
    if (!roomStore[roomId]) {
      roomStore[roomId] = {
        code: "",
        language: "javascript",
      };
      saveRoomsToDisk(roomStore);
    }

    // send persisted state
    socket.emit("code-update", roomStore[roomId].code);
    socket.emit("language-update", roomStore[roomId].language);

    io.to(roomId).emit("room-users", {
      count: roomUsers[roomId].size,
    });
  });

  /* ===================== CODE CHANGE ===================== */
  socket.on("code-change", ({ roomId, code }) => {
    if (!roomStore[roomId]) return;

    roomStore[roomId].code = code;
    saveRoomsToDisk(roomStore);

    socket.to(roomId).emit("code-update", code);
  });

  /* ===================== LANGUAGE CHANGE ===================== */
  const LANGUAGE_TEMPLATES = {
  javascript: `function solve() {
  // write your code here
}

solve();`,

  python: `def solve():
    # write your code here
    pass

solve()`,

  cpp: `#include <bits/stdc++.h>
using namespace std;

int main() {
    // write your code here
    return 0;
}`,
};

socket.on("language-change", ({ roomId, language }) => {
  if (!roomStore[roomId]) return;

  
  roomStore[roomId].language = language;
  roomStore[roomId].code = LANGUAGE_TEMPLATES[language] || "";
  saveRoomsToDisk(roomStore);

  // 4️⃣ notify ALL users
  io.to(roomId).emit("language-update", language);
  io.to(roomId).emit("code-update", roomStore[roomId].code);
});



  /* ===================== CURSOR ===================== */
  socket.on("cursor-change", ({ roomId, position }) => {
    socket.to(roomId).emit("cursor-update", {
      socketId: socket.id,
      position,
      color: userColorMap[socket.id],
    });
  });

  /* ===================== SELECTION ===================== */
  socket.on("selection-change", ({ roomId, selection }) => {
    socket.to(roomId).emit("selection-update", {
      socketId: socket.id,
      selection,
      color: userColorMap[socket.id],
    });
  });

  /* ===================== DISCONNECT ===================== */
  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
    delete userColorMap[socket.id];

    for (const roomId in roomUsers) {
      if (roomUsers[roomId].has(socket.id)) {
        roomUsers[roomId].delete(socket.id);
        io.to(roomId).emit("room-users", {
          count: roomUsers[roomId].size,
        });
      }
    }
  });
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () =>
  console.log(`Server listening on port ${PORT}`)
);
