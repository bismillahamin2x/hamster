import { GAME_CONFIG } from "./config.js";

// Ground-only obstacles. Flying hazards were removed; swipe-down remains
// available as a hamster crouch animation/control.
export class Obstacles {
  constructor() {
    this.items = [];
    this.counter = 0;
    this.nextSpawn = this.randomSpawnInterval();
  }

  randomSpawnInterval() {
    const min = GAME_CONFIG.obstacleEveryMin ?? 190;
    const max = GAME_CONFIG.obstacleEveryMax ?? 275;
    return Math.floor(min + Math.random() * (max - min + 1));
  }

  update(speed) {
    this.counter++;
    if (this.counter >= this.nextSpawn) {
      this.items.push({
        x: GAME_CONFIG.canvasWidth + 20,
        w: 24,
        h: 24 + Math.round(Math.random() * 12)
      });
      this.counter = 0;
      this.nextSpawn = this.randomSpawnInterval();
    }

    for (const item of this.items) item.x -= speed;
    this.items = this.items.filter(item => item.x + item.w + 8 > 0);
  }

  draw(ctx, groundY) {
    ctx.save();
    ctx.fillStyle = "#55764d";
    for (const obstacle of this.items) {
      const x = Math.round(obstacle.x);
      const top = groundY - obstacle.h;
      ctx.fillRect(x, top, obstacle.w, obstacle.h);
      ctx.fillRect(x - 5, top + 8, obstacle.w + 10, 7);
      ctx.fillStyle = "#73945a";
      ctx.fillRect(x + 4, top + 4, 5, 5);
      ctx.fillStyle = "#55764d";
    }
    ctx.restore();
  }

  collides(hamster) {
    const h = {
      left: hamster.x + 7,
      right: hamster.x + 42,
      top: hamster.y + (hamster.crouching ? 25 : 5),
      bottom: hamster.y + (hamster.crouching ? 47 : 42)
    };

    return this.items.some(o => {
      const b = {
        left: o.x - 5,
        right: o.x + o.w + 5,
        top: GAME_CONFIG.groundY - o.h,
        bottom: GAME_CONFIG.groundY
      };
      return h.right > b.left && h.left < b.right && h.bottom > b.top && h.top < b.bottom;
    });
  }
}
