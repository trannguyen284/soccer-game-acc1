// Keyboard and mouse state. The game reads this, never the DOM directly.

const keysDown = {};
const mouseState = { x: 0, y: 0, clicked: false, clickX: 0, clickY: 0 };

function setupInput(canvas) {
  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    keysDown[key] = true;
    if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) {
      event.preventDefault();
    }
  });
  window.addEventListener('keyup', (event) => {
    keysDown[event.key.toLowerCase()] = false;
  });
  canvas.addEventListener('mousemove', (event) => {
    const rect = canvas.getBoundingClientRect();
    mouseState.x = (event.clientX - rect.left) * (canvas.width / rect.width);
    mouseState.y = (event.clientY - rect.top) * (canvas.height / rect.height);
  });
  canvas.addEventListener('click', (event) => {
    const rect = canvas.getBoundingClientRect();
    mouseState.clickX = (event.clientX - rect.left) * (canvas.width / rect.width);
    mouseState.clickY = (event.clientY - rect.top) * (canvas.height / rect.height);
    mouseState.clicked = true;
    ensureAudio();
  });
}

function consumeClick() {
  const was = mouseState.clicked;
  mouseState.clicked = false;
  return was;
}

function clickInside(x, y, w, h) {
  return mouseState.clicked && mouseState.clickX >= x && mouseState.clickX <= x + w &&
    mouseState.clickY >= y && mouseState.clickY <= y + h;
}

function moveInput() {
  let x = 0;
  let y = 0;
  if (keysDown['a'] || keysDown['arrowleft']) x -= 1;
  if (keysDown['d'] || keysDown['arrowright']) x += 1;
  if (keysDown['w'] || keysDown['arrowup']) y -= 1;
  if (keysDown['s'] || keysDown['arrowdown']) y += 1;
  return { x, y };
}

function sprintHeld() {
  return !!(keysDown['shift']);
}

function shootPressed() {
  return !!keysDown[' '];
}

function passPressed() {
  return !!(keysDown['x'] || keysDown['x'.toLowerCase()]);
}
