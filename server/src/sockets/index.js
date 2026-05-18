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