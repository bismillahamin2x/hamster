// Original cheerful chiptune synthesized with Web Audio API.
// No external audio files or downloads are required.
let audioContext = null;
let musicTimer = null;
let musicEnabled = true;
let step = 0;

const melody = [659.25, 783.99, 880.00, 783.99, 698.46, 783.99, 987.77, 880.00,
                587.33, 698.46, 783.99, 698.46, 659.25, 587.33, 523.25, 587.33];
const bass = [130.81, 164.81, 196.00, 164.81];

function tone(frequency, duration, type, volume, when = 0) {
  if (!audioContext || audioContext.state !== "running") return;
  const start = audioContext.currentTime + when;
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(gain);
  gain.connect(audioContext.destination);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.02);
}

function playMusicStep() {
  if (!musicEnabled || !audioContext || audioContext.state !== "running") return;
  const index = step % melody.length;
  tone(melody[index], 0.22, "triangle", 0.045);
  if (step % 2 === 0) {
    tone(melody[(index + 4) % melody.length] * 0.5, 0.28, "sine", 0.022);
    tone(bass[Math.floor(step / 4) % bass.length], 0.34, "triangle", 0.055);
  }
  step += 1;
}

export async function startHappyMusic() {
  if (!musicEnabled) return;
  try {
    audioContext ??= new (window.AudioContext || window.webkitAudioContext)();
    await audioContext.resume();
    if (!musicTimer) {
      playMusicStep();
      musicTimer = window.setInterval(playMusicStep, 300);
    }
  } catch {
    // Audio may be unavailable in some browsers; the game still works silently.
  }
}

export async function toggleHappyMusic() {
  musicEnabled = !musicEnabled;
  if (musicEnabled) {
    await startHappyMusic();
  } else if (musicTimer) {
    clearInterval(musicTimer);
    musicTimer = null;
  }
  return musicEnabled;
}

export function playJumpSound() {
  if (musicEnabled && audioContext?.state === "running") {
    tone(440, 0.07, "square", 0.018);
    tone(660, 0.09, "triangle", 0.018, 0.045);
  }
}
