// 2D Bicycle, Ramp, Trap & AI Physics for Ultimate Sheep Raccoon
window.USRPhysics = (function () {
  const GRAVITY = 940;
  const PEDAL_ACCEL = 640;
  const MAX_SPEED = 410;
  const JUMP_VY = -435;

  function createRacer(opts) {
    return {
      id: opts.id,
      charId: opts.charId,
      label: opts.label,
      isPlayer: !!opts.isPlayer,
      playerIdx: opts.playerIdx || 0,
      x: opts.x,
      y: opts.y,
      vx: 0,
      vy: 0,
      angle: 0,
      angVel: 0,
      airRot: 0,
      wheelSpin: 0,
      grounded: false,
      coyote: 0,
      alive: true,
      finished: false,
      finishTime: 0,
      finishAnim: 0,
      coins: 0,
      tricks: 0,
      score: 0,
      roundScore: 0,
      umbrellas: 1,
      umbrellaOpen: false,
      slowTimer: 0,
      boostTimer: 0,
      aiJumpCd: 0
    };
  }

  function evalSurfaceForPiece(p, wx) {
    const rot = ((p.rot || 0) * Math.PI) / 180;
    const w = p.w || 140;
    const h = p.h || 26;

    // Transform world X roughly into local X around piece center (fast & stable for shallow/moderate angles)
    const cos = Math.cos(rot);
    if (Math.abs(cos) < 0.25) return null;
    const dx = wx - p.x;
    const lx = dx / cos;
    if (lx < -w / 2 - 8 || lx > w / 2 + 8) return null;

    let localY = 0;
    let localSlope = 0;

    if (p.type === 'wood_plank') {
      localY = -h / 2;
      localSlope = 0;
    } else if (p.type === 'wood_curve') {
      // Quadratic U-curve matching art.js: moveTo(-w/2, -16) -> quadraticCurveTo(0, 26, w/2, -16)
      const t = (lx + w / 2) / w; // 0..1
      const ct = Math.max(0, Math.min(1, t));
      // Bezier y(t) = (1-t)^2*(-16) + 2(1-t)t*(26) + t^2*(-16)
      localY = (1 - ct) * (1 - ct) * -16 + 2 * (1 - ct) * ct * 26 + ct * ct * -16;
      const dyDt = 2 * (1 - ct) * (26 - -16) + 2 * ct * (-16 - 26);
      localSlope = Math.atan2(dyDt, w);
    } else if (p.type === 'red_truss') {
      // Diagonal slope from (-w/2, h/2) up to (w/2, -h/2)
      const t = Math.max(0, Math.min(1, (lx + w / 2) / w));
      localY = h / 2 - t * h;
      localSlope = Math.atan2(-h, w);
    } else if (p.type === 'bounce_pad') {
      localY = -8;
      localSlope = 0;
    } else if (p.type === 'boost_pad') {
      localY = -7;
      localSlope = 0;
    } else if (p.type === 'honey') {
      localY = -5;
      localSlope = 0;
    } else {
      return null;
    }

    const wy = p.y + Math.sin(rot) * lx + cos * localY;
    return { wy, slope: rot + localSlope, piece: p };
  }

  function stepRacer(r, pieces, input, dt, time, finish, callbacks) {
    if (!r.alive) return;
    if (r.finished) {
      r.finishAnim += dt;
      r.x += 120 * dt;
      return;
    }

    if (r.slowTimer > 0) r.slowTimer -= dt;
    if (r.boostTimer > 0) r.boostTimer -= dt;

    // Input controls (or AI decisions)
    let accel = 0;
    let jumpPressed = false;
    let jumpHeld = false;

    if (r.isPlayer) {
      if (input.right) accel += 1;
      if (input.left) accel -= 1;
      jumpPressed = input.jumpPressed;
      jumpHeld = input.jumpHeld;
    } else {
      const ai = computeAI(r, pieces, finish, dt);
      accel = ai.accel;
      jumpPressed = ai.jumpPressed;
      jumpHeld = ai.jumpHeld;
    }

    // Horizontal motion
    const maxSpd = r.boostTimer > 0 ? MAX_SPEED * 1.48 : r.slowTimer > 0 ? MAX_SPEED * 0.42 : MAX_SPEED;
    if (r.grounded) {
      if (accel !== 0) {
        r.vx += accel * PEDAL_ACCEL * dt;
      } else {
        r.vx *= Math.pow(0.25, dt);
      }
      r.vx = Math.max(-maxSpd * 0.65, Math.min(maxSpd, r.vx));
      r.coyote = 0.1;
    } else {
      r.coyote = Math.max(0, r.coyote - dt);
      // Air tilt & flips!
      if (accel !== 0) {
        r.angVel += accel * 14 * dt;
        r.vx += accel * 180 * dt;
      } else {
        r.angVel *= Math.pow(0.08, dt);
      }
      r.angVel = Math.max(-9.5, Math.min(9.5, r.angVel));
      r.angle += r.angVel * dt;
      r.airRot += r.angVel * dt;

      // Full 360 flip trick detection!
      if (Math.abs(r.airRot) >= Math.PI * 1.85) {
        r.airRot = 0;
        r.tricks += 1;
        if (callbacks && callbacks.onTrick) callbacks.onTrick(r);
      }
    }

    // Jump
    if (jumpPressed && (r.grounded || r.coyote > 0)) {
      r.vy = JUMP_VY;
      r.grounded = false;
      r.coyote = 0;
      r.airRot = 0;
      if (callbacks && callbacks.onJump) callbacks.onJump(r);
    }

    // Parachute Umbrella glide!
    if (!r.grounded && jumpHeld && r.vy > 30 && (r.umbrellaOpen || r.umbrellas > 0)) {
      if (!r.umbrellaOpen) { if (r.umbrellas > 0) r.umbrellas--; if (callbacks && callbacks.onUmbrella) callbacks.onUmbrella(r); }
      r.umbrellaOpen = true;
      r.vy = Math.min(r.vy, 115);
      r.angle *= Math.pow(0.05, dt);
    } else {
      r.umbrellaOpen = false;
    }

    // Gravity
    r.vy += GRAVITY * dt;
    r.vy = Math.min(r.vy, 760);

    const prevY = r.y;
    r.x += r.vx * dt;
    r.y += r.vy * dt;
    r.x = Math.max(30, Math.min(1260, r.x));
    r.wheelSpin += (r.vx * dt) / 12;

    // Ground & Ramp Snap
    let bestSurf = null;
    for (const p of pieces) {
      const s = evalSurfaceForPiece(p, r.x);
      if (!s) continue;
      if (prevY <= s.wy + 18 && r.y >= s.wy - 4 && r.vy >= -40) {
        if (!bestSurf || s.wy < bestSurf.wy) bestSurf = s;
      }
    }

    if (bestSurf) {
      const normAngle = Math.atan2(Math.sin(r.angle - bestSurf.slope), Math.cos(r.angle - bestSurf.slope));
      if (!r.grounded && Math.abs(normAngle) > 2.25) {
        // Landed upside down -> crash!
        crashRacer(r, callbacks);
        return;
      }

      // Slope momentum conversion (boost going downhill!)
      if (!r.grounded && r.vy > 120) {
        r.vx += Math.sin(bestSurf.slope) * r.vy * 0.45;
      }
      r.y = bestSurf.wy;
      r.vy = 0;
      r.grounded = true;
      r.umbrellaOpen = false;
      r.airRot = 0;
      r.angVel = 0;
      r.angle += (bestSurf.slope - r.angle) * Math.min(1, dt * 18);

      // Special surface triggers
      const tp = bestSurf.piece.type;
      if (tp === 'bounce_pad') {
        r.vy = -660;
        r.grounded = false;
        if (callbacks && callbacks.onBounce) callbacks.onBounce(r);
      } else if (tp === 'boost_pad') {
        r.boostTimer = 0.55;
        r.vx = Math.max(r.vx, MAX_SPEED * 1.38);
      } else if (tp === 'honey') {
        r.slowTimer = 0.25;
      }
    } else {
      r.grounded = false;
    }

    // Fall off bottom of screen
    if (r.y > 765) {
      crashRacer(r, callbacks);
      return;
    }

    // Trap, Coin & Item Collisions
    const cx = r.x;
    const cy = r.y - 24;
    for (const p of pieces) {
      if (p.collected) continue;
      if (p.type === 'coin' && Math.hypot(cx - p.x, cy - p.y) < 34) {
        p.collected = true;
        r.coins += 1;
        if (callbacks && callbacks.onCoin) callbacks.onCoin(r, p);
      } else if (p.type === 'umbrella_item' && Math.hypot(cx - p.x, cy - p.y) < 36) {
        p.collected = true;
        r.umbrellas += 1;
        if (callbacks && callbacks.onCoin) callbacks.onCoin(r, p);
      } else if (p.type === 'sawblade' && Math.hypot(cx - p.x, cy - p.y) < 38) {
        crashRacer(r, callbacks, p);
        return;
      } else if (p.type === 'spike_bar') {
        const rot = ((p.rot || 0) * Math.PI) / 180;
        const dx = cx - p.x;
        const dy = cy - p.y;
        const lx = dx * Math.cos(-rot) - dy * Math.sin(-rot);
        const ly = dx * Math.sin(-rot) + dy * Math.cos(-rot);
        if (Math.abs(lx) < (p.w || 130) / 2 + 8 && Math.abs(ly) < 26) {
          crashRacer(r, callbacks, p);
          return;
        }
      } else if (p.type === 'pendulum') {
        const angle = Math.sin(time * 2.5 + (p.phase || 0)) * 1.05;
        const hx = p.x - Math.sin(angle) * 92;
        const hy = p.y + Math.cos(angle) * 92;
        if (Math.hypot(cx - hx, cy - hy) < 38) {
          crashRacer(r, callbacks, p);
          return;
        }
      }
    }

    // Finish Arch check
    if (Math.abs(r.x - finish.x) < 42 && Math.abs(r.y - finish.y) < 75) {
      r.finished = true;
      r.finishTime = time;
      if (callbacks && callbacks.onFinish) callbacks.onFinish(r);
    }
  }

  function crashRacer(r, callbacks, trap = null) {
    if (!r.alive) return;
    r.alive = false;
    if (callbacks && callbacks.onCrash) callbacks.onCrash(r, trap);
  }

  function computeAI(r, pieces, finish, dt) {
    if (r.aiJumpCd > 0) r.aiJumpCd -= dt;
    let jumpPressed = false;
    let jumpHeld = false;
    let accel = 1;

    // Look ahead 70px for traps or edge drop-offs
    const aheadX = r.x + 75;
    let hasGroundAhead = false;
    for (const p of pieces) {
      if (evalSurfaceForPiece(p, aheadX)) hasGroundAhead = true;
      if (p.type === 'sawblade' || p.type === 'spike_bar') {
        if (p.x > r.x && p.x - r.x < 95 && Math.abs(p.y - r.y) < 65) {
          if (r.grounded && r.aiJumpCd <= 0) {
            jumpPressed = true;
            r.aiJumpCd = 0.55;
          }
        }
      }
    }

    if (!hasGroundAhead && r.grounded && r.aiJumpCd <= 0 && r.x < finish.x - 90) {
      jumpPressed = true;
      r.aiJumpCd = 0.55;
    }

    if (!r.grounded && r.vy > 80 && r.y > 460) {
      jumpHeld = true;
    }

    if (r.x > finish.x + 15) accel = -1;
    return { accel, jumpPressed, jumpHeld };
  }

  return {
    createRacer,
    stepRacer
  };
})();

