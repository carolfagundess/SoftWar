# SoftWAR! 🐛🐱‍💻

> *"Em SoftWAR você é o Bit, um Pet programador preso dentro de um editor de código. Elimine linhas de código com bugs para o programa compilar corretamente."*

**SoftWAR!** é um jogo 2D *space shooter* retrô em pixel art com estética de terminal de programação, desenvolvido em **HTML5 Canvas**, **JavaScript (Vanilla)** e **Web Audio API**.

---

## 🎮 Sobre o Jogo

O jogador controla o **Bit**, um pet programador de fone de ouvido que precisa defender o sistema contra ondas de bugs gerados por uma IA instável antes que o código entre em colapso ou o tempo de compilação acabe.

### Pilar de Gameplay
* **Ação e Precisão sob Pressão:** Identificar, mirar em 360° e eliminar ameaças (bugs) em meio ao fluxo contínuo do editor de código, evitando que os bugs atinjam a base e contaminem o sistema (penalidade progressiva de velocidade e perda de integridade).

---

## 🕹️ Controles

| Ação | Comando |
| :--- | :--- |
| **Mover o Bit** | `W`, `A`, `S`, `D` ou `Setas Direcionais` |
| **Mirar** | Cursor do `Mouse` (360°) |
| **Atirar (Laser/Debug)** | `Clique Esquerdo` do Mouse |
| **Pausar / Retomar** | `ESC` |
| **Confirmar / Avançar Telas** | `ENTER` |

---

## 🚀 Progressão (3 Fases)

Cada fase representa uma etapa do ciclo de desenvolvimento e introduz uma nova mecânica:

1. **Fase 1 — `1 - Hello World` (Tutorial):**
   * **Meta:** Eliminar **10 bugs** em 60 segundos.
   * **Características:** Bugs lentos (`100 px/s`, máximo de 3 simultâneos) para dominar a movimentação e a mira.
2. **Fase 2 — `2 - Loop Infinito` (Variação):**
   * **Meta:** Eliminar **20 bugs** em 60 segundos.
   * **Novidades:** Bugs mais rápidos (`180 px/s`, até 5 simultâneos) e surgimento de coletáveis: **Café** (`+50 pts`) e **Escudo de Firewall** (absorve 1 dano).
3. **Fase 3 — `3 - Deploy em Produção` (Desafio):**
   * **Meta:** Eliminar **30 bugs** em 60 segundos.
   * **Novidades:** Bugs descem em **zigue-zague** (`240 px/s`, até 7 simultâneos) e surgem **Zonas de Lag** no editor que reduzem a velocidade do Bit pela metade (`150 px/s`).

---

## 🎨 Identidade Visual (Paleta Terminal)

| Cor | Aplicação no Jogo | Hex |
| :--- | :--- | :--- |
| **Preto-carvão** | Fundo do editor de código e telas de UI | `#0D1117` |
| **Verde-terminal** | Bit, Escudo de Firewall e `BUILD OK` | `#39FF88` |
| **Âmbar** | Projéteis de debug, pontos, combo e Café | `#FFB000` |
| **Vermelho-bug** | Bugs, zonas de lag, dano e `BUILD FALHOU` | `#FF4D6D` |
| **Branco-gelo** | Textos da HUD, cronômetro e código de fundo | `#E6EDF3` |

---

## 🗂️ Arquitetura do Projeto

O código foi estruturado de forma modular para permitir o desenvolvimento paralelo em dupla sem conflitos de merge:

```text
SoftWAR/
├── index.html          # Estrutura da página e carregamento dos scripts
├── style.css           # Estilização do layout e paleta terminal
├── README.md           # Documentação do projeto
├── assets/             # Sprites em pixel art e recursos gráficos
└── js/
    ├── config.js       # Parâmetros centralizados (velocidades, metas, cores)
    ├── input.js        # Captura de teclado e escala proporcional do mouse
    ├── core.js         # Game Loop (deltaTime), física, colisões, fases e ranking
    └── renderer.js     # Renderização no Canvas, HUD, telas e efeitos visuais
```

---

## ▶️ Como Executar Localmente

Por utilizar apenas tecnologias nativas da Web (sem dependências externas ou *build steps*), basta abrir o projeto no navegador:

1. Clone este repositório:
   ```bash
   git clone https://github.com/pablotheves/softwar.git
   ```
2. Acesse a pasta do projeto:
   ```bash
   cd softwar
   ```
3. Abra o arquivo `index.html` diretamente no seu navegador (ou utilize a extensão **Live Server** no VS Code).

---

## 👥 Divisão de Desenvolvimento (Sprints MVP)

* **Core & Mecânicas:** Loop principal com `deltaTime`, movimentação normalizada, disparo em 360°, colisões justas (hitbox 80%), máquina de estados das 3 fases e persistência de Ranking Top 10 via `localStorage`.
* **Estética, UI & Áudio:** Identidade visual retrô no `<canvas>`, sprites em pixel art, HUD minimalista, telas de fluxo (`BUILD OK` / `BUILD FALHOU` / `DEPLOY CONCLUÍDO`) e efeitos sonoros sintetizados via Web Audio API.
