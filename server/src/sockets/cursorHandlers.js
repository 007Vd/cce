const SOCKET_EVENTS = require("../constants/socketEvents");

const {
  getUserColor,
} = require("../store/liveRoomStore");

function registerCursorHandlers(io, socket) {

  socket.on(
    SOCKET_EVENTS.CURSOR_CHANGE,
    ({ roomId, position }) => {

      socket.to(roomId).emit(
        SOCKET_EVENTS.CURSOR_UPDATE,
        {
          socketId: socket.id,
          position,
          color: getUserColor(socket.id),
        }
      );
    }
  );

  socket.on(
    SOCKET_EVENTS.SELECTION_CHANGE,
    ({ roomId, selection }) => {

      socket.to(roomId).emit(
        SOCKET_EVENTS.SELECTION_UPDATE,
        {
          socketId: socket.id,
          selection,
          color: getUserColor(socket.id),
        }
      );
    }
  );
}

module.exports = registerCursorHandlers;