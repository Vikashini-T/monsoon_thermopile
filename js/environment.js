import { GAME_CONFIG } from "./config.js";

export class Environment {
  constructor() {
    this.time = 0;

    this.clouds = [
      { x: 90, y: 58, w: 190, h: 42, speed: 12 },
      { x: 420, y: 38, w: 240, h: 52, speed: 8 },
      { x: 820, y: 68, w: 210, h: 44, speed: 15 },
      { x: 1120, y: 42, w: 170, h: 38, speed: 10 },
    ];

    this.raindrops = Array.from({ length: 90 }, (_, i) => ({
      x: (i * 97) % GAME_CONFIG.width,
      y: (i * 53) % GAME_CONFIG.height,
      len: 10 + (i % 3) * 4,
      speed: 420 + (i % 4) * 55,
    }));

    // Gameplay-clear wooden platforms, bridges & conveyors
    this.platforms = [
      { x: 140, y: 470, w: 220, h: 20 },
      { x: 880, y: 350, w: 210, h: 20 },
    ];

    this.bridges = [
      { x: 690, y: 410, w: 96, h: 16 },
    ];

    this.conveyors = [
      { x: 410, y: 420, w: 260, h: 22, dir: 1 },
      { x: 520, y: 555, w: 300, h: 22, dir: -1 },
    ];
    this.reversalWarningTimer = 0;

    // Solid terrace retaining walls & sluice structures
    this.walls = [
      { x: 0, y: 495, w: 48, h: 120 },
      { x: 1232, y: 495, w: 48, h: 120 },
    ];

    // Sluice gates along the hillside water channels
    this.sluiceGates = [
      { x: 350, y: 274, w: 22, h: 48, open: true },
      { x: 760, y: 394, w: 22, h: 48, open: false },
    ];

    // Monsoon runoff overflow zones
    this.overflowZones = [
      { x: 240, y: 585, w: 130, maxH: 30, level: 0.25, rate: 0.055 },
      { x: 840, y: 585, w: 150, maxH: 30, level: 0.35, rate: 0.065 },
    ];
  }

  triggerConveyorReversal(sourceX, sourceY) {
    let triggeredAny = false;
    for (const c of this.conveyors) {
      const cx = c.x + c.w / 2;
      const cy = c.y + c.h / 2;
      if (sourceX === undefined || Math.hypot(cx - sourceX, cy - sourceY) < 380) {
        c.warningTimer = 1.2;
        triggeredAny = true;
      }
    }
    if (!triggeredAny && this.conveyors.length > 0) {
      this.conveyors[0].warningTimer = 1.2;
    }
  }

  update(dt) {
    this.time += dt;

    for (const c of this.conveyors) {
      if (c.warningTimer > 0) {
        c.warningTimer -= dt;
        if (c.warningTimer <= 0) {
          c.warningTimer = 0;
          c.dir *= -1;
        }
      }
    }

    for (const cloud of this.clouds) {
      cloud.x += cloud.speed * dt;
      if (cloud.x - 40 > GAME_CONFIG.width) {
        cloud.x = -cloud.w - 40;
      }
    }

    for (const drop of this.raindrops) {
      drop.x -= drop.speed * 0.18 * dt;
      drop.y += drop.speed * dt;
      if (drop.y > GAME_CONFIG.height) {
        drop.y = -drop.len;
        drop.x = (drop.x + GAME_CONFIG.width + 80) % GAME_CONFIG.width;
      }
    }

    const surgeMultiplier = 1 + Math.min(0.6, this.time * 0.008);
    for (const oz of this.overflowZones) {
      oz.level = Math.min(1, oz.level + oz.rate * surgeMultiplier * dt);
    }
  }

  resetHazards(level = 1) {
    this.loadLevel(level);
  }

