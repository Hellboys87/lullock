// render.js — paints the night on the canvas: a field of faint stars,
// the moon dial with its ring of tick marks, the crescent moon and its
// beam of light, and the glowing target star the player turns toward.
// Everything is drawn in code; there are no image files.

const DIAL_X = 480;
const DIAL_Y = 330;
const DIAL_RADIUS = 185;

// Fixed star field, placed once so the sky never jumps around.
const SKY_STARS = [];
{
  let seed = 20261129;
  const next = () => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed / 2147483648;
  };
  for (let i = 0; i < 90; i += 1) {
    SKY_STARS.push({
      x: next() * 960,
      y: next() * 640,
      r: 0.6 + next() * 1.4,
      twinkle: next() * Math.PI * 2,
    });
  }
}

export function drawScene(ctx, dial, sceneLight, timeMs) {
  ctx.clearRect(0, 0, 960, 640);

  // Sky stars, twinkling almost too slowly to notice.
  for (const star of SKY_STARS) {
    const dx = star.x - DIAL_X;
    const dy = star.y - DIAL_Y;
    if (dx * dx + dy * dy < DIAL_RADIUS * DIAL_RADIUS) continue; // keep the dial clear
    const glow = 0.35 + 0.3 * Math.sin(timeMs / 2400 + star.twinkle);
    ctx.globalAlpha = glow * sceneLight;
    ctx.fillStyle = '#e8e2d4';
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  drawDialRing(ctx, sceneLight);
  drawTargetStar(ctx, dial, sceneLight, timeMs);
  drawMoonBeam(ctx, dial, sceneLight);
  drawMoon(ctx, dial, sceneLight);
  drawDialLabel(ctx, dial, sceneLight);
}

function drawDialRing(ctx, light) {
  ctx.strokeStyle = `rgba(232, 226, 212, ${0.28 * light})`;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(DIAL_X, DIAL_Y, DIAL_RADIUS, 0, Math.PI * 2);
  ctx.stroke();

  // Sixty soft tick marks around the ring, like a quiet clock.
  for (let i = 0; i < 60; i += 1) {
    const a = (i / 60) * Math.PI * 2;
    const long = i % 5 === 0;
    const r1 = DIAL_RADIUS - (long ? 16 : 8);
    ctx.strokeStyle = `rgba(232, 226, 212, ${(long ? 0.4 : 0.18) * light})`;
    ctx.lineWidth = long ? 2 : 1;
    ctx.beginPath();
    ctx.moveTo(DIAL_X + Math.cos(a) * r1, DIAL_Y + Math.sin(a) * r1);
    ctx.lineTo(DIAL_X + Math.cos(a) * DIAL_RADIUS, DIAL_Y + Math.sin(a) * DIAL_RADIUS);
    ctx.stroke();
  }
}

function drawTargetStar(ctx, dial, light, timeMs) {
  const a = dial.targetAngle;
  const x = DIAL_X + Math.cos(a) * (DIAL_RADIUS + 34);
  const y = DIAL_Y + Math.sin(a) * (DIAL_RADIUS + 34);
  const pulse = 0.75 + 0.25 * Math.sin(timeMs / 900);
  // Halo first, then a four-point star.
  const halo = ctx.createRadialGradient(x, y, 2, x, y, 42);
  halo.addColorStop(0, `rgba(230, 201, 138, ${0.5 * pulse * light})`);
  halo.addColorStop(1, 'rgba(230, 201, 138, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(x, y, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = `rgba(240, 217, 164, ${0.95 * light})`;
  ctx.beginPath();
  for (let i = 0; i < 8; i += 1) {
    const ang = (i / 8) * Math.PI * 2 + Math.PI / 4;
    const r = i % 2 === 0 ? 13 : 4;
    ctx.lineTo(x + Math.cos(ang) * r, y + Math.sin(ang) * r);
  }
  ctx.closePath();
  ctx.fill();
}

function drawMoonBeam(ctx, dial, light) {
  const a = dial.angle;
  const x2 = DIAL_X + Math.cos(a) * (DIAL_RADIUS + 34);
  const y2 = DIAL_Y + Math.sin(a) * (DIAL_RADIUS + 34);
  const grad = ctx.createLinearGradient(DIAL_X, DIAL_Y, x2, y2);
  grad.addColorStop(0, `rgba(240, 217, 164, ${0.55 * light})`);
  grad.addColorStop(1, `rgba(240, 217, 164, ${0.05 * light})`);
  ctx.strokeStyle = grad;
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(DIAL_X, DIAL_Y);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

function drawMoon(ctx, dial, light) {
  // A true crescent: one pale path, an outer arc closed by an inner arc,
  // so it reads as a moon against any sky with no background-colour trick.
  ctx.save();
  ctx.translate(DIAL_X, DIAL_Y);
  ctx.rotate(dial.angle);
  ctx.globalAlpha = 0.95 * light;
  ctx.fillStyle = '#f2e9d2';
  ctx.beginPath();
  ctx.arc(0, 0, 62, -1.15, 1.15, false);
  ctx.arc(24, 0, 50, 1.05, -1.05, true);
  ctx.closePath();
  ctx.fill();
  // The beam's source: a small bright point at the crescent's tip.
  ctx.globalAlpha = 1 * light;
  ctx.fillStyle = '#f5e7c1';
  ctx.beginPath();
  ctx.arc(62, 0, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.globalAlpha = 1;
}

function drawDialLabel(ctx, dial, light) {
  ctx.fillStyle = `rgba(185, 179, 164, ${0.85 * light})`;
  ctx.font = 'italic 17px Georgia, serif';
  ctx.textAlign = 'center';
  const remaining = 5 - dial.settled;
  ctx.fillText(
    remaining === 0 ? 'the night is settled' : `${remaining} star${remaining === 1 ? '' : 's'} left to tuck in`,
    DIAL_X,
    DIAL_Y + 128,
  );
}
