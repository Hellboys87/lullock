// puzzle.js — the one slow rotating puzzle: a moon dial the player drags
// in a circle until its beam of light meets the glowing target star.
// Five gentle settles make one session. No score, no timer, no fail state.

export const TOTAL_STARS = 5;
export const SNAP_TOLERANCE = 0.16; // radians: how close counts as aligned
export const SETTLE_PAUSE_MS = 900; // quiet beat after each star settles

// Target angles for the five stars, spread around the dial so each turn
// feels different but never far: a slow wander, never a spin.
const STAR_ANGLES = [-2.4, -0.9, 0.7, 1.9, 2.9];

export class MoonDial {
  constructor() {
    this.angle = -2.4; // where the moon's beam points, radians
    this.settled = 0; // stars tucked in so far
    this.dragging = false;
    this.target = STAR_ANGLES[0];
    this.settling = false; // true during the soft snap + pause
    this.onSettle = null; // called with the new settled count
    this.onFirstTurn = null; // called the first time the player turns
    this._turned = false;
    this._lastPointerAngle = 0;
  }

  get targetAngle() {
    return this.target;
  }

  get progress() {
    return this.settled / TOTAL_STARS;
  }

  get done() {
    return this.settled >= TOTAL_STARS;
  }

  get aligned() {
    return Math.abs(this._wrappedDifference()) <= SNAP_TOLERANCE;
  }

  _wrappedDifference() {
    let d = this.target - this.angle;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    return d;
  }

  // Pointer angle around the dial centre, from a canvas event.
  static pointerAngle(cx, cy, x, y) {
    return Math.atan2(y - cy, x - cx);
  }

  beginDrag(pointerAngle) {
    this.dragging = true;
    this._lastPointerAngle = pointerAngle;
  }

  dragTo(pointerAngle) {
    if (!this.dragging || this.settling || this.done) return;
    let delta = pointerAngle - this._lastPointerAngle;
    while (delta > Math.PI) delta -= Math.PI * 2;
    while (delta < -Math.PI) delta += Math.PI * 2;
    // Slow the moon down: it follows the hand at half speed, so nothing
    // ever whips around. A tired player cannot spin it by accident.
    this.angle += delta * 0.5;
    this._lastPointerAngle = pointerAngle;
    if (!this._turned) {
      this._turned = true;
      if (this.onFirstTurn) this.onFirstTurn();
    }
    if (this.aligned) this._settle();
  }

  endDrag() {
    this.dragging = false;
  }

  // Nudge with arrow keys, for players who prefer the keyboard.
  nudge(direction) {
    if (this.settling || this.done) return;
    this.angle += direction * 0.03;
    if (!this._turned) {
      this._turned = true;
      if (this.onFirstTurn) this.onFirstTurn();
    }
    if (this.aligned) this._settle();
  }

  _settle() {
    this.settling = true;
    this.angle = this.target; // soft snap: the beam rests exactly on the star
    this.settled += 1;
    const count = this.settled;
    window.setTimeout(() => {
      this.settling = false;
      if (count < TOTAL_STARS) {
        this.target = STAR_ANGLES[count];
      }
      if (this.onSettle) this.onSettle(count);
    }, SETTLE_PAUSE_MS);
  }

  // Deterministic state for screenshots: pretend a given number of stars
  // are already settled, with the moon resting on the next target.
  poseForShot(settledCount) {
    this.settled = settledCount;
    this.target = STAR_ANGLES[Math.min(settledCount, TOTAL_STARS - 1)];
    this.angle = this.target;
  }
}
