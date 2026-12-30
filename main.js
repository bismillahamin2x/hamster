import { GameEngine } from "./game-engine.js";
import { setupChoices } from "./choices.js";
import { showGift } from "./popup.js";
import { playJumpSound, startHappyMusic, toggleHappyMusic } from "./audio.js";
import { GAME_CONFIG } from "./config.js";

const canvas = document.querySelector("#gameCanvas");
const shell = document.querySelector(".game-shell");
const startScreen = document.querySelector("#startScreen");
const gameOverScreen = document.querySelector("#gameOverScreen");
const finalScore = document.querySelector("#finalScore");
const questionScreen = document.querySelector("#questionScreen");
const typingScreen = document.querySelector("#typingScreen");
const typingText = document.querySelector("#typingText");
const floatingStory = document.querySelector("#floatingStory");
const floatingStoryText = document.querySelector("#floatingStoryText");
const giftBackButton = document.querySelector("#giftBackButton");
const giftScreen = document.querySelector("#giftScreen");
const moreGiftButton = document.querySelector("#moreGiftButton");
const startButton = document.querySelector("#startButton");
const musicToggle = document.querySelector("#musicToggle");
const restartButton = document.querySelector("#restartButton");
const yesButton = document.querySelector("#yesButton");
const noButton = document.querySelector("#noButton");
const status = document.querySelector("#saveStatus");

let game = null;
let pointerStartY = null;
let duckTimer = null;
let storyTimers = [];

const storyParagraphs = [
  "Halo winona khansa athifa, ini harusnya malem tahun baruu......",
  "ini nyusahin sih soalnya kamu harus main game sambil baca, tapi gapapa ya hehe",
  "aku buat minigame ini dengan maksud sederhana sih",
  "sedikit flashback, awal aku ngechat kamu tuh pas ngebales notes kamu walaupun caranya kocak sih",
  "teruss aku ngasih kamu bunga di hari bulbas sama kucing bersuara dan hamster topi warna warni",
  "habis itu kita ngobrol deh sambil nungguin grab kamu dateng xixixixi",
  "ada banyak banget hal yang bisa kita lakuin kedepannya, tapi masih ada satu halangan yang besar buanget",
  "jadi aku buat minigame ini supaya kalau kamu ada cerita kamu bisa langsung chat aku atau mungkin call HAHAHA, kalau kamu lagi gaenak kamu ada tempat buat utarainnya, kalau kamu kesepian aku bisa langsung nemenin kamu xixixi",
  "dan yang paling penting, aku bisa support kamu tanpa mikirin dulu emang aku siapanya kamu tibatiba nyupport",
  "maka saya deklarasikan 31 desember menjadi hari penting untuk kita berdua(semoga kita berdua ya bukan aku aja...)",
  "aku perkenalin diri lagi ya",
  "aku ahmad raihan gautama",
  "siap jadi EKHEM nya kamu,,,",
  "......."
];

// Reading time scales with each paragraph's length, with a minimum pause.
function storyDuration(text) {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(4200, (words / 135) * 60000 + 1800);
}

function clearStoryTimers() {
  storyTimers.forEach(timer => clearTimeout(timer));
  storyTimers = [];
}

function startFloatingStory() {
  clearStoryTimers();
  floatingStory.classList.remove("hidden", "is-fading");
  floatingStoryText.textContent = "";

  const paragraphDurations = storyParagraphs.slice(0, 13).map(storyDuration);
  const totalReadingMs = paragraphDurations.reduce((sum, duration) => sum + duration, 0);
  // The dots are displayed exactly halfway through the forest-to-pink transition.
  const halfTransitionMs =
    (GAME_CONFIG.transitionDistance / (GAME_CONFIG.worldSpeed * 60)) * 500;
  const transitionStartMs = Math.max(0, totalReadingMs - halfTransitionMs);
  GAME_CONFIG.confessionAt =
    (transitionStartMs / 1000) * GAME_CONFIG.worldSpeed * 60;

  let elapsed = 0;
  paragraphDurations.forEach((duration, index) => {
    const timer = setTimeout(() => {
      floatingStory.classList.add("is-fading");
      const swapTimer = setTimeout(() => {
        floatingStoryText.textContent = storyParagraphs[index];
        floatingStory.classList.remove("is-fading");
      }, 260);
      storyTimers.push(swapTimer);
    }, elapsed);
    storyTimers.push(timer);
    elapsed += duration;
  });

  const dotsTimer = setTimeout(() => {
    floatingStory.classList.add("is-fading");
    const swapTimer = setTimeout(() => {
      floatingStoryText.textContent = storyParagraphs[13];
      floatingStory.classList.remove("is-fading");
    }, 260);
    storyTimers.push(swapTimer);
  }, totalReadingMs);
  storyTimers.push(dotsTimer);

  // Keep the dots visible through the second half of the transition, then reveal the question.
  const finishTimer = setTimeout(() => {
    floatingStory.classList.add("is-fading");
    const hideTimer = setTimeout(() => floatingStory.classList.add("hidden"), 320);
    storyTimers.push(hideTimer);
    if (game) game.completeStory();
  }, totalReadingMs + halfTransitionMs + 350);
  storyTimers.push(finishTimer);
}

