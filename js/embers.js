import { GAME_CONFIG } from "./config.js";

export class EmberManager {
  constructor() {
    this.particles = [];
    this.rings = [];
    this.embers = [];
    this.reset();
  }

  reset(level = 1) {
    this.particles = [];
    this.rings = [];
    this.embers = [
      { x: 220, y: 446, heat: 95, exhausted: false, flicker: 0 },
      { x: 520, y: 396, heat: 88, exhausted: false, flicker: 1.2 },
      { x: 640, y: 531, heat: 92, exhausted: false, flicker: 2.4 },
      { x: 960, y: 326, heat: 85, exhausted: false, flicker: 0.7 },
      { x: 380, y: 591, heat: 90, exhausted: false, flicker: 1.9 },
    ];
    if (level >= 2) {
      this.embers.push(
        { x: 450, y: 336, heat: 90, exhausted: false, flicker: 0.4 },
        { x: 1030, y: 451, heat: 95, exhausted: false, flicker: 1.5 }
      );
    }
  }

  update(dt) {
    for (const e of this.embers) {
      e.flicker += dt * 6;
      if (!e.exhausted) {
        e.heat = Math.max(0, e.heat - 2.4 * dt);
        if (e.heat <= 0) {
          e.exhausted = true;
        }
      }
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) this.particles.splice(i, 1);
    }

    for (let i = this.rings.length - 1; i >= 0; i--) {
      const r = this.rings[i];
      r.radius += 90 * dt;
      r.life -= dt;
      if (r.life <= 0) this.rings.splice(i, 1);
    }
  }

  harvestNear(player, thermopiles) {
    const px = player.x + player.w / 2;
    const py = player.y + player.h / 2;

    for (const e of this.embers) {
      if (e.exhausted) continue;
      if (Math.hypot(px - e.x, py - e.y) < 65) {
        e.exhausted = true;
        const harvestedHeat = Math.round(e.heat);
        e.heat = 0;

        // Transfer heat to nearest thermopile and award bonus energy
        let nearest = thermopiles.units[0];
        let bestDist = Infinity;
        for (const u of thermopiles.units) {
          const d = Math.hypot(e.x - (u.x + u.w / 2), e.y - (u.y + u.h / 2));
          if (d < bestDist) {
            bestDist = d;
            nearest = u;
          }
        }
        if (nearest) {
          nearest.hotTemp = Math.min(100, nearest.hotTemp + harvestedHeat * 0.45);
        }
        thermopiles.energy += Math.round(harvestedHeat * 0.5);

        // Spawn activation ring and energy particles
        this.rings.push({ x: e.x, y: e.y, radius: 6, life: 0.4 });
        for (let i = 0; i < 12; i++) {
          const angle = (Math.PI * 2 * i) / 12;
          const speed = 50 + Math.random() * 55;
          this.particles.push({
            x: e.x,
            y: e.y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 20,
            life: 0.55,
          });
        }
        return true;
      }
    }
    return false;
  }

  render(ctx, player) {
    const { accent, primary } = GAME_CONFIG.colors;
    const px = player.x + player.w / 2;
    const py = player.y + player.h / 2;

    for (const e of this.embers) {
      const x = Math.round(e.x);
      const y = Math.round(e.y);

      if (e.exhausted) {
        // Ash-gray exhausted ember
        ctx.fillStyle = "#334155";
        ctx.fillRect(x - 8, y - 6, 16, 12);
        ctx.fillStyle = "#475569";
        ctx.fillRect(x - 5, y - 8, 10, 4);
      } else {
        const pulse = Math.round(Math.sin(e.flicker) * 2);
        // Outer glow
        ctx.fillStyle = "rgba(249, 115, 22, 0.3)";
        ctx.fillRect(x - 12 - pulse, y - 10 - pulse, 24 + pulse * 2, 20 + pulse * 2);

        // Ember core
        ctx.fillStyle = accent;
        ctx.fillRect(x - 8, y - 6, 16, 12);
        ctx.fillStyle = "#facc15";
        ctx.fillRect(x - 4, y - 4, 8, 6);

        // Heat bar
        ctx.fillStyle = "#0f172a";
        ctx.fillRect(x - 12, y + 10, 24, 4);
        ctx.fillStyle = e.heat > 35 ? accent : "#94a3b8";
        ctx.fillRect(x - 12, y + 10, Math.round(24 * (e.heat / 100)), 4);

        if (Math.hypot(px - e.x, py - e.y) < 65) {
          ctx.fillStyle = "rgba(15, 23, 34, 0.9)";
          ctx.fillRect(x - 36, y - 28, 72, 16);
          ctx.fillStyle = "#facc15";
          ctx.font = "bold 10px system-ui, sans-serif";
          ctx.textAlign = "center";
          ctx.fillText("[E] HARVEST", x, y - 19);
        }
      }
    }

    // Activation rings
    for (const r of this.rings) {
      ctx.strokeStyle = `rgba(250, 204, 21, ${r.life * 2})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Energy particles
    for (const p of this.particles) {
      ctx.fillStyle = p.life > 0.25 ? "#facc15" : primary;
      ctx.fillRect(Math.round(p.x), Math.round(p.y), 4, 4);
    }
  }
}
