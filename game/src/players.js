// Stickman footballers: model, movement and the dressed drawing.
// A player is a stick figure WEARING a kit — shirt with a number,
// shorts, socks and boots — styled differently per team.

function kitFor(player) {
  const team = CONFIG.teams[player.team];
  if (player.role === 'gk') {
    const gk = CONFIG.goalkeeperKit[player.team];
    return { shirt: gk.shirt, shorts: gk.shorts, socks: gk.socks, skin: team.skin,
      headband: team.headband, hair: team.hair };
  }
  return { shirt: team.shirt, shorts: team.shorts, socks: team.socks, skin: team.skin,
    headband: team.headband, hair: team.hair };
}

function createPlayer(team, role, number, homeX, homeY) {
  return {
    team, role, number,
    x: homeX, y: homeY, homeX, homeY,
    vx: 0, vy: 0,
    facing: team === 'home' ? 1 : -1,
    stamina: 100,
    walkPhase: Math.random() * Math.PI * 2,
    hasBall: false,
    jumpV: 0,
    airH: 0,
  };
}

function createTeam(teamKey) {
  // 5-a-side: 1 goalkeeper + 4 outfield players. Never 11v11.
  const p = CONFIG.pitch;
  const gkX = teamKey === 'home' ? p.x + 46 : p.x + p.w - 46;
  const defX = teamKey === 'home' ? p.x + 260 : p.x + p.w - 260;
  const midX = teamKey === 'home' ? p.x + 480 : p.x + p.w - 480;
  const fwdX = teamKey === 'home' ? p.x + 700 : p.x + p.w - 700;
  const ground = CONFIG.groundY;
  return [
    createPlayer(teamKey, 'gk', 1, gkX, ground - 20),
    createPlayer(teamKey, 'df', 4, defX, ground - 60),
    createPlayer(teamKey, 'mf', 6, midX, ground + 45),
    createPlayer(teamKey, 'mf', 8, midX, ground - 95),
    createPlayer(teamKey, 'fw', 9, fwdX, ground - 10),
  ];
}

function movePlayer(player, dx, dy, dt, sprinting) {
  const speed = sprinting ? CONFIG.sprintSpeed : CONFIG.playerSpeed;
  const len = Math.hypot(dx, dy);
  if (len > 0) {
    player.vx = (dx / len) * speed;
    player.vy = (dy / len) * speed * 0.45;
    player.facing = dx !== 0 ? Math.sign(dx) : player.facing;
    player.walkPhase += dt * (sprinting ? 16 : 11);
    if (sprinting) {
      player.stamina = Math.max(0, player.stamina - CONFIG.sprintDrain * dt);
    }
  } else {
    player.vx = 0;
    player.vy = 0;
  }
  if (!sprinting) {
    player.stamina = Math.min(100, player.stamina + CONFIG.sprintRegen * dt);
  }
  player.x += player.vx * dt;
  player.y += player.vy * dt;
  const p = CONFIG.pitch;
  player.x = Math.max(p.x + 14, Math.min(p.x + p.w - 14, player.x));
  player.y = Math.max(CONFIG.groundY - 150, Math.min(CONFIG.groundY + 60, player.y));
}

function playerSpeedNow(player) {
  return Math.hypot(player.vx, player.vy);
}

