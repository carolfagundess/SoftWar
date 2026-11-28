function draw() {
  const c = document.getElementById("gameCanvas");
  const context = c.getContext("2d");

  context.fillStyle = CONFIG.COLORS.BG;
  context.fillRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);

  // Zonas de Lag (Fase 3)
  context.fillStyle = CONFIG.COLORS.LAG_ZONE;
  for (const zone of lagZones) {
    context.fillRect(zone.x, zone.y, zone.w, zone.h);
  }

  // Bit (pisca durante invulnerabilidade)
  const isBlinking = bit.invulnTimer > 0 && Math.floor(bit.invulnTimer * 12) % 2 === 0;
  if (!isBlinking) {
    context.fillStyle = CONFIG.COLORS.TERMINAL_GREEN;
    context.fillRect(bit.x, bit.y, bit.size, bit.size);
  }

  // Borda de Escudo de Firewall ativo
  if (bit.hasShield) {
    context.strokeStyle = CONFIG.COLORS.TERMINAL_GREEN;
    context.lineWidth = 2;
    context.strokeRect(bit.x - 4, bit.y - 4, bit.size + 8, bit.size + 8);
  }

  // Linha de mira
  context.strokeStyle = "rgba(57, 255, 136, 0.2)";
  context.beginPath();
  context.moveTo(bit.x + bit.size / 2, bit.y + bit.size / 2);
  context.lineTo(input.mouse.x, input.mouse.y);
  context.stroke();

  // Projéteis (feixe alongado na direção do tiro)
  context.fillStyle = CONFIG.COLORS.AMBER;
  for (const bullet of bullets) {
    context.save();
    context.translate(bullet.x, bullet.y);
    context.rotate(bullet.angle);
    context.fillRect(-10, -bullet.size / 2, 16, bullet.size);
    context.restore();
  }

  // Bugs
  context.fillStyle = CONFIG.COLORS.BUG_RED;
  for (const bug of bugs) {
    context.fillRect(bug.x, bug.y, bug.size, bug.size);
  }

  // Itens (Café = Âmbar | Escudo = Verde)
  for (const item of items) {
    context.fillStyle = item.type === "COFFEE" ? CONFIG.COLORS.AMBER : CONFIG.COLORS.TERMINAL_GREEN;
    context.fillRect(item.x, item.y, item.size, item.size);
  }

  // Status provisório no topo para você acompanhar os testes da Sprint 2
  context.fillStyle = CONFIG.COLORS.ICE_WHITE;
  context.font = "14px monospace";
  context.fillText(
    `${CONFIG.PHASES[currentPhase].name} | Meta: ${bugsKilledInPhase}/${CONFIG.PHASES[currentPhase].goal} | Pontos: ${score} | Vidas: ${bit.lives}`,
    16,
    24
  );

  if (gameState === "GAME_OVER" || gameState === "VITORIA") {
    context.fillStyle = "rgba(13, 17, 23, 0.85)";
    context.fillRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);
    context.fillStyle = gameState === "VITORIA" ? CONFIG.COLORS.TERMINAL_GREEN : CONFIG.COLORS.BUG_RED;
    context.font = "28px monospace";
    context.textAlign = "center";
    context.fillText(
      gameState === "VITORIA" ? "DEPLOY CONCLUÍDO!" : "BUILD FALHOU",
      CONFIG.CANVAS_WIDTH / 2,
      CONFIG.CANVAS_HEIGHT / 2
    );
    context.textAlign = "left";
  }
}