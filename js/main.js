import { GAME_CONFIG } from "./config.js";
import { AssetManager } from "./assets.js";
import { Environment } from "./environment.js";
import { Player } from "./player.js";
import { ThermopileManager } from "./thermopile.js";
import { EmberManager } from "./embers.js";
import { DoorManager } from "./doors.js";

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const assets = new AssetManager();
const environment = new Environment();
const player = new Player();
const thermopiles = new ThermopileManager();
const embers = new EmberManager();
const doors = new DoorManager();

// UI Elements
const menuOverlay = document.getElementById("menu-overlay");
const instructionsModal = document.getElementById("instructions-modal");
const gameHud = document.getElementById("game-hud");
const hudLevelLabel = document.getElementById("hud-level-label");
const hudLivesLabel = document.getElementById("hud-lives-label");
const hudEnergyLabel = document.getElementById("hud-energy-label");
const hudActivationsLabel = document.getElementById("hud-activations-label");
const hudWaterLabel = document.getElementById("hud-water-label");
const hudConveyorLabel = document.getElementById("hud-conveyor-label");
const tutorialBanner = document.getElementById("tutorial-banner");
const playBtn = document.getElementById("play-btn");
const instructionsBtn = document.getElementById("instructions-btn");
const closeInstructionsBtn = document.getElementById("close-instructions-btn");
const soundBtn = document.getElementById("sound-btn");
const backToMenuBtn = document.getElementById("back-to-menu-btn");
const levelCompleteModal = document.getElementById("level-complete-modal");
const completeTitle = document.getElementById("complete-title");
const completeSummary = document.getElementById("complete-summary");
const nextLevelBtn = document.getElementById("next-level-btn");
const completeRestartBtn = document.getElementById("complete-restart-btn");
const completeMenuBtn = document.getElementById("complete-menu-btn");
const gameOverModal = document.getElementById("game-over-modal");
const retryLevelBtn = document.getElementById("retry-level-btn");
const gameoverMenuBtn = document.getElementById("gameover-menu-btn");
const levelButtons = document.querySelectorAll(".level-btn");

const LEVEL_NAMES = {
  1: "Level 1: Upper Terrace",
  2: "Level 2: Monsoon Surge",
  3: "Level 3: Twin Sluices",
};

const state = {
  screen: "menu", // "menu" | "playing" | "complete"
  selectedLevel: 1,
  unlockedLevel: Number(localStorage.getItem("monsoon_thermopile_unlocked_level")) || 1,
  soundEnabled: true,
  activations: 0,
  lives: 3,
};

function startLevel(level) {
  state.selectedLevel = level;
  state.screen = "playing";
  state.activations = 0;
  state.lives = 3;
  environment.resetHazards(level);
  player.reset();
  thermopiles.reset(level);
  embers.reset(level);
  doors.reset(level);
  levelCompleteModal.classList.add("hidden");
  gameOverModal.classList.add("hidden");
  menuOverlay.classList.add("hidden");
  gameHud.classList.remove("hidden");
  hudLevelLabel.textContent = LEVEL_NAMES[level];

  levelButtons.forEach((b) => {
    b.classList.toggle("active", Number(b.dataset.level) === level);
  });
}

const input = {
  left: false,
  right: false,
  jump: false,
};

function setupInput() {
  window.addEventListener("keydown", (e) => {
    if (e.code === "ArrowLeft" || e.code === "KeyA") input.left = true;
    if (e.code === "ArrowRight" || e.code === "KeyD") input.right = true;
    if (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW") {
      input.jump = true;
      if (state.screen === "playing") e.preventDefault();
    }
    if ((e.code === "KeyE" || e.code === "KeyF") && state.screen === "playing") {
      let activated = false;
      if (embers.harvestNear(player, thermopiles)) {
        playUiBeep(820);
        activated = true;
      } else {
        const action = thermopiles.interactNear(player, environment.sluiceGates);
        if (action === "stoke") {
          playUiBeep(720);
          activated = true;
        }
        if (action === "gate") playUiBeep(420);
      }

      if (activated) {
        state.activations += 1;
        if (state.activations % 3 === 0) {
          environment.triggerConveyorReversal(
            player.x + player.w / 2,
            player.y + player.h / 2
          );
          playUiBeep(300);
        }
      }
    }
  });

  window.addEventListener("keyup", (e) => {
    if (e.code === "ArrowLeft" || e.code === "KeyA") input.left = false;
    if (e.code === "ArrowRight" || e.code === "KeyD") input.right = false;
    if (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW") {
      input.jump = false;
    }
  });
}

function playUiBeep(freq = 520) {
  if (!state.soundEnabled) return;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return;
  const audioCtx = new AudioCtx();
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = "square";
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.06, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.08);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start();
  osc.stop(audioCtx.currentTime + 0.08);
}