  loadLevel(level = 1) {
    const rate = level === 1 ? 0.012 : level === 2 ? 0.045 : 0.065;

    if (level >= 2) {
      this.platforms = [
        { x: 110, y: 475, w: 200, h: 20 },
        { x: 380, y: 360, w: 180, h: 20 },
        { x: 860, y: 345, w: 220, h: 20 },
        { x: 960, y: 475, w: 160, h: 20 },
      ];
      this.bridges = [
        { x: 690, y: 410, w: 96, h: 16 },
        { x: 310, y: 410, w: 80, h: 16 },
      ];
      this.conveyors = [
        { x: 400, y: 425, w: 360, h: 22, dir: 1 },
        { x: 440, y: 555, w: 380, h: 22, dir: -1 },
      ];
      this.sluiceGates = [
        { x: 350, y: 274, w: 22, h: 48, open: true },
        { x: 760, y: 394, w: 22, h: 48, open: false },
        { x: 980, y: 274, w: 22, h: 48, open: false },
      ];
      this.overflowZones = [
        { x: 220, y: 585, w: 130, maxH: 30, level: 0.2, rate },
        { x: 560, y: 585, w: 120, maxH: 30, level: 0.25, rate: rate + 0.01 },
        { x: 860, y: 585, w: 140, maxH: 30, level: 0.3, rate: rate + 0.015 },
      ];
    } else {
      this.platforms = [
        { x: 140, y: 470, w: 220, h: 20 },
        { x: 880, y: 350, w: 210, h: 20 },
      ];
      this.bridges = [{ x: 690, y: 410, w: 96, h: 16 }];
      this.conveyors = [
        { x: 410, y: 420, w: 260, h: 22, dir: 1 },
        { x: 520, y: 555, w: 300, h: 22, dir: -1 },
      ];
      this.sluiceGates = [
        { x: 350, y: 274, w: 22, h: 48, open: true },
        { x: 760, y: 394, w: 22, h: 48, open: false },
      ];
      this.overflowZones = [
        { x: 240, y: 585, w: 130, maxH: 30, level: 0.15, rate },
        { x: 840, y: 585, w: 150, maxH: 30, level: 0.2, rate: rate + 0.01 },
      ];
    }
  }

  checkWaterHazard(player) {
    for (const oz of this.overflowZones) {
      if (oz.level < 0.85) continue;
      const waterH = Math.round(oz.maxH * oz.level);
      const waterY = oz.y + oz.maxH - waterH;
      if (
        player.x < oz.x + oz.w &&
        player.x + player.w > oz.x &&
        player.y < waterY + waterH &&
        player.y + player.h > waterY
      ) {
        return true;
      }
    }
    return false;
  }

  getColliders() {
    const solids = [...this.walls];
    for (const gate of this.sluiceGates) {
      if (!gate.open) {
        solids.push({ x: gate.x - 4, y: gate.y - 10, w: gate.w + 8, h: gate.h + 14 });
      }
    }
    const oneWayPlatforms = [...this.platforms, ...this.bridges, ...this.conveyors];
    return { solids, oneWayPlatforms };
  }

  render(ctx) {
    const { width, height } = GAME_CONFIG;
    ctx.imageSmoothingEnabled = false;

    this.drawSky(ctx, width, height);
    this.drawMountains(ctx, width, height);
    this.drawClouds(ctx);
    this.drawTerracedPaddies(ctx, width, height);
    this.drawTraditionalScenery(ctx);
    this.drawWaterChannels(ctx);
    this.drawSluiceGates(ctx);
    this.drawWalls(ctx);
    this.drawPlatforms(ctx);
    this.drawBridges(ctx);
    this.drawConveyors(ctx);
    this.drawOverflowZones(ctx);
    this.drawRain(ctx);
  }

  drawSky(ctx, width, height) {
    const { skyTop, skyBottom } = GAME_CONFIG.colors;
    const grad = ctx.createLinearGradient(0, 0, 0, height * 0.55);
    grad.addColorStop(0, skyTop);
    grad.addColorStop(1, skyBottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);
  }

