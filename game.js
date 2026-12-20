// ============================================================================
// 1. CONFIG
// All tunable values live here so there are no magic numbers.
// ============================================================================
const CONFIG = {
  cols: 21,
  rows: 15,
  tileSize: 32,
  playerSpeed: 135,
  speedBoostMultiplier: 1.45,
  speedBoostDuration: 5.0,
  frightenedDuration: 6.0,
  frightenedFlashTime: 2.0,
  invincibleDuration: 1.5,
  coinScore: 100,
  fruitScore: 300,
  ghostComboScores: [200, 400, 800, 1600],
  timeBonusPerSec: 10,
  ghostReleaseDelay: 2.5,
  shakeStrength: 7,
  shakeDecay: 24,
  introDuration: 1.4,
  coinHintDelay: 10.0,
  fruitSpawnDelay: 8.0,
  fruitDuration: 9.0,
  musicVolume: 0.03,
  sfxVolume: 0.13,
  bestScoreKey: "tinyWorlds_bestScore_v3",
  saveProgressKey: "tinyWorlds_progress_v3",
  muteKey: "tinyWorlds_muted_v3"
};

const DIFFICULTIES = {
  easy:   { hearts: 4, ghostSpeed: 92,  frightSpeed: 64, eatenSpeed: 200, timeScale: 1.25 },
  normal: { hearts: 3, ghostSpeed: 112, frightSpeed: 72, eatenSpeed: 210, timeScale: 1.0 },
  hard:   { hearts: 2, ghostSpeed: 132, frightSpeed: 82, eatenSpeed: 230, timeScale: 0.8 }
};

const DIRS = {
  UP: { dx: 0, dy: -1 },
  LEFT: { dx: -1, dy: 0 },
  DOWN: { dx: 0, dy: 1 },
  RIGHT: { dx: 1, dy: 0 }
};
const DIR_ORDER = [DIRS.UP, DIRS.LEFT, DIRS.DOWN, DIRS.RIGHT];

// ============================================================================
// 2. LEVEL DATA
// 21x15 tile maps: '#' wall, '.' floor, 'C' coin, 'P' player, 'G' ghost house,
// 'S' power star, 'B' speed boost, 'T' side tunnel.
// ============================================================================
const LEVELS = [
  {
    name: "Grassland",
    ghostCount: 1,
    scatterDuration: 5.5,
    chaseDuration: 14.0,
    propType: "flower",
    theme: {
      floorA: "#68b09c",
      floorB: "#62a894",
      wallFill: "#1b4332",
      wallEdge: "#40916c"
    },
    map: [
      "#####################",
      "#C........#........C#",
      "#.##.###..#..###.##.#",
      "#S.................B#",
      "#.##.#.#######.#.##.#",
      "#....#....#....#....#",
      "####.###..#..###.####",
      "T........GGG........T",
      "####.#..#####..#.####",
      "#....#.........#....#",
      "#.##.#.###.###.#.##.#",
      "#..C......P......C..#",
      "#.##.###..#..###.##.#",
      "#.........C.........#",
      "#####################"
    ]
  },
  {
    name: "Desert",
    ghostCount: 2,
    scatterDuration: 4.5,
    chaseDuration: 16.0,
    propType: "cactus",
    theme: {
      floorA: "#d8b467",
      floorB: "#d0ac5f",
      wallFill: "#5c2b38",
      wallEdge: "#9c4a5c"
    },
    map: [
      "#####################",
      "#C...#.........#...C#",
      "#.##.#.#######.#.##.#",
      "#..S.............B..#",
      "###.#.###.#.###.#.###",
      "#...#.....#.....#...#",
      "#.#.###..###..###.#.#",
      "T.#......GGG......#.T",
      "#.#.####.###.####.#.#",
      "#...#...........#...#",
      "###.#.##.###.##.#.###",
      "#C........P........C#",
      "#.##.###..#..###.##.#",
      "#....#....C....#....#",
      "#####################"
    ]
  },
  {
    name: "Starlight Night",
    ghostCount: 4,
    scatterDuration: 3.5,
    chaseDuration: 18.0,
    propType: "crystal",
    theme: {
      floorA: "#1e3a5f",
      floorB: "#1a3354",
      wallFill: "#0f1e36",
      wallEdge: "#4ea8de"
    },
    map: [
      "#####################",
      "#C..#...........#..C#",
      "#.#.#.###.#.###.#.#.#",
      "#S..#.....#.....#..B#",
      "#.###.###.#.###.###.#",
      "#.....#.......#.....#",
      "###.#.#.#####.#.#.###",
      "T...#....GGG....#...T",
      "###.#.#.#####.#.#.###",
      "#.....#...C...#.....#",
      "#.###.###.#.###.###.#",
      "#C........P........C#",
      "#.#.###..###..###.#.#",
      "#...................#",
      "#####################"
    ]
  }
];

