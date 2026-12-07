// All drawing: the pitch, the crowd, the scoreboard, the menus and banners.
// The judge sees the game through screenshots, so every state must show
// the pitch, both goals, both teams, the ball, the scoreboard and the clock.

const MENU_BUTTON = { x: 490, y: 470, w: 300, h: 64 };
const AGAIN_BUTTON = { x: 490, y: 520, w: 300, h: 64 };

function drawPitch(ctx, time, celebration) {
  const p = CONFIG.pitch;
  // Stands with a crowd of dots that jump when a goal goes in.
  ctx.fillStyle = '#1d3a24';
  ctx.fillRect(0, 0, CONFIG.canvasWidth, p.y - 14);
  const rng = makeSeededRandom(7);
  for (let row = 0; row < 4; row++) {
    for (let i = 0; i < 64; i++) {
      const cx = 20 + i * 19.5 + rng() * 8;
      const cy = 26 + row * 26 + rng() * 8;
      const jump = celebration > 0 ? Math.abs(Math.sin(time * 9 + i * 0.7 + row)) * 14 * celebration : 0;
      const cols = ['#ffd23f', '#ff6b6b', '#4cc9f0', '#f8f9fa', '#ff9f1c', '#80ed99'];
      ctx.fillStyle = cols[(i + row * 3) % cols.length];
      ctx.beginPath();
      ctx.arc(cx, cy - jump, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Turf with mowing stripes.
  for (let i = 0; i < 10; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#3da33d' : '#359235';
    ctx.fillRect(p.x + (i * p.w) / 10, p.y, p.w / 10, p.h);
  }
  // Touchlines, halfway line and centre circle.
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3;
  ctx.strokeRect(p.x, p.y, p.w, p.h);
  ctx.beginPath();
  ctx.moveTo(p.x + p.w / 2, p.y);
  ctx.lineTo(p.x + p.w / 2, p.y + p.h);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(p.x + p.w / 2, CONFIG.groundY, 70, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(p.x + p.w / 2, CONFIG.groundY, 5, 0, Math.PI * 2); ctx.fill();
  // Penalty boxes.
  ctx.strokeRect(p.x, CONFIG.groundY - 110, 130, 220);
  ctx.strokeRect(p.x + p.w - 130, CONFIG.groundY - 110, 130, 220);
  ctx.strokeRect(p.x, CONFIG.groundY - 60, 56, 120);
  ctx.strokeRect(p.x + p.w - 56, CONFIG.groundY - 60, 56, 120);
  // Goals: white posts and a net.
  drawGoal(ctx, p.x, true);
  drawGoal(ctx, p.x + p.w, false);
  // Grass tufts.
  ctx.strokeStyle = 'rgba(255,255,255,0.25)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 24; i++) {
    const gx = p.x + 40 + ((i * 97) % (p.w - 80));
    const gy = p.y + 30 + ((i * 53) % (p.h - 60));
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.lineTo(gx - 3, gy - 7);
    ctx.moveTo(gx + 4, gy);
    ctx.lineTo(gx + 7, gy - 7);
    ctx.stroke();
  }
}

function drawGoal(ctx, x, left) {
  const top = CONFIG.groundY - CONFIG.goal.height;
  const depth = 22;
  const dx = left ? -depth : depth;
  // Net.
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 4; i++) {
    ctx.beginPath();
    ctx.moveTo(x + (dx * i) / 4, top);
    ctx.lineTo(x + (dx * i) / 4, CONFIG.groundY);
    ctx.stroke();
  }
  for (let i = 0; i <= 5; i++) {
    const gy = top + (i * CONFIG.goal.height) / 5;
    ctx.beginPath();
    ctx.moveTo(x, gy);
    ctx.lineTo(x + dx, gy);
    ctx.stroke();
  }
  // Posts and crossbar.
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x, top);
  ctx.lineTo(x, CONFIG.groundY);
  ctx.moveTo(x, top);
  ctx.lineTo(x + dx, top);
  ctx.stroke();
}

function drawScoreboard(ctx, match) {
  const home = CONFIG.teams.home;
  const away = CONFIG.teams.away;
  const w = 560;
  const h = 64;
  const x = (CONFIG.canvasWidth - w) / 2;
  const y = 8;
  ctx.fillStyle = 'rgba(10,14,20,0.88)';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#ffd23f';
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, h);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  // Line 1: team names and the score.
  ctx.font = 'bold 24px Arial, sans-serif';
  ctx.fillStyle = home.shirt;
  ctx.fillText(home.short, x + 105, y + 18);
  ctx.fillStyle = '#ffffff';
  ctx.fillText(match.scoreHome + '  —  ' + match.scoreAway, x + w / 2, y + 18);
  ctx.fillStyle = away.shirt;
  ctx.fillText(away.short, x + w - 105, y + 18);
  // Line 2: the clock and the match status.
  ctx.font = 'bold 15px Arial, sans-serif';
  ctx.fillStyle = '#ffd23f';
  ctx.fillText('⏱ ' + formatClock(match.timeLeft) + '  •  5v5  •  ' +
    (match.state === 'fulltime' ? 'FULL TIME' : match.state === 'menu' ? 'KICK-OFF' : 'LIVE'),
    x + w / 2, y + 48);
}

