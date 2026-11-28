// --- 1. ESTADO DO JOGO ---
let gameState = "JOGANDO";
let currentPhase = 1;
let score = 0;
let bugsKilledInPhase = 0;
let speedMultiplier = 1.0;

let fireTimer = 0;
let bugSpawnTimer = 0;
let itemSpawnTimer = 6;

const bit = {
  x: CONFIG.CANVAS_WIDTH / 2 - CONFIG.BIT.SIZE / 2,
  y: CONFIG.CANVAS_HEIGHT - 80,
  size: CONFIG.BIT.SIZE,
  lives: CONFIG.BIT.MAX_LIVES,
  invulnTimer: 0,
  hasShield: false,
  inLagZone: false
};

let bullets = [];
let bugs = [];
let items = [];
let lagZones = [];

// --- 2. AUXILIARES DE COLISÃO E FASE ---
function getHitbox(x, y, size, scale = 1.0) {
  const scaled = size * scale;
  const offset = (size - scaled) / 2;
  return { x: x + offset, y: y + offset, w: scaled, h: scaled };
}

function isColliding(a, b) {
  return (
    a.x < b.x + b.w &&
    a.x + a.w > b.x &&
    a.y < b.y + b.h &&
    a.y + a.h > b.y
  );
}

function setupPhase(phaseNumber) {
  currentPhase = phaseNumber;
  bugsKilledInPhase = 0;
  speedMultiplier = 1.0;
  bugs = [];
  bullets = [];
  items = [];
  lagZones = [];

  // Fase 3 adiciona Zonas de Lag no cenário
  if (currentPhase === 3) {
    lagZones.push(
      { x: 140, y: 220, w: 180, h: 120 },
      { x: 480, y: 340, w: 180, h: 120 }
    );
  }
}

function damageBit() {
  if (bit.invulnTimer > 0) return;

  if (bit.hasShield) {
    bit.hasShield = false;
    bit.invulnTimer = CONFIG.BIT.INVULN_TIME;
    return;
  }

  bit.lives -= 1;
  bit.invulnTimer = CONFIG.BIT.INVULN_TIME;

  if (bit.lives <= 0) {
    gameState = "GAME_OVER";
  }
}

function advancePhase() {
  // Bônus por vidas restantes ao final da fase
  score += bit.lives * CONFIG.SCORE.LIFE_BONUS;

  if (currentPhase < 3) {
    setupPhase(currentPhase + 1);
  } else {
    gameState = "VITORIA";
  }
}

