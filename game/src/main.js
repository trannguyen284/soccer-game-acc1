// Game loop and wiring: canvas, match, input, render, screenshot states.

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const match = createMatch();

setupInput(canvas);
setupKickoff(match, 'home');
match.state = 'menu';

const params = new URLSearchParams(window.location.search);
const isShot = applyShotState(match, params);

let lastTime = performance.now();

function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000 || 0.016);
  lastTime = now;

  if (!isShot) {
    // Menu and full-time buttons are mouse clicks on the canvas.
    if (match.state === 'menu' && clickInside(MENU_BUTTON.x, MENU_BUTTON.y, MENU_BUTTON.w, MENU_BUTTON.h)) {
      clickSound();
      startMatch(match);
      consumeClick();
      keysDown[' '] = false;
    } else if (match.state === 'fulltime' && clickInside(AGAIN_BUTTON.x, AGAIN_BUTTON.y, AGAIN_BUTTON.w, AGAIN_BUTTON.h)) {
      clickSound();
      startMatch(match);
      consumeClick();
      keysDown[' '] = false;
    } else if (match.state === 'menu' && (keysDown['enter'] || keysDown[' '])) {
      startMatch(match);
      keysDown[' '] = false;
      keysDown['enter'] = false;
    }
    updateMatch(match, dt);
  }

  renderGame(ctx, match);
  requestAnimationFrame(frame);
}

// Draw once immediately so a screenshot always catches a full scene.
renderGame(ctx, match);
requestAnimationFrame(frame);
