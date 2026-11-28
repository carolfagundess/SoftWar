const CONFIG = {
  CANVAS_WIDTH: 800,
  CANVAS_HEIGHT: 600,
  BIT: {
    SPEED: 300,          // px/s
    LAG_SPEED: 150,      // px/s na zona de lag (Fase 3)
    SIZE: 32,            // tamanho visual
    HITBOX_SCALE: 0.8,   // colisão justa: 80% do visual
    INVULN_TIME: 1.5,    // segundos piscando após dano
    MAX_LIVES: 3
  },
  BULLET: {
    SPEED: 600,          // px/s
    COOLDOWN: 0.25,      // segundos entre tiros
    SIZE: 8
  },
  PHASES: {
    1: { name: "1 - Hello World", goal: 10, bugSpeed: 100, maxBugs: 3, time: 60 },
    2: { name: "2 - Loop Infinito", goal: 20, bugSpeed: 180, maxBugs: 5, time: 60 },
    3: { name: "3 - Deploy em Produção", goal: 30, bugSpeed: 240, maxBugs: 7, time: 60 }
  },
  SCORE: {
    BUG_KILL: 10,
    COFFEE: 50,
    LIFE_BONUS: 100
  }
};