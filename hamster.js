import { GAME_CONFIG } from "./config.js";

export class Hamster {
  constructor() {
    this.x = GAME_CONFIG.hamsterX;
    this.y = GAME_CONFIG.groundY - GAME_CONFIG.hamsterSize;
    this.vy = 0;
    this.onGround = true;
    this.frame = 0;
    this.crouching = false;
  }

  jump() {
    if (!this.onGround || this.crouching) return;
    this.vy = GAME_CONFIG.jumpVelocity;
    this.onGround = false;
  }

  setCrouch(active) {
    this.crouching = Boolean(active);
  }

  update() {
    this.frame++;
    this.vy += GAME_CONFIG.gravity;
    this.y += this.vy;

    const floor = GAME_CONFIG.groundY - GAME_CONFIG.hamsterSize;
    if (this.y >= floor) {
      this.y = floor;
      this.vy = 0;
      this.onGround = true;
    }
  }

  draw(ctx) {
    const x = Math.round(this.x);
    const y = Math.round(this.y);
    const step = this.onGround && !this.crouching ? Math.floor(this.frame / 7) % 2 : 0;

    ctx.save();

    if (this.crouching) {
      // Low, flattened crouching pose for the swipe-down control.
      ctx.fillStyle = "#9a6338";
      ctx.fillRect(x + 7, y + 23, 35, 18);
      ctx.fillStyle = "#d69a55";
      ctx.fillRect(x + 3, y + 27, 42, 16);
      ctx.fillStyle = "#f4dfbd";
      ctx.fillRect(x + 17, y + 33, 21, 10);
      ctx.fillStyle = "#e9b5a5";
      ctx.fillRect(x + 9, y + 20, 8, 8);
      ctx.fillRect(x + 31, y + 20, 8, 8);
      ctx.fillStyle = "#29251f";
      ctx.fillRect(x + 32, y + 29, 3, 3);
      ctx.fillStyle = "#b86f68";
      ctx.fillRect(x + 39, y + 34, 4, 3);
      ctx.fillStyle = "#70472e";
      ctx.fillRect(x + 12, y + 42, 9, 3);
      ctx.fillRect(x + 32, y + 42, 9, 3);
    } else {
      // Pixel-art golden hamster.
      ctx.fillStyle = "#9a6338";
      ctx.fillRect(x + 9, y + 8, 31, 29);
      ctx.fillStyle = "#d69a55";
      ctx.fillRect(x + 5, y + 14, 37, 24);
      ctx.fillStyle = "#f4dfbd";
      ctx.fillRect(x + 17, y + 23, 20, 15);
      ctx.fillStyle = "#e9b5a5";
      ctx.fillRect(x + 9, y + 4, 9, 10);
      ctx.fillRect(x + 31, y + 4, 9, 10);
      ctx.fillStyle = "#d69a55";
      ctx.fillRect(x + 11, y + 8, 7, 6);
      ctx.fillRect(x + 32, y + 8, 7, 6);
      ctx.fillStyle = "#29251f";
      ctx.fillRect(x + 31, y + 17, 3, 3);
      ctx.fillStyle = "#b86f68";
      ctx.fillRect(x + 38, y + 23, 4, 3);
      ctx.fillStyle = "#fff";
      ctx.fillRect(x + 32, y + 17, 1, 1);
      ctx.fillStyle = "#70472e";
      ctx.fillRect(x + 12, y + 38 + (step ? 2 : 0), 8, 5);
      ctx.fillRect(x + 31, y + 38 + (step ? 0 : 2), 8, 5);
      ctx.fillStyle = "#efb1a9";
      ctx.fillRect(x + 23, y + 27, 5, 4);
    }

    ctx.restore();
  }
}
