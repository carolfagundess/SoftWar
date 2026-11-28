function draw() {
  const c = document.getElementById("gameCanvas");
  const context = c.getContext("2d");

  context.fillStyle = CONFIG.COLORS.BG;
  context.fillRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);

  if (gameState === "MENU") {
    drawMenu(context);
    return;
  }

  // --- CENÁRIO E ENTIDADES ---
  context.fillStyle = CONFIG.COLORS.LAG_ZONE;
  for (const zone of lagZones) {
    context.fillRect(zone.x, zone.y, zone.w, zone.h);
  }

  const isBlinking = bit.invulnTimer > 0 && Math.floor(bit.invulnTimer * 12) % 2 === 0;
  if (!isBlinking) {
    context.fillStyle = CONFIG.COLORS.TERMINAL_GREEN;
    context.fillRect(bit.x, bit.y, bit.size, bit.size);
  }

  if (bit.hasShield) {
    context.strokeStyle = CONFIG.COLORS.TERMINAL_GREEN;
    context.lineWidth = 2;
    context.strokeRect(bit.x - 4, bit.y - 4, bit.size + 8, bit.size + 8);
  }

  context.strokeStyle = "rgba(57, 255, 136, 0.2)";
  context.beginPath();
  context.moveTo(bit.x + bit.size / 2, bit.y + bit.size / 2);
  context.lineTo(input.mouse.x, input.mouse.y);
  context.stroke();

  context.fillStyle = CONFIG.COLORS.AMBER;
  for (const bullet of bullets) {
    context.save();
    context.translate(bullet.x, bullet.y);
    context.rotate(bullet.angle);
    context.fillRect(-10, -bullet.size / 2, 16, bullet.size);
    context.restore();
  }

  context.fillStyle = CONFIG.COLORS.BUG_RED;
  for (const bug of bugs) {
    context.fillRect(bug.x, bug.y, bug.size, bug.size);
  }

  for (const item of items) {
    context.fillStyle = item.type === "COFFEE" ? CONFIG.COLORS.AMBER : CONFIG.COLORS.TERMINAL_GREEN;
    context.fillRect(item.x, item.y, item.size, item.size);
  }

  // --- HUD (Conforme GDD) ---
  drawHUD(context);

  // --- TELAS SOBREPOSTAS ---
  if (gameState === "PAUSADO") {
    drawOverlay(context, "PAUSADO", CONFIG.COLORS.AMBER, "Pressione ESC para continuar");
  } else if (gameState === "FIM_FASE") {
    drawOverlay(
      context,
      "BUILD OK!",
      CONFIG.COLORS.TERMINAL_GREEN,
      `Bônus de vidas: +${lastLifeBonus} pts | Pressione ENTER para próxima fase`
    );
  } else if (gameState === "GAME_OVER") {
    drawEndScreen(context, "BUILD FALHOU", CONFIG.COLORS.BUG_RED);
  } else if (gameState === "VITORIA") {
    drawEndScreen(context, "DEPLOY CONCLUÍDO!", CONFIG.COLORS.TERMINAL_GREEN);
  }
}

function drawHUD(context) {
  const phaseCfg = CONFIG.PHASES[currentPhase];
  context.font = "bold 16px monospace";

  // Esquerda: Pontos, Combo e Meta
  context.textAlign = "left";
  context.fillStyle = CONFIG.COLORS.AMBER;
  context.fillText(`PTS: ${score}  (x${combo})`, 16, 28);
  context.fillStyle = CONFIG.COLORS.ICE_WHITE;
  context.font = "13px monospace";
  context.fillText(`BUGS: ${bugsKilledInPhase}/${phaseCfg.goal}`, 16, 48);

  // Centro: Fase + Cronômetro (vermelho nos últimos 10s)
  context.textAlign = "center";
  context.fillStyle = CONFIG.COLORS.ICE_WHITE;
  context.font = "14px monospace";
  context.fillText(phaseCfg.name, CONFIG.CANVAS_WIDTH / 2, 24);

  const timeLeft = Math.ceil(phaseTimer);
  context.fillStyle = timeLeft <= 10 ? CONFIG.COLORS.BUG_RED : CONFIG.COLORS.ICE_WHITE;
  context.font = "bold 20px monospace";
  context.fillText(`${timeLeft}s`, CONFIG.CANVAS_WIDTH / 2, 48);

  // Direita: Vidas
  context.textAlign = "right";
  context.fillStyle = CONFIG.COLORS.BUG_RED;
  context.font = "bold 18px monospace";
  const hearts = "♥ ".repeat(Math.max(0, bit.lives)).trim();
  context.fillText(hearts || "0 VIDAS", CONFIG.CANVAS_WIDTH - 16, 28);
}

