function getRandomColor() {
  const colors = [
    "#e74c3c",
    "#2ecc71",
    "#3498db",
    "#9b59b6",
    "#f1c40f",
    "#1abc9c",
    "#e67e22",
  ];

  return colors[Math.floor(Math.random() * colors.length)];
}

module.exports = getRandomColor;