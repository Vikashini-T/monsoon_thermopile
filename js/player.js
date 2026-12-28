import { GAME_CONFIG } from "./config.js";

export class Player {
  constructor(x = 180, y = 410) {
    this.startX = x;
    this.startY = y;
    this.w = 28;
    this.h = 42;
    this.speed = 260;
    this.jumpForce = -540;
    this.gravity = 1350;
    this.groundY = 615;
    this.reset();
  }

  reset() {
    this.x = this.startX;
    this.y = this.startY;
    this.vx = 0;
    this.vy = 0;
    this.facing = 1; // 1 = right, -1 = left
    this.onGround = false;
    this.animTimer = 0;
    this.walkFrame = 0;
  }

  update(dt, input, colliders) {
    const { solids = [], oneWayPlatforms = [] } = colliders;

    // Horizontal movement
    let moveDir = 0;
    if (input.left) moveDir -= 1;
    if (input.right) moveDir += 1;

    this.vx = moveDir * this.speed;
    if (moveDir !== 0) {
      this.facing = moveDir;
    }

    // Jump
    if (input.jump && this.onGround) {
      this.vy = this.jumpForce;
      this.onGround = false;
    }

    // Gravity
    this.vy += this.gravity * dt;

    // Move X and resolve solid wall/sluice collisions
    this.x += this.vx * dt;
    for (const s of solids) {
      if (this.intersects(s)) {
        if (this.vx > 0) {
          this.x = s.x - this.w;
        } else if (this.vx < 0) {
          this.x = s.x + s.w;
        }
      }
    }

    // Clamp to playable screen bounds (X)
    if (this.x < 0) this.x = 0;
    if (this.x + this.w > GAME_CONFIG.width) {
      this.x = GAME_CONFIG.width - this.w;
    }

    // Move Y and resolve solid + one-way platform collisions
    const prevBottom = this.y + this.h;
    this.y += this.vy * dt;
    this.onGround = false;

    for (const s of solids) {
      if (this.intersects(s)) {
        if (this.vy > 0) {
          this.y = s.y - this.h;
          this.vy = 0;
          this.onGround = true;
        } else if (this.vy < 0) {
          this.y = s.y + s.h;
          this.vy = 0;
        }
      }
    }

    if (this.vy >= 0) {
      for (const p of oneWayPlatforms) {
        const withinX = this.x + this.w > p.x + 2 && this.x < p.x + p.w - 2;
        const crossedTop = prevBottom <= p.y + 6 && this.y + this.h >= p.y;
        if (withinX && crossedTop) {
          this.y = p.y - this.h;
          this.vy = 0;
          this.onGround = true;
          if (p.dir) {
            this.x += p.dir * 75 * dt;
            if (this.x < 0) this.x = 0;
            if (this.x + this.w > GAME_CONFIG.width) {
              this.x = GAME_CONFIG.width - this.w;
            }
          }
          break;
        }
      }
    }

    // Clamp to playable screen top and ground terrace
    if (this.y < 0) {
      this.y = 0;
      if (this.vy < 0) this.vy = 0;
    }
    if (this.y + this.h >= this.groundY) {
      this.y = this.groundY - this.h;
      this.vy = 0;
      this.onGround = true;
    }

    // Idle & walking animation timing
    this.animTimer += dt;
    if (Math.abs(this.vx) > 10 && this.onGround) {
      if (this.animTimer >= 0.14) {
        this.animTimer = 0;
        this.walkFrame = (this.walkFrame + 1) % 4;
      }
    } else {
      this.walkFrame = 0;
    }
  }

  intersects(rect) {
    return (
      this.x < rect.x + rect.w &&
      this.x + this.w > rect.x &&
      this.y < rect.y + rect.h &&
      this.y + this.h > rect.y
    );
  }

  render(ctx) {
    const x = Math.round(this.x);
    const y = Math.round(this.y);
    const isMoving = Math.abs(this.vx) > 10 && this.onGround;
    const idleBob = !isMoving && this.onGround ? Math.round(Math.sin(this.animTimer * 4) * 1.5) : 0;
    const legOffset = isMoving ? (this.walkFrame % 2 === 0 ? 3 : -3) : 0;

    // Shadow
    if (this.onGround) {
      ctx.fillStyle = "rgba(0, 0, 0, 0.3)";
      ctx.fillRect(x + 2, y + this.h - 2, this.w - 4, 4);
    }

    // Boots / legs
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(x + 5, y + 32 + (legOffset > 0 ? -2 : 0), 7, 10);
    ctx.fillRect(x + 16, y + 32 + (legOffset < 0 ? -2 : 0), 7, 10);

    // Yellow monsoon raincoat torso
    ctx.fillStyle = "#eab308";
    ctx.fillRect(x + 3, y + 14 + idleBob, this.w - 6, 19);
    ctx.fillStyle = "#ca8a04";
    ctx.fillRect(x + 3, y + 27 + idleBob, this.w - 6, 6);

    // Head
    ctx.fillStyle = "#fed7aa";
    ctx.fillRect(x + 6, y + 4 + idleBob, 16, 11);

    // Eyes (facing direction)
    ctx.fillStyle = "#0f172a";
    const eyeX = this.facing === 1 ? x + 16 : x + 8;
    ctx.fillRect(eyeX, y + 8 + idleBob, 3, 3);

    // Traditional conical/rain hat
    ctx.fillStyle = "#f97316";
    ctx.fillRect(x + 1, y + 2 + idleBob, this.w - 2, 4);
    ctx.fillRect(x + 6, y - 2 + idleBob, 16, 4);
  }
}