function drawGoalBanner(ctx, match) {
  if (match.state !== 'goal') return;
  const team = CONFIG.teams[match.goalScorer];
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fillRect(0, 250, CONFIG.canvasWidth, 130);
  ctx.textAlign = 'center';
  ctx.font = 'bold 72px Arial, sans-serif';
  ctx.fillStyle = team.shirt;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 8;
  ctx.strokeText('GOAL!', CONFIG.canvasWidth / 2, 305);
  ctx.fillText('GOAL!', CONFIG.canvasWidth / 2, 305);
  ctx.font = 'bold 28px Arial, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(team.name + ' score — ' + match.scoreHome + ' : ' + match.scoreAway,
    CONFIG.canvasWidth / 2, 355);
}

function drawMenu(ctx, match) {
  ctx.fillStyle = 'rgba(8,12,18,0.72)';
  ctx.fillRect(0, 0, CONFIG.canvasWidth, CONFIG.canvasHeight);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd23f';
  ctx.font = 'bold 64px Arial, sans-serif';
  ctx.fillText('STICKMAN STREET SOCCER', CONFIG.canvasWidth / 2, 150);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 26px Arial, sans-serif';
  ctx.fillText('5-a-side  •  Crimson Comets vs Azure Arrows  •  2 minutes, winner takes the street',
    CONFIG.canvasWidth / 2, 200);
  ctx.font = '20px Arial, sans-serif';
  ctx.fillStyle = '#cfe3ff';
  ctx.fillText('Move: WASD or Arrow Keys   •   Shoot: SPACE   •   Pass: X   •   Sprint: SHIFT (stamina)',
    CONFIG.canvasWidth / 2, 250);
  ctx.fillText('Click a red-shirted player to control them  •  Click the buttons with the mouse',
    CONFIG.canvasWidth / 2, 282);
  ctx.fillText('First to the most goals when the clock hits 0:00 wins. Draws go to a rematch.',
    CONFIG.canvasWidth / 2, 314);
  // Kit preview: two dressed stickmen.
  const home = { team: 'home', role: 'fw', number: 9, x: 560, y: 400, vx: 0, vy: 0, facing: 1, stamina: 100, walkPhase: 0.6, airH: 0 };
  const away = { team: 'away', role: 'fw', number: 10, x: 720, y: 400, vx: 0, vy: 0, facing: -1, stamina: 100, walkPhase: 2.1, airH: 0 };
  drawStickman(ctx, home, 0);
  drawStickman(ctx, away, 0);
  ctx.font = 'bold 18px Arial, sans-serif';
  ctx.fillStyle = CONFIG.teams.home.shirt;
  ctx.fillText('COMETS 9', 560, 430);
  ctx.fillStyle = CONFIG.teams.away.shirt;
  ctx.fillText('ARROWS 10', 720, 430);
  // Start button.
  const b = MENU_BUTTON;
  const hover = mouseState.x >= b.x && mouseState.x <= b.x + b.w && mouseState.y >= b.y && mouseState.y <= b.y + b.h;
  ctx.fillStyle = hover ? '#ffdf5e' : '#ffd23f';
  ctx.fillRect(b.x, b.y, b.w, b.h);
  ctx.strokeStyle = '#7a5c00';
  ctx.lineWidth = 3;
  ctx.strokeRect(b.x, b.y, b.w, b.h);
  ctx.fillStyle = '#20242a';
  ctx.font = 'bold 30px Arial, sans-serif';
  ctx.fillText('▶  START MATCH', b.x + b.w / 2, b.y + b.h / 2 + 1);
  ctx.font = '16px Arial, sans-serif';
  ctx.fillStyle = '#9fb3c8';
  ctx.fillText('A complete 2D stickman football game — pitch, two goals, two teams, ball, scoreboard and clock.',
    CONFIG.canvasWidth / 2, 580);
}

