// --- ÁUDIO PROCEDURAL COM WEB AUDIO API (Pessoa 2) ---
// Sem arquivos de áudio: tudo é gerado por osciladores.
// Qualquer falha de áudio é engolida; o jogo nunca pode cair por causa do som.

const SOUND_PREF_KEY = "softwar_sound_enabled";
const MASTER_VOLUME = 0.2;

let soundEnabled = true;
try {
  soundEnabled = localStorage.getItem(SOUND_PREF_KEY) !== "0";
} catch (e) { /* localStorage indisponível: mantém ligado */ }

let audioCtx = null;
let masterGain = null;

// AudioContext único, criado de forma preguiçosa
function getAudioCtx() {
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    audioCtx = new AC();
    masterGain = audioCtx.createGain();
    masterGain.gain.value = MASTER_VOLUME;
    masterGain.connect(audioCtx.destination);
  }
  return audioCtx;
}

// Política de autoplay: só libera o áudio após interação do usuário
function unlockAudio() {
  try {
    const ac = getAudioCtx();
    if (ac && ac.state === "suspended") ac.resume();
  } catch (e) { /* ignora */ }
}
["pointerdown", "keydown", "touchstart"].forEach((ev) =>
  window.addEventListener(ev, unlockAudio, { passive: true })
);

// Só devolve o contexto se o som estiver ligado e o contexto rodando
// (evita enfileirar sons enquanto ele ainda está suspenso)
function readyCtx() {
  if (!soundEnabled) return null;
  const ac = getAudioCtx();
  if (!ac || ac.state !== "running") return null;
  return ac;
}

// Um oscilador + um ganho com envelope (ataque e queda); ambos são desconectados ao final
function playTone({ type = "square", freq, freqEnd = 0, start = 0, dur = 0.1, vol = 0.5, attack = 0.005 }) {
  const ac = readyCtx();
  if (!ac) return;

  const t0 = ac.currentTime + start;
  const osc = ac.createOscillator();
  const gain = ac.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (freqEnd > 0) osc.frequency.exponentialRampToValueAtTime(freqEnd, t0 + dur);

  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.linearRampToValueAtTime(vol, t0 + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

  osc.connect(gain);
  gain.connect(masterGain);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
  osc.onended = () => {
    osc.disconnect();
    gain.disconnect();
  };
}

const SFX = {
  // Tiro: quadrada com pitch descendente, curtíssimo (1 oscilador por tiro)
  shoot() {
    try {
      playTone({ type: "square", freq: 880, freqEnd: 220, dur: 0.06, vol: 0.18 });
    } catch (e) { /* ignora */ }
  },

  // Abate: bip agudo que sobe com o combo (com teto)
  bugHit(combo) {
    try {
      const f = Math.min(600 + (combo || 0) * 60, 1800);
      playTone({ type: "square", freq: f, freqEnd: f * 1.5, dur: 0.08, vol: 0.3 });
    } catch (e) { /* ignora */ }
  },

  // Coleta: também sobe com o combo, mas em triângulo e com duas notas (timbre diferente)
  itemCollect(type, combo) {
    try {
      const base = Math.min(700 + (combo || 0) * 60, 2000);
      const second = type === "SHIELD" ? base * 1.25 : base * 1.5;
      playTone({ type: "triangle", freq: base, dur: 0.07, vol: 0.5 });
      playTone({ type: "triangle", freq: second, start: 0.06, dur: 0.1, vol: 0.5 });
    } catch (e) { /* ignora */ }
  },

  // Dano: grave, serra + quadrada caindo
  playerDamage() {
    try {
      playTone({ type: "sawtooth", freq: 180, freqEnd: 60, dur: 0.28, vol: 0.45 });
      playTone({ type: "square", freq: 110, freqEnd: 50, dur: 0.22, vol: 0.25 });
    } catch (e) { /* ignora */ }
  },

  // Fim de fase: 3 notas ascendentes (C5 E5 G5)
  phaseWin() {
    try {
      [523.25, 659.25, 783.99].forEach((f, i) =>
        playTone({ type: "square", freq: f, start: i * 0.12, dur: i === 2 ? 0.3 : 0.12, vol: 0.3 })
      );
    } catch (e) { /* ignora */ }
  },

  // Game over: notas descendentes (G4 E4 C4 A3)
  gameOver() {
    try {
      [392.0, 329.63, 261.63, 196.0].forEach((f, i) =>
        playTone({ type: "triangle", freq: f, start: i * 0.2, dur: i === 3 ? 0.6 : 0.2, vol: 0.55 })
      );
    } catch (e) { /* ignora */ }
  },

  // Vitória: fanfarra ascendente, mais longa que a de fase
  victory() {
    try {
      const notes = [
        [523.25, 0.0, 0.12], [659.25, 0.12, 0.12], [783.99, 0.24, 0.12],
        [1046.5, 0.36, 0.24], [783.99, 0.62, 0.12], [1046.5, 0.76, 0.6]
      ];
      notes.forEach(([f, start, dur]) => {
        playTone({ type: "square", freq: f, start, dur, vol: 0.3 });
        playTone({ type: "triangle", freq: f / 2, start, dur, vol: 0.3 });
      });
    } catch (e) { /* ignora */ }
  },

  // Latido sintetizado: dois "au" curtos e graves
  bark() {
    try {
      playTone({ type: "sawtooth", freq: 320, freqEnd: 170, dur: 0.09, vol: 0.4 });
      playTone({ type: "square", freq: 300, freqEnd: 160, start: 0.13, dur: 0.1, vol: 0.3 });
    } catch (e) { /* ignora */ }
  },

  // Miado sintetizado: sobe e depois desce
  meow() {
    try {
      playTone({ type: "triangle", freq: 520, freqEnd: 880, dur: 0.12, vol: 0.5, attack: 0.02 });
      playTone({ type: "triangle", freq: 880, freqEnd: 480, start: 0.11, dur: 0.22, vol: 0.5 });
    } catch (e) { /* ignora */ }
  },

  // Clique de botão (chamado só pela UI)
  click() {
    try {
      playTone({ type: "square", freq: 1200, freqEnd: 900, dur: 0.035, vol: 0.2 });
    } catch (e) { /* ignora */ }
  }
};

function playClick() {
  SFX.click();
}

function setSoundEnabled(value) {
  soundEnabled = !!value;
  try {
    localStorage.setItem(SOUND_PREF_KEY, soundEnabled ? "1" : "0");
  } catch (e) { /* ignora */ }
}
