const LANGUAGE_TEMPLATES = require("../constants/languageTemplates");

const SOCKET_EVENTS = require("../constants/socketEvents");

const {
  getRoomState,
  setRoomState,
} = require("../store/liveRoomStore");

function registerCodeHandlers(io, socket) {

  socket.on(
    SOCKET_EVENTS.CODE_CHANGE,
    ({ roomId, code }) => {

      const roomState = getRoomState(roomId);

      if (!roomState) return;

      roomState.code = code;

      setRoomState(roomId, roomState);

      socket.to(roomId).emit(
        SOCKET_EVENTS.CODE_UPDATE,
        code
      );
    }
  );

  socket.on(
    SOCKET_EVENTS.LANGUAGE_CHANGE,
    ({ roomId, language }) => {

      const roomState = getRoomState(roomId);

      if (!roomState) return;

      roomState.language = language;

      roomState.code =
        LANGUAGE_TEMPLATES[language];

      setRoomState(roomId, roomState);

      io.to(roomId).emit(
        SOCKET_EVENTS.LANGUAGE_UPDATE,
        language
      );

      io.to(roomId).emit(
        SOCKET_EVENTS.CODE_UPDATE,
        roomState.code
      );
    }
  );
}

module.exports = registerCodeHandlers;


/*
User A types "a"
        ↓
Frontend emits CODE_CHANGE
        ↓
Backend receives event
        ↓
Room state updated
        ↓
Server broadcasts CODE_UPDATE
        ↓
User B editor updates instantly
 */


/*
User changes language to Python
        ↓
Frontend emits LANGUAGE_CHANGE
        ↓
Server updates room language
        ↓
Server loads Python template
        ↓
Server broadcasts LANGUAGE_UPDATE
        ↓
All editors switch to Python mode
        ↓
Server broadcasts CODE_UPDATE
        ↓
All editors show Python starter code
 */