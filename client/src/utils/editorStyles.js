export function injectCursorStyle(
  socketId,
  color
) {

  const id = `cursor-${socketId}`;

  if (document.getElementById(id)) {
    return;
  }

  const style =
    document.createElement("style");

  style.id = id;

  style.innerHTML = `
    .cursor-${socketId} {
      border-left: 3px solid ${color};
      margin-left: -1px;
    }
  `;

  document.head.appendChild(style);
}

export function injectSelectionStyle(
  socketId,
  color
) {

  const id =
    `selection-${socketId}`;

  if (document.getElementById(id)) {
    return;
  }

  const style =
    document.createElement("style");

  style.id = id;

  style.innerHTML = `
    .remote-selection-${socketId} {
      background-color: ${color}55;
    }
  `;

  document.head.appendChild(style);
}