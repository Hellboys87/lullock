// main.js — wires Lullock together: begin screen, the moon dial puzzle,
// the slow dimming and quieting, then the breathing cue and good night.
// Also serves the screenshot poses (?shot=start|play|end) so each picture
// of the session is a real render of this same code.

import { MoonDial, TOTAL_STARS } from './puzzle.js';
import { Dimming } from './dimming.js';
import { AmbientSound } from './sound.js';
import { BreathingCue } from './breathing.js';
import { drawScene } from './render.js';

const canvas = document.getElementById('sky');
const ctx = canvas.getContext('2d');
const veil = document.getElementById('dim-veil');
const beginScreen = document.getElementById('begin-screen');
const playHud = document.getElementById('play-hud');
const breathScreen = document.getElementById('breath-screen');
const goodnightScreen = document.getElementById('goodnight-screen');
const whisper = document.getElementById('whisper');
const settledStars = document.getElementById('settled-stars');

const dial = new MoonDial();
const dimming = new Dimming(veil);
const sound = new AmbientSound();
const breathing = new BreathingCue(
  document.getElementById('breath-circle'),
  document.getElementById('breath-word'),
  document.getElementById('breath-count'),
);

const WHISPERS = [
  'Turn the moon until its light meets the glowing star.',
  'One star tucked in. The night is already a little darker.',
  'Two stars down. Breathe slowly; there is no rush at all.',
  'Three stars. The room is getting quiet. Let it.',
  'Four stars. One more, and then only breathing.',
];

function renderStarsRow() {
  settledStars.innerHTML = '';
  for (let i = 0; i < TOTAL_STARS; i += 1) {
    const span = document.createElement('span');
    span.textContent = '★';
    span.className = i < dial.settled ? 'lit' : 'unlit';
    settledStars.appendChild(span);
  }
}

function showOnly(screen) {
  for (const s of [beginScreen, playHud, breathScreen, goodnightScreen]) {
    s.classList.toggle('hidden', s !== screen);
  }
}

function applyProgress() {
  dimming.setProgress(dial.progress);
  sound.setProgress(dial.progress);
  renderStarsRow();
  whisper.textContent = WHISPERS[Math.min(dial.settled, WHISPERS.length - 1)];
}

dial.onSettle = (count) => {
  applyProgress();
  if (dial.done) {
    sound.fadeOut();
    window.setTimeout(() => {
      canvas.classList.add('faded'); // the dial rests; only breathing remains
      showOnly(breathScreen);
      breathing.start();
    }, 1200);
  }
};

dial.onFirstTurn = () => {
  whisper.textContent = 'That is it — slow and steady. Follow the glow.';
};

breathing.onDone = () => {
  showOnly(goodnightScreen);
};

function pointerAngleFromEvent(event) {
  const rect = canvas.getBoundingClientRect();
  const x = ((event.clientX - rect.left) / rect.width) * 960;
  const y = ((event.clientY - rect.top) / rect.height) * 640;
  return MoonDial.pointerAngle(480, 330, x, y);
}

canvas.addEventListener('pointerdown', (event) => {
  dial.beginDrag(pointerAngleFromEvent(event));
  canvas.classList.add('dragging');
  canvas.setPointerCapture(event.pointerId);
});

canvas.addEventListener('pointermove', (event) => {
  if (dial.dragging) dial.dragTo(pointerAngleFromEvent(event));
});

canvas.addEventListener('pointerup', () => {
  dial.endDrag();
  canvas.classList.remove('dragging');
});

canvas.addEventListener('pointercancel', () => {
  dial.endDrag();
  canvas.classList.remove('dragging');
});

window.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowLeft') dial.nudge(-1);
  if (event.key === 'ArrowRight') dial.nudge(1);
});

document.getElementById('begin-button').addEventListener('click', () => {
  sound.start();
  showOnly(playHud);
});

document.getElementById('again-button').addEventListener('click', () => {
  canvas.classList.remove('faded');
  dial.poseForShot(0);
  dimming.reset();
  applyProgress();
  showOnly(playHud);
});

// The render loop: the sky is always alive, just very, very slowly.
function frame(timeMs) {
  drawScene(ctx, dial, dimming.sceneLight, timeMs);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Screenshot poses: ?shot=start shows the bright opening, ?shot=play a
// dimmed middle (three stars settled), ?shot=end the breathing cue.
// These are the same screens a player reaches, posed for the camera.
const shot = new URLSearchParams(window.location.search).get('shot');
if (shot === 'play') {
  dial.poseForShot(3);
  applyProgress();
  showOnly(playHud);
} else if (shot === 'end') {
  dial.poseForShot(5);
  applyProgress();
  canvas.classList.add('faded');
  showOnly(breathScreen);
  breathing.start();
} else {
  renderStarsRow();
}
