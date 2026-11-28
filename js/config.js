const CONFIG = {
  CANVAS_WIDTH: 800,
  CANVAS_HEIGHT: 600,
  COLORS: {
    BG: "#0D1117",
    TERMINAL_GREEN: "#39FF88",
    AMBER: "#FFB000",
    BUG_RED: "#FF4D6D",
    ICE_WHITE: "#E6EDF3",
    LAG_ZONE: "rgba(255, 77, 109, 0.18)"
  },
  BIT: {
    SPEED: 300,
    LAG_SPEED: 150,
    SIZE: 32,
    HITBOX_SCALE: 0.8,
    INVULN_TIME: 1.5,
    MAX_LIVES: 3
  },
  BULLET: {
    SPEED: 1000,
    COOLDOWN: 0.15,
    SIZE: 5

  },
  ITEMS: {
    SIZE: 24,
    SPEED: 120,
    COLLECT_SCALE: 1.2 // margem maior que o desenho conforme GDD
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