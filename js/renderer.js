const ctx = canvas.getContext("2d");

function draw() {
  // Limpa o canvas
  ctx.fillStyle = CONFIG.COLORS.BG;
  ctx.fillRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);

  // Desenha o Bit (quadrado verde-terminal provisório)
  ctx.fillStyle = CONFIG.COLORS.TERMINAL_GREEN;
  ctx.fillRect(bit.x, bit.y, bit.size, bit.size);

  // Linha de mira discreta até o cursor para facilitar o teste 360°
  ctx.strokeStyle = "rgba(57, 255, 136, 0.2)";
  ctx.beginPath();
  ctx.moveTo(bit.x + bit.size / 2, bit.y + bit.size / 2);
  ctx.lineTo(input.mouse.x, input.mouse.y);
  ctx.stroke();

  // Desenha os projéteis
  ctx.fillStyle = CONFIG.COLORS.AMBER;
  for (const bullet of bullets) {
    ctx.fillRect(
      bullet.x - bullet.size / 2,
      bullet.y - bullet.size / 2,
      bullet.size,
      bullet.size
    );
  }

  // Desenha os bugs
  ctx.fillStyle = CONFIG.COLORS.BUG_RED;
  for (const bug of bugs) {
    ctx.fillRect(bug.x, bug.y, bug.size, bug.size);
  }
}