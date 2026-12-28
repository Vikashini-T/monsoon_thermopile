import { GAME_CONFIG } from "./config.js";

export class ThermopileManager {
  constructor() {
    this.energy = 0;
    this.sparks = [];
    this.units = [
      {
        id: 1,
        x: 260,
        y: 238,
        w: 56,
        h: 36,
        gateIndex: 0,
        hotTemp: 82,
        coldTemp: 24,
        generating: false,
        sparkTimer: 0,
      },
      {
        id: 2,
        x: 610,
        y: 358,
        w: 56,
        h: 36,
        gateIndex: 1,
        hotTemp: 76,
        coldTemp: 40,
        generating: false,
        sparkTimer: 0,
      },
    ];
  }

  reset(level = 1) {
    this.energy = 0;
    this.sparks = [];
    this.units = [
      {
        id: 1,
        x: 260,
        y: 238,
        w: 56,
        h: 36,
        gateIndex: 0,
        hotTemp: 82,
        coldTemp: 24,
        generating: false,
        sparkTimer: 0,
      },
      {
        id: 2,
        x: 610,
        y: 358,
        w: 56,
        h: 36,
        gateIndex: 1,
        hotTemp: 76,
        coldTemp: 40,
        generating: false,
        sparkTimer: 0,
      },
    ];
    if (level >= 2) {
      this.units.push({
        id: 3,
        x: 910,
        y: 238,
        w: 56,
        h: 36,
        gateIndex: 2,
        hotTemp: 72,
        coldTemp: 42,
        generating: false,
        sparkTimer: 0,
      });
    }
  }

  update(dt, sluiceGates) {
    for (const u of this.units) {
      const gate = sluiceGates[u.gateIndex];
      const waterFlowing = gate ? gate.open : false;

      // Hot embers cool down slowly over time
      u.hotTemp = Math.max(25, u.hotTemp - 3.2 * dt);

      // Water-cooled surface: cools down when sluice is open, warms up if closed
      const targetCold = waterFlowing ? 18 : 58;
      u.coldTemp += (targetCold - u.coldTemp) * 1.4 * dt;

      const deltaT = Math.max(0, u.hotTemp - u.coldTemp);
      u.generating = deltaT >= 25;

      if (u.generating) {
        const rate = (deltaT / 60) * 12;
        this.energy += rate * dt;
        u.sparkTimer += dt;
        if (u.sparkTimer >= 0.22) {
          u.sparkTimer = 0;
          this.sparks.push({
            x: u.x + u.w / 2 + (Math.random() * 16 - 8),
            y: u.y - 4,
            vy: -38 - Math.random() * 20,
            life: 0.7,
          });
        }
      }
    }

    // Update energy generation sparks
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.y += s.vy * dt;
      s.life -= dt;
      if (s.life <= 0) {
        this.sparks.splice(i, 1);
      }
    }
  }

  interactNear(player, sluiceGates) {
    const px = player.x + player.w / 2;
    const py = player.y + player.h / 2;

    // Check thermopile stoking first
    for (const u of this.units) {
      const ux = u.x + u.w / 2;
      const uy = u.y + u.h / 2;
      if (Math.hypot(px - ux, py - uy) < 75) {
        u.hotTemp = Math.min(100, u.hotTemp + 35);
        return "stoke";
      }
    }

    // Check sluice gate toggle
    for (const gate of sluiceGates) {
      const gx = gate.x + gate.w / 2;
      const gy = gate.y + gate.h / 2;
      if (Math.hypot(px - gx, py - gy) < 75) {
        gate.open = !gate.open;
        return "gate";
      }
    }

    return null;
  }

  render(ctx, player, sluiceGates) {
    const { primary, accent, metalDark, metalLight, text } = GAME_CONFIG.colors;
    const px = player.x + player.w / 2;
    const py = player.y + player.h / 2;

    for (const u of this.units) {
      const deltaT = Math.max(0, Math.round(u.hotTemp - u.coldTemp));

      // Thermopile housing
      ctx.fillStyle = metalDark;
      ctx.fillRect(u.x, u.y, u.w, u.h);
      ctx.fillStyle = metalLight;
      ctx.fillRect(u.x + 2, u.y + 2, u.w - 4, 4);

      // Left half: Hot ember chamber
      const hotRatio = u.hotTemp / 100;
      ctx.fillStyle = "#451a03";
      ctx.fillRect(u.x + 4, u.y + 8, 20, 22);
      ctx.fillStyle = accent;
      const hotH = Math.round(20 * hotRatio);
      ctx.fillRect(u.x + 5, u.y + 29 - hotH, 18, hotH);

      // Right half: Water-cooled surface
      const coldRatio = 1 - u.coldTemp / 100;
      ctx.fillStyle = "#082f49";
      ctx.fillRect(u.x + 32, u.y + 8, 20, 22);
      ctx.fillStyle = primary;
      const coldH = Math.round(20 * coldRatio);
      ctx.fillRect(u.x + 33, u.y + 29 - coldH, 18, coldH);

      // Center Seebeck junction core
      ctx.fillStyle = u.generating ? "#facc15" : "#64748b";
      ctx.fillRect(u.x + 25, u.y + 12, 6, 14);

      // Visual Delta-T indicator badge
      ctx.fillStyle = "rgba(15, 23, 34, 0.85)";
      ctx.fillRect(u.x + 4, u.y - 20, u.w - 8, 16);
      ctx.fillStyle = u.generating ? "#facc15" : text;
      ctx.font = "bold 11px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(`ΔT ${deltaT}°`, u.x + u.w / 2, u.y - 11);

      // Interaction prompt
      if (Math.hypot(px - (u.x + u.w / 2), py - (u.y + u.h / 2)) < 75) {
        this.drawPrompt(ctx, u.x + u.w / 2, u.y - 34, "[E] STOKE");
      }
    }

    // Sluice gate interaction prompt
    for (const gate of sluiceGates) {
      if (Math.hypot(px - (gate.x + gate.w / 2), py - (gate.y + gate.h / 2)) < 75) {
        this.drawPrompt(
          ctx,
          gate.x + gate.w / 2,
          gate.y - 26,
          gate.open ? "[E] CLOSE" : "[E] OPEN"
        );
      }
    }

    // Energy generation sparks
    for (const s of this.sparks) {
      ctx.fillStyle = s.life > 0.35 ? "#facc15" : "#38bdf8";
      ctx.fillRect(Math.round(s.x), Math.round(s.y), 4, 4);
    }
  }

  drawPrompt(ctx, cx, y, label) {
    ctx.fillStyle = "rgba(15, 23, 34, 0.9)";
    ctx.fillRect(cx - 34, y - 10, 68, 16);
    ctx.fillStyle = "#38bdf8";
    ctx.font = "bold 10px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(label, cx, y - 1);
  }
}
