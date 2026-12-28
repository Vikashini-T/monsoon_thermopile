import { GAME_CONFIG } from "./config.js";
import { AssetManager } from "./assets.js";

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const assets = new AssetManager();

// Set fixed internal resolution
canvas.width = GAME_CONFIG.width;
canvas.height = GAME_CONFIG.height;

/**
 * Scales the canvas CSS dimensions to fit the viewport while preserving
 * the fixed internal resolution and 16:9 aspect ratio.
 */
function resizeCanvas() {
  const windowWidth = window.innerWidth;
  const windowHeight = window.innerHeight;
  const targetRatio = GAME_CONFIG.width / GAME_CONFIG.height;
  const windowRatio = windowWidth / windowHeight;

  let displayWidth;
  let displayHeight;

  if (windowRatio > targetRatio) {
    displayHeight = windowHeight;
    displayWidth = displayHeight * targetRatio;
  } else {
    displayWidth = windowWidth;
    displayHeight = displayWidth / targetRatio;
  }

  canvas.style.width = `${Math.floor(displayWidth)}px`;
  canvas.style.height = `${Math.floor(displayHeight)}px`;
}

let lastTime = 0;

function update(dt) {
  // Game state updates will go here in later phases
  void dt;
}

function render() {
  const { width, height, colors, title } = GAME_CONFIG;

  ctx.fillStyle = colors.background;
  ctx.fillRect(0, 0, width, height);

  // Subtle background grid
  ctx.strokeStyle = colors.grid;
  ctx.lineWidth = 1;
  const step = 40;
  for (let x = 0; x <= width; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let y = 0; y <= height; y += step) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  // Title placeholder
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = colors.text;
  ctx.font = "bold 56px system-ui, sans-serif";
  ctx.fillText(title, width / 2, height / 2 - 20);

  ctx.fillStyle = colors.primary;
  ctx.font = "20px system-ui, sans-serif";
  ctx.fillText(
    `Internal Resolution: ${width} × ${height} | Ready`,
    width / 2,
    height / 2 + 34
  );
}

function gameLoop(timestamp) {
  const dt = Math.min((timestamp - lastTime) / 1000, 0.1);
  lastTime = timestamp;

  update(dt);
  render();

  requestAnimationFrame(gameLoop);
}

async function init() {
  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);

  await assets.loadAll();
  requestAnimationFrame((timestamp) => {
    lastTime = timestamp;
    gameLoop(timestamp);
  });
}

init();
