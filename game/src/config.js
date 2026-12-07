// Stickman Street Soccer — pitch, teams and tuning.
// Every number the game shares lives here so the other files stay small.

const CONFIG = {
  canvasWidth: 1280,
  canvasHeight: 720,
  // The touchline rectangle of the pitch.
  pitch: { x: 60, y: 150, w: 1160, h: 430 },
  groundY: 580,
  goal: { width: 26, height: 120 },
  matchSeconds: 120,
  playerSpeed: 235,
  sprintSpeed: 335,
  sprintDrain: 34,
  sprintRegen: 22,
  ballFriction: 0.985,
  ballBounce: 0.55,
  gravity: 1500,
  teams: {
    home: {
      key: 'home',
      name: 'Crimson Comets',
      short: 'COMETS',
      shirt: '#d7263d',
      shirtDark: '#8f1626',
      shorts: '#ffffff',
      socks: '#d7263d',
      skin: '#f2c48d',
      headband: '#ffd23f',
      hair: '#2b2118',
      attacksRight: true,
    },
    away: {
      key: 'away',
      name: 'Azure Arrows',
      short: 'ARROWS',
      shirt: '#1b6fd6',
      shirtDark: '#0d3f8c',
      shorts: '#101820',
      socks: '#1b6fd6',
      skin: '#8d5a3b',
      headband: '#ffffff',
      hair: '#101010',
      attacksRight: false,
    },
  },
  goalkeeperKit: {
    home: { shirt: '#f4c20d', shorts: '#20242a', socks: '#f4c20d' },
    away: { shirt: '#37b24d', shorts: '#20242a', socks: '#37b24d' },
  },
};

// A tiny deterministic random source so screenshot states never wobble.
function makeSeededRandom(seed) {
  let s = seed >>> 0;
  return function seededRandom() {
    s = (s + 1664525) >>> 0;
    s = (s + 1013904223) >>> 0;
    return ((s >>> 8) % 16777216) / 16777216;
  };
}
