const roomUsers = {};
const userColorMap = {};
const liveRoomState = {};

/* ================= ROOM USERS ================= */

function addUserToRoom(roomId, socketId) {
  if (!roomUsers[roomId]) {
    roomUsers[roomId] = new Set();
  }

  roomUsers[roomId].add(socketId);
}

function removeUserFromRoom(roomId, socketId) {
  if (!roomUsers[roomId]) return;

  roomUsers[roomId].delete(socketId);

  if (roomUsers[roomId].size === 0) {
    delete roomUsers[roomId];
  }
}

function getRoomUserCount(roomId) {
  return roomUsers[roomId]
    ? roomUsers[roomId].size
    : 0;
}

function getAllRooms() {
  return roomUsers;
}

function isRoomEmpty(roomId) {
  return getRoomUserCount(roomId) === 0;
}

/* ================= USER COLORS ================= */

function setUserColor(socketId, color) {
  userColorMap[socketId] = color;
}

function getUserColor(socketId) {
  return userColorMap[socketId];
}

function removeUserColor(socketId) {
  delete userColorMap[socketId];
}

/* ================= LIVE ROOM STATE ================= */

function setRoomState(roomId, state) {
  liveRoomState[roomId] = state;
}

function getRoomState(roomId) {
  return liveRoomState[roomId];
}

function removeRoomState(roomId) {
  delete liveRoomState[roomId];
}

module.exports = {
  addUserToRoom,
  removeUserFromRoom,
  getRoomUserCount,
  getAllRooms,
  isRoomEmpty,

  setUserColor,
  getUserColor,
  removeUserColor,

  setRoomState,
  getRoomState,
  removeRoomState,
};