let audio: HTMLAudioElement | undefined;
let analyser: AnalyserNode | undefined;
let bins = new Uint8Array(128);

export function play() {
  if (!audio) {
    audio = new Audio("/bitcoin.mp3");
    audio.loop = true;
    audio.volume = 0.6;
    const context = new AudioContext();
    analyser = context.createAnalyser();
    analyser.fftSize = 256;
    analyser.maxDecibels = -8;
    analyser.smoothingTimeConstant = 0.45;
    bins = new Uint8Array(analyser.frequencyBinCount);
    context.createMediaElementSource(audio).connect(analyser).connect(context.destination);
    void context.resume();
  }
  audio.play().catch(() => {});
}

export function pause() {
  audio?.pause();
}

export const sound = { bass: 0, beat: 0 };
let average = 0;

export function listen(seconds: number) {
  analyser?.getByteFrequencyData(bins);
  sound.bass = (bins[1] + bins[2] + bins[3]) / 765;
  const kick = sound.bass - average;
  average += kick * Math.min(seconds * 5, 1);
  sound.beat = Math.max(sound.beat * Math.exp(-seconds * 7), Math.min(kick * 5, 1), 0);
  return sound;
}
