const Room = require("../models/Room");

const SOCKET_EVENTS = require("../constants/socketEvents");

const {
  getAllRooms,

  removeUserFromRoom,
  getRoomUserCount,
  isRoomEmpty,

  removeUserColor,

  getRoomState,
  removeRoomState,
} = require("../store/liveRoomStore");

function registerDisconnectHandlers(io, socket) {

  socket.on(
    SOCKET_EVENTS.DISCONNECT,
    async () => {

      removeUserColor(socket.id);

      const allRooms = getAllRooms();

      for (const roomId in allRooms) {

        if (allRooms[roomId].has(socket.id)) {

          removeUserFromRoom(
            roomId,
            socket.id
          );

          io.to(roomId).emit(
            SOCKET_EVENTS.ROOM_USERS,
            {
              count: getRoomUserCount(roomId),
            }
          );

          if (isRoomEmpty(roomId)) {

            const roomState =
              getRoomState(roomId);

            if (roomState) {

              await Room.findOneAndUpdate(
                { roomId },
                roomState,
                { upsert: true }
              );

              removeRoomState(roomId);
            }
          }
        }
      }
    }
  );
}

module.exports = registerDisconnectHandlers;