// Team AI: who chases the ball, who holds shape, and the goalkeeper.
// The human controls one home outfielder; every other player is driven here.

function nearestPlayerToBall(players, ball, team) {
  let best = null;
  let bestDist = Infinity;
  for (const player of players) {
    if (team && player.team !== team) continue;
    const d = Math.hypot(player.x - ball.x, player.y - ball.y);
    if (d < bestDist) { bestDist = d; best = player; }
  }
  return best;
}

function goalXFor(team) {
  const p = CONFIG.pitch;
  return team === 'home' ? p.x + p.w : p.x;
}

function ownGoalXFor(team) {
  const p = CONFIG.pitch;
  return team === 'home' ? p.x : p.x + p.w;
}

function updateGoalkeeper(player, ball, dt) {
  // The keeper guards the line: tracks the ball's height, dives at close shots.
  const gx = ownGoalXFor(player.team);
  const targetX = gx + (player.team === 'home' ? 10 : -10);
  const ballY = ball.y - ball.h;
  let targetY = CONFIG.groundY - 20;
  const distToGoal = Math.abs(ball.x - gx);
  if (distToGoal < 420) {
    targetY = Math.max(CONFIG.groundY - 130, Math.min(CONFIG.groundY + 10, ballY));
  }
  const dx = targetX - player.x;
  const dy = targetY - player.y;
  const step = Math.min(1, dt * 6);
  player.x += dx * step;
  player.y += dy * step;
  player.walkPhase += dt * 6;
  // Dive at a fast ball heading for the goal.
  if (distToGoal < 160 && Math.abs(ball.vx) > 300 && ball.h < 130) {
    player.airH = Math.min(46, player.airH + 260 * dt);
  } else {
    player.airH = Math.max(0, player.airH - 200 * dt);
  }
}

function updateOutfielderAI(player, players, ball, dt) {
  const team = player.team;
  const myGoal = ownGoalXFor(team);
  const theirGoal = goalXFor(team);
  const ballDist = Math.hypot(player.x - ball.x, player.y - ball.y);
  const closest = nearestPlayerToBall(players, ball, team);
  const homeBias = player.homeX - ball.x;

  let tx;
  let ty;
  if (closest === player && ball.h < 60) {
    // Chase the ball, cutting in front of it.
    tx = ball.x - Math.sign(ball.vx || 1) * 6;
    ty = ball.y;
  } else {
    // Hold the team's shape, shifted toward the ball.
    tx = player.homeX + (ball.x - 640) * 0.28;
    ty = player.homeY + (ball.y - CONFIG.groundY) * 0.3;
  }
  // Defenders drop toward their own goal when the ball is close to it.
  if (player.role === 'df' && Math.abs(ball.x - myGoal) < 320) {
    tx = myGoal + (team === 'home' ? 120 : -120);
  }
  const dx = tx - player.x;
  const dy = ty - player.y;
  const dist = Math.hypot(dx, dy);
  if (dist > 8) {
    const speed = CONFIG.playerSpeed * (closest === player ? 1.0 : 0.72);
    player.vx = (dx / dist) * speed;
    player.vy = (dy / dist) * speed * 0.45;
    player.facing = dx !== 0 ? Math.sign(dx) : player.facing;
    player.walkPhase += dt * 11;
    player.x += player.vx * dt;
    player.y += player.vy * dt;
  } else {
    player.vx = 0;
    player.vy = 0;
  }
  // An AI attacker dribbling the ball shoots when in range; a defender clears it.
  if (ball.attachedTo === player) {
    const range = Math.abs(theirGoal - player.x);
    if (player.role === 'fw' && range < 430 && Math.random() < dt * 1.4) {
      shootBall(ball, player);
    } else if (player.role === 'df' && Math.random() < dt * 1.1) {
      kickBall(ball, player.x, player.y, theirGoal, 0.6, 120, player);
    }
  }
}

function updateTeamAI(players, ball, dt, controlled) {
  for (const player of players) {
    if (player === controlled) continue;
    if (player.role === 'gk') updateGoalkeeper(player, ball, dt);
    else updateOutfielderAI(player, players, ball, dt);
    const p = CONFIG.pitch;
    player.x = Math.max(p.x + 14, Math.min(p.x + p.w - 14, player.x));
    player.y = Math.max(CONFIG.groundY - 150, Math.min(CONFIG.groundY + 60, player.y));
  }
}

function pickControlledPlayer(players, ball, current) {
  // Control passes to the home outfielder nearest the ball when it changes hands.
  const home = players.filter((p) => p.team === 'home' && p.role !== 'gk');
  let best = null;
  let bestDist = Infinity;
  for (const player of home) {
    const d = Math.hypot(player.x - ball.x, player.y - ball.y);
    if (d < bestDist) { bestDist = d; best = player; }
  }
  if (current && current.team === 'home' && bestDist > 240 && ball.lastTouch !== current) return current;
  return best || current;
}
