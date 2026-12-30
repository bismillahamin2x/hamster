import { GAME_CONFIG } from "./config.js";

function mixColor(from, to, amount) {
  const a = from.match(/[\da-f]{2}/gi).map(v => parseInt(v, 16));
  const b = to.match(/[\da-f]{2}/gi).map(v => parseInt(v, 16));
  const c = a.map((v, i) => Math.round(v + (b[i] - v) * amount));
  return "#" + c.map(v => v.toString(16).padStart(2, "0")).join("");
}

function flower(ctx, x, y, color, scale = 1) {
  const s = scale;
  ctx.fillStyle = color;
  ctx.fillRect(x - 3*s, y, 3*s, 3*s);
  ctx.fillRect(x + 3*s, y, 3*s, 3*s);
  ctx.fillRect(x, y - 3*s, 3*s, 3*s);
  ctx.fillRect(x, y + 3*s, 3*s, 3*s);
  ctx.fillStyle = "#f6d77a";
  ctx.fillRect(x, y, 3*s, 3*s);
}

export class World {
  constructor() {
    this.distance = 0;
    this.transitionProgress = 0;
    this.transitioning = false;
    this.romantic = false;
    this.clouds = [80, 350, 680];
  }

  update(speed) {
    this.distance += speed;
    this.clouds = this.clouds.map(x => x - speed * 0.25);
    this.clouds = this.clouds.map(x => x < -100 ? 1050 : x);

    if (this.distance >= GAME_CONFIG.confessionAt) {
      this.transitioning = true;
      const length = GAME_CONFIG.transitionDistance ?? 1500;
      this.transitionProgress = Math.min(
        1,
        (this.distance - GAME_CONFIG.confessionAt) / length
      );
      this.romantic = this.transitionProgress >= 1;
    }
  }

  draw(ctx) {
    const w = GAME_CONFIG.canvasWidth;
    const h = GAME_CONFIG.canvasHeight;
    const t = this.transitionProgress;

    const skyTop = mixColor("#a9d3a0", "#ffd9e7", t);
    const skyBottom = mixColor("#d9edc9", "#fff0f5", t);
    const ground = mixColor("#648d58", "#e9a8c1", t);
    const grass = mixColor("#a9c98c", "#fff0f5", t);
    const hill = mixColor("#83ad78", "#f5b8d0", t);

    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, skyTop);
    sky.addColorStop(1, skyBottom);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // Soft distant clouds.
    ctx.fillStyle = mixColor("#edf5e5", "#fff8fb", t);
    this.clouds.forEach(x => {
      ctx.fillRect(x, 90, 90, 18);
      ctx.fillRect(x + 15, 75, 48, 18);
      ctx.fillRect(x + 70, 96, 25, 12);
    });

    // Layered hills with parallax movement.
    ctx.fillStyle = hill;
    for (let i = 0; i < 6; i++) {
      const x = ((i * 220 - this.distance * 0.38) % 1320 + 1320) % 1320 - 160;
      ctx.fillRect(x, 305, 165, 115);
      ctx.fillRect(x + 25, 278, 112, 27);
    }

    // Forest trees gradually fade into the pink world.
    ctx.save();
    ctx.globalAlpha = 1 - t;
    for (let i = 0; i < 7; i++) {
      const x = ((i * 190 - this.distance * 0.82) % 1250 + 1250) % 1250 - 120;
      ctx.fillStyle = "#72543b";
      ctx.fillRect(x + 35, 285, 20, 135);
      ctx.fillStyle = "#3f7651";
      ctx.fillRect(x + 5, 220, 80, 85);
      ctx.fillStyle = "#5b9362";
      ctx.fillRect(x + 20, 195, 52, 35);
      ctx.fillStyle = "#78a96d";
      ctx.fillRect(x + 13, 245, 12, 12);
      ctx.fillRect(x + 62, 230, 10, 10);
    }
    ctx.restore();

    // Forest floor details: flowers, mushrooms and little stones.
    ctx.save();
    ctx.globalAlpha = 1 - t * 0.75;
    for (let i = 0; i < 15; i++) {
      const x = ((i * 83 - this.distance * 1.05) % 1050 + 1050) % 1050 - 40;
      const y = GAME_CONFIG.groundY - 8 - (i % 3) * 4;
      if (i % 3 === 0) {
        ctx.fillStyle = "#f4d7a1";
        ctx.fillRect(x, y - 9, 12, 7);
        ctx.fillStyle = "#a65d53";
        ctx.fillRect(x - 2, y - 12, 16, 5);
        ctx.fillStyle = "#fff1d5";
        ctx.fillRect(x + 3, y - 11, 3, 2);
      } else {
        flower(ctx, x, y - 7, i % 2 ? "#f7e7a7" : "#f4b6c9", 1);
      }
      ctx.fillStyle = "#55764d";
      ctx.fillRect(x + 9, y + 1, 3, 5);
    }
    ctx.restore();

    // Pink-world decorations gradually appear as the forest fades.
    ctx.save();
    ctx.globalAlpha = t;
    for (let i = 0; i < 14; i++) {
      const x = ((i * 91 - this.distance * 0.58) % 1080 + 1080) % 1080 - 50;
      const y = 135 + (i % 4) * 53;
      ctx.font = `${18 + (i % 3) * 5}px Georgia, serif`;
      ctx.fillStyle = i % 2 ? "#e989b1" : "#f19abd";
      ctx.fillText(i % 3 === 0 ? "♥" : "✦", x, y);
    }

    // Small butterflies drifting above the path.
    for (let i = 0; i < 4; i++) {
      const x = ((i * 245 - this.distance * 0.72) % 1100 + 1100) % 1100 - 50;
      const y = 205 + Math.sin(this.distance * 0.018 + i) * 12;
      ctx.fillStyle = i % 2 ? "#9c83c7" : "#e58eb3";
      ctx.fillRect(x, y, 5, 4);
      ctx.fillRect(x + 9, y, 5, 4);
      ctx.fillStyle = "#72546f";
      ctx.fillRect(x + 6, y - 1, 2, 8);
    }
    ctx.restore();

    // Ground color blends continuously instead of switching abruptly.
    ctx.fillStyle = ground;
    ctx.fillRect(0, GAME_CONFIG.groundY, w, h - GAME_CONFIG.groundY);

    ctx.fillStyle = grass;
    const offset = this.distance % 28;
    for (let x = -28; x < w + 28; x += 28) {
      ctx.fillRect(x - offset, GAME_CONFIG.groundY + 14, 12, 4);
    }

    // Tiny sparkles along the new world.
    ctx.save();
    ctx.globalAlpha = t * 0.8;
    for (let i = 0; i < 18; i++) {
      const x = ((i * 67 - this.distance * 0.9) % 1020 + 1020) % 1020;
      const y = GAME_CONFIG.groundY + 28 + (i % 3) * 18;
      ctx.fillStyle = "#fff8fc";
      ctx.fillRect(x, y, 3, 3);
    }
    ctx.restore();
  }
}
