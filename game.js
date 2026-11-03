const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const W = canvas.width, H = canvas.height;
const BS = 20;               // ukuran satu blok gedung
const GROUND = H - 40;       // posisi tanah
const COLS = W / BS;
const COLORS = ["#e94f64", "#4fb0e9", "#7be94f", "#e9c84f", "#b04fe9", "#4fe9c8"];

const ui = {
  score: document.getElementById("score"),
  level: document.getElementById("level"),
  best: document.getElementById("best"),
};

let best = Number(localStorageGet("cityBomberBest")) || 0;
let state, buildings, plane, bomb, particles, score, level;

function localStorageGet(k) { try { return localStorage.getItem(k); } catch { return null; } }
function localStorageSet(k, v) { try { localStorage.setItem(k, v); } catch {} }

function newGame() {
  score = 0;
  level = 1;
  startLevel();
}

function startLevel() {
  const maxH = Math.min(8 + level * 2, 18);
  buildings = [];
  for (let c = 0; c < COLS; c++) {
    const inCity = c >= 3 && c < COLS - 3;
    buildings.push({
      h: inCity ? 3 + Math.floor(Math.random() * (maxH - 3)) : 0,
      color: COLORS[c % COLORS.length],
    });
  }
  plane = { x: -40, y: 30, speed: 3 + level * 0.5 };
  bomb = null;
  particles = [];
  state = "play";
}

function dropBomb() {
  if (state !== "play") { state === "over" ? newGame() : (level++, startLevel()); return; }
  if (bomb) return; // satu bom di udara sekaligus
  bomb = { x: plane.x + 20, y: plane.y + 16 };
}

function explode(x, y, color) {
  for (let i = 0; i < 18; i++) {
    particles.push({
      x, y,
      vx: (Math.random() - 0.5) * 6,
      vy: -Math.random() * 5,
      life: 30 + Math.random() * 20,
      color: Math.random() < 0.5 ? "#ffcc4d" : color,
    });
  }
}

function update() {
  if (state !== "play") return;

  // Pesawat: terbang ke kanan, turun satu baris tiap putaran
  plane.x += plane.speed;
  if (plane.x > W) { plane.x = -40; plane.y += BS; }

  // Tabrakan pesawat dengan gedung
  const noseCol = Math.floor((plane.x + 40) / BS);
  const b = buildings[noseCol];
  if (b && b.h > 0 && plane.y + 16 > GROUND - b.h * BS) {
    explode(plane.x + 20, plane.y + 8, "#ffffff");
    state = "over";
    if (score > best) { best = score; localStorageSet("cityBomberBest", best); }
  }

  // Menang: semua gedung rata, pesawat mendarat
  if (buildings.every(b => b.h === 0) || plane.y + 16 >= GROUND) {
    score += 100 * level;
    state = "win";
  }

  // Bom jatuh
  if (bomb) {
    bomb.y += 6;
    const t = buildings[Math.floor(bomb.x / BS)];
    if (t && t.h > 0 && bomb.y >= GROUND - t.h * BS) {
      const dmg = Math.min(t.h, 3 + Math.floor(Math.random() * 3));
      t.h -= dmg;
      score += dmg * 10;
      explode(bomb.x, bomb.y, t.color);
      bomb = null;
    } else if (bomb.y >= GROUND) {
      bomb = null;
    }
  }

  for (const p of particles) { p.x += p.vx; p.y += p.vy; p.vy += 0.2; p.life--; }
  particles = particles.filter(p => p.life > 0);
}

function draw() {
  // Langit & tanah
  ctx.fillStyle = "#1b2047";
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "#3a3f2a";
  ctx.fillRect(0, GROUND, W, H - GROUND);

  // Gedung
  buildings.forEach((b, c) => {
    for (let r = 0; r < b.h; r++) {
      const x = c * BS, y = GROUND - (r + 1) * BS;
      ctx.fillStyle = b.color;
      ctx.fillRect(x, y, BS - 1, BS - 1);
      ctx.fillStyle = "#fff6b0";
      ctx.fillRect(x + 4, y + 5, 4, 5);
      ctx.fillRect(x + 12, y + 5, 4, 5);
    }
  });

  // Pesawat
  if (state !== "over") {
    ctx.fillStyle = "#e8e8f0";
    ctx.fillRect(plane.x, plane.y + 6, 36, 8);       // badan
    ctx.fillRect(plane.x, plane.y, 6, 8);             // ekor
    ctx.fillRect(plane.x + 14, plane.y + 2, 10, 16);  // sayap
    ctx.fillStyle = "#4fb0e9";
    ctx.fillRect(plane.x + 28, plane.y + 7, 6, 4);    // kokpit
  }

  // Bom
  if (bomb) {
    ctx.fillStyle = "#ff6b3d";
    ctx.beginPath();
    ctx.arc(bomb.x, bomb.y, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  for (const p of particles) {
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x, p.y, 3, 3);
  }

  if (state !== "play") {
    ctx.fillStyle = "rgba(0,0,0,0.6)";
    ctx.fillRect(0, H / 2 - 50, W, 100);
    ctx.fillStyle = "#ffcc4d";
    ctx.textAlign = "center";
    ctx.font = "bold 32px Courier New";
    ctx.fillText(state === "win" ? "MENDARAT! LEVEL SELESAI" : "PESAWAT JATUH!", W / 2, H / 2);
    ctx.font = "16px Courier New";
    ctx.fillText(state === "win" ? "Spasi / klik untuk level berikutnya" : "Spasi / klik untuk main lagi", W / 2, H / 2 + 30);
  }

  ui.score.textContent = score;
  ui.level.textContent = level;
  ui.best.textContent = best;
}

function loop() {
  update();
  draw();
  requestAnimationFrame(loop);
}

document.addEventListener("keydown", e => {
  if (e.code === "Space") { e.preventDefault(); dropBomb(); }
});
canvas.addEventListener("pointerdown", dropBomb);

newGame();
loop();
