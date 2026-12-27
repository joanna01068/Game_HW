// Hand-Painted Storybook 2D Canvas Renderer for Ultimate Sheep Raccoon
window.USRArt = (function () {
  const CHARACTERS = {
    sheep: { name: '綿羊 Sheep', bike: '#e8788a', accent: '#f8d048', wool: '#ffffff', face: '#2e3038' },
    raccoon: { name: '浣熊 Raccoon', bike: '#549cd8', accent: '#f08838', fur: '#7c8694', mask: '#2b303a' },
    horse: { name: '駿馬 Horse', bike: '#e88844', accent: '#f4d468', coat: '#985c38', mane: '#4a2a18' },
    chicken: { name: '公雞 Chicken', bike: '#e25848', accent: '#f8c830', feather: '#faf6ea', comb: '#e23838' }
  };

  function drawBackground(ctx, theme, W, H, time) {
    if (theme === 'woodland') {
      const grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, '#c8d6cc');
      grad.addColorStop(1, '#98b2a4');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      // Misty pine forest silhouettes
      ctx.fillStyle = '#6f8c7e';
      for (let i = 0; i < 16; i++) {
        const tx = i * 95 - 20;
        const th = 220 + (i % 3) * 55;
        ctx.beginPath();
        ctx.moveTo(tx, H);
        ctx.lineTo(tx + 45, H - th);
        ctx.lineTo(tx + 90, H);
        ctx.closePath();
        ctx.fill();
      }
      // Giant background tree trunks (like 21.5s)
      ctx.fillStyle = '#bfa68a';
      ctx.fillRect(310, 0, 110, H);
      ctx.fillRect(740, 0, 150, H);
      ctx.fillStyle = '#a88f73';
      ctx.fillRect(330, 0, 22, H);
      ctx.fillRect(780, 0, 35, H);

      // Cascading waterfall on left (like 21.5s & 38.6s)
      ctx.fillStyle = 'rgba(232, 248, 255, 0.72)';
      ctx.fillRect(64, 0, 56, H);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
      const dropY = (time * 180) % 80;
      for (let y = -80; y < H; y += 80) {
        ctx.fillRect(72, y + dropY, 12, 42);
        ctx.fillRect(96, y + dropY + 25, 10, 36);
      }
      return;
    }

    if (theme === 'harbor') {
      const grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, '#dcece6');
      grad.addColorStop(1, '#b8d2cc');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      // Harbor cranes & masts
      ctx.strokeStyle = 'rgba(130, 116, 104, 0.45)';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(220, H); ctx.lineTo(290, 120); ctx.lineTo(480, 210);
      ctx.moveTo(920, H); ctx.lineTo(960, 140); ctx.lineTo(1160, 240);
      ctx.stroke();

      // Town houses silhouettes (like 30.0s)
      const houses = [
        [520, 440, 90, 150, '#d8d0c0', '#b8685a'],
        [620, 410, 110, 180, '#e4ddd0', '#70889c'],
        [745, 450, 95, 140, '#cfc5b4', '#a85a4c'],
        [855, 425, 105, 165, '#dfd8ca', '#687e92']
      ];
      houses.forEach(([hx, hy, hw, hh, wall, roof]) => {
        ctx.fillStyle = wall;
        ctx.fillRect(hx, hy, hw, hh);
        ctx.fillStyle = roof;
        ctx.beginPath();
        ctx.moveTo(hx - 8, hy);
        ctx.lineTo(hx + hw / 2, hy - 44);
        ctx.lineTo(hx + hw + 8, hy);
        ctx.closePath();
        ctx.fill();
      });

      // Sea & pier silhouette
      ctx.fillStyle = '#86a6b4';
      ctx.fillRect(0, H - 135, W, 135);
      ctx.fillStyle = '#8d6e52';
      ctx.fillRect(0, H - 70, W, 70);
      return;
    }

    // Default: 'alpine' (Pasture & Snowy Mountain Peaks like 4.3s & 12.9s)
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, '#c2e4d8');
    grad.addColorStop(0.68, '#dff1ea');
    grad.addColorStop(1, '#bfe0cc');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Clouds
    ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
    [[180, 110, 1.1], [540, 82, 0.9], [960, 125, 1.25]].forEach(([cx, cy, s]) => {
      const drift = ((cx + time * 12) % (W + 240)) - 120;
      ctx.beginPath();
      ctx.ellipse(drift, cy, 55 * s, 22 * s, 0, 0, Math.PI * 2);
      ctx.ellipse(drift - 32 * s, cy + 6 * s, 32 * s, 16 * s, 0, 0, Math.PI * 2);
      ctx.ellipse(drift + 34 * s, cy + 6 * s, 34 * s, 17 * s, 0, 0, Math.PI * 2);
      ctx.fill();
    });

    // Distant Snowy Mountain Peaks
    const peaks = [
      [160, 520, 340, 330],
      [480, 540, 420, 380],
      [880, 530, 380, 340]
    ];
    peaks.forEach(([px, py, pw, ph]) => {
      ctx.fillStyle = '#97bdb2';
      ctx.beginPath();
      ctx.moveTo(px - pw / 2, py);
      ctx.lineTo(px, py - ph);
      ctx.lineTo(px + pw / 2, py);
      ctx.closePath();
      ctx.fill();

      // Snow cap
      ctx.fillStyle = '#f5fbf8';
      ctx.beginPath();
      ctx.moveTo(px - pw * 0.19, py - ph * 0.62);
      ctx.lineTo(px, py - ph);
      ctx.lineTo(px + pw * 0.19, py - ph * 0.62);
      ctx.lineTo(px + pw * 0.06, py - ph * 0.56);
      ctx.lineTo(px - pw * 0.05, py - ph * 0.63);
      ctx.closePath();
      ctx.fill();
    });

    // Rolling grassy meadow hills
    ctx.fillStyle = '#89b892';
    ctx.beginPath();
    ctx.moveTo(0, H);
    ctx.quadraticCurveTo(320, H - 220, 660, H - 125);
    ctx.quadraticCurveTo(990, H - 45, W, H - 175);
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#6da078';
    ctx.beginPath();
    ctx.moveTo(0, H);
    ctx.quadraticCurveTo(420, H - 110, 820, H - 90);
    ctx.quadraticCurveTo(1080, H - 75, W, H - 115);
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();
  }

  function drawGridOverlay(ctx, W, H, gridSize) {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.lineWidth = 1;
    for (let x = 0; x <= W; x += gridSize) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
    }
    for (let y = 0; y <= H; y += gridSize) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }
  }

  // =========================================================
  // TRACK PIECES & OBSTACLES
  // =========================================================
  function drawPiece(ctx, piece, time, ghost = false) {
    ctx.save();
    if (ghost) ctx.globalAlpha = 0.68;
    ctx.translate(piece.x, piece.y);
    ctx.rotate((piece.rot || 0) * Math.PI / 180);

    const w = piece.w || 140;
    const h = piece.h || 26;

    if (piece.type === 'wood_plank') {
      ctx.fillStyle = '#6e4e2e';
      roundRect(ctx, -w / 2, -h / 2, w, h, 5);
      ctx.fill();
      ctx.fillStyle = '#b68e5e';
      roundRect(ctx, -w / 2 + 2, -h / 2 + 2, w - 4, 9, 3);
      ctx.fill();
      // Vertical slats
      ctx.fillStyle = '#523820';
      for (let sx = -w / 2 + 12; sx < w / 2 - 8; sx += 16) {
        ctx.fillRect(sx, -h / 2 + 11, 3, h - 13);
      }
    } else if (piece.type === 'wood_curve') {
      // Curved wooden ramp / U-bridge (like 55.8s & 81.5s)
      ctx.fillStyle = '#6e4e2e';
      ctx.beginPath();
      ctx.moveTo(-w / 2, -16);
      ctx.quadraticCurveTo(0, 26, w / 2, -16);
      ctx.lineTo(w / 2, 6);
      ctx.quadraticCurveTo(0, 48, -w / 2, 6);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = '#c8a06c';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(-w / 2 + 2, -14);
      ctx.quadraticCurveTo(0, 27, w / 2 - 2, -14);
      ctx.stroke();
    } else if (piece.type === 'red_truss') {
      // Red steel truss ramp (like 47.2s & 73.0s)
      ctx.fillStyle = '#9e3b3b';
      ctx.beginPath();
      ctx.moveTo(-w / 2, h / 2);
      ctx.lineTo(w / 2, -h / 2);
      ctx.lineTo(w / 2, h / 2);
      ctx.closePath();
      ctx.fill();
      // Truss beams
      ctx.strokeStyle = '#6e2323';
      ctx.lineWidth = 3;
      ctx.strokeRect(-w / 2 + 20, 0, w - 24, h / 2 - 2);
      // Wood top plank
      ctx.strokeStyle = '#cfa470';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(-w / 2, h / 2 - 2);
      ctx.lineTo(w / 2, -h / 2 + 2);
      ctx.stroke();
    } else if (piece.type === 'bounce_pad') {
      ctx.fillStyle = '#4e5864';
      roundRect(ctx, -38, 2, 76, 12, 4);
      ctx.fill();
      ctx.fillStyle = '#f5a623';
      roundRect(ctx, -34, -8, 68, 12, 6);
      ctx.fill();
      ctx.fillStyle = '#ffe078';
      roundRect(ctx, -26, -6, 52, 4, 2);
      ctx.fill();
    } else if (piece.type === 'boost_pad') {
      ctx.fillStyle = '#2c4c58';
      roundRect(ctx, -55, -7, 110, 14, 5);
      ctx.fill();
      ctx.fillStyle = '#48e8a8';
      for (let bx = -38; bx <= 26; bx += 22) {
        ctx.beginPath();
        ctx.moveTo(bx, -5); ctx.lineTo(bx + 10, 0); ctx.lineTo(bx, 5);
        ctx.lineTo(bx + 5, 5); ctx.lineTo(bx + 15, 0); ctx.lineTo(bx + 5, -5);
        ctx.closePath();
        ctx.fill();
      }
    } else if (piece.type === 'honey') {
      ctx.fillStyle = '#e89e1c';
      roundRect(ctx, -50, -5, 100, 12, 6);
      ctx.fill();
      ctx.fillStyle = '#ffd24c';
      roundRect(ctx, -44, -4, 88, 5, 3);
      ctx.fill();
    } else if (piece.type === 'sawblade') {
      const spin = time * 6;
      ctx.save();
      ctx.rotate(spin);
      ctx.fillStyle = '#b4c0cc';
      for (let i = 0; i < 10; i++) {
        ctx.rotate((Math.PI * 2) / 10);
        ctx.beginPath();
        ctx.moveTo(0, -32);
        ctx.lineTo(9, -20);
        ctx.lineTo(-9, -20);
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillStyle = '#dce4ec';
      ctx.beginPath(); ctx.arc(0, 0, 21, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#5c4636';
      ctx.beginPath(); ctx.arc(0, 0, 8, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    } else if (piece.type === 'spike_bar') {
      // Green spiky log (like 21.5s & 81.5s)
      ctx.fillStyle = '#707e46';
      roundRect(ctx, -w / 2, -10, w, 20, 6);
      ctx.fill();
      ctx.fillStyle = '#d8e0b8';
      for (let sx = -w / 2 + 12; sx < w / 2 - 8; sx += 18) {
        ctx.beginPath();
        ctx.moveTo(sx - 5, -10); ctx.lineTo(sx, -22); ctx.lineTo(sx + 5, -10);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(sx - 5, 10); ctx.lineTo(sx, 22); ctx.lineTo(sx + 5, 10);
        ctx.fill();
      }
    } else if (piece.type === 'pendulum') {
      // Swinging purple/gold hammer (like 21.5s & 73.0s)
      const angle = Math.sin(time * 2.5 + (piece.phase || 0)) * 1.05;
      ctx.fillStyle = '#3a424c';
      ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI * 2); ctx.fill();
      ctx.save();
      ctx.rotate(angle);
      ctx.strokeStyle = '#7c8896';
      ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 92); ctx.stroke();
      // Purple & gold mallet head
      ctx.fillStyle = '#7850a8';
      roundRect(ctx, -22, 82, 44, 28, 7);
      ctx.fill();
      ctx.fillStyle = '#f2c444';
      ctx.fillRect(-22, 84, 7, 24);
      ctx.fillRect(15, 84, 7, 24);
      ctx.restore();
    } else if (piece.type === 'coin') {
      const bob = Math.sin(time * 4 + piece.x) * 4;
      const sx = 0.65 + Math.abs(Math.cos(time * 3.5 + piece.x)) * 0.35;
      ctx.save();
      ctx.translate(0, bob);
      ctx.scale(sx, 1);
      ctx.fillStyle = '#e59a18';
      ctx.beginPath(); ctx.arc(0, 0, 15, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffdc4c';
      ctx.beginPath(); ctx.arc(0, 0, 11, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#b87208';
      ctx.font = 'bold 14px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('$', 0, 5);
      ctx.restore();
    } else if (piece.type === 'umbrella_item') {
      const bob = Math.sin(time * 3.5) * 4;
      ctx.translate(0, bob);
      ctx.fillStyle = '#4888d0';
      ctx.beginPath();
      ctx.arc(0, 0, 18, Math.PI, 0);
      ctx.fill();
      ctx.strokeStyle = '#604028';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 16); ctx.stroke();
    }

    ctx.restore();
  }

  // =========================================================
  // CHECKERED FINISH ARCH (exact style of 98.7s)
  // =========================================================
  function drawFinishArch(ctx, x, y, time) {
    ctx.save();
    ctx.translate(x, y);

    // Checkered Twin Pillars
    const drawPillar = (px) => {
      ctx.fillStyle = '#242a32';
      ctx.fillRect(px, -84, 24, 84);
      for (let row = 0; row < 7; row++) {
        for (let col = 0; col < 2; col++) {
          ctx.fillStyle = (row + col) % 2 === 0 ? '#f8f8f4' : '#242a32';
          ctx.fillRect(px + col * 12, -84 + row * 12, 12, 12);
        }
      }
      // Tire base
      ctx.fillStyle = '#3c4048';
      roundRect(ctx, px - 5, -16, 34, 18, 6);
      ctx.fill();
    };
    drawPillar(-42);
    drawPillar(18);

    // Golden-orange inflatable arch top
    ctx.strokeStyle = '#e89e28';
    ctx.lineWidth = 24;
    ctx.beginPath();
    ctx.arc(0, -84, 30, Math.PI, 0);
    ctx.stroke();
    ctx.strokeStyle = '#f8c84c';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.arc(0, -84, 30, Math.PI, 0);
    ctx.stroke();

    // Glowing flag beacon
    if (Math.floor(time * 3) % 2 === 0) {
      ctx.fillStyle = 'rgba(255, 224, 96, 0.35)';
      ctx.beginPath(); ctx.arc(0, -98, 22, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  // =========================================================
  // ANIMAL RACER + BICYCLE RENDERER
  // =========================================================
  function drawRacer(ctx, r, time) {
    if (r.finished && r.finishAnim > 1.5) return;

    ctx.save();
    ctx.translate(r.x, r.y);
    ctx.rotate(r.angle || 0);

    const cfg = CHARACTERS[r.charId] || CHARACTERS.sheep;
    const wheelSpin = r.wheelSpin || 0;

    // Blue Parachute Umbrella when gliding! (like 21.5s & 81.5s)
    if (r.umbrellaOpen) {
      ctx.save();
      ctx.translate(0, -56);
      ctx.fillStyle = '#4a90e2';
      ctx.beginPath();
      ctx.arc(0, 0, 28, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = '#74b4f8';
      ctx.beginPath();
      ctx.arc(-6, -2, 16, Math.PI, 0);
      ctx.fill();
      ctx.strokeStyle = '#4c3420';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 32); ctx.stroke();
      ctx.restore();
    }

    // Wheels
    const drawWheel = (wx, wy) => {
      ctx.save();
      ctx.translate(wx, wy);
      ctx.rotate(wheelSpin);
      ctx.strokeStyle = '#262b33';
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = '#d4dce4';
      ctx.lineWidth = 1.6;
      for (let i = 0; i < 4; i++) {
        ctx.rotate(Math.PI / 4);
        ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(10, 0); ctx.stroke();
      }
      ctx.restore();
    };
    drawWheel(-17, -12);
    drawWheel(17, -12);

    // Bike Frame
    ctx.strokeStyle = cfg.bike;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-17, -12);
    ctx.lineTo(-2, -12);
    ctx.lineTo(12, -26);
    ctx.lineTo(-7, -25);
    ctx.closePath();
    ctx.stroke();
    // Fork & handlebar
    ctx.beginPath();
    ctx.moveTo(17, -12);
    ctx.lineTo(10, -32);
    ctx.lineTo(16, -34);
    ctx.stroke();

    // Sheep's wicker basket + pennant flag! (98.7s)
    if (r.charId === 'sheep') {
      ctx.fillStyle = '#c89a64';
      roundRect(ctx, 13, -30, 11, 9, 2);
      ctx.fill();
      // Pennant flag on rear
      ctx.strokeStyle = '#505860';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-14, -22); ctx.lineTo(-24, -52); ctx.stroke();
      ctx.fillStyle = '#ef6468';
      ctx.beginPath();
      ctx.moveTo(-24, -52);
      ctx.lineTo(-38 + Math.sin(time * 9) * 3, -47);
      ctx.lineTo(-22, -41);
      ctx.closePath();
      ctx.fill();
    }

    // Character Body & Head
    if (r.charId === 'sheep') {
      // Fluffy cloud wool body
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(-5, -31, 13, 0, Math.PI * 2);
      ctx.arc(-11, -35, 8, 0, Math.PI * 2);
      ctx.arc(2, -35, 9, 0, Math.PI * 2);
      ctx.fill();
      // Head
      ctx.fillStyle = '#2d3038';
      ctx.beginPath(); ctx.ellipse(2, -46, 9, 8, 0, 0, Math.PI * 2); ctx.fill();
      // White wool tuft
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(0, -53, 6, 0, Math.PI * 2); ctx.fill();
      // Eye
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(5, -47, 2.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#181a20';
      ctx.beginPath(); ctx.arc(6, -47, 1.3, 0, Math.PI * 2); ctx.fill();
    } else if (r.charId === 'raccoon') {
      // Striped tail
      ctx.save();
      ctx.translate(-15, -28);
      ctx.rotate(-0.5 + Math.sin(time * 6) * 0.15);
      ctx.fillStyle = '#7c8694';
      roundRect(ctx, -18, -5, 18, 9, 4);
      ctx.fill();
      ctx.fillStyle = '#2b303a';
      ctx.fillRect(-14, -5, 4, 9);
      ctx.fillRect(-6, -5, 4, 9);
      ctx.restore();
      // Body
      ctx.fillStyle = '#7c8694';
      ctx.beginPath(); ctx.ellipse(-3, -32, 11, 12, 0.2, 0, Math.PI * 2); ctx.fill();
      // Head + Bandit Mask
      ctx.beginPath(); ctx.arc(2, -46, 9, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#2b303a';
      roundRect(ctx, -2, -50, 12, 6, 3);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(6, -47, 2.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#181a20';
      ctx.beginPath(); ctx.arc(6.6, -47, 1.1, 0, Math.PI * 2); ctx.fill();
    } else if (r.charId === 'horse') {
      // Brown body & mane
      ctx.fillStyle = '#985c38';
      ctx.beginPath(); ctx.ellipse(-4, -32, 12, 11, 0.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#4a2a18';
      ctx.fillRect(-8, -50, 6, 16);
      // Long horse head
      ctx.fillStyle = '#985c38';
      ctx.beginPath(); ctx.ellipse(4, -47, 11, 7, 0.25, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(4, -48, 2.3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#181a20';
      ctx.beginPath(); ctx.arc(4.8, -48, 1.2, 0, Math.PI * 2); ctx.fill();
    } else {
      // Chicken
      ctx.fillStyle = '#faf6ea';
      ctx.beginPath(); ctx.ellipse(-3, -32, 11, 12, 0.1, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(1, -46, 8, 0, Math.PI * 2); ctx.fill();
      // Red comb & beak
      ctx.fillStyle = '#e23838';
      ctx.beginPath(); ctx.arc(-1, -55, 4, 0, Math.PI * 2); ctx.arc(4, -54, 3.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f8c830';
      ctx.beginPath(); ctx.moveTo(8, -48); ctx.lineTo(16, -45); ctx.lineTo(8, -43); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#181a20';
      ctx.beginPath(); ctx.arc(5, -47, 1.5, 0, Math.PI * 2); ctx.fill();
    }

    // Tag badge above racer
    ctx.rotate(-(r.angle || 0));
    ctx.fillStyle = r.isPlayer ? '#ffdc4c' : 'rgba(255,255,255,0.85)';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(r.label, 0, -68);

    ctx.restore();
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  return {
    CHARACTERS,
    drawBackground,
    drawGridOverlay,
    drawPiece,
    drawFinishArch,
    drawRacer,
    roundRect
  };
})();