// ============================================================================
// 3. INPUT
// Keyboard (Arrows/WASD), mobile D-pad, and shortcuts (P/Esc, R, M).
// ============================================================================
function setupInput() {
  window.addEventListener("keydown", (e) => {
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) {
      e.preventDefault();
    }
    initAudio();

    if (gameState === "playing") {
      document.getElementById("tutorialHint").classList.add("hidden");
    }

    if (e.code === "KeyP" || e.code === "Escape") {
      togglePause();
      return;
    }
    if (e.code === "KeyR" && (gameState === "playing" || gameState === "paused")) {
      loadLevel(currentLevelIndex, false);
      setGameState("playing");
      return;
    }
    if (e.code === "KeyM") {
      toggleMute();
      return;
    }

    if (e.code === "ArrowUp" || e.code === "KeyW") player.nextDir = DIRS.UP;
    if (e.code === "ArrowLeft" || e.code === "KeyA") player.nextDir = DIRS.LEFT;
    if (e.code === "ArrowDown" || e.code === "KeyS") player.nextDir = DIRS.DOWN;
    if (e.code === "ArrowRight" || e.code === "KeyD") player.nextDir = DIRS.RIGHT;
  });

  // Pause automatically if tab loses focus so input isn't stuck
  window.addEventListener("blur", () => {
    if (gameState === "playing") setGameState("paused");
  });

  document.querySelectorAll(".dpad-btn").forEach((btn) => {
    btn.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      initAudio();
      document.getElementById("tutorialHint").classList.add("hidden");
      const key = btn.dataset.key;
      if (key === "ArrowUp") player.nextDir = DIRS.UP;
      if (key === "ArrowLeft") player.nextDir = DIRS.LEFT;
      if (key === "ArrowDown") player.nextDir = DIRS.DOWN;
      if (key === "ArrowRight") player.nextDir = DIRS.RIGHT;
    });
  });
}

// ============================================================================
// 4. PLAYER ("Tiny" Mascot)
// Grid-based smooth movement with input buffering and tunnel wrapping.
// ============================================================================
const player = {
  x: 0,
  y: 0,
  dir: DIRS.RIGHT,
  nextDir: DIRS.RIGHT,
  hearts: 3,
  invincibleTimer: 0,
  speedBoostTimer: 0,
  walkPhase: 0,
  hopTimer: 0,
  wobbleTimer: 0,
  blinkTimer: 2.5
};

function isWall(col, row) {
  if (row < 0 || row >= CONFIG.rows) return true;
  if (col < 0 || col >= CONFIG.cols) {
    return currentGrid[row][0] !== "T" && currentGrid[row][CONFIG.cols - 1] !== "T";
  }
  return currentGrid[row][col] === "#";
}

function tileCenter(col, row) {
  return {
    x: col * CONFIG.tileSize + CONFIG.tileSize / 2,
    y: row * CONFIG.tileSize + CONFIG.tileSize / 2
  };
}

function updatePlayer(dt) {
  if (player.invincibleTimer > 0) player.invincibleTimer -= dt;
  if (player.hopTimer > 0) player.hopTimer -= dt;
  if (player.wobbleTimer > 0) player.wobbleTimer -= dt;

  player.blinkTimer -= dt;
  if (player.blinkTimer <= -0.14) {
    player.blinkTimer = 2.2 + Math.random() * 2.5;
  }

  if (player.speedBoostTimer > 0) {
    player.speedBoostTimer -= dt;
    if (player.speedBoostTimer <= 0 && frightenedTimer <= 0) {
      powerupBarWrap.classList.add("hidden");
    }
  }

  const col = Math.floor(player.x / CONFIG.tileSize);
  const row = Math.floor(player.y / CONFIG.tileSize);
  const center = tileCenter(col, row);
  const speed = CONFIG.playerSpeed * (player.speedBoostTimer > 0 ? CONFIG.speedBoostMultiplier : 1);
  const step = Math.min(CONFIG.tileSize * 0.45, speed * dt);

  const nearCenter = Math.hypot(player.x - center.x, player.y - center.y) <= step + 1.5;

  if (nearCenter) {
    if (player.nextDir !== player.dir && !isWall(col + player.nextDir.dx, row + player.nextDir.dy)) {
      player.x = center.x;
      player.y = center.y;
      player.dir = player.nextDir;
      player.wobbleTimer = 0.2;
      spawnDustPuff(player.x, player.y);
    } else if (isWall(col + player.dir.dx, row + player.dir.dy)) {
      player.x = center.x;
      player.y = center.y;
      return;
    }
  }

  player.x += player.dir.dx * step;
  player.y += player.dir.dy * step;
  player.walkPhase += dt * 13;

  const totalW = CONFIG.cols * CONFIG.tileSize;
  if (player.x < 0) player.x += totalW;
  if (player.x >= totalW) player.x -= totalW;
}

// ============================================================================
// 5. GHOST AI
// Classic Pac-Man targeting, junction tie-breaking, and mode switching.
// ============================================================================
const GHOST_DEFS = [
  { name: "Chaser", color: "#ff4d6d", scatterCorner: { col: 19, row: 1 } },
  { name: "Ambusher", color: "#ff85a1", scatterCorner: { col: 1, row: 1 } },
  { name: "Flanker", color: "#00e5ff", scatterCorner: { col: 19, row: 13 } },
  { name: "Shy", color: "#ff9f1c", scatterCorner: { col: 1, row: 13 } }
];

let ghosts = [];
let globalGhostMode = "SCATTER";
let modeTimer = 0;
let frightenedTimer = 0;
let ghostComboIndex = 0;

function createGhostsForLevel(level) {
  ghosts = [];
  for (let i = 0; i < level.ghostCount; i++) {
    const def = GHOST_DEFS[i];
    const startPos = tileCenter(ghostHouseTile.col, ghostHouseTile.row);
    ghosts.push({
      id: i,
      name: def.name,
      color: def.color,
      scatterCorner: def.scatterCorner,
      x: startPos.x,
      y: startPos.y,
      dir: DIRS.LEFT,
      mode: "SCATTER",
      inHouse: i > 0,
      releaseTimer: i * CONFIG.ghostReleaseDelay,
      lastJunctionCol: -1,
      lastJunctionRow: -1,
      trail: []
    });
  }
}