function showTypedQuestion() {
  typingScreen.classList.remove("hidden");
  typingText.textContent = "";
  const message = "Can I be your boyfriend?";
  let index = 0;
  const typeTimer = setInterval(() => {
    typingText.textContent = message.slice(0, index + 1);
    index += 1;
    if (index >= message.length) {
      clearInterval(typeTimer);
      // Keep the fully typed question visible for a moment before showing the choices.
      setTimeout(() => {
        typingScreen.classList.add("hidden");
        questionScreen.classList.remove("hidden");
      }, 2500);
    }
  }, 85);
}

function beginGame() {
  document.body.classList.add("is-ingame");
  // Audio begins on the user's Start tap; no audio file download is needed.
  startHappyMusic();
  startScreen.classList.add("hidden");
  gameOverScreen.classList.add("hidden");
  questionScreen.classList.add("hidden");
  typingScreen.classList.add("hidden");
  typingText.textContent = "";
  giftScreen.classList.add("hidden");
  floatingStory.classList.add("hidden");
  clearStoryTimers();
  shell.classList.remove("is-romantic");
  shell.classList.add("is-forest");

  game = new GameEngine(
    canvas,
    () => {
      document.body.classList.remove("is-ingame");
      gameOverScreen.classList.add("hidden");
      shell.classList.remove("is-forest");
      shell.classList.add("is-romantic");
      floatingStory.classList.add("hidden");
      showTypedQuestion();
    },
    score => {
      document.body.classList.remove("is-ingame");
      finalScore.textContent = `Your Score: ${score}`;
      gameOverScreen.classList.remove("hidden");
      restartButton.focus();
    }
  );

  game.start();
  startFloatingStory();
}

startButton.addEventListener("click", beginGame);

musicToggle.addEventListener("click", async () => {
  const enabled = await toggleHappyMusic();
  musicToggle.textContent = enabled ? "MUSIC: ON ♪" : "MUSIC: OFF";
  musicToggle.setAttribute("aria-pressed", String(enabled));
});

restartButton.addEventListener("click", () => {
  if (!game || !game.gameOver) return;
  beginGame();
});

setupChoices({
  yesButton,
  noButton,
  status,
  onYes: () => {
    questionScreen.classList.add("hidden");
    showGift(giftScreen);
  }
});

moreGiftButton.addEventListener("click", () => {
  questionScreen.classList.add("hidden");
  showGift(giftScreen);
});

giftBackButton.addEventListener("click", () => {
  giftScreen.classList.add("hidden");
  questionScreen.classList.remove("hidden");
});

canvas.addEventListener("pointerdown", event => {
  if (!game || !game.running) return;
  pointerStartY = event.clientY;
  try {
    canvas.setPointerCapture(event.pointerId);
  } catch {
    // Pointer capture is optional on older browsers.
  }
});

canvas.addEventListener("pointerup", event => {
  if (!game || !game.running || pointerStartY === null) return;

  const deltaY = event.clientY - pointerStartY;
  pointerStartY = null;

  if (deltaY > 28) {
    // Downward swipe: briefly crouch, as requested.
    game.duck(true);
    if (duckTimer) clearTimeout(duckTimer);
    duckTimer = setTimeout(() => {
      if (game) game.duck(false);
    }, 620);
  } else {
    // A tap or upward swipe jumps over ground obstacles.
    game.jump();
    playJumpSound();
  }
});

canvas.addEventListener("pointercancel", () => {
  pointerStartY = null;
  if (game) game.duck(false);
});

window.addEventListener("keydown", event => {
  if (!game || !game.running) return;

  if (event.code === "ArrowDown" || event.code === "KeyS") {
    event.preventDefault();
    game.duck(true);
  } else if (event.code === "Space" || event.code === "ArrowUp") {
    event.preventDefault();
    game.jump();
    playJumpSound();
  }
});

window.addEventListener("keyup", event => {
  if (event.code === "ArrowDown" || event.code === "KeyS") {
    if (game) game.duck(false);
  }
});
