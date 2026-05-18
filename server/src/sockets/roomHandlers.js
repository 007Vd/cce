const Room = require("../models/Room");

const LANGUAGE_TEMPLATES = require("../constants/languageTemplates");

const SOCKET_EVENTS = require("../constants/socketEvents");

const {
  addUserToRoom,
  getRoomUserCount,

  getRoomState,
  setRoomState,
} = require("../store/liveRoomStore");

function registerRoomHandlers(io, socket) {

  socket.on(
    SOCKET_EVENTS.JOIN_ROOM,
    async (roomId) => {

      console.log("JOIN ROOM:", roomId);

      socket.join(roomId);

      addUserToRoom(roomId, socket.id);

      let roomState =
        getRoomState(roomId);

      if (!roomState) {

        let room = await Room.findOne({
          roomId,
        });

        if (!room) {

          room = await Room.create({
            roomId,
            language: "javascript",
            code:
              LANGUAGE_TEMPLATES.javascript,
          });
        }

        roomState = {
          language: room.language,
          code: room.code,
        };

        setRoomState(roomId, roomState);
      }

      socket.emit(
        SOCKET_EVENTS.LANGUAGE_UPDATE,
        roomState.language
      );

      socket.emit(
        SOCKET_EVENTS.CODE_UPDATE,
        roomState.code
      );

      io.to(roomId).emit(
        SOCKET_EVENTS.ROOM_USERS,
        {
          count:
            getRoomUserCount(roomId),
        }
      );
    }
  );
}

module.exports = registerRoomHandlers;