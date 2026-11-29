// dimming.js — the night deepens as the session goes. One smooth veil
// over the whole stage, driven only by how many stars have settled:
// bright at the start, deeply dim by the last star, never a sudden jump.

export const VEIL_START = 0.0; // fully open at the first turn
export const VEIL_END = 0.72; // deeply dim, still readable, at the end

export class Dimming {
  constructor(veilElement) {
    this.veil = veilElement;
    this.level = VEIL_START;
  }

  // progress is 0..1 (stars settled / stars total). The veil follows it
  // with a gentle ease so the darkening always feels gradual.
  setProgress(progress) {
    const eased = progress * progress * (3 - 2 * progress); // smoothstep
    this.level = VEIL_START + (VEIL_END - VEIL_START) * eased;
    this.veil.style.setProperty('--veil', this.level.toFixed(3));
  }

  // How bright the scene's own light should be, 1 at the start fading
  // toward a faint glow: render.js uses it for stars and the moon.
  get sceneLight() {
    return 1 - this.level * 0.75;
  }

  reset() {
    this.setProgress(0);
  }
}
