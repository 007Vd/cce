require("dotenv").config();

const express = require("express");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");

const connectDB = require("./db");

const socketAuth = require("./middleware/socketAuth");

const registerSocketHandlers = require("./sockets");

async function startServer() {
  await connectDB();

  const app = express();
  const server = http.createServer(app);

  app.use(cors());
  app.use(express.json());

  /* ROUTES */
  const authRoutes = require("./routes/auth");

  app.use("/api/auth", authRoutes);

  app.get("/", (req, res) => {
    res.send("Backend running");
  });

  app.get("/api/health", (req, res) => {
    res.json({
      status: "ok",
      message: "Backend is healthy",
    });
  });

  /* SOCKET */
  const io = new Server(server, {
    cors: {
      origin: "http://localhost:5173",
      methods: ["GET", "POST"],
    },
  });

  io.use(socketAuth);

  registerSocketHandlers(io);

  /* START */
  const PORT = process.env.PORT || 3001;

  server.listen(PORT, () => {
    console.log(`Server listening on port ${PORT}`);
  });
}

startServer();


/*

                FRONTEND (React + Monaco)
                          |
          -----------------------------------
          |                                 |
      HTTP APIs                       Socket.IO
(login/register)                (real-time editor)
          |                                 |
          ------------ BACKEND -------------
                         |
                    Express App
                         |
                  HTTP Server
                         |
                   Socket.IO
                         |
                      MongoDB
                      
 */