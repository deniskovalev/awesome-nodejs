const canvas = document.querySelector('#fxCanvas');
const ctx = canvas.getContext('2d');

const controls = {
  modeSelect: document.querySelector('#modeSelect'),
  countRange: document.querySelector('#countRange'),
  countValue: document.querySelector('#countValue'),
  accentColor: document.querySelector('#accentColor'),
  bgColor: document.querySelector('#bgColor'),
  pauseBtn: document.querySelector('#pauseBtn')
};

const state = {
  count: 450,
  accent: '#6f4bff',
  background: '#f2ebff',
  running: true,
  nodes: []
};

let rafId;
let lastTs = performance.now();

function hexToRgb(hex) {
  const normalized = hex.replace('#', '');
  const value = parseInt(normalized, 16);
  return {
    r: (value >> 16) & 255,
    g: (value >> 8) & 255,
    b: value & 255
  };
}

function rgbString(hex, alpha = 1) {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function resize() {
  const ratio = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  canvas.width = Math.floor(rect.width * ratio);
  canvas.height = Math.floor(rect.height * ratio);
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
}

function createNodes(count) {
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  const centerX = width * 0.5;
  const centerY = height * 0.95;

  state.nodes = Array.from({ length: count }, () => {
    const angle = -Math.PI * 0.95 + Math.random() * Math.PI * 0.9;
    const maxLen = Math.min(width, height) * (0.22 + Math.random() * 0.72);
    const speed = 0.35 + Math.random() * 1.4;
    const phase = Math.random() * Math.PI * 2;
    const sway = (Math.random() * 2 - 1) * 0.12;

    return {
      centerX,
      centerY,
      angle,
      maxLen,
      speed,
      phase,
      sway,
      dotOffset: 0.25 + Math.random() * 0.65,
      dotRadius: 1 + Math.random() * 2.4
    };
  });
}

function applyMode(mode) {
  const dark = mode === 'dark';
  document.body.classList.toggle('dark', dark);

  if (dark && state.background.toLowerCase() === '#f2ebff') {
    state.background = '#080b16';
    controls.bgColor.value = state.background;
  } else if (!dark && state.background.toLowerCase() === '#080b16') {
    state.background = '#f2ebff';
    controls.bgColor.value = state.background;
  }
}

function draw(ts) {
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  const dt = Math.min((ts - lastTs) / 1000, 0.05);
  lastTs = ts;

  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = state.background;
  ctx.fillRect(0, 0, width, height);

  const pulse = Math.sin(ts * 0.0005) * 0.07 + 0.93;

  for (const node of state.nodes) {
    node.phase += dt * node.speed;

    const growth = (Math.sin(node.phase) * 0.5 + 0.5) * 0.78 + 0.2;
    const len = node.maxLen * growth;
    const angle = node.angle + Math.sin(node.phase * 0.7) * node.sway;

    const endX = node.centerX + Math.cos(angle) * len;
    const endY = node.centerY + Math.sin(angle) * len;

    const gradient = ctx.createLinearGradient(node.centerX, node.centerY, endX, endY);
    gradient.addColorStop(0, rgbString(state.accent, 0.02));
    gradient.addColorStop(1, rgbString(state.accent, 0.45 * pulse));

    ctx.strokeStyle = gradient;
    ctx.lineWidth = 0.7 + growth * 0.95;
    ctx.beginPath();
    ctx.moveTo(node.centerX, node.centerY);
    ctx.lineTo(endX, endY);
    ctx.stroke();

    const dotX = node.centerX + (endX - node.centerX) * node.dotOffset;
    const dotY = node.centerY + (endY - node.centerY) * node.dotOffset;

    ctx.fillStyle = rgbString(state.accent, 0.65);
    ctx.beginPath();
    ctx.arc(dotX, dotY, node.dotRadius, 0, Math.PI * 2);
    ctx.fill();
  }

  if (state.running) {
    rafId = requestAnimationFrame(draw);
  }
}

function restartAnimation() {
  cancelAnimationFrame(rafId);
  createNodes(state.count);
  lastTs = performance.now();
  if (state.running) {
    rafId = requestAnimationFrame(draw);
  } else {
    draw(lastTs);
  }
}

controls.countRange.addEventListener('input', event => {
  state.count = Number(event.target.value);
  controls.countValue.textContent = String(state.count);
  createNodes(state.count);
});

controls.accentColor.addEventListener('input', event => {
  state.accent = event.target.value;
});

controls.bgColor.addEventListener('input', event => {
  state.background = event.target.value;
});

controls.modeSelect.addEventListener('change', event => {
  applyMode(event.target.value);
});

controls.pauseBtn.addEventListener('click', () => {
  state.running = !state.running;
  controls.pauseBtn.textContent = state.running ? 'Пауза' : 'Старт';
  if (state.running) {
    lastTs = performance.now();
    rafId = requestAnimationFrame(draw);
  }
});

window.addEventListener('resize', () => {
  resize();
  createNodes(state.count);
});

resize();
applyMode(controls.modeSelect.value);
createNodes(state.count);
rafId = requestAnimationFrame(draw);