// Returns the target tile {col, row} for a ghost based on its mode and personality.
function getTarget(ghost) {
  if (ghost.mode === "EATEN") return { col: ghostHouseTile.col, row: ghostHouseTile.row };
  if (ghost.mode === "SCATTER") return ghost.scatterCorner;

  const pCol = Math.floor(player.x / CONFIG.tileSize);
  const pRow = Math.floor(player.y / CONFIG.tileSize);

  if (ghost.id === 0) return { col: pCol, row: pRow };
  if (ghost.id === 1) return { col: pCol + player.dir.dx * 4, row: pRow + player.dir.dy * 4 };
  if (ghost.id === 2) {
    const aheadCol = pCol + player.dir.dx * 2;
    const aheadRow = pRow + player.dir.dy * 2;
    const red = ghosts[0];
    const rCol = Math.floor(red.x / CONFIG.tileSize);
    const rRow = Math.floor(red.y / CONFIG.tileSize);
    return { col: rCol + (aheadCol - rCol) * 2, row: rRow + (aheadRow - rRow) * 2 };
  }
  const gCol = Math.floor(ghost.x / CONFIG.tileSize);
  const gRow = Math.floor(ghost.y / CONFIG.tileSize);
  return Math.hypot(gCol - pCol, gRow - pRow) > 8 ? { col: pCol, row: pRow } : ghost.scatterCorner;
}

// Picks the best allowed direction at a junction (Up, Left, Down, Right tie-breaker).
function chooseDirection(ghost) {
  const col = Math.floor(ghost.x / CONFIG.tileSize);
  const row = Math.floor(ghost.y / CONFIG.tileSize);
  const validDirs = DIR_ORDER.filter((d) => {
    const isReverse = d.dx === -ghost.dir.dx && d.dy === -ghost.dir.dy;
    return !isReverse && !isWall(col + d.dx, row + d.dy);
  });

  if (validDirs.length === 0) {
    return DIR_ORDER.find((d) => !isWall(col + d.dx, row + d.dy)) || ghost.dir;
  }
  if (ghost.mode === "FRIGHTENED") {
    return validDirs[Math.floor(Math.random() * validDirs.length)];
  }

  const target = getTarget(ghost);
  let bestDir = validDirs[0];
  let bestDist = Infinity;
  for (const d of validDirs) {
    const dist = Math.hypot(col + d.dx - target.col, row + d.dy - target.row);
    if (dist < bestDist) {
      bestDist = dist;
      bestDir = d;
    }
  }
  return bestDir;
}

// Alternates between SCATTER and CHASE waves, and counts down FRIGHTENED mode.
function updateGhostMode(dt) {
  const level = LEVELS[currentLevelIndex];
  const diff = DIFFICULTIES[currentDifficulty];

  if (frightenedTimer > 0) {
    frightenedTimer -= dt;
    if (frightenedTimer <= 0) {
      ghosts.forEach((g) => {
        if (g.mode === "FRIGHTENED") g.mode = globalGhostMode;
      });
      if (player.speedBoostTimer <= 0) powerupBarWrap.classList.add("hidden");
    }
  } else {
    modeTimer -= dt;
    if (modeTimer <= 0) {
      globalGhostMode = globalGhostMode === "SCATTER" ? "CHASE" : "SCATTER";
      modeTimer = (globalGhostMode === "SCATTER" ? level.scatterDuration : level.chaseDuration) * diff.timeScale;
      ghosts.forEach((g) => {
        if (g.mode !== "EATEN") {
          g.mode = globalGhostMode;
          g.dir = { dx: -g.dir.dx, dy: -g.dir.dy };
        }
      });
    }
  }
}

// Moves a ghost tile-to-tile, deciding direction only at the center of each tile.
function moveGhost(ghost, dt) {
  if (ghost.inHouse) {
    ghost.releaseTimer -= dt;
    if (ghost.releaseTimer <= 0) ghost.inHouse = false;
    return;
  }

  const col = Math.floor(ghost.x / CONFIG.tileSize);
  const row = Math.floor(ghost.y / CONFIG.tileSize);
  const center = tileCenter(col, row);
  const diff = DIFFICULTIES[currentDifficulty];

  let speed = diff.ghostSpeed;
  if (ghost.mode === "FRIGHTENED") speed = diff.frightSpeed;
  if (ghost.mode === "EATEN") speed = diff.eatenSpeed;

  const step = Math.min(CONFIG.tileSize * 0.45, speed * dt);
  const nearCenter = Math.hypot(ghost.x - center.x, ghost.y - center.y) <= step + 1.5;

  if (nearCenter && (col !== ghost.lastJunctionCol || row !== ghost.lastJunctionRow)) {
    ghost.x = center.x;
    ghost.y = center.y;
    ghost.lastJunctionCol = col;
    ghost.lastJunctionRow = row;

    if (ghost.mode === "EATEN" && col === ghostHouseTile.col && row === ghostHouseTile.row) {
      ghost.mode = globalGhostMode;
    }
    ghost.dir = chooseDirection(ghost);
  }

  ghost.x += ghost.dir.dx * step;
  ghost.y += ghost.dir.dy * step;

  const totalW = CONFIG.cols * CONFIG.tileSize;
  if (ghost.x < 0) ghost.x += totalW;
  if (ghost.x >= totalW) ghost.x -= totalW;

  if (ghost.mode === "EATEN") {
    ghost.trail.push({ x: ghost.x, y: ghost.y, life: 0.25 });
  }
  ghost.trail = ghost.trail.filter((t) => {
    t.life -= dt;
    return t.life > 0;
  });
}