// --- 3. ATUALIZAÇÃO DAS ENTIDADES ---
function updateBit(dt) {
  if (bit.invulnTimer > 0) {
    bit.invulnTimer = Math.max(0, bit.invulnTimer - dt);
  }

  // Verifica se está pisando em alguma Zona de Lag (Fase 3)
  const bitBox = getHitbox(bit.x, bit.y, bit.size, CONFIG.BIT.HITBOX_SCALE);
  bit.inLagZone = lagZones.some((zone) => isColliding(bitBox, zone));

  let vx = 0;
  let vy = 0;

  if (input.keys["KeyW"] || input.keys["ArrowUp"]) vy -= 1;
  if (input.keys["KeyS"] || input.keys["ArrowDown"]) vy += 1;
  if (input.keys["KeyA"] || input.keys["ArrowLeft"]) vx -= 1;
  if (input.keys["KeyD"] || input.keys["ArrowRight"]) vx += 1;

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
    const angle = Math.atan2(input.mouse.y - centerY, input.mouse.x - centerX);

    bullets.push({
      x: centerX,
      y: centerY,
      vx: Math.cos(angle) * CONFIG.BULLET.SPEED,
      vy: Math.sin(angle) * CONFIG.BULLET.SPEED,
      angle: angle,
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

  bullets = bullets.filter(
    (b) => b.x >= 0 && b.x <= CONFIG.CANVAS_WIDTH && b.y >= 0 && b.y <= CONFIG.CANVAS_HEIGHT
  );
}

function updateBugs(dt) {
  const phaseCfg = CONFIG.PHASES[currentPhase];
  bugSpawnTimer -= dt;

  if (bugSpawnTimer <= 0 && bugs.length < phaseCfg.maxBugs) {
    const size = 28;
    bugs.push({
      x: Math.random() * (CONFIG.CANVAS_WIDTH - size),
      y: -size,
      size: size,
      speed: phaseCfg.bugSpeed,
      zigzagDir: Math.random() < 0.5 ? -1 : 1
    });
    bugSpawnTimer = 1.0;
  }

  for (let i = bugs.length - 1; i >= 0; i--) {
    const bug = bugs[i];
    bug.y += bug.speed * speedMultiplier * dt;

    // Fase 3: bugs descem em zigue-zague
    if (currentPhase === 3) {
      bug.x += bug.zigzagDir * 140 * dt;
      if (bug.x <= 0 || bug.x + bug.size >= CONFIG.CANVAS_WIDTH) {
        bug.zigzagDir *= -1;
      }
    }

    // Bug ultrapassou a base -> dano + penalidade progressiva
    if (bug.y > CONFIG.CANVAS_HEIGHT) {
      bugs.splice(i, 1);
      speedMultiplier += 0.05;
      damageBit();
    }
  }
}

function updateItems(dt) {
  // Café e Escudo surgem a partir da Fase 2
  if (currentPhase < 2) return;

  itemSpawnTimer -= dt;
  if (itemSpawnTimer <= 0) {
    const size = CONFIG.ITEMS.SIZE;
    items.push({
      x: Math.random() * (CONFIG.CANVAS_WIDTH - size),
      y: -size,
      size: size,
      type: Math.random() < 0.6 ? "COFFEE" : "SHIELD"
    });
    itemSpawnTimer = 7;
  }

  for (let i = items.length - 1; i >= 0; i--) {
    items[i].y += CONFIG.ITEMS.SPEED * dt;
    if (items[i].y > CONFIG.CANVAS_HEIGHT) {
      items.splice(i, 1);
    }
  }
}

function checkCollisions() {
  const bitBox = getHitbox(bit.x, bit.y, bit.size, CONFIG.BIT.HITBOX_SCALE);

  // 1. Tiros vs. Bugs
  for (let bIdx = bullets.length - 1; bIdx >= 0; bIdx--) {
    const bullet = bullets[bIdx];
    const bulletBox = {
      x: bullet.x - bullet.size / 2,
      y: bullet.y - bullet.size / 2,
      w: bullet.size,
      h: bullet.size
    };

    for (let eIdx = bugs.length - 1; eIdx >= 0; eIdx--) {
      const bug = bugs[eIdx];
      const bugBox = getHitbox(bug.x, bug.y, bug.size, CONFIG.BIT.HITBOX_SCALE);

      if (isColliding(bulletBox, bugBox)) {
        bullets.splice(bIdx, 1);
        bugs.splice(eIdx, 1);
        score += CONFIG.SCORE.BUG_KILL;
        bugsKilledInPhase += 1;

        if (bugsKilledInPhase >= CONFIG.PHASES[currentPhase].goal) {
          advancePhase();
          return;
        }
        break;
      }
    }
  }

  // 2. Bit vs. Bugs
  for (let eIdx = bugs.length - 1; eIdx >= 0; eIdx--) {
    const bug = bugs[eIdx];
    const bugBox = getHitbox(bug.x, bug.y, bug.size, CONFIG.BIT.HITBOX_SCALE);

    if (isColliding(bitBox, bugBox)) {
      bugs.splice(eIdx, 1);
      damageBit();
    }
  }

  // 3. Bit vs. Itens (Café / Escudo com margem maior de coleta)
  for (let iIdx = items.length - 1; iIdx >= 0; iIdx--) {
    const item = items[iIdx];
    const itemBox = getHitbox(item.x, item.y, item.size, CONFIG.ITEMS.COLLECT_SCALE);

    if (isColliding(bitBox, itemBox)) {
      if (item.type === "COFFEE") {
        score += CONFIG.SCORE.COFFEE;
      } else if (item.type === "SHIELD") {
        bit.hasShield = true;
      }
      items.splice(iIdx, 1);
    }
  }
}

function update(dt) {
  updateBit(dt);
  updateShooting(dt);
  updateBullets(dt);
  updateBugs(dt);
  updateItems(dt);
  checkCollisions();
}

// --- 4. GAME LOOP ---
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

setupPhase(1);
requestAnimationFrame(gameLoop);