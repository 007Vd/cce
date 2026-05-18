const SOCKET_EVENTS = {
  CONNECTION: "connection",

  JOIN_ROOM: "join-room",

  CODE_CHANGE: "code-change",
  CODE_UPDATE: "code-update",

  LANGUAGE_CHANGE: "language-change",
  LANGUAGE_UPDATE: "language-update",

  CURSOR_CHANGE: "cursor-change",
  CURSOR_UPDATE: "cursor-update",

  SELECTION_CHANGE: "selection-change",
  SELECTION_UPDATE: "selection-update",

  ROOM_USERS: "room-users",

  DISCONNECT: "disconnect",
};

module.exports = SOCKET_EVENTS;