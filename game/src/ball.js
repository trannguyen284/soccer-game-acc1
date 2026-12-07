// The ball: ground physics, height (so a shot rises), kicks and goals.

function createBall() {
  return { x: 640, y: CONFIG.groundY, h: 0, vx: 0, vy: 0, vh: 0, spin: 0, lastTouch: null };
}

function resetBallToCentre(ball) {
  ball.x = 640;
  ball.y = CONFIG.groundY;
  ball.h = 0;
  ball.vx = 0;
  ball.vy = 0;
  ball.vh = 0;
  ball.lastTouch = null;
}

function ballOwner(players, ball) {
  for (const player of players) {
    if (ball.h < 14 && Math.hypot(player.x - ball.x, player.y - ball.y) < 26) return player;
  }
  return null;
}

function kickBall(ball, fromX, fromY, targetX, power, lift, kicker) {
  const dx = targetX - fromX;
  const dist = Math.max(60, Math.abs(dx));
  const dir = dx >= 0 ? 1 : -1;
  ball.vx = dir * (260 + power * 420) * Math.min(1.4, 400 / dist + 0.6);
  ball.vh = lift;
  ball.vy = 0;
  ball.lastTouch = kicker;
  kickSound(power);
}

function shootBall(ball, player) {
  const team = CONFIG.teams[player.team];
  const goalX = team.attacksRight ? CONFIG.pitch.x + CONFIG.pitch.w : CONFIG.pitch.x;
  const aimY = CONFIG.groundY - 40 - Math.random() * 40;
  kickBall(ball, player.x, player.y, goalX, 0.9, 260 + Math.random() * 160, player);
  ball.aimY = aimY;
}

function passBall(ball, player, teammates) {
  let best = null;
  let bestScore = -1;
  for (const mate of teammates) {
    if (mate === player || mate.role === 'gk') continue;
    const forward = mate.x * player.facing - player.x * player.facing;
    const score = forward + 120 - Math.hypot(mate.x - player.x, mate.y - player.y) * 0.4;
    if (score > bestScore) { bestScore = score; best = mate; }
  }
  if (!best) return false;
  kickBall(ball, player.x, player.y, best.x, 0.45, 60, player);
  passSound();
  return true;
}

function updateBall(ball, dt, onBounce) {
  if (ball.h > 0 || ball.vh !== 0) {
    ball.vh -= CONFIG.gravity * dt;
    ball.h += ball.vh * dt;
    if (ball.h <= 0) {
      ball.h = 0;
      if (Math.abs(ball.vh) > 90) {
        ball.vh = -ball.vh * CONFIG.ballBounce;
        if (onBounce) onBounce();
      } else {
        ball.vh = 0;
      }
    }
  }
  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt;
  ball.vx *= Math.pow(CONFIG.ballFriction, dt * 60);
  ball.vy *= Math.pow(CONFIG.ballFriction, dt * 60);
  if (Math.abs(ball.vx) < 4) ball.vx = 0;
  if (Math.abs(ball.vy) < 4) ball.vy = 0;
  ball.spin += ball.vx * dt * 0.02;
  const p = CONFIG.pitch;
  if (ball.y < CONFIG.groundY - 150) { ball.y = CONFIG.groundY - 150; ball.vy = Math.abs(ball.vy) * 0.5; }
  if (ball.y > CONFIG.groundY + 60) { ball.y = CONFIG.groundY + 60; ball.vy = -Math.abs(ball.vy) * 0.5; }
  if (ball.x < p.x - 40) { ball.x = p.x - 40; ball.vx = Math.abs(ball.vx) * 0.5; }
  if (ball.x > p.x + p.w + 40) { ball.x = p.x + p.w + 40; ball.vx = -Math.abs(ball.vx) * 0.5; }
}

// True when the ball crossed a goal line inside the mouth.
function checkGoal(ball) {
  const p = CONFIG.pitch;
  const goalTop = CONFIG.groundY - CONFIG.goal.height;
  const ballY = ball.y - ball.h;
  if (ballY > goalTop - 6 && ballY < CONFIG.groundY + 4) {
    if (ball.x <= p.x + 4) return 'away';
    if (ball.x >= p.x + p.w - 4) return 'home';
  }
  return null;
}

function drawBall(ctx, ball) {
  const drawY = ball.y - ball.h;
  // Shadow on the turf, shrinking as the ball rises.
  const shadowScale = Math.max(0.35, 1 - ball.h / 320);
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(ball.x, ball.y + 4, 10 * shadowScale, 3.5 * shadowScale, 0, 0, Math.PI * 2);
  ctx.fill();
  // The ball: white with black patches, spinning as it travels.
  ctx.save();
  ctx.translate(ball.x, drawY);
  ctx.rotate(ball.spin);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#222222';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#222222';
  ctx.beginPath(); ctx.arc(0, 0, 3.2, 0, Math.PI * 2); ctx.fill();
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    ctx.beginPath(); ctx.arc(Math.cos(a) * 7, Math.sin(a) * 7, 2, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}
