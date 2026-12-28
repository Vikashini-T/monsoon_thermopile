import { GAME_CONFIG } from "./config.js";
import { AssetManager } from "./assets.js";
import { Environment } from "./environment.js";

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const assets = new AssetManager();
const environment = new Environment();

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
  environment.update(dt);
}

function render() {
  environment.render(ctx);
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
