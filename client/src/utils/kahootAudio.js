let audioContext = null;
let musicTimer = null;
let noteIndex = 0;
let muted = false;

const melody = [
  523.25,
  659.25,
  783.99,
  659.25,
  587.33,
  698.46,
  880,
  698.46,
];

export async function unlockKahootAudio() {
  try {
    const AudioContextClass =
      window.AudioContext || window.webkitAudioContext;

    if (!AudioContextClass) return false;

    if (!audioContext || audioContext.state === 'closed') {
      audioContext = new AudioContextClass();
    }

    await audioContext.resume();

    return audioContext.state === 'running';
  } catch (error) {
    console.error('Kahoot audio initialization failed:', error);
    return false;
  }
}

export function playKahootTone(
  frequency,
  duration = 0.2,
  waveform = 'sine',
  volume = 0.05
) {

    if (muted || !audioContext || audioContext.state !== 'running') {
  return;
}

  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  const now = audioContext.currentTime;

  oscillator.type = waveform;
  oscillator.frequency.setValueAtTime(frequency, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.025);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  oscillator.connect(gain);
  gain.connect(audioContext.destination);

  oscillator.start(now);
  oscillator.stop(now + duration + 0.03);
}

export function startKahootMusic() {
  if (muted || !audioContext || audioContext.state !== 'running') {
    return;
  }

  if (musicTimer) return;

  const playNote = () => {
    playKahootTone(melody[noteIndex], 0.35, 'triangle', 0.05);
    noteIndex = (noteIndex + 1) % melody.length;
  };

  noteIndex = 0;
  playNote();

  musicTimer = window.setInterval(playNote, 430);
}

export function stopKahootMusic() {
  if (musicTimer) {
    window.clearInterval(musicTimer);
    musicTimer = null;
  }
}

export function setKahootMuted(value) {
  muted = Boolean(value);

  if (muted) {
    stopKahootMusic();
  }
}

export function isKahootAudioReady() {
  return Boolean(
    audioContext && audioContext.state === 'running'
  );
}