// Draw one dressed stickman. The shirt carries the number, the headband
// and hair differ per team, and the socks match the shirt.
function drawStickman(ctx, player, time) {
  const kit = kitFor(player);
  const moving = playerSpeedNow(player) > 20;
  const swing = moving ? Math.sin(player.walkPhase) * 10 : 0;
  const bob = moving ? Math.abs(Math.sin(player.walkPhase)) * 2 : 0;
  const x = player.x;
  const y = player.y - bob - player.airH;
  const dir = player.facing;

  const headY = y - 52;
  const shoulderY = y - 38;
  const hipY = y - 18;

  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Legs: thigh in skin, sock in team colour, boot in black.
  const footL = x + swing * 0.7;
  const footR = x - swing * 0.7;
  ctx.lineWidth = 4;
  ctx.strokeStyle = kit.skin;
  ctx.beginPath(); ctx.moveTo(x, hipY); ctx.lineTo((x + footL) / 2, (hipY + y) / 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, hipY); ctx.lineTo((x + footR) / 2, (hipY + y) / 2); ctx.stroke();
  ctx.lineWidth = 5;
  ctx.strokeStyle = kit.socks;
  ctx.beginPath(); ctx.moveTo((x + footL) / 2, (hipY + y) / 2); ctx.lineTo(footL, y); ctx.stroke();
  ctx.beginPath(); ctx.moveTo((x + footR) / 2, (hipY + y) / 2); ctx.lineTo(footR, y); ctx.stroke();
  // Boots.
  ctx.fillStyle = '#141414';
  ctx.beginPath(); ctx.ellipse(footL + dir * 4, y - 2, 7, 3.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(footR + dir * 4, y - 2, 7, 3.5, 0, 0, Math.PI * 2); ctx.fill();
  // Shorts.
  ctx.fillStyle = kit.shorts;
  ctx.fillRect(x - 7, hipY - 3, 14, 9);
  // Shirt: a thick team-colour torso with a white number on the chest.
  ctx.lineWidth = 13;
  ctx.strokeStyle = kit.shirt;
  ctx.beginPath(); ctx.moveTo(x, shoulderY); ctx.lineTo(x, hipY + 2); ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 11px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(player.number), x, shoulderY + 8);
  // Arms: short sleeves in team colour, forearms in skin.
  const armSwing = moving ? Math.sin(player.walkPhase + Math.PI) * 8 : 2;
  ctx.lineWidth = 5;
  ctx.strokeStyle = kit.shirt;
  ctx.beginPath(); ctx.moveTo(x, shoulderY + 3); ctx.lineTo(x - dir * 8, shoulderY + 12); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, shoulderY + 3); ctx.lineTo(x + dir * 8, shoulderY + 12); ctx.stroke();
  ctx.lineWidth = 4;
  ctx.strokeStyle = kit.skin;
  ctx.beginPath(); ctx.moveTo(x - dir * 8, shoulderY + 12); ctx.lineTo(x - dir * 8 - armSwing, shoulderY + 22); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + dir * 8, shoulderY + 12); ctx.lineTo(x + dir * 8 + armSwing, shoulderY + 22); ctx.stroke();
  // Head, hair and headband — the headband is each team's style mark.
  ctx.fillStyle = kit.skin;
  ctx.beginPath(); ctx.arc(x, headY, 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = kit.hair;
  ctx.beginPath(); ctx.arc(x, headY - 3, 9, Math.PI, Math.PI * 2); ctx.fill();
  if (player.team === 'away') {
    ctx.beginPath(); ctx.arc(x + dir * 6, headY - 8, 3.5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = kit.headband;
  ctx.fillRect(x - 9, headY - 6, 18, 3.5);
  // Eyes.
  ctx.fillStyle = '#141414';
  ctx.beginPath(); ctx.arc(x + dir * 3.5, headY - 1, 1.4, 0, Math.PI * 2); ctx.fill();
  // Controlled-player ring.
  if (player.controlled) {
    ctx.strokeStyle = '#ffd23f';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(x, y + 4, 20, 7, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#ffd23f';
    ctx.beginPath();
    ctx.moveTo(x, headY - 22);
    ctx.lineTo(x - 6, headY - 32);
    ctx.lineTo(x + 6, headY - 32);
    ctx.closePath();
    ctx.fill();
  }
  // Stamina bar under the controlled player.
  if (player.controlled) {
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fillRect(x - 16, y + 12, 32, 5);
    ctx.fillStyle = player.stamina > 30 ? '#37d67a' : '#ff5a5a';
    ctx.fillRect(x - 16, y + 12, 32 * (player.stamina / 100), 5);
  }
}
