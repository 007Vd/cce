const SOCKET_EVENTS = require("../constants/socketEvents");

const registerRoomHandlers = require("./roomHandlers");
const registerCodeHandlers = require("./codeHandlers");
const registerCursorHandlers = require("./cursorHandlers");
const registerDisconnectHandlers = require("./disconnectHandlers");

const {
  setUserColor,
} = require("../store/liveRoomStore");

const getRandomColor = require("../utils/getRandomColor");

function registerSocketHandlers(io) {

  io.on(
    SOCKET_EVENTS.CONNECTION,
    (socket) => {

      console.log(
        "User connected:",
        socket.user.username
      );

      setUserColor(
        socket.id,
        getRandomColor()
      );

      registerRoomHandlers(io, socket);
      registerCodeHandlers(io, socket);
      registerCursorHandlers(io, socket);
      registerDisconnectHandlers(io, socket);
    }
  );
}

module.exports = registerSocketHandlers;


/*
Frontend
   ↓
Socket.IO connection established
   ↓
socketAuth middleware verifies user
   ↓
registerSocketHandlers runs
   ↓
All collaboration features get attached
 */

/*
Frontend sends JWT
        ↓
socketAuth verifies token
        ↓
socket.user added
        ↓
Handlers can access authenticated user
 */

/*
1. User opens frontend
        ↓
2. Socket connection starts
        ↓
3. socketAuth verifies token
        ↓
4. io.on("connection") fires
        ↓
5. User gets random color
        ↓
6. Room handlers registered
        ↓
7. Code handlers registered
        ↓
8. Cursor handlers registered
        ↓
9. User collaborates in realtime
        ↓
10. disconnect handler cleans up
 */