function drawMenu(context) {
  context.textAlign = "center";
  context.fillStyle = CONFIG.COLORS.TERMINAL_GREEN;
  context.font = "bold 48px monospace";
  context.fillText("SoftWAR!", CONFIG.CANVAS_WIDTH / 2, 160);

  context.fillStyle = CONFIG.COLORS.ICE_WHITE;
  context.font = "16px monospace";
  context.fillText("WASD / Setas: Mover  |  Mouse: Mirar e Atirar  |  ESC: Pausar", CONFIG.CANVAS_WIDTH / 2, 220);

  context.fillStyle = CONFIG.COLORS.AMBER;
  context.font = "bold 20px monospace";
  context.fillText("Pressione ENTER para Jogar", CONFIG.CANVAS_WIDTH / 2, 290);

  drawRankingList(context, 360);
}

function drawOverlay(context, title, color, subtitle) {
  context.fillStyle = "rgba(13, 17, 23, 0.85)";
  context.fillRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);

  context.textAlign = "center";
  context.fillStyle = color;
  context.font = "bold 36px monospace";
  context.fillText(title, CONFIG.CANVAS_WIDTH / 2, CONFIG.CANVAS_HEIGHT / 2 - 20);

  context.fillStyle = CONFIG.COLORS.ICE_WHITE;
  context.font = "16px monospace";
  context.fillText(subtitle, CONFIG.CANVAS_WIDTH / 2, CONFIG.CANVAS_HEIGHT / 2 + 24);
}

function drawEndScreen(context, title, color) {
  context.fillStyle = "rgba(13, 17, 23, 0.9)";
  context.fillRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);

  context.textAlign = "center";
  context.fillStyle = color;
  context.font = "bold 36px monospace";
  context.fillText(title, CONFIG.CANVAS_WIDTH / 2, 110);

  context.fillStyle = CONFIG.COLORS.AMBER;
  context.font = "bold 20px monospace";
  context.fillText(`PONTUAÇÃO FINAL: ${score}`, CONFIG.CANVAS_WIDTH / 2, 155);

  drawRankingList(context, 210);

  context.fillStyle = CONFIG.COLORS.ICE_WHITE;
  context.font = "16px monospace";
  context.fillText("Pressione ENTER para Jogar Novamente", CONFIG.CANVAS_WIDTH / 2, 540);
}

function drawRankingList(context, startY) {
  const ranking = getRanking();
  context.textAlign = "center";
  context.fillStyle = CONFIG.COLORS.TERMINAL_GREEN;
  context.font = "bold 16px monospace";
  context.fillText("--- TOP 10 RANKING ---", CONFIG.CANVAS_WIDTH / 2, startY);

  context.fillStyle = CONFIG.COLORS.ICE_WHITE;
  context.font = "14px monospace";

  if (ranking.length === 0) {
    context.fillText("Nenhum recorde registrado ainda.", CONFIG.CANVAS_WIDTH / 2, startY + 30);
    return;
  }

  ranking.slice(0, 5).forEach((entry, idx) => {
    context.fillText(
      `#${idx + 1}  ${entry.name.padEnd(12, " ")}  ${entry.score} pts`,
      CONFIG.CANVAS_WIDTH / 2,
      startY + 30 + idx * 24
    );
  });
}