export function drawConfession(ctx, progress = 1) {
  const text = "Can I be your boyfriend?";
  const count = Math.min(text.length, Math.max(0, Math.floor(text.length * progress)));
  const visible = text.slice(0, count);

  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  // Large floating message card; text is revealed while the hamster keeps running.
  // Wider, higher message area leaves a generous visual gap above the hamster.
  const cardX = 70;
  const cardY = 42;
  const cardW = 820;
  const cardH = 128;

  ctx.fillStyle = "rgba(255, 248, 251, 0.88)";
  ctx.fillRect(cardX, cardY, cardW, cardH);
  ctx.strokeStyle = "#d985a8";
  ctx.lineWidth = 4;
  ctx.strokeRect(cardX, cardY, cardW, cardH);

  ctx.fillStyle = "#e99ab7";
  ctx.font = "20px Georgia, serif";
  ctx.fillText("♥", cardX + 27, cardY + 22);
  ctx.fillText("♥", cardX + cardW - 27, cardY + 22);

  ctx.font = "bold 34px 'Courier New', monospace";
  ctx.lineWidth = 6;
  ctx.strokeStyle = "#fff";
  ctx.strokeText(visible, 480, 108);
  ctx.fillStyle = "#b84f7b";
  ctx.fillText(visible, 480, 108);

  if (count < text.length && Math.floor(progress * 12) % 2 === 0) {
    const cursorX = 480 + ctx.measureText(visible).width / 2 + 10;
    ctx.fillRect(cursorX, 96, 5, 25);
  }

  ctx.restore();
}