// ============================================================================
// 6. COLLISIONS
// Handles coins, bonus fruit, power stars, speed boosts, and ghost encounters.
// ============================================================================
function checkCollisions() {
  const hitDist = CONFIG.tileSize * 0.52;

  for (const coin of coins) {
    if (coin.collected) continue;
    if (Math.hypot(player.x - coin.x, player.y - coin.y) < hitDist) {
      coin.collected = true;
      collectedCount += 1;
      timeSinceLastCoin = 0;
      score += CONFIG.coinScore;
      player.hopTimer = 0.25;
      spawnBurst(coin.x, coin.y, "#ffd166");
      spawnFloatingText(coin.x, coin.y - 10, `+${CONFIG.coinScore}`);
      playCoinSound(collectedCount);
      updateHUD();

      if (collectedCount === coins.length) {
        onLevelComplete();
        return;
      }
    }
  }

  if (bonusFruit && !bonusFruit.taken) {
    if (Math.hypot(player.x - bonusFruit.x, player.y - bonusFruit.y) < hitDist) {
      bonusFruit.taken = true;
      score += CONFIG.fruitScore;
      spawnBurst(bonusFruit.x, bonusFruit.y, "#ff4d6d");
      spawnFloatingText(bonusFruit.x, bonusFruit.y - 10, `+${CONFIG.fruitScore}`);
      playPowerupSound();
      updateHUD();
    }
  }

  for (const star of powerStars) {
    if (star.taken) continue;
    if (Math.hypot(player.x - star.x, player.y - star.y) < hitDist) {
      star.taken = true;
      frightenedTimer = CONFIG.frightenedDuration;
      ghostComboIndex = 0;
      ghosts.forEach((g) => {
        if (g.mode !== "EATEN") {
          g.mode = "FRIGHTENED";
          g.dir = { dx: -g.dir.dx, dy: -g.dir.dy };
        }
      });
      powerupLabel.textContent = "POWER STAR";
      powerupBarWrap.classList.remove("hidden");
      playFrightenedSound();
    }
  }

  for (const boost of speedBoosts) {
    if (boost.taken) continue;
    if (Math.hypot(player.x - boost.x, player.y - boost.y) < hitDist) {
      boost.taken = true;
      player.speedBoostTimer = CONFIG.speedBoostDuration;
      powerupLabel.textContent = "SPEED BOOST";
      powerupBarWrap.classList.remove("hidden");
      playPowerupSound();
    }
  }

  for (const ghost of ghosts) {
    if (ghost.inHouse || ghost.mode === "EATEN") continue;
    if (Math.hypot(player.x - ghost.x, player.y - ghost.y) < hitDist) {
      if (ghost.mode === "FRIGHTENED") {
        ghost.mode = "EATEN";
        totalGhostsEaten += 1;
        const bonus = CONFIG.ghostComboScores[Math.min(ghostComboIndex, CONFIG.ghostComboScores.length - 1)];
        ghostComboIndex += 1;
        score += bonus;
        spawnBurst(ghost.x, ghost.y, "#00e5ff");
        spawnFloatingText(ghost.x, ghost.y - 12, `+${bonus}`);
        playGhostEatenSound();
        updateHUD();
      } else if (player.invincibleTimer <= 0) {
        player.hearts -= 1;
        player.invincibleTimer = CONFIG.invincibleDuration;
        shakeTimer = CONFIG.shakeStrength;
        playHurtSound();
        updateHUD();
        if (player.hearts <= 0) {
          setGameState("gameover");
        }
      }
    }
  }
}

// ============================================================================
// 7. RENDERING
// DPR-aware canvas, rounded maze walls, floor props, Tiny mascot, ghosts.
// ============================================================================
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const hudBar = document.getElementById("hudBar");
const powerupBarWrap = document.getElementById("powerupBarWrap");