function setupMenu() {
  levelButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      levelButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      state.selectedLevel = Number(btn.dataset.level);
      playUiBeep(440);
    });
  });

  playBtn.addEventListener("click", () => {
    playUiBeep(660);
    startLevel(state.selectedLevel);
  });

  nextLevelBtn.addEventListener("click", () => {
    playUiBeep(660);
    if (state.selectedLevel < 3) {
      startLevel(state.selectedLevel + 1);
    }
  });

  instructionsBtn.addEventListener("click", () => {
    playUiBeep(520);
    instructionsModal.classList.remove("hidden");
  });

  closeInstructionsBtn.addEventListener("click", () => {
    playUiBeep(480);
    instructionsModal.classList.add("hidden");
  });

  soundBtn.addEventListener("click", () => {
    state.soundEnabled = !state.soundEnabled;
    soundBtn.textContent = `SOUND: ${state.soundEnabled ? "ON" : "OFF"}`;
    soundBtn.setAttribute("aria-pressed", String(state.soundEnabled));
    if (state.soundEnabled) playUiBeep(580);
  });

  const returnToMenu = () => {
    playUiBeep(400);
    state.screen = "menu";
    gameHud.classList.add("hidden");
    tutorialBanner.classList.add("hidden");
    levelCompleteModal.classList.add("hidden");
    gameOverModal.classList.add("hidden");
    menuOverlay.classList.remove("hidden");
  };

  backToMenuBtn.addEventListener("click", returnToMenu);
  completeMenuBtn.addEventListener("click", returnToMenu);
  gameoverMenuBtn.addEventListener("click", returnToMenu);

  completeRestartBtn.addEventListener("click", () => {
    playUiBeep(660);
    startLevel(state.selectedLevel);
  });

  retryLevelBtn.addEventListener("click", () => {
    playUiBeep(660);
    startLevel(state.selectedLevel);
  });
}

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
  if (state.screen === "playing") {
    const colliders = environment.getColliders();
    colliders.solids.push(...doors.getSolidColliders());

    player.update(dt, input, colliders);
    embers.update(dt);
    thermopiles.update(dt, environment.sluiceGates);
    doors.update(dt, thermopiles.energy);

    if (doors.justOpened) {
      playUiBeep(880);
    }
    if (environment.checkWaterHazard(player)) {
      playUiBeep(200);
      state.lives = Math.max(0, state.lives - 1);
      if (state.lives === 0) {
        state.screen = "gameover";
        tutorialBanner.classList.add("hidden");
        gameOverModal.classList.remove("hidden");
        return;
      }
      player.reset();
      environment.resetHazards(state.selectedLevel);
    }
    if (doors.checkExitReached(player)) {
      playUiBeep(980);
      state.screen = "complete";
      tutorialBanner.classList.add("hidden");

      const energyScore = Math.floor(thermopiles.energy);
      const lifeBonus = state.lives * 50;
      const totalScore = energyScore + state.activations * 25 + lifeBonus;
      completeSummary.innerHTML =
        `Energy: <strong>${energyScore} W</strong> &nbsp;|&nbsp; ` +
        `Activations: <strong>${state.activations}</strong><br>` +
        `Lives Bonus: <strong>+${lifeBonus}</strong> &nbsp;|&nbsp; ` +
        `Total Score: <strong>${totalScore}</strong>`;

      if (state.selectedLevel < 3) {
        completeTitle.textContent = "TERRACE POWERED!";
        state.unlockedLevel = Math.max(state.unlockedLevel, state.selectedLevel + 1);
        localStorage.setItem("monsoon_thermopile_unlocked_level", String(state.unlockedLevel));
        nextLevelBtn.classList.remove("hidden");
      } else {
        completeTitle.textContent = "VICTORY! ALL TERRACES POWERED!";
        nextLevelBtn.classList.add("hidden");
      }

      levelCompleteModal.classList.remove("hidden");
    }

    const maxWater = Math.max(...environment.overflowZones.map((z) => z.level));
    const waterPct = Math.round(maxWater * 100);
    hudLivesLabel.textContent = "❤️ ".repeat(state.lives).trim();
    hudEnergyLabel.textContent = `⚡ ${Math.floor(thermopiles.energy)} / ${doors.door.requiredEnergy} W`;
    hudActivationsLabel.textContent = `🔥 ${state.activations}`;
    hudWaterLabel.textContent = `🌊 ${waterPct}%`;
    hudWaterLabel.className = waterPct >= 85 ? "hud-danger" : waterPct >= 60 ? "hud-warn" : "";

    const anyReversing = environment.conveyors.some((c) => (c.warningTimer || 0) > 0);
    const convDir = environment.conveyors[0].dir > 0 ? ">>>" : "<<<";
    hudConveyorLabel.textContent = anyReversing ? "⚠️ REVERSING!" : `⇄ ${convDir}`;
    hudConveyorLabel.className = anyReversing ? "hud-warn" : "";

    if (state.selectedLevel === 1) {
      tutorialBanner.classList.remove("hidden");
      if (doors.door.isOpen) {
        tutorialBanner.textContent = "Door powered! Head right to the EXIT.";
      } else if (state.activations >= 1) {
        tutorialBanner.textContent = "Keep stoking thermopiles or harvesting embers [E] to reach 120 W!";
      } else if (Math.abs(player.x - player.startX) > 40) {
        tutorialBanner.textContent = "Press [E] near glowing embers to harvest heat!";
      } else {
        tutorialBanner.textContent = "Use A / D or Arrow Keys to move, and SPACE to jump.";
      }
    } else {
      tutorialBanner.classList.add("hidden");
    }
  }
}

function render() {
  environment.render(ctx);
  if (state.screen === "playing" || state.screen === "complete") {
    doors.render(ctx, thermopiles.energy);
    thermopiles.render(ctx, player, environment.sluiceGates);
    embers.render(ctx, player);
    player.render(ctx);
  }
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
  setupMenu();
  setupInput();

  await assets.loadAll();
  requestAnimationFrame((timestamp) => {
    lastTime = timestamp;
    gameLoop(timestamp);
  });
}

init();
