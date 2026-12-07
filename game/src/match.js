// Match state: menu, kickoff, play, goal celebration and full time.
// The match is 5v5, two minutes, and a match that reaches 0:00 ends.

function createMatch() {
  return {
    state: 'menu',
    timeLeft: CONFIG.matchSeconds,
    scoreHome: 0,
    scoreAway: 0,
    goalBanner: 0,
    goalScorer: null,
    winner: null,
    players: [],
    ball: createBall(),
    controlled: null,
    celebration: 0,
    kickoffTeam: 'home',
    time: 0,
  };
}

function setupKickoff(match, teamWithBall) {
  match.players = [...createTeam('home'), ...createTeam('away')];
  match.ball = createBall();
  const holder = match.players.find((p) => p.team === teamWithBall && p.role === 'fw');
  if (holder) {
    match.ball.x = holder.x + holder.facing * 20;
    match.ball.y = holder.y;
    match.ball.attachedTo = holder;
  }
  match.controlled = match.players.find((p) => p.team === 'home' && p.role === 'mf' && p.number === 8) || null;
  for (const p of match.players) p.controlled = (p === match.controlled);
}

function startMatch(match) {
  match.state = 'play';
  match.timeLeft = CONFIG.matchSeconds;
  match.scoreHome = 0;
  match.scoreAway = 0;
  match.winner = null;
  match.celebration = 0;
  match.kickoffTeam = 'home';
  setupKickoff(match, 'home');
  whistleSound(1);
}

function onGoal(match, scoringTeam) {
  if (scoringTeam === 'home') match.scoreHome += 1;
  else match.scoreAway += 1;
  match.state = 'goal';
  match.goalBanner = 2.6;
  match.goalScorer = scoringTeam;
  match.celebration = 1;
  match.ball.vx = 0;
  match.ball.vy = 0;
  match.ball.vh = 0;
  goalCheerSound();
}

function endMatch(match) {
  match.state = 'fulltime';
  if (match.scoreHome > match.scoreAway) match.winner = 'home';
  else if (match.scoreAway > match.scoreHome) match.winner = 'away';
  else match.winner = 'draw';
  fullTimeSound();
}

function updateMatch(match, dt) {
  match.time += dt;
  if (match.state === 'goal') {
    match.goalBanner -= dt;
    match.celebration = Math.max(0, match.celebration - dt * 0.35);
    if (match.goalBanner <= 0) {
      match.state = 'play';
      match.kickoffTeam = match.goalScorer === 'home' ? 'away' : 'home';
      setupKickoff(match, match.kickoffTeam);
    }
    return;
  }
  if (match.state !== 'play') return;

  match.timeLeft -= dt;
  if (match.timeLeft <= 0) {
    match.timeLeft = 0;
    endMatch(match);
    return;
  }

  const ball = match.ball;
  // Dribbling: the ball sticks to its owner's boot.
  const owner = ball.attachedTo;
  if (owner) {
    ball.x = owner.x + owner.facing * 20;
    ball.y = owner.y;
    ball.h = 0;
    ball.vx = 0;
    ball.vy = 0;
    ball.vh = 0;
  } else {
    updateBall(ball, dt, bounceSound);
    const taker = ballOwner(match.players, ball);
    if (taker) {
      ball.attachedTo = taker;
      ball.lastTouch = taker;
    }
  }

  // Human control: move, sprint, shoot, pass, switch player by clicking.
  const controlled = match.controlled;
  if (controlled) {
    const mv = moveInput();
    const sprinting = sprintHeld() && controlled.stamina > 1 && (mv.x !== 0 || mv.y !== 0);
    movePlayer(controlled, mv.x, mv.y, dt, sprinting);
    if (shootPressed() && ball.attachedTo === controlled && !controlled.shotCooldown) {
      shootBall(ball, controlled);
      ball.attachedTo = null;
      controlled.shotCooldown = 0.6;
    }
    if (passPressed() && ball.attachedTo === controlled && !controlled.passCooldown) {
      const mates = match.players.filter((p) => p.team === 'home');
      if (passBall(ball, controlled, mates)) ball.attachedTo = null;
      controlled.passCooldown = 0.5;
    }
    if (controlled.shotCooldown) controlled.shotCooldown -= dt;
    if (controlled.passCooldown) controlled.passCooldown -= dt;
    // Click a home outfielder to take control of them.
    if (consumeClick()) {
      let best = null;
      let bestD = 40;
      for (const p of match.players) {
        if (p.team !== 'home' || p.role === 'gk') continue;
        const d = Math.hypot(p.x - mouseState.clickX, p.y - mouseState.clickY);
        if (d < bestD) { bestD = d; best = p; }
      }
      if (best) {
        for (const p of match.players) p.controlled = false;
        best.controlled = true;
        match.controlled = best;
        clickSound();
      }
    }
  }

  // Switch control to the nearest home outfielder when the ball changes hands.
  const next = pickControlledPlayer(match.players, ball, match.controlled);
  if (next && next !== match.controlled) {
    for (const p of match.players) p.controlled = false;
    next.controlled = true;
    match.controlled = next;
  }

  updateTeamAI(match.players, ball, dt, match.controlled);

  // The ball can be tackled loose: an opponent close to a dribbler steals it.
  if (ball.attachedTo && ball.attachedTo.team === 'home') {
    const thief = nearestPlayerToBall(match.players, ball, 'away');
    if (thief && thief.role !== 'gk' && Math.hypot(thief.x - ball.x, thief.y - ball.y) < 20 && Math.random() < dt * 0.9) {
      ball.attachedTo = thief;
      ball.lastTouch = thief;
    }
  }

  const goal = checkGoal(ball);
  if (goal) onGoal(match, goal);
}

function formatClock(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return (m < 10 ? '0' : '') + m + ':' + (r < 10 ? '0' : '') + r;
}
