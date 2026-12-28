import { GAME_CONFIG } from "./config.js";

export class DoorManager {
  constructor() {
    this.doors = [];
    this.exit = {
      x: 1172,
      y: 545,
      w: 44,
      h: 70,
    };
    this.justOpened = false;
    this.reset(1);
  }

  get door() {
    return this.doors[this.doors.length - 1];
  }

  reset(level = 1) {
    this.justOpened = false;
    if (level >= 2) {
      this.doors = [
        { x: 830, y: 535, w: 28, h: 80, requiredEnergy: 100, openProgress: 0, isOpen: false },
        { x: 1130, y: 535, w: 32, h: 80, requiredEnergy: 160 + (level - 2) * 40, openProgress: 0, isOpen: false },
      ];
    } else {
      this.doors = [
        { x: 1130, y: 535, w: 32, h: 80, requiredEnergy: 120, openProgress: 0, isOpen: false },
      ];
    }
  }

  update(dt, energy) {
    this.justOpened = false;
    for (const d of this.doors) {
      if (!d.isOpen && energy >= d.requiredEnergy) {
        d.isOpen = true;
        this.justOpened = true;
      }
      if (d.isOpen && d.openProgress < 1) {
        d.openProgress = Math.min(1, d.openProgress + dt * 1.8);
      }
    }
  }

  getSolidColliders() {
    const list = [];
    for (const d of this.doors) {
      if (d.openProgress < 0.85) {
        list.push({
          x: d.x,
          y: d.y,
          w: d.w,
          h: Math.round(d.h * (1 - d.openProgress)),
        });
      }
    }
    return list;
  }

  checkExitReached(player) {
    const mainDoor = this.door;
    if (!mainDoor.isOpen || mainDoor.openProgress < 0.85) return false;
    return (
      player.x < this.exit.x + this.exit.w &&
      player.x + player.w > this.exit.x &&
      player.y < this.exit.y + this.exit.h &&
      player.y + player.h > this.exit.y
    );
  }

  render(ctx, energy) {
    const { primary, accent, metalDark, metalLight, text } = GAME_CONFIG.colors;
    const ex = this.exit;
    const mainDoor = this.door;

    // Exit archway behind the final door
    ctx.fillStyle = metalDark;
    ctx.fillRect(ex.x - 4, ex.y - 6, ex.w + 8, ex.h + 6);
    ctx.fillStyle = mainDoor.isOpen ? "#0ea5e9" : "#1e293b";
    ctx.fillRect(ex.x, ex.y, ex.w, ex.h);
    if (mainDoor.isOpen) {
      ctx.fillStyle = "#bae6fd";
      ctx.fillRect(ex.x + 8, ex.y + 8, ex.w - 16, ex.h - 12);
      ctx.fillStyle = "#0f172a";
      ctx.font = "bold 10px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("EXIT", ex.x + ex.w / 2, ex.y + ex.h / 2);
    }

    for (const d of this.doors) {
      ctx.fillStyle = metalDark;
      ctx.fillRect(d.x - 4, d.y - 8, d.w + 8, d.h + 8);

      const visibleH = Math.round(d.h * (1 - d.openProgress));
      if (visibleH > 0) {
        ctx.fillStyle = metalLight;
        ctx.fillRect(d.x, d.y, d.w, visibleH);
        ctx.fillStyle = d.isOpen ? primary : accent;
        ctx.fillRect(d.x + 6, d.y + 6, d.w - 12, Math.max(0, visibleH - 12));
      }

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

      ctx.fillStyle = "#1e293b";
      ctx.fillRect(d.x - 20, d.y - 18, 72, 4);
      ctx.fillStyle = d.isOpen ? "#4ade80" : primary;
      ctx.fillRect(d.x - 20, d.y - 18, Math.round(72 * ratio), 4);
    }
  }
}