function resizeCanvas() {
  const worldW = CONFIG.cols * CONFIG.tileSize;
  const worldH = CONFIG.rows * CONFIG.tileSize;
  const wrap = canvas.parentElement;
  const aspect = worldW / worldH;

  let cssW = wrap.clientWidth;
  let cssH = cssW / aspect;
  if (cssH > wrap.clientHeight) {
    cssH = wrap.clientHeight;
    cssW = cssH * aspect;
  }

  const dpr = window.devicePixelRatio || 1;
  canvas.style.width = `${Math.floor(cssW)}px`;
  canvas.style.height = `${Math.floor(cssH)}px`;
  hudBar.style.width = `${Math.floor(cssW)}px`;
  powerupBarWrap.style.width = `${Math.floor(cssW)}px`;

  canvas.width = Math.floor(worldW * dpr);
  canvas.height = Math.floor(worldH * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.imageSmoothingEnabled = false;
}

function drawProp(prop, type) {
  if (type === "flower") {
    ctx.fillStyle = "#ffbe0b";
    ctx.fillRect(prop.x - 3, prop.y - 3, 6, 6);
    ctx.fillStyle = "#fb5607";
    ctx.fillRect(prop.x - 1, prop.y - 1, 2, 2);
  } else if (type === "cactus") {
    ctx.fillStyle = "#2a9d8f";
    ctx.fillRect(prop.x - 2, prop.y - 6, 4, 12);
    ctx.fillRect(prop.x - 5, prop.y - 2, 10, 3);
  } else {
    ctx.fillStyle = "#90e0ef";
    ctx.beginPath();
    ctx.moveTo(prop.x, prop.y - 6);
    ctx.lineTo(prop.x + 5, prop.y + 4);
    ctx.lineTo(prop.x - 5, prop.y + 4);
    ctx.closePath();
    ctx.fill();
  }
}

// Draws "Tiny" mascot with leaf-sprout, cheeks, blinking directional eyes, and feet.
function drawPlayer() {
  if (player.invincibleTimer > 0 && Math.floor(player.invincibleTimer * 12) % 2 === 0) return;

  const isPowered = frightenedTimer > 0 || player.speedBoostTimer > 0;
  const hop = player.hopTimer > 0 ? Math.sin((player.hopTimer / 0.25) * Math.PI) * 7 : 0;
  const idleBreath = Math.sin(elapsedGlobal * 4) * 0.04;
  const walkStretch = Math.sin(player.walkPhase) * 0.08;
  const scaleX = 1 + idleBreath - walkStretch;
  const scaleY = 1 - idleBreath + walkStretch;
  const wobble = player.wobbleTimer > 0 ? Math.sin(player.wobbleTimer * 40) * 0.12 : 0;

  ctx.save();
  ctx.translate(player.x, player.y - hop);
  ctx.rotate(wobble);
  ctx.scale(scaleX, scaleY);

  // Power-up aura
  if (isPowered) {
    ctx.strokeStyle = "#06d6a0";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 16, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Alternating feet
  const footOffset = Math.sin(player.walkPhase) * 3;
  ctx.fillStyle = "#0d1321";
  ctx.fillRect(-7, 9 + footOffset, 5, 4);
  ctx.fillRect(2, 9 - footOffset, 5, 4);

  // Round slightly squashed body (#ffe66d signature color)
  ctx.fillStyle = "#ffe66d";
  ctx.strokeStyle = "#0d1321";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.ellipse(0, 0, 12, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Leaf sprout on top
  ctx.fillStyle = "#06d6a0";
  ctx.beginPath();
  ctx.ellipse(2, -13, 5, 3, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Rosy cheeks
  ctx.fillStyle = "#ff85a1";
  ctx.fillRect(-8, 2, 3, 2);
  ctx.fillRect(5, 2, 3, 2);

  // Eyes (blink, sad droop on gameover, determined when powered)
  const ex = player.dir.dx * 2.5;
  const ey = player.dir.dy * 2;
  if (player.blinkTimer <= 0 || gameState === "gameover") {
    ctx.fillStyle = "#0d1321";
    ctx.fillRect(-6, -2, 4, 2);
    ctx.fillRect(2, -2, 4, 2);
  } else {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(-6 + ex, -5 + ey, 4, 5);
    ctx.fillRect(2 + ex, -5 + ey, 4, 5);
    ctx.fillStyle = "#0d1321";
    ctx.fillRect(-5 + ex, -3 + ey, 2.5, 3);
    ctx.fillRect(3 + ex, -3 + ey, 2.5, 3);
  }

  // Dizzy stars when recently hit
  if (player.invincibleTimer > 0.6) {
    ctx.fillStyle = "#ffd166";
    const a = elapsedGlobal * 8;
    ctx.fillRect(Math.cos(a) * 12 - 2, -14, 4, 4);
    ctx.fillRect(Math.cos(a + Math.PI) * 12 - 2, -14, 4, 4);
  }

  ctx.restore();
}

function drawGhost(ghost) {
  for (const t of ghost.trail) {
    ctx.globalAlpha = t.life * 2;
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(t.x, t.y, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  const r = CONFIG.tileSize * 0.4;
  const bounce = Math.sin(elapsedGlobal * 6 + ghost.id) * 1.5;

  if (ghost.mode !== "EATEN") {
    const isFlashing = ghost.mode === "FRIGHTENED" && frightenedTimer <= CONFIG.frightenedFlashTime && Math.floor(frightenedTimer * 10) % 2 === 0;
    ctx.fillStyle = ghost.mode === "FRIGHTENED" ? (isFlashing ? "#ffffff" : "#2ec4b6") : ghost.color;
    ctx.strokeStyle = "#0d1321";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(ghost.x, ghost.y - 2 + bounce, r, Math.PI, 0);
    ctx.lineTo(ghost.x + r, ghost.y + r + bounce);
    const wobble = Math.sin(elapsedGlobal * 10 + ghost.id) * 2;
    ctx.lineTo(ghost.x + r * 0.33, ghost.y + r - 3 + wobble + bounce);
    ctx.lineTo(ghost.x, ghost.y + r + bounce);
    ctx.lineTo(ghost.x - r * 0.33, ghost.y + r - 3 - wobble + bounce);
    ctx.lineTo(ghost.x - r, ghost.y + r + bounce);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Personality accessory
    if (ghost.mode !== "FRIGHTENED") {
      ctx.fillStyle = "#ffe66d";
      if (ghost.id === 0) ctx.fillRect(ghost.x - 4, ghost.y - r - 4 + bounce, 8, 3); // Crown
      if (ghost.id === 1) ctx.fillRect(ghost.x + 3, ghost.y - r - 2 + bounce, 5, 4); // Bow
    }
  }

  // Big directional eyes
  const ex = ghost.dir.dx * 3;
  const ey = ghost.dir.dy * 3;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(ghost.x - 7 + ex, ghost.y - 6 + ey + bounce, 5, 6);
  ctx.fillRect(ghost.x + 2 + ex, ghost.y - 6 + ey + bounce, 5, 6);
  ctx.fillStyle = "#0d1321";
  ctx.fillRect(ghost.x - 5 + ex, ghost.y - 4 + ey + bounce, 2.5, 3.5);
  ctx.fillRect(ghost.x + 3 + ex, ghost.y - 4 + ey + bounce, 2.5, 3.5);
}

function draw() {
  const level = LEVELS[currentLevelIndex];
  const { theme } = level;
  const ts = CONFIG.tileSize;

  ctx.save();
  const sx = shakeTimer > 0 ? (Math.random() - 0.5) * shakeTimer * 2 : 0;
  const sy = shakeTimer > 0 ? (Math.random() - 0.5) * shakeTimer * 2 : 0;
  ctx.translate(sx, sy);

  for (let r = 0; r < CONFIG.rows; r++) {
    for (let c = 0; c < CONFIG.cols; c++) {
      ctx.fillStyle = (r + c) % 2 === 0 ? theme.floorA : theme.floorB;
      ctx.fillRect(c * ts, r * ts, ts, ts);

      if (currentGrid[r][c] === "#") {
        ctx.fillStyle = theme.wallFill;
        ctx.beginPath();
        ctx.roundRect(c * ts + 2, r * ts + 2, ts - 4, ts - 4, 6);
        ctx.fill();
        ctx.strokeStyle = theme.wallEdge;
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }
  }

  for (const prop of floorProps) drawProp(prop, level.propType);

  // Unmistakable 5 gold coins with glow + 10s hint pulse
  for (const coin of coins) {
    if (coin.collected) continue;
    const bob = Math.sin(elapsedGlobal * 4 + coin.x) * 2.5;
    const squash = Math.max(0.3, Math.abs(Math.cos(elapsedGlobal * 4 + coin.x)));

    if (timeSinceLastCoin >= CONFIG.coinHintDelay) {
      const pulse = 13 + Math.sin(elapsedGlobal * 6) * 4;
      ctx.strokeStyle = "rgba(255, 230, 109, 0.7)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(coin.x, coin.y, pulse, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.save();
    ctx.translate(coin.x, coin.y + bob);
    ctx.scale(squash, 1);
    ctx.beginPath();
    ctx.arc(0, 0, 10, 0, Math.PI * 2);
    ctx.fillStyle = "#ffd166";
    ctx.fill();
    ctx.strokeStyle = "#b5651d";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(-3, -4, 3, 3);
    ctx.restore();
  }

  if (bonusFruit && !bonusFruit.taken) {
    ctx.fillStyle = "#ff4d6d";
    ctx.beginPath();
    ctx.arc(bonusFruit.x, bonusFruit.y, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#06d6a0";
    ctx.fillRect(bonusFruit.x - 2, bonusFruit.y - 10, 4, 4);
  }

  for (const star of powerStars) {
    if (star.taken) continue;
    ctx.fillStyle = "#ffd166";
    ctx.beginPath();
    ctx.arc(star.x, star.y, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(star.x - 2, star.y - 6, 4, 12);
    ctx.fillRect(star.x - 6, star.y - 2, 12, 4);
  }

  for (const boost of speedBoosts) {
    if (boost.taken) continue;
    ctx.fillStyle = "#06d6a0";
    ctx.beginPath();
    ctx.arc(boost.x, boost.y, 9, 0, Math.PI * 2);
    ctx.fill();
  }

  for (const ghost of ghosts) drawGhost(ghost);
  drawPlayer();

  for (const p of particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x - 2, p.y - 2, 4, 4);
  }
  ctx.globalAlpha = 1;

  ctx.font = '10px "Press Start 2P", monospace';
  ctx.textAlign = "center";
  for (const ft of floatingTexts) {
    ctx.globalAlpha = Math.max(0, ft.life / ft.maxLife);
    ctx.fillStyle = "#ffffff";
    ctx.fillText(ft.text, ft.x, ft.y);
  }
  ctx.globalAlpha = 1;

  ctx.restore();
}

// ============================================================================
// 8. AUDIO
// Web Audio API synthesized SFX + dynamic siren loop, saved mute preference.
// ============================================================================
let audioCtx = null;
let isMuted = false;
let sirenTimer = 0;

try {
  isMuted = localStorage.getItem(CONFIG.muteKey) === "1";
} catch {}

function initAudio() {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) audioCtx = new AudioContextClass();
  }
  if (audioCtx && audioCtx.state === "suspended") audioCtx.resume();
}

function playTone(f1, f2, dur, type = "sine", vol = CONFIG.sfxVolume, delay = 0) {
  if (isMuted || !audioCtx) return;
  const now = audioCtx.currentTime + delay;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(f1, now);
  osc.frequency.exponentialRampToValueAtTime(Math.max(20, f2), now + dur);
  gain.gain.setValueAtTime(vol, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start(now);
  osc.stop(now + dur);
}

function updateSiren(dt) {
  if (gameState !== "playing" || isMuted) return;
  sirenTimer -= dt;
  if (sirenTimer <= 0) {
    sirenTimer = Math.max(0.22, 0.55 - collectedCount * 0.06);
    const pitch = frightenedTimer > 0 ? 280 : 340 + collectedCount * 35;
    playTone(pitch, pitch * 1.15, 0.12, "sine", CONFIG.musicVolume);
  }
}

function playCoinSound(n) { playTone(520 + n * 70, 880 + n * 70, 0.12, "triangle"); }
function playFrightenedSound() { playTone(600, 260, 0.25, "square", 0.1); }
function playGhostEatenSound() { playTone(300, 950, 0.2, "triangle", 0.15); }
function playPowerupSound() { playTone(440, 880, 0.18, "sine"); }
function playHurtSound() { playTone(200, 70, 0.25, "sawtooth", 0.16); }
function playLevelCompleteSound() { [523, 659, 784].forEach((f, i) => playTone(f, f, 0.12, "triangle", CONFIG.sfxVolume, i * 0.1)); }
function playWinFanfare() { [523, 659, 784, 1046].forEach((f, i) => playTone(f, f, 0.18, "triangle", CONFIG.sfxVolume, i * 0.12)); }

function toggleMute() {
  isMuted = !isMuted;
  try { localStorage.setItem(CONFIG.muteKey, isMuted ? "1" : "0"); } catch {}
  const icon = isMuted ? "🔇" : "🔊";
  document.getElementById("muteBtn").textContent = icon;
  document.getElementById("pauseMuteBtn").textContent = isMuted ? "Unmute" : "Mute";
}

// ============================================================================
// 9. GAME STATE
// Manages gameState, difficulty, saved progress, particles, and HUD.
// ============================================================================
let gameState = "start";
let currentDifficulty = "normal";
let currentLevelIndex = 0;
let currentGrid = [];
let coins = [];
let powerStars = [];
let speedBoosts = [];
let floorProps = [];
let bonusFruit = null;
let fruitSpawnTimer = 0;
let ghostHouseTile = { col: 10, row: 7 };
let collectedCount = 0;
let totalGhostsEaten = 0;
let timeSinceLastCoin = 0;
let score = 0;
let levelTime = 0;
let totalTime = 0;
let elapsedGlobal = 0;
let shakeTimer = 0;
let introTimer = 0;
let particles = [];
let floatingTexts = [];

const levelBadge = document.getElementById("levelBadge");
const coinSlotsEl = document.getElementById("coinSlots");
const scoreText = document.getElementById("scoreText");
const heartsDisplay = document.getElementById("heartsDisplay");
const pointsText = document.getElementById("pointsText");
const bestScoreText = document.getElementById("bestScoreText");
const timerText = document.getElementById("timerText");
const powerupLabel = document.getElementById("powerupLabel");
const powerupFill = document.getElementById("powerupFill");

function getBestScore() {
  try { return parseInt(localStorage.getItem(CONFIG.bestScoreKey) || "0", 10); } catch { return 0; }
}
function saveBestScore(val) {
  try {
    const prev = getBestScore();
    if (val > prev) {
      localStorage.setItem(CONFIG.bestScoreKey, String(val));
      return true;
    }
  } catch {}
  return false;
}

function saveProgress() {
  try {
    localStorage.setItem(CONFIG.saveProgressKey, JSON.stringify({
      level: currentLevelIndex,
      score,
      totalTime,
      hearts: player.hearts,
      difficulty: currentDifficulty
    }));
  } catch {}
}

function loadSavedProgress() {
  try {
    const raw = localStorage.getItem(CONFIG.saveProgressKey);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

function spawnBurst(x, y, color) {
  for (let i = 0; i < 10; i++) {
    const a = (Math.PI * 2 * i) / 10;
    particles.push({ x, y, vx: Math.cos(a) * 80, vy: Math.sin(a) * 80, life: 0.4, maxLife: 0.4, color });
  }
}
function spawnDustPuff(x, y) {
  for (let i = 0; i < 4; i++) {
    particles.push({ x, y, vx: (Math.random() - 0.5) * 40, vy: (Math.random() - 0.5) * 40, life: 0.25, maxLife: 0.25, color: "#e0e1dd" });
  }
}
function spawnConfetti() {
  const colors = ["#ffd166", "#06d6a0", "#ff4d6d", "#00e5ff", "#ff9f1c"];
  for (let i = 0; i < 70; i++) {
    particles.push({ x: Math.random() * CONFIG.cols * CONFIG.tileSize, y: -10, vx: (Math.random() - 0.5) * 90, vy: 80 + Math.random() * 100, life: 3, maxLife: 3, color: colors[i % colors.length] });
  }
}
function spawnFloatingText(x, y, text) {
  floatingTexts.push({ x, y, text, life: 0.8, maxLife: 0.8 });
}

function setGameState(next) {
  gameState = next;
  document.getElementById("startOverlay").classList.toggle("hidden", next !== "start");
  document.getElementById("introOverlay").classList.toggle("hidden", next !== "intro");
  document.getElementById("levelCompleteOverlay").classList.toggle("hidden", next !== "levelcomplete");
  document.getElementById("pauseOverlay").classList.toggle("hidden", next !== "paused");
  document.getElementById("gameOverOverlay").classList.toggle("hidden", next !== "gameover");
  document.getElementById("winOverlay").classList.toggle("hidden", next !== "win");
}

function togglePause() {
  if (gameState === "playing") setGameState("paused");
  else if (gameState === "paused") setGameState("playing");
}

function updateHUD() {
  const maxHearts = DIFFICULTIES[currentDifficulty].hearts;
  scoreText.textContent = `Coins: ${collectedCount} / 5`;
  pointsText.textContent = `PTS: ${score}`;
  bestScoreText.textContent = `BEST: ${Math.max(score, getBestScore())}`;
  heartsDisplay.textContent = "❤️".repeat(Math.max(0, player.hearts)) + "🖤".repeat(Math.max(0, maxHearts - player.hearts));
  coinSlotsEl.innerHTML = "";
  for (let i = 0; i < 5; i++) {
    const s = document.createElement("span");
    s.className = `coin-slot${i < collectedCount ? " filled" : ""}`;
    coinSlotsEl.appendChild(s);
  }
}

function loadLevel(index, resetAll) {
  currentLevelIndex = index;
  const level = LEVELS[index];
  const diff = DIFFICULTIES[currentDifficulty];
  currentGrid = level.map.map((row) => row.split(""));
  coins = [];
  powerStars = [];
  speedBoosts = [];
  floorProps = [];
  bonusFruit = null;
  fruitSpawnTimer = CONFIG.fruitSpawnDelay;
  collectedCount = 0;
  timeSinceLastCoin = 0;
  levelTime = 0;
  frightenedTimer = 0;
  globalGhostMode = "SCATTER";
  modeTimer = level.scatterDuration * diff.timeScale;

  if (resetAll) {
    player.hearts = diff.hearts;
    score = 0;
    totalTime = 0;
    totalGhostsEaten = 0;
  }

  for (let r = 0; r < CONFIG.rows; r++) {
    for (let c = 0; c < CONFIG.cols; c++) {
      const ch = currentGrid[r][c];
      const pos = tileCenter(c, r);
      if (ch === "P") { player.x = pos.x; player.y = pos.y; player.dir = DIRS.RIGHT; player.nextDir = DIRS.RIGHT; }
      else if (ch === "C") coins.push({ x: pos.x, y: pos.y, collected: false });
      else if (ch === "S") powerStars.push({ x: pos.x, y: pos.y, taken: false });
      else if (ch === "B") speedBoosts.push({ x: pos.x, y: pos.y, taken: false });
      else if (ch === "G") ghostHouseTile = { col: c, row: r };
      else if (ch === "." && Math.random() < 0.08) floorProps.push({ x: pos.x, y: pos.y });
    }
  }

  createGhostsForLevel(level);
  levelBadge.textContent = `LVL ${index + 1}/${LEVELS.length}`;
  powerupBarWrap.classList.add("hidden");
  updateHUD();
}

function onLevelComplete() {
  const timeBonus = Math.max(0, Math.round((45 - levelTime) * CONFIG.timeBonusPerSec));
  score += timeBonus;
  totalTime += levelTime;
  const isNewBest = saveBestScore(score);
  updateHUD();

  if (currentLevelIndex + 1 < LEVELS.length) {
    saveProgress();
    playLevelCompleteSound();
    document.getElementById("lcTitle").textContent = `Level ${currentLevelIndex + 1} Complete!`;
    document.getElementById("lcStats").innerHTML = `Time: ${levelTime.toFixed(1)}s<br>Hearts: ${player.hearts}/${DIFFICULTIES[currentDifficulty].hearts}<br>Score: ${score}`;
    setGameState("levelcomplete");
  } else {
    try { localStorage.removeItem(CONFIG.saveProgressKey); } catch {}
    playWinFanfare();
    spawnConfetti();
    document.getElementById("newBestBanner").classList.toggle("hidden", !isNewBest);
    document.getElementById("winStats").innerHTML = `Total Time: ${totalTime.toFixed(1)}s<br>Ghosts Eaten: ${totalGhostsEaten}<br>Score: ${score} (Best: ${getBestScore()})`;
    setGameState("win");
  }
}

function startGame() {
  initAudio();
  loadLevel(0, true);
  document.getElementById("tutorialHint").classList.remove("hidden");
  startLevelIntro();
}

function startLevelIntro() {
  document.getElementById("introTitle").textContent = `Level ${currentLevelIndex + 1}: ${LEVELS[currentLevelIndex].name}`;
  introTimer = CONFIG.introDuration;
  setGameState("intro");
}

// ============================================================================
// 10. MAIN LOOP
// Delta-time requestAnimationFrame loop.
// ============================================================================
let lastTime = performance.now();

function update(dt) {
  elapsedGlobal += dt;
  if (shakeTimer > 0) shakeTimer = Math.max(0, shakeTimer - CONFIG.shakeDecay * dt);
  particles = particles.filter((p) => { p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt; return p.life > 0; });
  floatingTexts = floatingTexts.filter((ft) => { ft.y -= 24 * dt; ft.life -= dt; return ft.life > 0; });

  if (gameState === "intro") {
    introTimer -= dt;
    if (introTimer <= 0) setGameState("playing");
    return;
  }
  if (gameState !== "playing") return;

  levelTime += dt;
  timeSinceLastCoin += dt;
  timerText.textContent = `${levelTime.toFixed(1)}s`;

  // Spawn temporary bonus fruit
  if (!bonusFruit) {
    fruitSpawnTimer -= dt;
    if (fruitSpawnTimer <= 0) {
      const pos = tileCenter(10, 11);
      bonusFruit = { x: pos.x, y: pos.y, taken: false, timer: CONFIG.fruitDuration };
    }
  } else if (!bonusFruit.taken) {
    bonusFruit.timer -= dt;
    if (bonusFruit.timer <= 0) bonusFruit.taken = true;
  }

  if (frightenedTimer > 0) {
    powerupFill.style.width = `${Math.max(0, (frightenedTimer / CONFIG.frightenedDuration) * 100)}%`;
  } else if (player.speedBoostTimer > 0) {
    powerupFill.style.width = `${Math.max(0, (player.speedBoostTimer / CONFIG.speedBoostDuration) * 100)}%`;
  }

  updatePlayer(dt);
  updateGhostMode(dt);
  ghosts.forEach((g) => moveGhost(g, dt));
  checkCollisions();
  updateSiren(dt);
}

function gameLoop(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  update(dt);
  draw();
  requestAnimationFrame(gameLoop);
}

// Difficulty & UI wiring
document.querySelectorAll(".diff-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".diff-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    currentDifficulty = btn.dataset.diff;
  });
});

const saved = loadSavedProgress();
if (saved && saved.level > 0 && saved.level < LEVELS.length) {
  const contBtn = document.getElementById("continueBtn");
  contBtn.classList.remove("hidden");
  contBtn.addEventListener("click", () => {
    initAudio();
    currentDifficulty = saved.difficulty || "normal";
    loadLevel(saved.level, false);
    score = saved.score || 0;
    totalTime = saved.totalTime || 0;
    player.hearts = saved.hearts || DIFFICULTIES[currentDifficulty].hearts;
    updateHUD();
    startLevelIntro();
  });
}

document.getElementById("startBtn").addEventListener("click", startGame);
document.getElementById("resumeBtn").addEventListener("click", togglePause);
document.getElementById("pauseRestartBtn").addEventListener("click", () => { loadLevel(currentLevelIndex, false); setGameState("playing"); });
document.getElementById("pauseMuteBtn").addEventListener("click", () => { initAudio(); toggleMute(); });
document.getElementById("retryBtn").addEventListener("click", startGame);
document.getElementById("restartBtn").addEventListener("click", startGame);
document.getElementById("nextLevelBtn").addEventListener("click", () => { loadLevel(currentLevelIndex + 1, false); startLevelIntro(); });
document.getElementById("muteBtn").addEventListener("click", () => { initAudio(); toggleMute(); });

document.getElementById("muteBtn").textContent = isMuted ? "🔇" : "🔊";
document.getElementById("pauseMuteBtn").textContent = isMuted ? "Unmute" : "Mute";

window.addEventListener("resize", resizeCanvas);
setupInput();
loadLevel(0, true);
resizeCanvas();
setGameState("start");
requestAnimationFrame(gameLoop);
