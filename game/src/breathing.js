// breathing.js — the closing cue. Three slow breaths, in and out,
// a soft circle that grows as you breathe in and shrinks as you breathe
// out. The circle's glow swells and fades with the same breath, and the
// phase words cross-fade instead of snapping, so nothing ever jumps:
// just follow the circle.

export const BREATH_COUNT = 3;
export const BREATHE_IN_MS = 4000; // slow inhale
export const BREATHE_OUT_MS = 6000; // longer, slower exhale
const WORD_FADE_MS = 400; // half of the word cross-fade, in ms

export class BreathingCue {
  constructor(circleElement, wordElement, countElement) {
    this.circle = circleElement;
    this.word = wordElement;
    this.count = countElement;
    this.breath = 0;
    this.phase = 'in';
    this.onDone = null; // called after the third exhale
    this._timer = 0;
    this._swapTimer = 0;
    this._phaseToken = 0;
    this._raf = 0;
    this._phaseStart = 0;
  }

  start() {
    this.breath = 1;
    this.phase = 'in';
    this._showPhase();
    this._phaseStart = performance.now();
    this._tick();
    this._timer = window.setTimeout(() => this._nextPhase(), BREATHE_IN_MS);
  }

  // Cross-fade the phase words: fade out, swap the text mid-fade, fade
  // back in — the words never snap while the player is breathing.
  // A token guards the delayed swap so stop() can cancel it cleanly.
  _showPhase() {
    const names = ['one', 'two', 'three'];
    const phase = this.phase;
    const breath = this.breath;
    const token = ++this._phaseToken;
    this.word.style.opacity = '0';
    this.count.style.opacity = '0';
    window.clearTimeout(this._swapTimer);
    this._swapTimer = window.setTimeout(() => {
      if (token !== this._phaseToken) return;
      this.word.textContent = phase === 'in' ? 'breathe in…' : 'breathe out…';
      this.count.textContent = `breath ${names[breath - 1]} of three`;
      this.word.style.opacity = '1';
      this.count.style.opacity = '1';
    }, WORD_FADE_MS);
  }

  _nextPhase() {
    if (this.phase === 'in') {
      this.phase = 'out';
      this._showPhase();
      this._phaseStart = performance.now();
      this._timer = window.setTimeout(() => this._nextPhase(), BREATHE_OUT_MS);
    } else if (this.breath < BREATH_COUNT) {
      this.breath += 1;
      this.phase = 'in';
      this._showPhase();
      this._phaseStart = performance.now();
      this._timer = window.setTimeout(() => this._nextPhase(), BREATHE_IN_MS);
    } else {
      this.stop();
      if (this.onDone) this.onDone();
    }
  }

  // Ease the circle between a small rest (0.72) and a full breath (1.25).
  // Its glow swells with it — wider, softer and brighter on the inhale,
  // narrowing and dimming on the exhale — driven by the same eased
  // progress, so size and light always breathe together.
  _tick() {
    const duration = this.phase === 'in' ? BREATHE_IN_MS : BREATHE_OUT_MS;
    const t = Math.min((performance.now() - this._phaseStart) / duration, 1);
    const eased = t * t * (3 - 2 * t);
    const scale = this.phase === 'in'
      ? 0.72 + (1.25 - 0.72) * eased
      : 1.25 - (1.25 - 0.72) * eased;
    this.circle.style.transform = `scale(${scale.toFixed(3)})`;
    const fullness = (scale - 0.72) / (1.25 - 0.72); // 0 at rest, 1 at full breath
    const blur = Math.round(30 + 55 * fullness);
    const spread = Math.round(8 + 22 * fullness);
    const glow = (0.18 + 0.30 * fullness).toFixed(2);
    this.circle.style.boxShadow = `0 0 ${blur}px ${spread}px rgba(230, 201, 138, ${glow})`;
    this.circle.style.opacity = (0.78 + 0.17 * fullness).toFixed(2);
    this._raf = requestAnimationFrame(() => this._tick());
  }

  stop() {
    window.clearTimeout(this._timer);
    window.clearTimeout(this._swapTimer);
    this._phaseToken += 1; // invalidate any pending word swap
    cancelAnimationFrame(this._raf);
  }
}