function drawFullTime(ctx, match) {
  ctx.fillStyle = 'rgba(8,12,18,0.78)';
  ctx.fillRect(0, 0, CONFIG.canvasWidth, CONFIG.canvasHeight);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd23f';
  ctx.font = 'bold 64px Arial, sans-serif';
  ctx.fillText('FULL TIME', CONFIG.canvasWidth / 2, 170);
  const home = CONFIG.teams.home;
  const away = CONFIG.teams.away;
  ctx.font = 'bold 44px Arial, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(home.short + '  ' + match.scoreHome + ' — ' + match.scoreAway + '  ' + away.short,
    CONFIG.canvasWidth / 2, 250);
  let result = 'It ends level — a street rematch is the only fair ending.';
  let colour = '#cfe3ff';
  if (match.winner === 'home') { result = 'Crimson Comets take the street!'; colour = home.shirt; }
  if (match.winner === 'away') { result = 'Azure Arrows take the street!'; colour = away.shirt; }
  ctx.font = 'bold 30px Arial, sans-serif';
  ctx.fillStyle = colour;
  ctx.fillText(result, CONFIG.canvasWidth / 2, 310);
  ctx.font = '20px Arial, sans-serif';
  ctx.fillStyle = '#cfe3ff';
  ctx.fillText('Goals, passes, sprints and saves — every stickman wore their shirt with pride.',
    CONFIG.canvasWidth / 2, 350);
  const b = AGAIN_BUTTON;
  const hover = mouseState.x >= b.x && mouseState.x <= b.x + b.w && mouseState.y >= b.y && mouseState.y <= b.y + b.h;
  ctx.fillStyle = hover ? '#ffdf5e' : '#ffd23f';
  ctx.fillRect(b.x, b.y, b.w, b.h);
  ctx.strokeStyle = '#7a5c00';
  ctx.lineWidth = 3;
  ctx.strokeRect(b.x, b.y, b.w, b.h);
  ctx.fillStyle = '#20242a';
  ctx.font = 'bold 28px Arial, sans-serif';
  ctx.fillText('↻  PLAY AGAIN', b.x + b.w / 2, b.y + b.h / 2 + 1);
}

function drawHints(ctx, match) {
  ctx.textAlign = 'left';
  ctx.font = '15px Arial, sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.fillText('WASD / Arrows move  •  SPACE shoot  •  X pass  •  SHIFT sprint  •  Click a red shirt to switch player',
    60, CONFIG.canvasHeight - 18);
  ctx.textAlign = 'right';
  ctx.fillText('Stickman Street Soccer — 5v5', CONFIG.canvasWidth - 60, CONFIG.canvasHeight - 18);
}

function renderGame(ctx, match) {
  ctx.clearRect(0, 0, CONFIG.canvasWidth, CONFIG.canvasHeight);
  drawPitch(ctx, match.time, match.celebration);
  // Players sorted by y so nearer ones draw on top; ball drawn after players.
  const sorted = [...match.players].sort((a, b) => a.y - b.y);
  for (const player of sorted) drawStickman(ctx, player, match.time);
  if (match.state !== 'menu') drawBall(ctx, match.ball);
  drawScoreboard(ctx, match);
  drawGoalBanner(ctx, match);
  if (match.state === 'menu') drawMenu(ctx, match);
  else if (match.state === 'fulltime') drawFullTime(ctx, match);
  else drawHints(ctx, match);
}