  drawMountains(ctx, width, height) {
    const { mountainFar, mountainMid } = GAME_CONFIG.colors;

    // Far mountain range
    ctx.fillStyle = mountainFar;
    ctx.beginPath();
    ctx.moveTo(0, 290);
    ctx.lineTo(140, 175);
    ctx.lineTo(290, 240);
    ctx.lineTo(470, 145);
    ctx.lineTo(660, 235);
    ctx.lineTo(860, 160);
    ctx.lineTo(1060, 230);
    ctx.lineTo(1280, 170);
    ctx.lineTo(width, height);
    ctx.lineTo(0, height);
    ctx.closePath();
    ctx.fill();

    // Midground misty ridges
    ctx.fillStyle = mountainMid;
    ctx.beginPath();
    ctx.moveTo(0, 320);
    ctx.lineTo(210, 220);
    ctx.lineTo(390, 275);
    ctx.lineTo(610, 210);
    ctx.lineTo(810, 270);
    ctx.lineTo(1020, 215);
    ctx.lineTo(1280, 260);
    ctx.lineTo(width, height);
    ctx.lineTo(0, height);
    ctx.closePath();
    ctx.fill();
  }

  drawClouds(ctx) {
    const { cloudDark, cloudLight } = GAME_CONFIG.colors;
    for (const c of this.clouds) {
      const x = Math.round(c.x);
      const y = Math.round(c.y);

      ctx.fillStyle = cloudDark;
      ctx.fillRect(x, y + 12, c.w, c.h - 12);
      ctx.fillRect(x + 24, y, c.w - 48, c.h);

      ctx.fillStyle = cloudLight;
      ctx.fillRect(x + 12, y + 14, c.w - 28, 12);
      ctx.fillRect(x + 36, y + 4, c.w - 72, 14);
    }
  }

  drawTerracedPaddies(ctx, width, height) {
    const { paddyLight, paddyMid, paddyDark, bundEarth, bundStone } = GAME_CONFIG.colors;

    const terraces = [
      { y: 270, h: 110, color: paddyLight, bund: bundEarth },
      { y: 380, h: 115, color: paddyMid, bund: bundStone },
      { y: 495, h: 120, color: paddyDark, bund: bundEarth },
      { y: 615, h: 105, color: paddyMid, bund: bundStone },
    ];

    terraces.forEach((t, idx) => {
      ctx.fillStyle = t.color;
      ctx.fillRect(0, t.y, width, t.h);

      // Stepped bund wall
      ctx.fillStyle = t.bund;
      ctx.fillRect(0, t.y, width, 10);

      // Pixel-art rice stalk tufts
      ctx.fillStyle = idx % 2 === 0 ? "#88d463" : "#5ca843";
      for (let x = 20 + idx * 14; x < width - 20; x += 36) {
        const sway = Math.round(Math.sin(this.time * 2.5 + x * 0.05) * 1.5);
        ctx.fillRect(x + sway, t.y + 24, 3, 10);
        ctx.fillRect(x + 6 + sway, t.y + 22, 3, 12);
      }
    });
  }

  drawTraditionalScenery(ctx) {
    const { woodDark, woodLight, terracotta, paddyDark } = GAME_CONFIG.colors;

    // Traditional hillside stilt hut on left terrace
    const hx = 78;
    const hy = 208;
    // Stilts
    ctx.fillStyle = woodDark;
    ctx.fillRect(hx + 10, hy + 48, 8, 22);
    ctx.fillRect(hx + 78, hy + 48, 8, 22);
    // Hut body
    ctx.fillStyle = woodLight;
    ctx.fillRect(hx + 6, hy + 18, 84, 32);
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(hx + 22, hy + 26, 16, 16);
    ctx.fillRect(hx + 56, hy + 26, 16, 16);
    // Terracotta pitched roof
    ctx.fillStyle = terracotta;
    ctx.fillRect(hx - 4, hy + 10, 104, 10);
    ctx.fillRect(hx + 8, hy, 80, 10);

    // Palm / banana trees on right hillside
    const trees = [
      { x: 1140, y: 235 },
      { x: 1205, y: 250 },
    ];
    for (const tree of trees) {
      ctx.fillStyle = woodDark;
      ctx.fillRect(tree.x, tree.y, 10, 48);
      ctx.fillStyle = paddyDark;
      ctx.fillRect(tree.x - 22, tree.y - 8, 54, 10);
      ctx.fillRect(tree.x - 14, tree.y - 16, 38, 8);
    }
  }

