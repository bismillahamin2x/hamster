export class Score {
  constructor() {
    this.value = 0;
    this.frames = 0;
    this.best = this.readBest();
  }
  readBest() {
    try { return Number(localStorage.getItem("hamsterBestScore")) || 0; }
    catch { return 0; }
  }
  update() {
    this.frames += 1;
    if (this.frames >= 6) { this.value += 1; this.frames = 0; }
    if (this.value > this.best) {
      this.best = this.value;
      try { localStorage.setItem("hamsterBestScore", String(this.best)); } catch {}
    }
  }
  reset() { this.value = 0; this.frames = 0; }
  draw(ctx) {
    ctx.save();
    ctx.fillStyle = "#293b35";
    const mobileHud = window.matchMedia("(max-width: 700px)").matches;
    ctx.font = mobileHud ? "bold 34px Arial" : "bold 18px Arial";
    ctx.textAlign = "right";
    ctx.fillText(`SCORE: ${this.value}`, 940, mobileHud ? 48 : 34);
    ctx.fillText(`BEST: ${this.best}`, 940, mobileHud ? 92 : 59);
    ctx.restore();
  }
}
