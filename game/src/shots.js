// Deterministic screenshot states: ?shot=start|play|end&seed=1
// Each shot sets up a fixed scene so the three screenshots are
// reproducible renders of the game's own code, never staged by hand.

function applyShotState(match, params) {
  const shot = params.get('shot');
  if (!shot) return false;
  const seed = parseInt(params.get('seed') || '1', 10) || 1;
  const rng = makeSeededRandom(seed * 1013 + 7);

  if (shot === 'start') {
    match.state = 'menu';
    match.timeLeft = CONFIG.matchSeconds;
    match.scoreHome = 0;
    match.scoreAway = 0;
    setupKickoff(match, 'home');
    // A lively menu backdrop: players spread across the pitch, ball at centre.
    match.ball.x = 640;
    match.ball.y = CONFIG.groundY;
    for (const p of match.players) {
      p.walkPhase = rng() * Math.PI * 2;
      p.facing = p.x < 640 ? 1 : -1;
    }
    return true;
  }

  if (shot === 'play') {
    match.state = 'play';
    match.timeLeft = 83;
    match.scoreHome = 1;
    match.scoreAway = 0;
    setupKickoff(match, 'home');
    // A mid-attack frame: the controlled striker dribbles toward goal,
    // a defender closes in, the keeper sets, the ball is at his boot.
    const home = match.players.filter((p) => p.team === 'home');
    const away = match.players.filter((p) => p.team === 'away');
    const striker = home.find((p) => p.number === 9);
    striker.x = 900;
    striker.y = CONFIG.groundY - 8;
    striker.facing = 1;
    striker.walkPhase = 1.2;
    const mid = home.find((p) => p.number === 8);
    mid.x = 720; mid.y = CONFIG.groundY + 42; mid.walkPhase = 2.4;
    const def = home.find((p) => p.number === 4);
    def.x = 560; def.y = CONFIG.groundY - 60; def.walkPhase = 0.4;
    const gk = home.find((p) => p.role === 'gk');
    gk.x = 110; gk.y = CONFIG.groundY - 20;
    const oppFwd = away.find((p) => p.number === 9);
    oppFwd.x = 980; oppFwd.y = CONFIG.groundY - 70; oppFwd.facing = -1; oppFwd.walkPhase = 3.1;
    const oppMid = away.find((p) => p.number === 8);
    oppMid.x = 850; oppMid.y = CONFIG.groundY + 30; oppMid.facing = -1; oppMid.walkPhase = 1.8;
    const oppDef = away.find((p) => p.number === 4);
    oppDef.x = 1050; oppDef.y = CONFIG.groundY - 40; oppDef.facing = -1; oppDef.walkPhase = 0.9;
    const oppGk = away.find((p) => p.role === 'gk');
    oppGk.x = 1170; oppGk.y = CONFIG.groundY - 24;
    const mid2 = home.find((p) => p.number === 6);
    mid2.x = 640; mid2.y = CONFIG.groundY - 95; mid2.walkPhase = 2.9;
    const oppMid2 = away.find((p) => p.number === 6);
    oppMid2.x = 760; oppMid2.y = CONFIG.groundY - 110; oppMid2.facing = -1; oppMid2.walkPhase = 0.2;
    match.ball.x = striker.x + 22;
    match.ball.y = striker.y;
    match.ball.h = 0;
    match.ball.attachedTo = striker;
    match.ball.spin = 0.8;
    for (const p of match.players) p.controlled = (p === striker);
    match.controlled = striker;
    return true;
  }

  if (shot === 'end') {
    match.state = 'fulltime';
    match.timeLeft = 0;
    match.scoreHome = 2;
    match.scoreAway = 1;
    match.winner = 'home';
    match.celebration = 1;
    setupKickoff(match, 'home');
    // Winners celebrate near the right goal; the ball rests in the net.
    const home = match.players.filter((p) => p.team === 'home');
    home[1].x = 1080; home[1].y = CONFIG.groundY - 30; home[1].airH = 18;
    home[2].x = 1020; home[2].y = CONFIG.groundY + 30; home[2].airH = 10;
    home[3].x = 1120; home[3].y = CONFIG.groundY + 20; home[3].airH = 24;
    home[4].x = 990; home[4].y = CONFIG.groundY - 60;
    match.ball.x = 1212;
    match.ball.y = CONFIG.groundY - 6;
    match.ball.h = 0;
    return true;
  }

  return false;
}