  drawWaterChannels(ctx) {
    const { waterDeep, waterMid, waterFoam, bundStone } = GAME_CONFIG.colors;

    // Upper sluice channel
    this.drawChannelSegment(ctx, 180, 290, 920, 28, waterDeep, waterMid, waterFoam, bundStone);
    // Vertical drop chute
    this.drawChannelSegment(ctx, 720, 318, 36, 94, waterDeep, waterMid, waterFoam, bundStone);
    // Lower sluice channel
    this.drawChannelSegment(ctx, 240, 410, 860, 28, waterDeep, waterMid, waterFoam, bundStone);
  }

  drawChannelSegment(ctx, x, y, w, h, deep, mid, foam, stone) {
    ctx.fillStyle = stone;
    ctx.fillRect(x - 4, y - 4, w + 8, h + 8);
    ctx.fillStyle = deep;
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = mid;
    ctx.fillRect(x + 2, y + 4, w - 4, h - 8);

    // Animated water flow highlights
    ctx.fillStyle = foam;
    const offset = Math.floor((this.time * 90) % 48);
    if (w > h) {
      for (let fx = x + offset; fx < x + w - 16; fx += 48) {
        ctx.fillRect(fx, y + Math.floor(h / 2) - 2, 14, 4);
      }
    } else {
      for (let fy = y + offset; fy < y + h - 14; fy += 32) {
        ctx.fillRect(x + Math.floor(w / 2) - 2, fy, 4, 10);
      }
    }
  }

  drawSluiceGates(ctx) {
    const { metalDark, metalLight, accent, primary } = GAME_CONFIG.colors;

    for (const gate of this.sluiceGates) {
      // Gate frame
      ctx.fillStyle = metalDark;
      ctx.fillRect(gate.x - 4, gate.y - 10, gate.w + 8, gate.h + 14);

      // Gate panel (raised when open, lowered when closed)
      const panelY = gate.open ? gate.y - 8 : gate.y + 10;
      ctx.fillStyle = metalLight;
      ctx.fillRect(gate.x, panelY, gate.w, gate.h - 14);

      // Status indicator light
      ctx.fillStyle = gate.open ? primary : accent;
      ctx.fillRect(gate.x + 6, gate.y - 16, 10, 6);
    }
  }

  drawWalls(ctx) {
    const { bundStone, metalDark } = GAME_CONFIG.colors;
    for (const w of this.walls) {
      ctx.fillStyle = bundStone;
      ctx.fillRect(w.x, w.y, w.w, w.h);
      ctx.fillStyle = metalDark;
      ctx.fillRect(w.x, w.y, w.w, 8);
    }
  }

  drawBridges(ctx) {
    const { woodLight, woodDark } = GAME_CONFIG.colors;
    for (const b of this.bridges) {
      ctx.fillStyle = woodDark;
      ctx.fillRect(b.x, b.y, b.w, b.h);
      ctx.fillStyle = woodLight;
      for (let bx = b.x + 2; bx < b.x + b.w - 4; bx += 12) {
        ctx.fillRect(bx, b.y + 2, 9, 6);
      }
    }
  }

