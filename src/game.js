// Main Game Controller for Ultimate Sheep Raccoon (HTML5 2D)
window.USRGame = (function () {
  const W = 1280;
  const H = 720;
  const GRID = 40;
  const TARGET_SCORE = 400;

  let canvas, ctx;
  let state = 'title'; // 'title' | 'lobby' | 'party_box' | 'build_place' | 'countdown' | 'race' | 'scoreboard' | 'coins_result'
  let mode = 'party'; // 'party' | 'coins'
  let theme = 'alpine';
  let p1Char = 'sheep';
  let p2Enabled = false;
  let p2Char = 'raccoon';

  let time = 0;
  let round = 1;
  let course = null;
  let racers = [];
  let persistentScores = {};

  // Build state
  let boxChoices = [];
  let selectedPiece = null;
  let mouseX = 640, mouseY = 360;
  let countdownTimer = 0;
  let raceTimer = 0;
  let raceFinishedOrder = [];

  // Visual FX
  let popups = [];
  let particles = [];
  let clickZones = [];

  // Input state
  const keys = {};
  const justPressed = {};

  function init(canvasEl) {
    canvas = canvasEl;
    ctx = canvas.getContext('2d');
    // Phaser drives the game loop.
  }

  function setKey(code, down) {
    if (down && !keys[code]) justPressed[code] = true;
    keys[code] = down;
  }

  function setMouse(x, y) {
    mouseX = x;
    mouseY = y;
  }

  function rotateSelected(deltaDeg = 15) {
    if (state === 'build_place' && selectedPiece) {
      selectedPiece.rot = ((selectedPiece.rot || 0) + deltaDeg + 360) % 360;
      window.USRAudio.sfx.rotate();
    }
  }

  function handleClick(x, y) {
    window.USRAudio.ensure();
    window.USRAudio.startBgm();

    for (const z of clickZones) {
      if (x >= z.x && x <= z.x + z.w && y >= z.y && y <= z.y + z.h) {
        z.onClick();
        return;
      }
    }

    if (state === 'build_place' && selectedPiece) {
      const gx = Math.round(x / 20) * 20;
      const gy = Math.round(y / 20) * 20;
      // Avoid overlapping start or finish directly
      if (Math.hypot(gx - course.start.x, gy - course.start.y) < 75 || Math.hypot(gx - course.finish.x, gy - course.finish.y) < 85) {
        addPopup(gx, gy - 20, '不可壓在起點/終點上！', '#ff7068');
        return;
      }
      course.pieces.push({
        ...selectedPiece,
        x: gx,
        y: gy,
        ownerId: 'p1',
        phase: Math.random() * 3
      });
      window.USRAudio.sfx.place();
      spawnDust(gx, gy, '#fff8e0', 10);
      selectedPiece = null;
      aiPlacePieces();
      startCountdown();
    }
  }

  function addPopup(x, y, text, color = '#ffdc4c') {
    popups.push({ x, y, text, color, life: 1.25 });
  }

  function spawnDust(x, y, color, count = 12) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 60 + Math.random() * 190;
      particles.push({
        x, y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 60,
        r: 4 + Math.random() * 6,
        color,
        life: 0.65 + Math.random() * 0.35
      });
    }
  }

  // =========================================================
  // FLOW TRANSITIONS
  // =========================================================
  function startPartyMode() {
    mode = 'party';
    round = 1;
    persistentScores = { p1: 0, p2: 0, ai1: 0, ai2: 0, ai3: 0 };
    course = window.USRLevels.createPartyBaseCourse(theme);
    openPartyBox();
  }

  function startCoinsMode() {
    mode = 'coins';
    round = 1;
    course = window.USRLevels.createFindCoinsCourse(theme);
    startCountdown();
  }

  function openLobby() {
    state = 'lobby';
  }

  function openPartyBox() {
    state = 'party_box';
    boxChoices = window.USRLevels.rollPartyBox(5);
    selectedPiece = null;
    window.USRAudio.sfx.partyBox();
  }

  function aiPlacePieces() {
    const aiPool = ['wood_plank', 'wood_curve', 'red_truss', 'sawblade', 'spike_bar', 'pendulum', 'bounce_pad', 'coin'];
    const botCount = p2Enabled ? 2 : 3;
    for (let i = 0; i < botCount; i++) {
      const tp = aiPool[Math.floor(Math.random() * aiPool.length)];
      const def = window.USRLevels.getPieceDef(tp);
      const px = 260 + Math.random() * 760;
      const py = 230 + Math.random() * 320;
      const rot = (tp === 'wood_plank' || tp === 'spike_bar') ? (Math.random() < 0.5 ? 0 : (Math.random() - 0.5) * 24) : 0;
      course.pieces.push({
        ...def,
        x: Math.round(px / 20) * 20,
        y: Math.round(py / 20) * 20,
        rot,
        ownerId: 'ai' + (i + 1),
        phase: Math.random() * 3
      });
    }
  }

  function startCountdown() {
    // Reset collectibles for new round
    course.pieces.forEach((p) => { p.collected = false; });
    raceFinishedOrder = [];
    raceTimer = 0;
    countdownTimer = 2.1;

    const allChars = ['sheep', 'raccoon', 'horse', 'chicken'];
    const others = allChars.filter((c) => c !== p1Char && (!p2Enabled || c !== p2Char));

    racers = [
      window.USRPhysics.createRacer({
        id: 'p1', charId: p1Char, label: '1P', isPlayer: true, playerIdx: 1,
        x: course.start.x - 18, y: course.start.y
      })
    ];
    if (p2Enabled && mode === 'party') {
      racers.push(window.USRPhysics.createRacer({
        id: 'p2', charId: p2Char, label: '2P', isPlayer: true, playerIdx: 2,
        x: course.start.x + 12, y: course.start.y
      }));
    }
    if (mode === 'party') {
      const botChars = p2Enabled ? others.slice(0, 2) : others.slice(0, 3);
      botChars.forEach((ch, idx) => {
        racers.push(window.USRPhysics.createRacer({
          id: 'ai' + (idx + 1),
          charId: ch,
          label: 'AI-' + (idx + 1),
          isPlayer: false,
          x: course.start.x - 28 + idx * 18,
          y: course.start.y
        }));
      });
    }
    racers.forEach((r) => {
      r.score = persistentScores[r.id] || 0;
      r.trapKills = 0;
    });

    state = 'countdown';
    window.USRAudio.sfx.countdown(false);
  }

  function finishRound() {
    if (mode === 'coins') {
      state = 'coins_result';
      window.USRAudio.sfx.finish();
      return;
    }

    // Score calculation (including "Too Easy" check when everyone finishes!)
    const finishers = racers.filter((r) => r.finished);
    const tooEasy = finishers.length === racers.length && racers.length > 1;

    racers.forEach((r) => {
      let pts = 0;
      if (r.finished && !tooEasy) {
        pts += 100;
        if (raceFinishedOrder[0] === r.id) pts += 40;
      }
      pts += r.coins * 20;
      pts += r.tricks * 35;
      pts += (r.trapKills || 0) * 25;
      r.roundScore = pts;
      r.tooEasy = tooEasy;
      persistentScores[r.id] = (persistentScores[r.id] || 0) + pts;
      r.score = persistentScores[r.id];
    });

    state = 'scoreboard';
    window.USRAudio.sfx.finish();
  }

  // =========================================================
  // UPDATE LOOP
  // =========================================================
  let lastTs = 0;
  function loop(ts) {
    const dt = Math.min(0.033, (ts - (lastTs || ts)) / 1000);
    lastTs = ts;
    time += dt;

    update(dt);
    render();

    Object.keys(justPressed).forEach((k) => delete justPressed[k]);
    // Phaser drives the game loop.
  }

  function update(dt) {
    // Particles & popups
    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 380 * dt;
      pt.life -= dt;
      if (pt.life <= 0) particles.splice(i, 1);
    }
    for (let i = popups.length - 1; i >= 0; i--) {
      const pp = popups[i];
      pp.y -= 36 * dt;
      pp.life -= dt;
      if (pp.life <= 0) popups.splice(i, 1);
    }

    if (state === 'countdown') {
      const prev = Math.ceil(countdownTimer);
      countdownTimer -= dt;
      const cur = Math.ceil(countdownTimer);
      if (cur !== prev && cur > 0) window.USRAudio.sfx.countdown(false);
      if (countdownTimer <= 0) {
        state = 'race';
        window.USRAudio.sfx.countdown(true);
      }
      return;
    }

    if (state === 'race') {
      raceTimer += dt;

      const p1Input = {
        left: keys.KeyA || keys.ArrowLeft,
        right: keys.KeyD || keys.ArrowRight,
        jumpPressed: justPressed.KeyW || justPressed.ArrowUp || justPressed.Space,
        jumpHeld: keys.KeyW || keys.ArrowUp || keys.Space
      };
      const p2Input = {
        left: keys.KeyJ,
        right: keys.KeyL,
        jumpPressed: justPressed.KeyI,
        jumpHeld: keys.KeyI
      };

      const cbs = {
        onJump: () => window.USRAudio.sfx.jump(),
        onBounce: () => window.USRAudio.sfx.bounce(),
        onUmbrella: () => window.USRAudio.sfx.umbrella(),
        onCoin: (r, p) => {
          window.USRAudio.sfx.coin();
          addPopup(p.x, p.y - 16, p.type === 'coin' ? '+20 金幣!' : '+1 降落傘!', '#ffdc4c');
          spawnDust(p.x, p.y, '#ffe878', 8);
        },
        onTrick: (r) => {
          window.USRAudio.sfx.trick();
          addPopup(r.x, r.y - 60, '+35 空中特技!', '#78f4ff');
          spawnDust(r.x, r.y - 24, '#78f4ff', 10);
        },
        onCrash: (r, trap) => {
          window.USRAudio.sfx.crash();
          spawnDust(r.x, r.y - 20, '#ffffff', 16);
          spawnDust(r.x, r.y - 20, '#e86858', 8);
          addPopup(r.x, r.y - 45, 'CRASH!', '#ff6858');
          if (trap && trap.ownerId && trap.ownerId !== r.id) {
            const owner = racers.find((o) => o.id === trap.ownerId);
            if (owner) owner.trapKills = (owner.trapKills || 0) + 1;
          }
        },
        onFinish: (r) => {
          raceFinishedOrder.push(r.id);
          window.USRAudio.sfx.finish();
          addPopup(r.x, r.y - 65, r.label + ' 抵達終點!', '#80ff98');
        }
      };

      racers.forEach((r) => {
        const inp = r.playerIdx === 2 ? p2Input : p1Input;
        window.USRPhysics.stepRacer(r, course.pieces, inp, dt, raceTimer, course.finish, cbs);
      });

      // Check round end
      const activeHuman = racers.some((r) => r.isPlayer && r.alive && !r.finished);
      const allDone = racers.every((r) => !r.alive || r.finished);
      if (allDone || (!activeHuman && raceTimer > 2.5 && justPressed.Space)) {
        finishRound();
      } else if (!activeHuman && mode === 'coins') {
        finishRound();
      } else if (raceTimer > 38) {
        finishRound();
      }
    }
  }

  // =========================================================
  // RENDERING
  // =========================================================
  function render() {
    clickZones = [];

    if (state === 'title') {
      renderTitle();
      return;
    }
    if (state === 'lobby') {
      renderLobby();
      return;
    }

    // Draw stage background & track
    window.USRArt.drawBackground(ctx, course.theme, W, H, time);

    if (state === 'build_place' || state === 'party_box') {
      window.USRArt.drawGridOverlay(ctx, W, H, GRID);
    }

    // Pieces
    course.pieces.forEach((p) => {
      if (!p.collected) window.USRArt.drawPiece(ctx, p, time);
    });

    // Finish Arch
    window.USRArt.drawFinishArch(ctx, course.finish.x, course.finish.y, time);

    // Start Marker Flag
    drawStartFlag(course.start.x, course.start.y);

    // Racers
    if (state === 'countdown' || state === 'race' || state === 'scoreboard' || state === 'coins_result') {
      racers.forEach((r) => {
        if (r.alive) window.USRArt.drawRacer(ctx, r, time);
      });
    }

    // Build Ghost Preview
    if (state === 'build_place' && selectedPiece) {
      const gx = Math.round(mouseX / 20) * 20;
      const gy = Math.round(mouseY / 20) * 20;
      window.USRArt.drawPiece(ctx, { ...selectedPiece, x: gx, y: gy }, time, true);
    }

    // Particles & Floating Popups
    particles.forEach((pt) => {
      ctx.fillStyle = pt.color;
      ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); ctx.fill();
    });
    popups.forEach((pp) => {
      ctx.font = 'bold 20px "Noto Sans TC", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(0,0,0,0.55)';
      ctx.fillText(pp.text, pp.x + 2, pp.y + 2);
      ctx.fillStyle = pp.color;
      ctx.fillText(pp.text, pp.x, pp.y);
    });

    // HUD & Overlays
    if (state === 'party_box') renderPartyBox();
    else if (state === 'build_place') renderBuildHUD();
    else if (state === 'countdown') renderCountdownHUD();
    else if (state === 'race') renderRaceHUD();
    else if (state === 'scoreboard') renderPartyScoreboard();
    else if (state === 'coins_result') renderFindCoinsCard();
  }

  function drawStartFlag(x, y) {
    ctx.save();
    ctx.fillStyle = '#5c4632';
    ctx.fillRect(x - 42, y - 56, 6, 56);
    ctx.fillStyle = '#48b878';
    ctx.beginPath();
    ctx.moveTo(x - 36, y - 54);
    ctx.lineTo(x - 4, y - 42);
    ctx.lineTo(x - 36, y - 30);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function addButton(x, y, w, h, label, bg, fg, onClick) {
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    window.USRArt.roundRect(ctx, x + 3, y + 4, w, h, 14);
    ctx.fill();

    ctx.fillStyle = bg;
    window.USRArt.roundRect(ctx, x, y, w, h, 14);
    ctx.fill();
    ctx.strokeStyle = '#fff5dc';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = fg;
    ctx.font = 'bold 20px "Noto Sans TC", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, x + w / 2, y + h / 2 + 7);
    clickZones.push({ x, y, w, h, onClick });
  }

  // =========================================================
  // TITLE SCREEN (matching 90.1s!)
  // =========================================================
  function renderTitle() {
    window.USRArt.drawBackground(ctx, 'alpine', W, H, time);

    // Decorative curved red & brown ramps in foreground
    window.USRArt.drawPiece(ctx, { type: 'wood_curve', x: 260, y: 570, w: 320, h: 40, rot: -12 }, time);
    window.USRArt.drawPiece(ctx, { type: 'red_truss', x: 1020, y: 540, w: 280, h: 80, rot: 0 }, time);
    window.USRArt.drawPiece(ctx, { type: 'sawblade', x: 220, y: 470, w: 62, h: 62, rot: 0 }, time);
    window.USRArt.drawPiece(ctx, { type: 'pendulum', x: 1040, y: 120, w: 60, h: 110, rot: 0, phase: 0 }, time);

    // 4 Animals leaping on bikes!
    const demoChars = [
      ['chicken', 260, 420, -0.25],
      ['horse', 450, 435, -0.15],
      ['raccoon', 670, 445, -0.2],
      ['sheep', 900, 390, -0.28]
    ];
    demoChars.forEach(([cid, dx, dy, ang], i) => {
      const bob = Math.sin(time * 3 + i) * 14;
      window.USRArt.drawRacer(ctx, {
        charId: cid, x: dx, y: dy + bob, angle: ang, wheelSpin: time * 5, label: ''
      }, time);
    });

    // Chunky White Title Logo "ULTIMATE SHEEP RACCOON" (like 90.1s)
    ctx.textAlign = 'center';
    ctx.font = '900 72px "Nunito", "Arial Black", sans-serif';
    ctx.fillStyle = '#38545c';
    ctx.fillText('ULTIMATE', W / 2 + 5, 132);
    ctx.fillText('SHEEP RACCOON', W / 2 + 5, 212);
    ctx.fillStyle = '#ffffff';
    ctx.fillText('ULTIMATE', W / 2, 126);
    ctx.fillText('SHEEP RACCOON', W / 2, 206);

    ctx.font = 'bold 26px "Noto Sans TC", sans-serif';
    ctx.fillStyle = '#283444';
    ctx.fillText('超級浣熊羊 — 邊蓋邊騎的友情破壞派對！', W / 2, 256);

    addButton(W / 2 - 255, 580, 235, 62, '🎡 開始派對競速', '#e86858', '#ffffff', startPartyMode);
    addButton(W / 2 + 20, 580, 235, 62, '🪙 金幣計時賽', '#4898d8', '#ffffff', startCoinsMode);
    addButton(W / 2 - 110, 655, 220, 44, '🎨 選擇角色與場景', '#5c7868', '#ffffff', openLobby);
  }

  // =========================================================
  // LOBBY (CHARACTER & MAP SELECT)
  // =========================================================
  function renderLobby() {
    window.USRArt.drawBackground(ctx, theme, W, H, time);

    ctx.fillStyle = 'rgba(40, 52, 68, 0.92)';
    window.USRArt.roundRect(ctx, 110, 54, 1060, 612, 26);
    ctx.fill();
    ctx.strokeStyle = '#e5d2ab';
    ctx.lineWidth = 8;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffdc4c';
    ctx.font = 'bold 34px "Noto Sans TC", sans-serif';
    ctx.fillText('大廳設定：選擇你的動物車手與賽道環境', W / 2, 112);

    // Character Cards
    const charIds = ['sheep', 'raccoon', 'horse', 'chicken'];
    charIds.forEach((cid, i) => {
      const cx = 175 + i * 240;
      const cy = 155;
      const selected = p1Char === cid;
      ctx.fillStyle = selected ? '#48685c' : '#324052';
      window.USRArt.roundRect(ctx, cx, cy, 210, 195, 16);
      ctx.fill();
      ctx.strokeStyle = selected ? '#ffdc4c' : '#6c8094';
      ctx.lineWidth = selected ? 5 : 2;
      ctx.stroke();

      window.USRArt.drawRacer(ctx, {
        charId: cid, x: cx + 105, y: cy + 125, angle: -0.1, wheelSpin: time * 3, label: ''
      }, time);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 18px "Noto Sans TC", sans-serif';
      ctx.fillText(window.USRArt.CHARACTERS[cid].name, cx + 105, cy + 175);

      clickZones.push({
        x: cx, y: cy, w: 210, h: 195,
        onClick: () => { if (p2Char === cid) p2Char = p1Char; p1Char = cid; window.USRAudio.sfx.select(); }
      });
    });

    // Stage Theme Selector
    const themes = [
      ['alpine', '🏔️ 草原雪山'],
      ['woodland', '🌲 森林瀑布'],
      ['harbor', '⚓ 海港碼頭']
    ];
    themes.forEach(([tid, tname], i) => {
      const bx = 240 + i * 270;
      const selected = theme === tid;
      addButton(bx, 390, 240, 56, tname, selected ? '#48b878' : '#3d4f63', '#ffffff', () => {
        theme = tid;
        window.USRAudio.sfx.select();
      });
    });

    // 2P Toggle
    addButton(330, 472, 330, 50,
      p2Enabled ? '👥 本機雙人：開啟' : '👤 單人 vs AI：開啟雙人',
      p2Enabled ? '#d88838' : '#3d4f63', '#ffffff',
      () => { p2Enabled = !p2Enabled; window.USRAudio.sfx.select(); }
    );

    if (p2Enabled) {
      addButton(680, 472, 270, 50, '2P 角色：' + window.USRArt.CHARACTERS[p2Char].name,
        '#3d4f63', '#ffffff', () => {
          const available = charIds.filter(c => c !== p1Char);
          p2Char = available[(available.indexOf(p2Char) + 1) % available.length];
          window.USRAudio.sfx.select();
        });
    }
    addButton(W / 2 - 245, 560, 230, 62, '🎡 進入派對競速', '#e86858', '#ffffff', startPartyMode);
    addButton(W / 2 + 15, 560, 230, 62, '🪙 進入金幣計時', '#4898d8', '#ffffff', startCoinsMode);
  }

  // =========================================================
  // PARTY BOX & BUILD HUD
  // =========================================================
  function renderPartyBox() {
    ctx.fillStyle = 'rgba(26, 36, 48, 0.72)';
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = '#283444';
    window.USRArt.roundRect(ctx, 160, 125, 960, 460, 26);
    ctx.fill();
    ctx.strokeStyle = '#e5d2ab';
    ctx.lineWidth = 8;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffdc4c';
    ctx.font = 'bold 30px "Noto Sans TC", sans-serif';
    ctx.fillText(`第 ${round} 回合・從派對箱挑選一個機關或賽道！`, W / 2, 182);

    boxChoices.forEach((ch, i) => {
      const bx = 200 + i * 180;
      const by = 225;
      ctx.fillStyle = '#384a5e';
      window.USRArt.roundRect(ctx, bx, by, 160, 250, 16);
      ctx.fill();
      ctx.strokeStyle = ch.cat === 'trap' ? '#ef6858' : ch.cat === 'bonus' ? '#ffdc4c' : '#68d098';
      ctx.lineWidth = 3;
      ctx.stroke();

      // Preview miniature piece
      ctx.save();
      ctx.translate(bx + 80, by + 95);
      ctx.scale(0.65, 0.65);
      window.USRArt.drawPiece(ctx, { ...ch, x: 0, y: 0 }, time);
      ctx.restore();

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 17px "Noto Sans TC", sans-serif';
      ctx.fillText(ch.name, bx + 80, by + 185);

      ctx.fillStyle = '#bed2de';
      ctx.font = '12px "Noto Sans TC", sans-serif';
      ctx.fillText(ch.desc.slice(0, 11), bx + 80, by + 214);
      if (ch.desc.length > 11) ctx.fillText(ch.desc.slice(11), bx + 80, by + 232);

      clickZones.push({
        x: bx, y: by, w: 160, h: 250,
        onClick: () => {
          selectedPiece = { ...ch };
          state = 'build_place';
          window.USRAudio.sfx.select();
        }
      });
    });

    ctx.fillStyle = '#d8e6de';
    ctx.font = '16px "Noto Sans TC", sans-serif';
    ctx.fillText('小提示：放個跳台幫自己過關，或放個鋸片/擺錘阻擋對手！', W / 2, 536);
  }

  function renderBuildHUD() {
    ctx.fillStyle = 'rgba(40, 52, 68, 0.88)';
    window.USRArt.roundRect(ctx, 270, 16, 740, 54, 14);
    ctx.fill();
    ctx.strokeStyle = '#e5d2ab';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 20px "Noto Sans TC", sans-serif';
    ctx.fillText(`移動滑鼠選擇位置 ・ [R] / 右鍵 旋轉角度 (${selectedPiece.rot}°) ・ 左鍵放置【${selectedPiece.name}】`, W / 2, 50);
  }

  function renderCountdownHUD() {
    const num = Math.max(1, Math.ceil(countdownTimer));
    ctx.textAlign = 'center';
    ctx.font = '900 120px sans-serif';
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fillText(String(num), W / 2 + 5, H / 2 + 45);
    ctx.fillStyle = '#ffdc4c';
    ctx.fillText(String(num), W / 2, H / 2 + 40);
  }

  function renderRaceHUD() {
    // Top-left Stopwatch (like 55.8s "00:06.92")
    ctx.fillStyle = 'rgba(40, 52, 68, 0.82)';
    window.USRArt.roundRect(ctx, 20, 18, 260, 52, 12);
    ctx.fill();
    ctx.strokeStyle = '#e5d2ab';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 26px ui-monospace, Consolas, monospace';
    ctx.textAlign = 'left';
    ctx.fillText(formatTime(raceTimer), 36, 53);

    // Coin count
    const p1 = racers[0];
    ctx.fillStyle = '#ffdc4c';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText(`🪙 ${p1.coins}`, 185, 52);

    // Umbrella status badge
    ctx.fillStyle = 'rgba(40, 52, 68, 0.82)';
    window.USRArt.roundRect(ctx, 295, 18, 170, 52, 12);
    ctx.fill();
    ctx.strokeStyle = '#74b4f8';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#dceeff';
    ctx.font = 'bold 18px "Noto Sans TC", sans-serif';
    ctx.fillText(`☂️ 滑翔傘 x${p1.umbrellas}`, 314, 51);

    // If P1 crashed/finished in party mode, allow quick skip
    if (mode === 'party' && (!p1.alive || p1.finished)) {
      addButton(W - 220, 18, 195, 50, '⏭️ 結算本回合', '#e86858', '#ffffff', finishRound);
    }
  }

  // =========================================================
  // PARTY SCOREBOARD & FIND THE COINS CARD (matching 64.4s!)
  // =========================================================
  function renderPartyScoreboard() {
    ctx.fillStyle = 'rgba(20, 28, 38, 0.68)';
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = '#283444';
    window.USRArt.roundRect(ctx, 180, 75, 920, 570, 26);
    ctx.fill();
    ctx.strokeStyle = '#e5d2ab';
    ctx.lineWidth = 10;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 34px "Noto Sans TC", sans-serif';
    ctx.fillText(`第 ${round} 回合・賽後計分板`, W / 2, 136);

    if (racers[0] && racers[0].tooEasy) {
      ctx.fillStyle = '#ff9868';
      ctx.font = 'bold 18px "Noto Sans TC", sans-serif';
      ctx.fillText('⚠ 全員輕鬆過關（Too Easy）：本回合終點分不算分，快多設些陷阱吧！', W / 2, 172);
    }

    const sorted = [...racers].sort((a, b) => b.score - a.score);
    let winner = null;

    sorted.forEach((r, idx) => {
      const ry = 205 + idx * 82;
      ctx.fillStyle = r.isPlayer ? '#384c60' : '#303f50';
      window.USRArt.roundRect(ctx, 230, ry, 820, 68, 14);
      ctx.fill();

      ctx.textAlign = 'left';
      ctx.fillStyle = '#ffdc4c';
      ctx.font = 'bold 22px "Noto Sans TC", sans-serif';
      ctx.fillText(`${r.label} (${window.USRArt.CHARACTERS[r.charId].name.split(' ')[0]})`, 255, ry + 41);

      // Score Bar
      const barX = 480, barW = 360;
      ctx.fillStyle = '#1b2430';
      window.USRArt.roundRect(ctx, barX, ry + 20, barW, 28, 10);
      ctx.fill();
      const fillW = Math.min(barW, (r.score / TARGET_SCORE) * barW);
      ctx.fillStyle = r.isPlayer ? '#50d888' : '#e87858';
      window.USRArt.roundRect(ctx, barX, ry + 20, Math.max(12, fillW), 28, 10);
      ctx.fill();

      ctx.textAlign = 'right';
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 20px monospace';
      ctx.fillText(`${r.score}/${TARGET_SCORE} (+${r.roundScore})`, 1025, ry + 41);

      if (r.score >= TARGET_SCORE && !winner) winner = r;
    });

    if (winner) {
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffdc4c';
      ctx.font = 'bold 26px "Noto Sans TC", sans-serif';
      ctx.fillText(`🏆 恭喜 ${winner.label} 獲得派對總冠軍！`, W / 2, 558);
      addButton(W / 2 - 235, 578, 220, 52, '🔄 再玩一場', '#48b878', '#ffffff', startPartyMode);
      addButton(W / 2 + 15, 578, 220, 52, '🏠 回到大廳', '#4878a8', '#ffffff', openLobby);
    } else {
      addButton(W / 2 - 235, 570, 220, 56, '🧱 下一回合建造', '#e86858', '#ffffff', () => {
        round++;
        openPartyBox();
      });
      addButton(W / 2 + 15, 570, 220, 56, '🏠 回到大廳', '#4878a8', '#ffffff', openLobby);
    }
  }

  function renderFindCoinsCard() {
    ctx.fillStyle = 'rgba(20, 28, 38, 0.72)';
    ctx.fillRect(0, 0, W, H);

    // Exact 64.4s "Find the coins!" Dark Slate & Tan Wood Frame Card
    ctx.fillStyle = '#283444';
    window.USRArt.roundRect(ctx, 210, 75, 860, 570, 28);
    ctx.fill();
    ctx.strokeStyle = '#e5d2ab';
    ctx.lineWidth = 12;
    ctx.stroke();

    const p1 = racers[0];
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 38px "Nunito", "Noto Sans TC", sans-serif';
    ctx.fillText('Find the coins!', W / 2, 145);

    // Time & Coin Pills
    ctx.fillStyle = '#1e2834';
    window.USRArt.roundRect(ctx, 430, 175, 250, 76, 14);
    ctx.fill();
    window.USRArt.roundRect(ctx, 705, 175, 150, 76, 14);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 36px ui-monospace, Consolas, monospace';
    ctx.fillText(formatTime(p1.finished ? p1.finishTime : raceTimer), 555, 226);

    ctx.fillStyle = '#ffdc4c';
    ctx.font = 'bold 34px sans-serif';
    ctx.fillText(`${p1.coins}x 🪙`, 780, 225);

    ctx.fillStyle = p1.finished ? '#78f098' : '#ff7868';
    ctx.font = 'bold 24px "Noto Sans TC", sans-serif';
    ctx.fillText(
      p1.finished
        ? (p1.coins >= 8 ? '完美收集全部 8 枚金幣並抵達終點！' : `成功抵達終點！（收集 ${p1.coins}/8 枚金幣・特技 ${p1.tricks} 次）`)
        : '中途撞毀！再挑戰一次找出全部 8 枚金幣吧！',
      W / 2, 320
    );

    // Best comparison panel
    ctx.fillStyle = '#334254';
    window.USRArt.roundRect(ctx, 270, 355, 740, 165, 16);
    ctx.fill();
    ctx.fillStyle = '#c8d8e4';
    ctx.font = '18px "Noto Sans TC", sans-serif';
    ctx.fillText('💡 技巧提示：善用「紅鐵架跳台」與「藍色滑翔傘」可飛到高處平台收集隱藏金幣！', W / 2, 418);
    ctx.fillText(`空中特技完成次數：${p1.tricks} 次`, W / 2, 462);

    addButton(280, 555, 210, 56, '🏠 Back to Lobby', '#b85050', '#ffffff', openLobby);
    addButton(535, 555, 210, 56, '🔄 Replay', '#48b878', '#ffffff', startCoinsMode);
    addButton(790, 555, 210, 56, '🎡 改玩派對模式', '#4888c8', '#ffffff', startPartyMode);
  }

  function formatTime(sec) {
    const mins = Math.floor(sec / 60);
    const rem = sec % 60;
    const s = Math.floor(rem);
    const cs = Math.floor((rem - s) * 100);
    return `${String(mins).padStart(2, '0')}:${String(s).padStart(2, '0')}.${String(cs).padStart(2, '0')}`;
  }

  return {
    init,
    frame: loop,
    setKey,
    setMouse,
    rotateSelected,
    handleClick,
    startPartyMode,
    startCoinsMode,
    openLobby
  };
})();


