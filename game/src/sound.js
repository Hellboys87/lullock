// sound.js — a very quiet generative lullaby, made from scratch with
// WebAudio oscillators. No audio files, no melody to follow, just two
// slow-breathing tones and a soft shimmer that fade away as the night
// dims. It only starts after the player taps Begin (a user gesture).

export class AmbientSound {
  constructor() {
    this.context = null;
    this.master = null;
    this.started = false;
  }

  start() {
    if (this.started) return;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    this.context = new Ctx();
    this.master = this.context.createGain();
    this.master.gain.value = 0;
    this.master.connect(this.context.destination);

    // Two low tones a fifth apart, each wandering slowly in volume,
    // like breathing. Plus a high shimmer an octave and a half up,
    // barely there.
    this._addTone(174.61, 0.05, 0.11); // F3, slow swell
    this._addTone(261.63, 0.035, 0.07); // C4, slower swell
    this._addTone(523.25, 0.012, 0.19); // C5 shimmer, faintest

    // Fade in over six unhurried seconds: the sound must never startle.
    this.master.gain.linearRampToValueAtTime(0.5, this.context.currentTime + 6);
    this.started = true;
  }

  _addTone(frequency, baseGain, lfoRate) {
    const osc = this.context.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = frequency;
    const gain = this.context.createGain();
    gain.gain.value = baseGain;
    // A slow oscillator gently raises and lowers this tone's volume.
    const lfo = this.context.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = lfoRate;
    const lfoGain = this.context.createGain();
    lfoGain.gain.value = baseGain * 0.6;
    lfo.connect(lfoGain);
    lfoGain.connect(gain.gain);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start();
    lfo.start();
  }

  // progress is 0..1. The sound quiets in step with the dimming,
  // reaching near-silence by the last star, before the breathing cue.
  setProgress(progress) {
    if (!this.started || !this.master) return;
    const target = 0.5 * (1 - progress * 0.92);
    this.master.gain.linearRampToValueAtTime(
      Math.max(target, 0.02),
      this.context.currentTime + 2.5,
    );
  }

  // The breathing cue is silent: let the last whisper fade out fully.
  fadeOut() {
    if (!this.started || !this.master) return;
    this.master.gain.linearRampToValueAtTime(0, this.context.currentTime + 4);
  }
}