  drawPlatforms(ctx) {
    const { woodLight, woodMid, woodDark } = GAME_CONFIG.colors;

    for (const p of this.platforms) {
      // Support posts
      ctx.fillStyle = woodDark;
      ctx.fillRect(p.x + 12, p.y + p.h, 10, 42);
      ctx.fillRect(p.x + p.w - 22, p.y + p.h, 10, 42);

      // Wooden deck
      ctx.fillStyle = woodMid;
      ctx.fillRect(p.x, p.y, p.w, p.h);
      ctx.fillStyle = woodLight;
      ctx.fillRect(p.x, p.y, p.w, 6);

      // Plank seams
      ctx.fillStyle = woodDark;
      for (let px = p.x + 24; px < p.x + p.w; px += 24) {
        ctx.fillRect(px, p.y, 2, p.h);
      }
    }
  }

  drawConveyors(ctx) {
    const { woodDark, metalDark, metalLight, accent } = GAME_CONFIG.colors;

    for (const c of this.conveyors) {
      const isWarning =
        (c.warningTimer || 0) > 0 && Math.floor(this.time * 12) % 2 === 0;

      // Frame
      ctx.fillStyle = isWarning ? "#facc15" : woodDark;
      ctx.fillRect(c.x, c.y, c.w, c.h);

      // Belt surface
      ctx.fillStyle = metalDark;
      ctx.fillRect(c.x + 4, c.y + 3, c.w - 8, c.h - 6);

      // Animated belt cleats
      const shift = Math.floor((this.time * 75 * c.dir) % 24);
      ctx.fillStyle = isWarning ? "#ef4444" : accent;
      for (let bx = c.x + 12 + shift; bx < c.x + c.w - 12; bx += 24) {
        if (bx >= c.x + 4 && bx <= c.x + c.w - 8) {
          ctx.fillRect(bx, c.y + 4, 6, c.h - 8);
        }
      }

      // Visual movement direction chevrons or warning
      ctx.fillStyle = isWarning ? "#facc15" : "#bae6fd";
      ctx.font = "bold 12px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const label =
        (c.warningTimer || 0) > 0
          ? "REVERSING!"
          : c.dir > 0
          ? ">>>"
          : "<<<";
      ctx.fillText(label, c.x + c.w / 2, c.y + c.h / 2 + 1);

      // End rollers
      ctx.fillStyle = metalLight;
      ctx.fillRect(c.x + 2, c.y + 5, 8, c.h - 10);
      ctx.fillRect(c.x + c.w - 10, c.y + 5, 8, c.h - 10);
    }
  }

  drawOverflowZones(ctx) {
    const { waterDeep, waterMid, waterFoam } = GAME_CONFIG.colors;
    for (const oz of this.overflowZones) {
      const h = Math.round(oz.maxH * oz.level);
      const y = oz.y + oz.maxH - h;
      const isDanger = oz.level >= 0.85;
      const isWarning = oz.level >= 0.6 && !isDanger;

      ctx.fillStyle = isDanger ? "#0284c7" : waterDeep;
      ctx.fillRect(oz.x, y, oz.w, h);
      ctx.fillStyle = isDanger ? "#38bdf8" : waterMid;
      ctx.fillRect(oz.x, y, oz.w, Math.min(6, h));

      // Animated surface ripples
      ctx.fillStyle = waterFoam;
      const shift = Math.floor((this.time * 45) % 28);
      for (let rx = oz.x + shift; rx < oz.x + oz.w - 10; rx += 28) {
        ctx.fillRect(rx, y + 1, 10, 2);
      }

      if (isWarning || isDanger) {
        const blink = Math.floor(this.time * 8) % 2 === 0;
        if (blink || isDanger) {
          ctx.fillStyle = isDanger ? "#ef4444" : "#facc15";
          ctx.font = "bold 11px system-ui, sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(
            isDanger ? "FLOOD HAZARD!" : "! OVERFLOW",
            oz.x + oz.w / 2,
            oz.y - 8
          );
        }
      }
    }
  }

  drawRain(ctx) {
    ctx.strokeStyle = GAME_CONFIG.colors.rain;
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (const drop of this.raindrops) {
      const x = Math.round(drop.x);
      const y = Math.round(drop.y);
      ctx.moveTo(x, y);
      ctx.lineTo(x - 3, y + drop.len);
    }
    ctx.stroke();
  }
}
