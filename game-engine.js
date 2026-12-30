import { GAME_CONFIG } from "./config.js";
import { Hamster } from "./hamster.js";
import { Obstacles } from "./obstacles.js";
import { World } from "./world.js";
import { Score } from "./score.js";

export class GameEngine {
  constructor(canvas, onFinish = () => {}, onGameOver = () => {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.onFinish = onFinish;
    this.onGameOver = onGameOver;
    this.score = new Score();
    this.running = false;
    this.ended = false;
    this.gameOver = false;
    this.confessionStart = null;
    this.storyComplete = false;
    this.finishNotified = false;
    this.lastFrameTime = null;
    this.raf = null;
    this.resetWorld();
  }

  resetWorld() {
    this.hamster = new Hamster();
    this.obstacles = new Obstacles();
    this.world = new World();
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.raf = requestAnimationFrame(this.loop);
  }

  jump() {
    if (this.running && !this.ended && !this.gameOver && !this.world.transitioning) {
      this.hamster.jump();
    }
  }

  duck(active) {
    if (this.running && !this.ended && !this.gameOver && !this.world.transitioning) {
      this.hamster.setCrouch(active);
    }
  }

  completeStory() {
    this.storyComplete = true;
  }

  restart() {
    if (this.raf !== null) cancelAnimationFrame(this.raf);
    this.raf = null;
    this.resetWorld();
    this.score.reset();
    this.ended = false;
    this.gameOver = false;
    this.confessionStart = null;
    this.storyComplete = false;
    this.finishNotified = false;
    this.lastFrameTime = null;
    this.running = false;
    this.start();
  }

  loop = timestamp => {
    if (!this.running) return;
    const frameScale = this.lastFrameTime === null
      ? 1
      : Math.min(2, Math.max(0, (timestamp - this.lastFrameTime) / (1000 / 60)));
    this.lastFrameTime = timestamp;
    this.update(frameScale);
    this.draw();

    if (this.running && !this.ended && !this.gameOver) {
      this.raf = requestAnimationFrame(this.loop);
    } else {
      this.raf = null;
    }
  };

  update(frameScale = 1) {
    if (this.ended || this.gameOver) return;

    this.world.update(GAME_CONFIG.worldSpeed * frameScale);
    this.hamster.update();

    // Obstacles stop spawning when the gradual world transition begins.
    if (!this.world.transitioning) {
      this.obstacles.update(GAME_CONFIG.worldSpeed * frameScale);
    } else {
      // Clear the remaining forest hazards as the new world fades in.
      this.obstacles.items.length = 0;
    }

    if (!this.world.romantic) {
      this.score.update();
      if (!this.world.transitioning && this.obstacles.collides(this.hamster)) {
        this.gameOver = true;
        this.running = false;
        this.onGameOver(this.score.value);
        return;
      }
    } else if (this.world.romantic && this.storyComplete && !this.finishNotified) {
      // Notify the UI once, but keep the world and hamster animated behind the typing prompt.
      this.finishNotified = true;
      this.onFinish(this.score.value);
    }
  }

  draw() {
    const ctx = this.ctx;

    // Mobile camera zoom: enlarge the hamster and nearby scenery only.
    // Keep the HUD/score at its original size by drawing it after restoring.
    const mobileZoom = window.matchMedia("(max-width: 700px)").matches ? 2.55 : 1;
    if (mobileZoom > 1) {
      const focusX = this.hamster.x + GAME_CONFIG.hamsterSize / 2;
      const focusY = GAME_CONFIG.groundY - GAME_CONFIG.hamsterSize / 2;
      ctx.save();
      ctx.translate(focusX, focusY);
      ctx.scale(mobileZoom, mobileZoom);
      ctx.translate(-focusX, -focusY);
      // Further nudge the camera framing downward: hamster sits closer to the lower edge,
      // while preserving a small visible margin beneath it.
      ctx.translate(0, 30);
    }

    this.world.draw(ctx);
    if (!this.world.transitioning) {
      this.obstacles.draw(ctx, GAME_CONFIG.groundY);
    }
    this.hamster.draw(ctx);

    if (mobileZoom > 1) ctx.restore();
    this.score.draw(ctx);
  }

  stop() {
    this.running = false;
    if (this.raf !== null) cancelAnimationFrame(this.raf);
    this.raf = null;
  }
}
