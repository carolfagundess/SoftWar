// --- 1. ESTADO DO JOGO ---
let gameState = "JOGANDO";
let currentPhase = 1;
let fireTimer = 0;
let bugSpawnTimer = 0;

const bit = {
  x: CONFIG.CANVAS_WIDTH / 2 - CONFIG.BIT.SIZE / 2,
  y: CONFIG.CANVAS_HEIGHT - 80,
  size: CONFIG.BIT.SIZE,
  lives: CONFIG.BIT.MAX_LIVES,
  inLagZone: false
};

let bullets = [];
let bugs = [];

// --- 2. FUNÇÕES DE ATUALIZAÇÃO ---
function updateBit(dt) {
  let vx = 0;
  let vy = 0;

  if (input.keys["KeyW"] || input.keys["ArrowUp"]) vy -= 1;
  if (input.keys["KeyS"] || input.keys["ArrowDown"]) vy += 1;
  if (input.keys["KeyA"] || input.keys["ArrowLeft"]) vx -= 1;
  if (input.keys["KeyD"] || input.keys["ArrowRight"]) vx += 1;

  // Normaliza movimento diagonal
  if (vx !== 0 && vy !== 0) {
    vx *= 0.7071;
    vy *= 0.7071;
  }

  const speed = bit.inLagZone ? CONFIG.BIT.LAG_SPEED : CONFIG.BIT.SPEED;

  bit.x = Math.max(0, Math.min(CONFIG.CANVAS_WIDTH - bit.size, bit.x + vx * speed * dt));
  bit.y = Math.max(0, Math.min(CONFIG.CANVAS_HEIGHT - bit.size, bit.y + vy * speed * dt));
}

function updateShooting(dt) {
  if (fireTimer > 0) fireTimer -= dt;

  if (input.mouse.isDown && fireTimer <= 0) {
    const centerX = bit.x + bit.size / 2;
    const centerY = bit.y + bit.size / 2;

    const dx = input.mouse.x - centerX;
    const dy = input.mouse.y - centerY;
    const angle = Math.atan2(dy, dx);

    bullets.push({
      x: centerX,
      y: centerY,
      vx: Math.cos(angle) * CONFIG.BULLET.SPEED,
      vy: Math.sin(angle) * CONFIG.BULLET.SPEED,
      size: CONFIG.BULLET.SIZE
    });

    fireTimer = CONFIG.BULLET.COOLDOWN;
  }
}

function updateBullets(dt) {
  for (const bullet of bullets) {
    bullet.x += bullet.vx * dt;
    bullet.y += bullet.vy * dt;
  }

  // Remove projéteis que saíram da tela
  bullets = bullets.filter(
    (b) => b.x >= 0 && b.x <= CONFIG.CANVAS_WIDTH && b.y >= 0 && b.y <= CONFIG.CANVAS_HEIGHT
  );
}

function updateBugs(dt) {
  const phaseCfg = CONFIG.PHASES[currentPhase];
  bugSpawnTimer -= dt;

  // Spawn básico respeitando limite de bugs simultâneos
  if (bugSpawnTimer <= 0 && bugs.length < phaseCfg.maxBugs) {
    const size = 28;
    bugs.push({
      x: Math.random() * (CONFIG.CANVAS_WIDTH - size),
      y: -size,
      size: size,
      speed: phaseCfg.bugSpeed
    });
    bugSpawnTimer = 1.2;
  }

  for (const bug of bugs) {
    bug.y += bug.speed * dt;
  }

  // Remove bugs que passaram do fundo (na Sprint 2 entrará o dano na base)
  bugs = bugs.filter((bug) => bug.y <= CONFIG.CANVAS_HEIGHT);
}

function update(dt) {
  updateBit(dt);
  updateShooting(dt);
  updateBullets(dt);
  updateBugs(dt);
}

// --- 3. GAME LOOP ---
let lastTime = 0;

function gameLoop(timestamp) {
  if (!lastTime) lastTime = timestamp;
  const dt = (timestamp - lastTime) / 1000;
  lastTime = timestamp;

  if (gameState === "JOGANDO") {
    update(dt);
  }

  draw();
  requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);