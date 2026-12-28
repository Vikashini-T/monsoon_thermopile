import { GAME_CONFIG } from "./config.js";

export class DoorManager {
  constructor() {
    this.door = {
      x: 1130,
      y: 535,
      w: 32,
      h: 80,
      requiredEnergy: 120,
      openProgress: 0, // 0 = closed, 1 = fully open
      isOpen: false,
    };
    this.exit = {
      x: 1172,
      y: 545,
      w: 44,
      h: 70,
    };
    this.justOpened = false;
  }

  reset(level = 1) {
    this.door.requiredEnergy = 80 + level * 40;
    this.door.openProgress = 0;
    this.door.isOpen = false;
    this.justOpened = false;
  }

  update(dt, energy) {
    this.justOpened = false;
    if (!this.door.isOpen && energy >= this.door.requiredEnergy) {
      this.door.isOpen = true;
      this.justOpened = true;
    }

    if (this.door.isOpen && this.door.openProgress < 1) {
      this.door.openProgress = Math.min(1, this.door.openProgress + dt * 1.8);
    }
  }

  getSolidCollider() {
    if (this.door.openProgress >= 0.85) return null;
    return {
      x: this.door.x,
      y: this.door.y,
      w: this.door.w,
      h: Math.round(this.door.h * (1 - this.door.openProgress)),
    };
  }

  checkExitReached(player) {
    if (!this.door.isOpen || this.door.openProgress < 0.85) return false;
    return (
      player.x < this.exit.x + this.exit.w &&
      player.x + player.w > this.exit.x &&
      player.y < this.exit.y + this.exit.h &&
      player.y + player.h > this.exit.y
    );
  }

  render(ctx, energy) {
    const { primary, accent, metalDark, metalLight, text } = GAME_CONFIG.colors;
    const d = this.door;
    const ex = this.exit;

    // Exit archway behind the door
    ctx.fillStyle = metalDark;
    ctx.fillRect(ex.x - 4, ex.y - 6, ex.w + 8, ex.h + 6);
    ctx.fillStyle = d.isOpen ? "#0ea5e9" : "#1e293b";
    ctx.fillRect(ex.x, ex.y, ex.w, ex.h);
    if (d.isOpen) {
      ctx.fillStyle = "#bae6fd";
      ctx.fillRect(ex.x + 8, ex.y + 8, ex.w - 16, ex.h - 12);
      ctx.fillStyle = "#0f172a";
      ctx.font = "bold 10px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("EXIT", ex.x + ex.w / 2, ex.y + ex.h / 2);
    }

    // Auxiliary door frame
    ctx.fillStyle = metalDark;
    ctx.fillRect(d.x - 4, d.y - 8, d.w + 8, d.h + 8);

    // Animated sliding door panel
    const visibleH = Math.round(d.h * (1 - d.openProgress));
    if (visibleH > 0) {
      ctx.fillStyle = metalLight;
      ctx.fillRect(d.x, d.y, d.w, visibleH);
      ctx.fillStyle = d.isOpen ? primary : accent;
      ctx.fillRect(d.x + 6, d.y + 6, d.w - 12, Math.max(0, visibleH - 12));
    }

    // Energy requirement badge
    const ratio = Math.min(1, energy / d.requiredEnergy);
    ctx.fillStyle = "rgba(15, 23, 34, 0.9)";
    ctx.fillRect(d.x - 24, d.y - 36, 80, 24);
    ctx.fillStyle = d.isOpen ? "#4ade80" : text;
    ctx.font = "bold 10px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(
      d.isOpen ? "OPEN!" : `${Math.floor(energy)}/${d.requiredEnergy}W`,
      d.x + d.w / 2,
      d.y - 24
    );

    // Progress bar
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(d.x - 20, d.y - 18, 72, 4);
    ctx.fillStyle = d.isOpen ? "#4ade80" : primary;
    ctx.fillRect(d.x - 20, d.y - 18, Math.round(72 * ratio), 4);
  }
}
