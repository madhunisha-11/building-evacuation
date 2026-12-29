(() => {
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");

  const WIDTH = 1280;
  const HEIGHT = 720;

  // DOM Elements
  const hud = document.getElementById("hud");
  const hudLevel = document.getElementById("hud-level");
  const hudRescued = document.getElementById("hud-rescued");
  const hudRemaining = document.getElementById("hud-remaining");
  const hudHealthBar = document.getElementById("hud-health-bar");
  const hudTimer = document.getElementById("hud-timer");
  const hudScore = document.getElementById("hud-score");
  const btnMute = document.getElementById("btn-mute");
  const btnRestart = document.getElementById("btn-restart");

  const mainMenu = document.getElementById("main-menu");
  const btnStartGame = document.getElementById("btn-start-game");
  const levelButtons = document.querySelectorAll("[data-start-level]");

  const overlay = document.getElementById("overlay");
  const overlayTag = document.getElementById("overlay-tag");
  const overlayTitle = document.getElementById("overlay-title");
  const overlaySubtitle = document.getElementById("overlay-subtitle");
  const overlayStats = document.getElementById("overlay-stats");
  const statScore = document.getElementById("stat-score");
  const statRescued = document.getElementById("stat-rescued");
  const statHazards = document.getElementById("stat-hazards");
  const btnPrimary = document.getElementById("btn-primary");
  const btnSecondary = document.getElementById("btn-secondary");

  const CIVILIAN_ROLES = [
    { role: "Staff", color: "#facc15" },
    { role: "Engineer", color: "#38bdf8" },
    { role: "Lab Tech", color: "#a78bfa" },
    { role: "Visitor", color: "#fb7185" },
    { role: "Security", color: "#34d399" },
  ];
  const PLAYER_RADIUS = 16;
  const CIVILIAN_RADIUS = 12;
  const BASE_SPEED = 240;
  const SPRINT_SPEED = 340;
  const SMOKE_SLOW_FACTOR = 0.62;

  // Exactly 2 Playable Levels
  const LEVELS = [
    {
      id: 1,
      name: "Floor 3 — Office Wing",
      timeLimit: 60,
      playerStart: { x: 110, y: 610 },
      exits: [{ x: 40, y: 555, w: 70, h: 115, status: "AVAILABLE", evacuatedCount: 0 }],
      rooms: [
        { x: 24, y: 24, w: 236, h: 250, label: "RECEPTION", color: "rgba(30, 41, 59, 0.55)" },
        { x: 24, y: 274, w: 236, h: 281, label: "WEST CORRIDOR", color: "rgba(15, 23, 42, 0.35)" },
        { x: 284, y: 24, w: 236, h: 250, label: "CONFERENCE", color: "rgba(30, 41, 59, 0.55)" },
        { x: 544, y: 184, w: 346, h: 256, label: "OPEN OFFICE", color: "rgba(30, 41, 59, 0.45)" },
        { x: 914, y: 24, w: 342, h: 236, label: "EXEC SUITE", color: "rgba(30, 41, 59, 0.55)" },
        { x: 760, y: 464, w: 496, h: 232, label: "SOUTH WING", color: "rgba(30, 41, 59, 0.5)" },
      ],
      doors: [
        { x: 260, y: 274, w: 24, h: 106, orientation: "vertical" },
        { x: 260, y: 560, w: 24, h: 136, orientation: "vertical" },
        { x: 520, y: 24, w: 24, h: 136, orientation: "vertical" },
        { x: 520, y: 520, w: 24, h: 176, orientation: "vertical" },
        { x: 890, y: 324, w: 24, h: 116, orientation: "vertical" },
      ],
      walls: [
        // Outer perimeter
        { x: 0, y: 0, w: 1280, h: 24 },
        { x: 0, y: 696, w: 1280, h: 24 },
        { x: 0, y: 0, w: 24, h: 720 },
        { x: 1256, y: 0, w: 24, h: 720 },

        // Office partitions
        { x: 260, y: 24, w: 24, h: 250 },
        { x: 260, y: 380, w: 24, h: 180 },
        { x: 520, y: 160, w: 24, h: 360 },
        { x: 520, y: 160, w: 250, h: 24 },
        { x: 890, y: 24, w: 24, h: 300 },
        { x: 760, y: 440, w: 320, h: 24 },
        { x: 1056, y: 260, w: 24, h: 204 },
      ],
      hazards: [
        { type: "fire", x: 390, y: 290, r: 34 },
        { type: "fire", x: 700, y: 575, r: 36 },
        { type: "smoke", x: 640, y: 310, r: 78 },
        { type: "smoke", x: 1030, y: 150, r: 72 },
      ],
      civilians: [
        { x: 140, y: 120 },
        { x: 400, y: 110 },
        { x: 660, y: 260 },
        { x: 1140, y: 110 },
        { x: 1140, y: 590 },
      ],
    },
    {
      id: 2,
      name: "Floor 7 — Server & Lab Wing",
      timeLimit: 75,
      playerStart: { x: 100, y: 110 },
      exits: [
        { x: 36, y: 46, w: 68, h: 110, status: "AVAILABLE", evacuatedCount: 0 },
        { x: 1176, y: 560, w: 68, h: 110, status: "BLOCKED", evacuatedCount: 0 },
      ],
      rooms: [
        { x: 24, y: 24, w: 216, h: 220, label: "NORTH STAIRWELL", color: "rgba(30, 41, 59, 0.5)" },
        { x: 24, y: 340, w: 216, h: 356, label: "STORAGE BAY", color: "rgba(30, 41, 59, 0.55)" },
        { x: 264, y: 24, w: 196, h: 220, label: "BIO LAB A", color: "rgba(30, 41, 59, 0.55)" },
        { x: 484, y: 164, w: 216, h: 256, label: "SERVER CORE", color: "rgba(30, 41, 59, 0.6)" },
        { x: 724, y: 24, w: 236, h: 256, label: "CONTROL ROOM", color: "rgba(30, 41, 59, 0.55)" },
        { x: 984, y: 24, w: 272, h: 260, label: "DATA VAULT", color: "rgba(30, 41, 59, 0.55)" },
        { x: 984, y: 420, w: 272, h: 276, label: "SOUTH EXIT HALL", color: "rgba(15, 23, 42, 0.35)" },
      ],
      doors: [
        { x: 240, y: 244, w: 24, h: 96, orientation: "vertical" },
        { x: 460, y: 24, w: 24, h: 116, orientation: "vertical" },
        { x: 460, y: 420, w: 24, h: 136, orientation: "vertical" },
        { x: 700, y: 164, w: 24, h: 116, orientation: "vertical" },
        { x: 960, y: 284, w: 24, h: 136, orientation: "vertical" },
      ],
      walls: [
        // Outer perimeter
        { x: 0, y: 0, w: 1280, h: 24 },
        { x: 0, y: 696, w: 1280, h: 24 },
        { x: 0, y: 0, w: 24, h: 720 },
        { x: 1256, y: 0, w: 24, h: 720 },

        // Lab & Server racks
        { x: 240, y: 24, w: 24, h: 220 },
        { x: 240, y: 340, w: 24, h: 240 },
        { x: 240, y: 556, w: 240, h: 24 },

        { x: 460, y: 140, w: 24, h: 280 },
        { x: 460, y: 140, w: 260, h: 24 },

        { x: 700, y: 280, w: 24, h: 290 },
        { x: 700, y: 420, w: 260, h: 24 },

        { x: 960, y: 24, w: 24, h: 260 },
        { x: 960, y: 420, w: 24, h: 160 },
      ],
      hazards: [
        { type: "fire", x: 355, y: 260, r: 34 },
        { type: "fire", x: 585, y: 470, r: 38 },
        { type: "fire", x: 840, y: 185, r: 36 },
        { type: "fire", x: 1090, y: 340, r: 34 },
        { type: "smoke", x: 360, y: 450, r: 80 },
        { type: "smoke", x: 830, y: 560, r: 85 },
        { type: "smoke", x: 590, y: 260, r: 72 },
      ],
      civilians: [
        { x: 130, y: 610 },
        { x: 360, y: 95 },
        { x: 590, y: 225 },
        { x: 585, y: 625 },
        { x: 835, y: 95 },
        { x: 1140, y: 110 },
        { x: 1120, y: 480 },
      ],
    },
  ];

  // State
  let gameState = "START"; // START | PLAYING | LEVEL_COMPLETE | WIN | LOSE
  let currentLevelIndex = 0;
  let score = 0;
  let levelStartScore = 0;
  let totalSavedAllLevels = 0;
  let timeRemaining = 60;
  let lastTimestamp = 0;
  let shakeTimer = 0;
  let animTime = 0;

  const keys = {};

  // Mouse selection & route state
  let isDragging = false;
  let dragStart = { x: 0, y: 0 };
  let dragCurrent = { x: 0, y: 0 };

  function getCanvasCoords(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * WIDTH,
      y: ((e.clientY - rect.top) / rect.height) * HEIGHT,
    };
  }

  canvas.addEventListener("contextmenu", (e) => e.preventDefault());

  canvas.addEventListener("mousedown", (e) => {
    if (gameState !== "PLAYING") return;
    const pos = getCanvasCoords(e);

    if (e.button === 0) {
      isDragging = true;
      dragStart = pos;
      dragCurrent = pos;
    } else if (e.button === 2) {
      // Right-click: assign destination / route waypoint to selected civilians
      const selected = civilians.filter((c) => c.selected && c.state !== "SAVED");
      if (selected.length > 0) {
        for (const civ of selected) {
          civ.state = "ROUTED";
          if (e.shiftKey) {
            civ.waypoints.push({ x: pos.x, y: pos.y });
          } else {
            civ.waypoints = [{ x: pos.x, y: pos.y }];
          }
        }
      }
    }
  });

  canvas.addEventListener("mousemove", (e) => {
    if (!isDragging) return;
    dragCurrent = getCanvasCoords(e);
  });

  window.addEventListener("mouseup", (e) => {
    if (e.button !== 0 || !isDragging) return;
    isDragging = false;
    if (gameState !== "PLAYING") return;

    const dx = Math.abs(dragCurrent.x - dragStart.x);
    const dy = Math.abs(dragCurrent.y - dragStart.y);

    if (dx < 8 && dy < 8) {
      // Single click selection
      let hit = false;
      for (const civ of civilians) {
        if (civ.state === "SAVED") continue;
        if (Math.hypot(dragCurrent.x - civ.x, dragCurrent.y - civ.y) <= civ.r + 10) {
          civilians.forEach((c) => (c.selected = false));
          civ.selected = true;
          hit = true;
          break;
        }
      }
      if (!hit) {
        civilians.forEach((c) => (c.selected = false));
      }
    } else {
      // Group box selection
      const minX = Math.min(dragStart.x, dragCurrent.x);
      const maxX = Math.max(dragStart.x, dragCurrent.x);
      const minY = Math.min(dragStart.y, dragCurrent.y);
      const maxY = Math.max(dragStart.y, dragCurrent.y);

      for (const civ of civilians) {
        if (civ.state === "SAVED") continue;
        civ.selected =
          civ.x >= minX && civ.x <= maxX && civ.y >= minY && civ.y <= maxY;
      }
    }
  });

  let player = null;
  let civilians = [];
  let levelData = null;
  let evacuatedIds = new Set();
  let hazardEncounters = 0;
  let routeWarningTimer = 0;
  let floatingTexts = [];
  let isMuted = false;
  let audioCtx = null;

  function playSound(type) {
    if (isMuted) return;
    try {
      if (!audioCtx) {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (!AudioContext) return;
        audioCtx = new AudioContext();
      }
      if (audioCtx.state === "suspended") audioCtx.resume();

      const now = audioCtx.currentTime;
      const playTone = (freq, startOffset, dur, wave = "sine", vol = 0.08) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = wave;
        osc.frequency.setValueAtTime(freq, now + startOffset);
        gain.gain.setValueAtTime(vol, now + startOffset);
        gain.gain.exponentialRampToValueAtTime(0.001, now + startOffset + dur);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now + startOffset);
        osc.stop(now + startOffset + dur);
      };

      if (type === "rescue") {
        playTone(523.25, 0, 0.12, "sine", 0.09);
        playTone(783.99, 0.08, 0.18, "sine", 0.09);
      } else if (type === "select") {
        playTone(440, 0, 0.06, "triangle", 0.05);
      } else if (type === "hazard") {
        playTone(155, 0, 0.22, "sawtooth", 0.08);
      } else if (type === "win") {
        playTone(523.25, 0, 0.14, "sine", 0.09);
        playTone(659.25, 0.12, 0.14, "sine", 0.09);
        playTone(783.99, 0.24, 0.28, "sine", 0.1);
      } else if (type === "lose") {
        playTone(300, 0, 0.18, "sawtooth", 0.08);
        playTone(180, 0.16, 0.3, "sawtooth", 0.08);
      }
    } catch (_) {
      // Ignore audio errors if blocked by browser policy
    }
  }

  btnMute.addEventListener("click", () => {
    isMuted = !isMuted;
    btnMute.textContent = isMuted ? "🔇 Muted" : "🔊 Sound";
  });

  // Input Handling
  window.addEventListener("keydown", (e) => {
    keys[e.key.toLowerCase()] = true;
    if (e.key.toLowerCase() === "r" && gameState === "PLAYING") {
      loadLevel(currentLevelIndex);
    }
  });

  window.addEventListener("keyup", (e) => {
    keys[e.key.toLowerCase()] = false;
  });

  btnRestart.addEventListener("click", () => {
    if (gameState === "PLAYING") {
      loadLevel(currentLevelIndex);
    }
  });

  function startMission(levelIdx = 0) {
    score = 0;
    levelStartScore = 0;
    totalSavedAllLevels = 0;
    currentLevelIndex = levelIdx;
    mainMenu.classList.add("hidden");
    loadLevel(levelIdx);
  }

  function showMainMenu() {
    gameState = "START";
    overlay.classList.add("hidden");
    hud.classList.add("hidden");
    mainMenu.classList.remove("hidden");
  }

  btnStartGame.addEventListener("click", () => startMission(0));

  levelButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.getAttribute("data-start-level")) || 0;
      startMission(idx);
    });
  });

  btnPrimary.addEventListener("click", () => {
    if (gameState === "LEVEL_COMPLETE") {
      currentLevelIndex += 1;
      levelStartScore = score;
      loadLevel(currentLevelIndex);
    } else if (gameState === "WIN") {
      startMission(0);
    } else if (gameState === "LOSE") {
      loadLevel(currentLevelIndex);
    }
  });

  btnSecondary.addEventListener("click", () => {
    showMainMenu();
  });

  function loadLevel(index) {
    levelData = LEVELS[index];
    score = levelStartScore;
    levelData.exits.forEach((ex, i) => {
      ex.evacuatedCount = 0;
      ex.status = index === 1 && i === 1 ? "BLOCKED" : "AVAILABLE";
    });
    levelData.hazards.forEach((h) => {
      if (h.baseR === undefined) h.baseR = h.r;
      h.r = h.baseR;
      h.maxR = h.type === "fire" ? h.baseR * 2.1 : h.baseR * 1.65;
      h.growthRate = h.type === "fire" ? 2.4 : 3.2;
    });
    evacuatedIds = new Set();
    hazardEncounters = 0;
    routeWarningTimer = 0;
    floatingTexts = [];
    timeRemaining = levelData.timeLimit;
    player = {
      x: levelData.playerStart.x,
      y: levelData.playerStart.y,
      r: PLAYER_RADIUS,
      health: 100,
      invulnTimer: 0,
      following: [],
    };
    civilians = levelData.civilians.map((c, idx) => {
      const profile = CIVILIAN_ROLES[idx % CIVILIAN_ROLES.length];
      return {
        id: idx,
        x: c.x,
        y: c.y,
        r: CIVILIAN_RADIUS,
        role: profile.role,
        color: profile.color,
        state: "WAITING", // WAITING | FOLLOWING | ROUTED | SAVED
        selected: false,
        waypoints: [],
        stuckTimer: 0,
      };
    });

    gameState = "PLAYING";
    overlay.classList.add("hidden");
    hud.classList.remove("hidden");
    updateHUD();
  }

  function formatTime(seconds) {
    const s = Math.max(0, Math.ceil(seconds));
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }

  function updateHUD() {
    const savedCount = civilians.filter((c) => c.state === "SAVED").length;
    const remainingCount = civilians.length - savedCount;
    hudLevel.textContent = `LVL ${levelData.id} / ${LEVELS.length}`;
    hudRescued.textContent = `${savedCount} / ${civilians.length}`;
    hudRemaining.textContent = `${remainingCount}`;
    hudScore.textContent = score.toLocaleString();

    hudTimer.textContent = formatTime(timeRemaining);
    if (timeRemaining <= 12) {
      hudTimer.classList.add("danger");
    } else {
      hudTimer.classList.remove("danger");
    }

    const hp = Math.max(0, Math.round(player.health));
    hudHealthBar.style.width = `${hp}%`;
    if (hp > 55) {
      hudHealthBar.style.background = "linear-gradient(90deg, #22c55e, #4ade80)";
    } else if (hp > 25) {
      hudHealthBar.style.background = "linear-gradient(90deg, #f59e0b, #fbbf24)";
    } else {
      hudHealthBar.style.background = "linear-gradient(90deg, #ef4444, #f87171)";
    }
  }

  function showOverlay(mode, reasonText = "") {
    overlay.classList.remove("hidden");
    overlayStats.classList.add("hidden");
    btnSecondary.classList.remove("hidden");

    const savedCount = civilians ? civilians.filter((c) => c.state === "SAVED").length : 0;
    if (statHazards) statHazards.textContent = `${hazardEncounters}`;

    if (mode === "LEVEL_COMPLETE") {
      overlayTag.textContent = `SECTOR ${levelData.id} CLEARED`;
      overlayTitle.textContent = "EVACUATION COMPLETE";
      overlaySubtitle.textContent = `All ${civilians.length} civilians from ${levelData.name} have been evacuated safely.`;
      overlayStats.classList.remove("hidden");
      statScore.textContent = score.toLocaleString();
      statRescued.textContent = `${savedCount} / ${civilians.length}`;
      btnPrimary.textContent = "CONTINUE TO LEVEL 2 →";
    } else if (mode === "WIN") {
      overlayTag.textContent = "MISSION ACCOMPLISHED";
      overlayTitle.textContent = "ALL FLOORS EVACUATED";
      overlaySubtitle.textContent = "Outstanding work! Every sector has been cleared and all civilians are safe.";
      overlayStats.classList.remove("hidden");
      statScore.textContent = score.toLocaleString();
      statRescued.textContent = `${totalSavedAllLevels}`;
      btnPrimary.textContent = "PLAY AGAIN";
    } else if (mode === "LOSE") {
      overlayTag.textContent = "MISSION FAILED";
      overlayTitle.textContent = "EVACUATION FAILED";
      overlaySubtitle.textContent = reasonText || "You could not complete the evacuation in time.";
      overlayStats.classList.remove("hidden");
      statScore.textContent = score.toLocaleString();
      statRescued.textContent = `${totalSavedAllLevels + savedCount}`;
      btnPrimary.textContent = "RETRY MISSION";
    }
  }

  function evacuateCivilian(civ, exit) {
    if (!exit || exit.status !== "AVAILABLE") return false;
    if (civ.state === "SAVED" || evacuatedIds.has(civ.id)) return false;

    evacuatedIds.add(civ.id);
    civ.state = "SAVED";
    civ.selected = false;
    civ.waypoints = [];
    exit.evacuatedCount += 1;
    score += 200;
    playSound("rescue");
    floatingTexts.push({
      x: exit.x + exit.w / 2,
      y: exit.y + exit.h / 2 - 12,
      text: "+200 SAVED!",
      life: 1.1,
    });
    return true;
  }

  // Collision Helpers
  function circleRectCollide(cx, cy, cr, rect) {
    const closestX = Math.max(rect.x, Math.min(cx, rect.x + rect.w));
    const closestY = Math.max(rect.y, Math.min(cy, rect.y + rect.h));
    const dx = cx - closestX;
    const dy = cy - closestY;
    return dx * dx + dy * dy < cr * cr;
  }

  function isBlockedByEnvironment(cx, cy, cr) {
    for (const wall of levelData.walls) {
      if (circleRectCollide(cx, cy, cr, wall)) return true;
    }
    for (const exit of levelData.exits) {
      if (exit.status === "BLOCKED" && circleRectCollide(cx, cy, cr, exit)) {
        return true;
      }
    }
    return false;
  }

  function moveWithCollisions(entity, dx, dy) {
    entity.x += dx;
    if (isBlockedByEnvironment(entity.x, entity.y, entity.r)) {
      entity.x -= dx;
    }

    entity.y += dy;
    if (isBlockedByEnvironment(entity.x, entity.y, entity.r)) {
      entity.y -= dy;
    }
  }

  function update(dt) {
    animTime += dt;
    if (gameState !== "PLAYING") return;

    timeRemaining -= dt;
    if (timeRemaining <= 0) {
      timeRemaining = 0;
      gameState = "LOSE";
      updateHUD();
      showOverlay("LOSE", "Time ran out before all civilians could be evacuated.");
      return;
    }

    if (player.invulnTimer > 0) player.invulnTimer -= dt;
    if (shakeTimer > 0) shakeTimer -= dt;
    if (routeWarningTimer > 0) routeWarningTimer -= dt;

    // Update floating rescue texts
    for (let i = floatingTexts.length - 1; i >= 0; i--) {
      floatingTexts[i].y -= 28 * dt;
      floatingTexts[i].life -= dt;
      if (floatingTexts[i].life <= 0) floatingTexts.splice(i, 1);
    }

    // Expand hazards gradually across connected areas
    for (const h of levelData.hazards) {
      if (h.r < h.maxR) {
        h.r = Math.min(h.maxR, h.r + h.growthRate * dt);
      }
    }

    // Movement input
    let ix = 0;
    let iy = 0;
    if (keys["w"] || keys["arrowup"]) iy -= 1;
    if (keys["s"] || keys["arrowdown"]) iy += 1;
    if (keys["a"] || keys["arrowleft"]) ix -= 1;
    if (keys["d"] || keys["arrowright"]) ix += 1;

    if (ix !== 0 || iy !== 0) {
      const len = Math.hypot(ix, iy);
      ix /= len;
      iy /= len;
    }

    let speed = keys["shift"] ? SPRINT_SPEED : BASE_SPEED;

    // Check hazards
    for (const h of levelData.hazards) {
      const dist = Math.hypot(player.x - h.x, player.y - h.y);
      if (h.type === "smoke" && dist < h.r + player.r * 0.5) {
        speed *= SMOKE_SLOW_FACTOR;
      } else if (h.type === "fire" && dist < h.r + player.r * 0.65) {
        if (player.invulnTimer <= 0) {
          player.health -= 25;
          player.invulnTimer = 0.85;
          shakeTimer = 0.22;
          hazardEncounters += 1;
          score = Math.max(0, score - 25);
          playSound("hazard");
          if (player.health <= 0) {
            player.health = 0;
            gameState = "LOSE";
            updateHUD();
            showOverlay("LOSE", "Your responder suit integrity reached 0% from fire exposure.");
            return;
          }
        }
      }
    }

    moveWithCollisions(player, ix * speed * dt, iy * speed * dt);

    // Pick up civilians
    for (const civ of civilians) {
      if (civ.state === "WAITING") {
        const dist = Math.hypot(player.x - civ.x, player.y - civ.y);
        if (dist < player.r + civ.r + 10) {
          civ.state = "FOLLOWING";
          player.following.push(civ);
          score += 50;
        }
      }
    }

    // Update following chain with wall collision
    let leader = player;
    for (const civ of player.following) {
      const dx = leader.x - civ.x;
      const dy = leader.y - civ.y;
      const dist = Math.hypot(dx, dy);
      const targetSpacing = 32;
      if (dist > targetSpacing) {
        const moveDist = Math.min(dist - targetSpacing, speed * 1.05 * dt);
        moveWithCollisions(civ, (dx / dist) * moveDist, (dy / dist) * moveDist);
      }
      leader = civ;
    }

    // Update routed civilians (mouse-assigned evacuation paths) with stuck prevention
    const civSpeed = 185;
    for (const civ of civilians) {
      if (civ.state === "ROUTED" && civ.waypoints.length > 0) {
        const target = civ.waypoints[0];
        const dx = target.x - civ.x;
        const dy = target.y - civ.y;
        const dist = Math.hypot(dx, dy);

        if (dist < 10) {
          civ.waypoints.shift();
          civ.stuckTimer = 0;
          if (civ.waypoints.length === 0) {
            civ.state = "WAITING";
          }
        } else {
          let currentCivSpeed = civSpeed;
          let hitFire = false;
          for (const h of levelData.hazards) {
            const hDist = Math.hypot(civ.x - h.x, civ.y - h.y);
            if (h.type === "smoke" && hDist < h.r + civ.r * 0.5) {
              currentCivSpeed *= SMOKE_SLOW_FACTOR;
            } else if (h.type === "fire" && hDist < h.r + civ.r * 0.7) {
              hitFire = true;
              hazardEncounters += 1;
          score = Math.max(0, score - 25);
          playSound("hazard");
              routeWarningTimer = 3.0;
              // Push civilian safely away from fire and halt unsafe route
              const nx = (civ.x - h.x) / (hDist || 1);
              const ny = (civ.y - h.y) / (hDist || 1);
              moveWithCollisions(civ, nx * 12, ny * 12);
              civ.waypoints = [];
              civ.state = "WAITING";
              break;
            }
          }
          if (hitFire) continue;

          const prevX = civ.x;
          const prevY = civ.y;
          const step = Math.min(dist, currentCivSpeed * dt);
          moveWithCollisions(civ, (dx / dist) * step, (dy / dist) * step);

          const moved = Math.hypot(civ.x - prevX, civ.y - prevY);
          if (moved < step * 0.15) {
            civ.stuckTimer += dt;
            if (civ.stuckTimer > 0.75) {
              civ.waypoints.shift();
              civ.stuckTimer = 0;
              if (civ.waypoints.length === 0) {
                civ.state = "WAITING";
              }
            }
          } else {
            civ.stuckTimer = 0;
          }
        }

        // Check if routed civilian reached an EXIT
        for (const exit of levelData.exits) {
          if (circleRectCollide(civ.x, civ.y, civ.r + 4, exit)) {
            civ.state = "SAVED";
            civ.selected = false;
            civ.waypoints = [];
            score += 200;
            break;
          }
        }
      }
    }

    // Gentle separation between active civilians so they don't overlap
    for (let i = 0; i < civilians.length; i++) {
      const a = civilians[i];
      if (a.state === "SAVED") continue;
      for (let j = i + 1; j < civilians.length; j++) {
        const b = civilians[j];
        if (b.state === "SAVED") continue;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dist = Math.hypot(dx, dy);
        const minDist = a.r + b.r + 2;
        if (dist > 0 && dist < minDist) {
          const push = (minDist - dist) * 0.5;
          const nx = dx / dist;
          const ny = dy / dist;
          moveWithCollisions(a, -nx * push, -ny * push);
          moveWithCollisions(b, nx * push, ny * push);
        }
      }
    }

    // Check EXIT zones for banking escorted civilians
    for (const exit of levelData.exits) {
      if (exit.status === "AVAILABLE" && circleRectCollide(player.x, player.y, player.r + 4, exit)) {
        if (player.following.length > 0) {
          for (const civ of player.following) {
            evacuateCivilian(civ, exit);
          }
          player.following = [];
        }
      }
    }

    // Check Level Complete
    const allSaved = civilians.every((c) => c.state === "SAVED");
    if (allSaved) {
      levelData.exits.forEach((ex) => {
        if (ex.status === "AVAILABLE") ex.status = "COMPLETED";
      });
      const timeBonus = Math.round(timeRemaining * 15);
      score += timeBonus;
      totalSavedAllLevels += civilians.length;

      if (currentLevelIndex < LEVELS.length - 1) {
        gameState = "LEVEL_COMPLETE";
        playSound("win");
        updateHUD();
        showOverlay("LEVEL_COMPLETE");
      } else {
        gameState = "WIN";
        playSound("win");
        updateHUD();
        showOverlay("WIN");
      }
      return;
    }

    updateHUD();
  }

  function drawGrid() {
    ctx.strokeStyle = "rgba(148, 163, 184, 0.06)";
    ctx.lineWidth = 1;
    const step = 40;
    for (let x = 0; x <= WIDTH; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, HEIGHT);
      ctx.stroke();
    }
    for (let y = 0; y <= HEIGHT; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(WIDTH, y);
      ctx.stroke();
    }
  }

  function render() {
    ctx.save();

    if (shakeTimer > 0) {
      const mag = 6;
      ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
    }

    // Floor background
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    drawGrid();

    if (!levelData) {
      // Mouse drag selection box
    if (isDragging) {
      const rx = Math.min(dragStart.x, dragCurrent.x);
      const ry = Math.min(dragStart.y, dragCurrent.y);
      const rw = Math.abs(dragCurrent.x - dragStart.x);
      const rh = Math.abs(dragCurrent.y - dragStart.y);
      ctx.fillStyle = "rgba(56, 189, 248, 0.14)";
      ctx.fillRect(rx, ry, rw, rh);
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(rx, ry, rw, rh);
    }

    // Floating rescue popups
    for (const ft of floatingTexts) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, ft.life);
      ctx.fillStyle = "#4ade80";
      ctx.font = "bold 14px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    }

    // Subtle emergency beacon vignette
    if (gameState === "PLAYING") {
      const alarmAlpha =
        (timeRemaining <= 12 ? 0.16 : 0.06) * (0.5 + 0.5 * Math.sin(animTime * 5));
      ctx.fillStyle = `rgba(239, 68, 68, ${alarmAlpha})`;
      ctx.fillRect(0, 0, WIDTH, 14);
      ctx.fillRect(0, HEIGHT - 14, WIDTH, 14);
    }

    // Dynamic Route Warning Banner
    if (routeWarningTimer > 0 && gameState === "PLAYING") {
      ctx.save();
      ctx.fillStyle = "rgba(127, 29, 29, 0.9)";
      ctx.strokeStyle = "#ef4444";
      ctx.lineWidth = 2;
      const boxW = 680;
      const boxH = 32;
      const boxX = (WIDTH - boxW) / 2;
      const boxY = 66;
      ctx.fillRect(boxX, boxY, boxW, boxH);
      ctx.strokeRect(boxX, boxY, boxW, boxH);

      ctx.fillStyle = "#fecaca";
      ctx.font = "bold 12px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(
        "WARNING: Route unsafe due to spreading fire! Select civilians & Right-click an open corridor.",
        WIDTH / 2,
        boxY + boxH / 2
      );
      ctx.restore();
    }

    // Level 1 Structured Tutorial Prompt
    if (levelData.id === 1 && gameState === "PLAYING") {
      const savedCount = civilians.filter((c) => c.state === "SAVED").length;
      const anySelectedOrFollowing = civilians.some(
        (c) => c.selected || c.state === "FOLLOWING" || c.state === "ROUTED"
      );

      let tipText =
        "TUTORIAL: Left-click or drag to select civilians, then Right-click the green EXIT (or walk near them with WASD to escort).";
      if (savedCount > 0) {
        tipText = `GREAT! ${savedCount}/${civilians.length} evacuated. Clear all remaining civilians before time runs out!`;
      } else if (anySelectedOrFollowing) {
        tipText =
          "TUTORIAL: Guide civilians through open doorways to the green EXIT. Watch out for spreading fire!";
      }

      ctx.save();
      ctx.fillStyle = "rgba(7, 11, 18, 0.85)";
      ctx.strokeStyle = "rgba(56, 189, 248, 0.5)";
      ctx.lineWidth = 1.5;
      const boxW = 920;
      const boxH = 34;
      const boxX = (WIDTH - boxW) / 2;
      const boxY = HEIGHT - 52;
      ctx.fillRect(boxX, boxY, boxW, boxH);
      ctx.strokeRect(boxX, boxY, boxW, boxH);

      ctx.fillStyle = "#e0f2fe";
      ctx.font = "bold 13px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(tipText, WIDTH / 2, boxY + boxH / 2);
      ctx.restore();
    }

    ctx.restore();
      return;
    }

    // Rooms & Corridors
    if (levelData.rooms) {
      for (const room of levelData.rooms) {
        ctx.fillStyle = room.color;
        ctx.fillRect(room.x, room.y, room.w, room.h);
        ctx.strokeStyle = "rgba(148, 163, 184, 0.12)";
        ctx.lineWidth = 1;
        ctx.strokeRect(room.x, room.y, room.w, room.h);

        ctx.fillStyle = "rgba(148, 163, 184, 0.28)";
        ctx.font = "bold 11px Segoe UI, sans-serif";
        ctx.textAlign = "left";
        ctx.textBaseline = "top";
        ctx.fillText(room.label, room.x + 10, room.y + 8);
      }
    }

    // Doors / Open Pathways
    if (levelData.doors) {
      for (const door of levelData.doors) {
        ctx.fillStyle = "rgba(56, 189, 248, 0.08)";
        ctx.fillRect(door.x, door.y, door.w, door.h);

        ctx.strokeStyle = "rgba(56, 189, 248, 0.45)";
        ctx.setLineDash([5, 5]);
        ctx.lineWidth = 1.5;
        ctx.strokeRect(door.x + 2, door.y + 2, door.w - 4, door.h - 4);
        ctx.setLineDash([]);
      }
    }

    // Exits (AVAILABLE | BLOCKED | COMPLETED)
    for (const exit of levelData.exits) {
      const cx = exit.x + exit.w / 2;
      const cy = exit.y + exit.h / 2;

      if (exit.status === "BLOCKED") {
        ctx.fillStyle = "rgba(239, 68, 68, 0.2)";
        ctx.fillRect(exit.x, exit.y, exit.w, exit.h);
        ctx.strokeStyle = "#ef4444";
        ctx.lineWidth = 3;
        ctx.strokeRect(exit.x, exit.y, exit.w, exit.h);

        ctx.fillStyle = "#fca5a5";
        ctx.font = "bold 12px Segoe UI, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("EXIT", cx, cy - 8);
        ctx.font = "bold 10px Segoe UI, sans-serif";
        ctx.fillText("BLOCKED", cx, cy + 10);
      } else if (exit.status === "COMPLETED") {
        ctx.fillStyle = "rgba(56, 189, 248, 0.24)";
        ctx.fillRect(exit.x, exit.y, exit.w, exit.h);
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 3;
        ctx.strokeRect(exit.x, exit.y, exit.w, exit.h);

        ctx.fillStyle = "#bae6fd";
        ctx.font = "bold 12px Segoe UI, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("EXIT", cx, cy - 8);
        ctx.font = "bold 10px Segoe UI, sans-serif";
        ctx.fillText("CLEARED", cx, cy + 10);
      } else {
        const pulse = 0.25 + 0.1 * Math.sin(animTime * 4);
        ctx.fillStyle = `rgba(34, 197, 94, ${pulse})`;
        ctx.fillRect(exit.x, exit.y, exit.w, exit.h);
        ctx.strokeStyle = "#22c55e";
        ctx.lineWidth = 3;
        ctx.strokeRect(exit.x, exit.y, exit.w, exit.h);

        ctx.fillStyle = "#86efac";
        ctx.font = "bold 13px Segoe UI, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("EXIT", cx, cy - 9);
        ctx.font = "bold 10px Segoe UI, sans-serif";
        ctx.fillText(`OPEN (${exit.evacuatedCount})`, cx, cy + 9);
      }
    }

    // Smoke hazards
    for (const h of levelData.hazards) {
      if (h.type === "smoke") {
        const grad = ctx.createRadialGradient(h.x, h.y, 10, h.x, h.y, h.r);
        grad.addColorStop(0, "rgba(100, 116, 139, 0.55)");
        grad.addColorStop(1, "rgba(100, 116, 139, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(h.x, h.y, h.r, 0, Math.PI * 2);
        ctx.fill();

        // Smoke progression ring
        ctx.beginPath();
        ctx.arc(h.x, h.y, h.r, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(148, 163, 184, 0.35)";
        ctx.setLineDash([4, 6]);
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }

    // Fire hazards
    for (const h of levelData.hazards) {
      if (h.type === "fire") {
        const flicker = Math.sin(animTime * 12 + h.x) * 4;
        const grad = ctx.createRadialGradient(h.x, h.y, 4, h.x, h.y, h.r + flicker);
        grad.addColorStop(0, "#fef08a");
        grad.addColorStop(0.45, "#f97316");
        grad.addColorStop(1, "rgba(239, 68, 68, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(h.x, h.y, h.r + flicker, 0, Math.PI * 2);
        ctx.fill();

        // Danger perimeter ring showing hazard progression
        ctx.beginPath();
        ctx.arc(h.x, h.y, h.r, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(239, 68, 68, 0.55)";
        ctx.setLineDash([4, 4]);
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }

    // Walls
    ctx.fillStyle = "#1e293b";
    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 2;
    for (const wall of levelData.walls) {
      ctx.fillRect(wall.x, wall.y, wall.w, wall.h);
      ctx.strokeRect(wall.x, wall.y, wall.w, wall.h);
    }

    // Civilians
    for (const civ of civilians) {
      if (civ.state === "SAVED") continue;

      // Assigned evacuation route & destination markers
      if (civ.waypoints && civ.waypoints.length > 0) {
        ctx.save();
        ctx.strokeStyle = civ.selected ? "#38bdf8" : "rgba(56, 189, 248, 0.45)";
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 5]);
        ctx.beginPath();
        ctx.moveTo(civ.x, civ.y);
        for (const wp of civ.waypoints) {
          ctx.lineTo(wp.x, wp.y);
        }
        ctx.stroke();
        ctx.setLineDash([]);

        for (let i = 0; i < civ.waypoints.length; i++) {
          const wp = civ.waypoints[i];
          ctx.beginPath();
          ctx.arc(wp.x, wp.y, i === civ.waypoints.length - 1 ? 7 : 4, 0, Math.PI * 2);
          ctx.fillStyle = i === civ.waypoints.length - 1 ? "#22c55e" : "#38bdf8";
          ctx.fill();
        }
        // Mouse drag selection box
    if (isDragging) {
      const rx = Math.min(dragStart.x, dragCurrent.x);
      const ry = Math.min(dragStart.y, dragCurrent.y);
      const rw = Math.abs(dragCurrent.x - dragStart.x);
      const rh = Math.abs(dragCurrent.y - dragStart.y);
      ctx.fillStyle = "rgba(56, 189, 248, 0.14)";
      ctx.fillRect(rx, ry, rw, rh);
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(rx, ry, rw, rh);
    }

    // Floating rescue popups
    for (const ft of floatingTexts) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, ft.life);
      ctx.fillStyle = "#4ade80";
      ctx.font = "bold 14px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    }

    // Subtle emergency beacon vignette
    if (gameState === "PLAYING") {
      const alarmAlpha =
        (timeRemaining <= 12 ? 0.16 : 0.06) * (0.5 + 0.5 * Math.sin(animTime * 5));
      ctx.fillStyle = `rgba(239, 68, 68, ${alarmAlpha})`;
      ctx.fillRect(0, 0, WIDTH, 14);
      ctx.fillRect(0, HEIGHT - 14, WIDTH, 14);
    }

    // Dynamic Route Warning Banner
    if (routeWarningTimer > 0 && gameState === "PLAYING") {
      ctx.save();
      ctx.fillStyle = "rgba(127, 29, 29, 0.9)";
      ctx.strokeStyle = "#ef4444";
      ctx.lineWidth = 2;
      const boxW = 680;
      const boxH = 32;
      const boxX = (WIDTH - boxW) / 2;
      const boxY = 66;
      ctx.fillRect(boxX, boxY, boxW, boxH);
      ctx.strokeRect(boxX, boxY, boxW, boxH);

      ctx.fillStyle = "#fecaca";
      ctx.font = "bold 12px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(
        "WARNING: Route unsafe due to spreading fire! Select civilians & Right-click an open corridor.",
        WIDTH / 2,
        boxY + boxH / 2
      );
      ctx.restore();
    }

    // Level 1 Structured Tutorial Prompt
    if (levelData.id === 1 && gameState === "PLAYING") {
      const savedCount = civilians.filter((c) => c.state === "SAVED").length;
      const anySelectedOrFollowing = civilians.some(
        (c) => c.selected || c.state === "FOLLOWING" || c.state === "ROUTED"
      );

      let tipText =
        "TUTORIAL: Left-click or drag to select civilians, then Right-click the green EXIT (or walk near them with WASD to escort).";
      if (savedCount > 0) {
        tipText = `GREAT! ${savedCount}/${civilians.length} evacuated. Clear all remaining civilians before time runs out!`;
      } else if (anySelectedOrFollowing) {
        tipText =
          "TUTORIAL: Guide civilians through open doorways to the green EXIT. Watch out for spreading fire!";
      }

      ctx.save();
      ctx.fillStyle = "rgba(7, 11, 18, 0.85)";
      ctx.strokeStyle = "rgba(56, 189, 248, 0.5)";
      ctx.lineWidth = 1.5;
      const boxW = 920;
      const boxH = 34;
      const boxX = (WIDTH - boxW) / 2;
      const boxY = HEIGHT - 52;
      ctx.fillRect(boxX, boxY, boxW, boxH);
      ctx.strokeRect(boxX, boxY, boxW, boxH);

      ctx.fillStyle = "#e0f2fe";
      ctx.font = "bold 13px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(tipText, WIDTH / 2, boxY + boxH / 2);
      ctx.restore();
    }

    ctx.restore();
      }

      // Selection highlight ring
      if (civ.selected) {
        ctx.beginPath();
        ctx.arc(civ.x, civ.y, civ.r + 6, 0, Math.PI * 2);
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 2.5;
        ctx.stroke();
      }

      // Subtle shadow
      ctx.beginPath();
      ctx.arc(civ.x + 2, civ.y + 3, civ.r, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
      ctx.fill();

      // Waiting pulse ring
      if (civ.state === "WAITING") {
        const ringR = civ.r + 5 + Math.sin(animTime * 6 + civ.id) * 3;
        ctx.beginPath();
        ctx.arc(civ.x, civ.y, ringR, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(250, 204, 21, 0.45)";
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      // Shoulders / body
      ctx.beginPath();
      ctx.arc(civ.x, civ.y, civ.r, 0, Math.PI * 2);
      ctx.fillStyle = civ.color;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = civ.state === "FOLLOWING" ? "#38bdf8" : "#0f172a";
      ctx.stroke();

      // Head
      ctx.beginPath();
      ctx.arc(civ.x, civ.y, civ.r * 0.5, 0, Math.PI * 2);
      ctx.fillStyle = "#fde68a";
      ctx.fill();

      // Status / Role label
      ctx.font = "bold 10px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      if (civ.state === "WAITING") {
        ctx.fillStyle = "#fef08a";
        ctx.fillText(`HELP! (${civ.role})`, civ.x, civ.y - 20);
      } else if (civ.state === "FOLLOWING") {
        ctx.fillStyle = "#7dd3fc";
        ctx.fillText("ESCORT", civ.x, civ.y - 18);
      }
    }

    // Player (Emergency Responder)
    if (player) {
      const blink = player.invulnTimer > 0 && Math.floor(animTime * 16) % 2 === 0;
      if (!blink) {
        ctx.beginPath();
        ctx.arc(player.x, player.y, player.r, 0, Math.PI * 2);
        ctx.fillStyle = "#f97316";
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = "#fff";
        ctx.stroke();

        // Responder visor
        ctx.beginPath();
        ctx.arc(player.x, player.y - 3, 6, 0, Math.PI * 2);
        ctx.fillStyle = "#38bdf8";
        ctx.fill();
      }
    }

    // Mouse drag selection box
    if (isDragging) {
      const rx = Math.min(dragStart.x, dragCurrent.x);
      const ry = Math.min(dragStart.y, dragCurrent.y);
      const rw = Math.abs(dragCurrent.x - dragStart.x);
      const rh = Math.abs(dragCurrent.y - dragStart.y);
      ctx.fillStyle = "rgba(56, 189, 248, 0.14)";
      ctx.fillRect(rx, ry, rw, rh);
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(rx, ry, rw, rh);
    }

    // Floating rescue popups
    for (const ft of floatingTexts) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, ft.life);
      ctx.fillStyle = "#4ade80";
      ctx.font = "bold 14px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    }

    // Subtle emergency beacon vignette
    if (gameState === "PLAYING") {
      const alarmAlpha =
        (timeRemaining <= 12 ? 0.16 : 0.06) * (0.5 + 0.5 * Math.sin(animTime * 5));
      ctx.fillStyle = `rgba(239, 68, 68, ${alarmAlpha})`;
      ctx.fillRect(0, 0, WIDTH, 14);
      ctx.fillRect(0, HEIGHT - 14, WIDTH, 14);
    }

    // Dynamic Route Warning Banner
    if (routeWarningTimer > 0 && gameState === "PLAYING") {
      ctx.save();
      ctx.fillStyle = "rgba(127, 29, 29, 0.9)";
      ctx.strokeStyle = "#ef4444";
      ctx.lineWidth = 2;
      const boxW = 680;
      const boxH = 32;
      const boxX = (WIDTH - boxW) / 2;
      const boxY = 66;
      ctx.fillRect(boxX, boxY, boxW, boxH);
      ctx.strokeRect(boxX, boxY, boxW, boxH);

      ctx.fillStyle = "#fecaca";
      ctx.font = "bold 12px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(
        "WARNING: Route unsafe due to spreading fire! Select civilians & Right-click an open corridor.",
        WIDTH / 2,
        boxY + boxH / 2
      );
      ctx.restore();
    }

    // Level 1 Structured Tutorial Prompt
    if (levelData.id === 1 && gameState === "PLAYING") {
      const savedCount = civilians.filter((c) => c.state === "SAVED").length;
      const anySelectedOrFollowing = civilians.some(
        (c) => c.selected || c.state === "FOLLOWING" || c.state === "ROUTED"
      );

      let tipText =
        "TUTORIAL: Left-click or drag to select civilians, then Right-click the green EXIT (or walk near them with WASD to escort).";
      if (savedCount > 0) {
        tipText = `GREAT! ${savedCount}/${civilians.length} evacuated. Clear all remaining civilians before time runs out!`;
      } else if (anySelectedOrFollowing) {
        tipText =
          "TUTORIAL: Guide civilians through open doorways to the green EXIT. Watch out for spreading fire!";
      }

      ctx.save();
      ctx.fillStyle = "rgba(7, 11, 18, 0.85)";
      ctx.strokeStyle = "rgba(56, 189, 248, 0.5)";
      ctx.lineWidth = 1.5;
      const boxW = 920;
      const boxH = 34;
      const boxX = (WIDTH - boxW) / 2;
      const boxY = HEIGHT - 52;
      ctx.fillRect(boxX, boxY, boxW, boxH);
      ctx.strokeRect(boxX, boxY, boxW, boxH);

      ctx.fillStyle = "#e0f2fe";
      ctx.font = "bold 13px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(tipText, WIDTH / 2, boxY + boxH / 2);
      ctx.restore();
    }

    ctx.restore();
  }

  function loop(timestamp) {
    if (!lastTimestamp) lastTimestamp = timestamp;
    const dt = Math.min(0.05, (timestamp - lastTimestamp) / 1000);
    lastTimestamp = timestamp;

    update(dt);
    render();
    requestAnimationFrame(loop);
  }

  requestAnimationFrame(loop);
})();
