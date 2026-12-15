/* =========================================================================
 * MINIGAMES.JS — WEB AUDIO SFX & 8 INTERACTIVE 12-SECOND TRAINING DRILLS
 * ========================================================================= */

var SFX = {
  enabled: true,
  ctx: null,

  init: function () {
    if (!this.ctx) {
      var AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume();
    }
  },

  tone: function (freq, dur, type, vol, slideTo) {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    try {
      var now = this.ctx.currentTime;
      var osc = this.ctx.createOscillator();
      var gain = this.ctx.createGain();
      osc.type = type || "sine";
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo) {
        osc.frequency.exponentialRampToValueAtTime(slideTo, now + dur);
      }
      gain.gain.setValueAtTime(vol || 0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + dur);
    } catch (e) {}
  },

  click: function () { this.tone(520, 0.06, "triangle", 0.06); },
  kick: function () { this.tone(150, 0.14, "sine", 0.16, 48); },
  pass: function () { this.tone(360, 0.08, "sine", 0.08, 220); },
  tackle: function () { this.tone(110, 0.18, "sawtooth", 0.12, 42); },
  whistle: function () {
    this.tone(2850, 0.12, "sine", 0.06);
    var self = this;
    setTimeout(function () { self.tone(2950, 0.22, "sine", 0.06); }, 140);
  },
  goal: function () {
    var notes = [523.25, 659.25, 783.99, 1046.5];
    var self = this;
    notes.forEach(function (n, idx) {
      setTimeout(function () { self.tone(n, 0.22, "triangle", 0.11); }, idx * 90);
    });
  },
  miss: function () { this.tone(210, 0.28, "sawtooth", 0.09, 120); },
  ultra: function () {
    var notes = [440, 554.37, 659.25, 880, 1108.73];
    var self = this;
    notes.forEach(function (n, idx) {
      setTimeout(function () { self.tone(n, 0.26, "sine", 0.12); }, idx * 70);
    });
  }
};

function toggleSound() {
  SFX.enabled = !SFX.enabled;
  var btn = document.getElementById("sound-toggle-btn");
  if (btn) btn.textContent = SFX.enabled ? "🔊" : "🔇";
  if (SFX.enabled) SFX.click();
}

var activeMiniGameCleanup = null;

function closeMiniGame() {
  if (activeMiniGameCleanup) {
    try { activeMiniGameCleanup(); } catch (e) {}
    activeMiniGameCleanup = null;
  }
  var modal = document.getElementById("minigame-modal");
  if (modal) modal.classList.add("hidden");
}

function finishMiniGame(drillId, scorePct) {
  var clamped = Math.max(0, Math.min(100, Math.round(scorePct)));
  var tier = clamped >= 80 ? "Gold" : clamped >= 50 ? "Silver" : "Bronze";
  var mult = clamped >= 80 ? 1.35 : clamped >= 50 ? 1.15 : 0.90;

  if (clamped >= 50) SFX.goal();
  else SFX.whistle();

  if (typeof state !== "undefined" && state) {
    if (!state.drillResults) state.drillResults = {};
    state.drillResults[drillId] = {
      score: clamped,
      tier: tier,
      mult: mult
    };
  }

  var box = document.getElementById("minigame-box");
  if (box) {
    var badgeCls = tier === "Gold" ? "badge-gold" : tier === "Silver" ? "badge-cyan" : "badge-slate";
    box.innerHTML =
      '<div style="text-align:center;padding:24px 12px;">' +
        '<span class="badge ' + badgeCls + '" style="font-size:13px;padding:5px 14px;">' + tier.toUpperCase() + ' MEDAL</span>' +
        '<h2 style="font-size:24px;margin:12px 0 6px;">Drill Score: ' + clamped + '%</h2>' +
        '<p style="color:var(--text-muted);font-size:13px;margin-bottom:18px;">Training Efficiency Multiplier: <strong style="color:#34d399;">' + mult.toFixed(2) + 'x</strong></p>' +
        '<button type="button" class="btn-primary" onclick="closeMiniGame(); if(typeof renderApp===\'function\') renderApp();">Save Drill Result</button>' +
      '</div>';
  }
}

function startTrainingDrill(drillId) {
  SFX.click();
  var drill = TRAINING_DRILLS.find(function (d) { return d.id === drillId; });
  if (!drill) return;

  var modal = document.getElementById("minigame-modal");
  var box = document.getElementById("minigame-box");
  if (!modal || !box) return;

  modal.classList.remove("hidden");
  box.innerHTML =
    '<div class="flex-between" style="margin-bottom:10px;">' +
      '<div>' +
        '<span class="badge badge-emerald">' + drill.primary + ' DRILL</span> ' +
        '<strong style="font-size:16px;margin-left:6px;">' + drill.name + '</strong>' +
      '</div>' +
      '<div class="flex-row">' +
        '<span id="mg-timer" class="badge badge-gold mono">12.0s</span>' +
        '<button type="button" class="btn-secondary" style="padding:5px 10px;" onclick="closeMiniGame()">✕</button>' +
      '</div>' +
    '</div>' +
    '<p id="mg-hint" style="font-size:12px;color:var(--text-muted);margin-bottom:10px;">' + drill.desc + '</p>' +
    '<div id="mg-stage"></div>';

  var stage = document.getElementById("mg-stage");
  var timerEl = document.getElementById("mg-timer");
  var duration = 12000;
  var startTime = performance.now();
  var finished = false;
  var rafId = null;

  function endDrill(scorePct) {
    if (finished) return;
    finished = true;
    if (rafId) cancelAnimationFrame(rafId);
    if (activeMiniGameCleanup) {
      try { activeMiniGameCleanup(); } catch (e) {}
      activeMiniGameCleanup = null;
    }
    finishMiniGame(drillId, scorePct);
  }

  /* -----------------------------------------------------------------------
   * 1. SHOOTING: TOP BINS SNIPER (Canvas)
   * ----------------------------------------------------------------------- */
  if (drillId === "drill_sho") {
    stage.innerHTML = '<canvas id="mg-canvas" width="620" height="320"></canvas>';
    var canvas = document.getElementById("mg-canvas");
    var ctx = canvas.getContext("2d");
    var hits = 0, shots = 0;
    var target = { x: 160, y: 95, r: 26, vx: 2.4 };
    var keeperX = 310, keeperDir = 1;
    var crosshair = { x: 310, y: 150 };

    function onMove(e) {
      var rect = canvas.getBoundingClientRect();
      crosshair.x = ((e.clientX - rect.left) / rect.width) * 620;
      crosshair.y = ((e.clientY - rect.top) / rect.height) * 320;
    }
    function onClick(e) {
      onMove(e);
      shots++;
      SFX.kick();
      var dx = crosshair.x - target.x;
      var dy = crosshair.y - target.y;
      var keeperHit = Math.abs(crosshair.x - keeperX) < 28 && crosshair.y > 110 && crosshair.y < 225;
      if (!keeperHit && Math.hypot(dx, dy) <= target.r + 12) {
        hits++;
        SFX.goal();
        target.x = 130 + Math.random() * 360;
        target.y = 75 + Math.random() * 95;
        target.vx = (Math.random() > 0.5 ? 1 : -1) * (2.2 + hits * 0.35);
      } else {
        SFX.miss();
      }
    }
    canvas.addEventListener("mousemove", onMove);
    canvas.addEventListener("click", onClick);
    activeMiniGameCleanup = function () {
      canvas.removeEventListener("mousemove", onMove);
      canvas.removeEventListener("click", onClick);
    };

    function loopSho(now) {
      var elapsed = now - startTime;
      var rem = Math.max(0, (duration - elapsed) / 1000);
      timerEl.textContent = rem.toFixed(1) + "s";
      if (elapsed >= duration) {
        var pct = Math.min(100, hits * 18 + (shots > 0 ? (hits / shots) * 20 : 0));
        return endDrill(pct);
      }
      target.x += target.vx;
      if (target.x < 130 || target.x > 490) target.vx *= -1;
      keeperX += keeperDir * 2.8;
      if (keeperX < 180 || keeperX > 440) keeperDir *= -1;

      ctx.fillStyle = "#064e3b";
      ctx.fillRect(0, 0, 620, 320);
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(0, 0, 620, 60);
      // Goal frame
      ctx.strokeStyle = "#f8fafc";
      ctx.lineWidth = 6;
      ctx.strokeRect(105, 60, 410, 165);
      // Target
      ctx.beginPath();
      ctx.arc(target.x, target.y, target.r, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(245, 158, 11, 0.85)";
      ctx.fill();
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = 2;
      ctx.stroke();
      // Keeper
      ctx.fillStyle = "#f43f5e";
      ctx.fillRect(keeperX - 18, 120, 36, 100);
      // Crosshair
      ctx.strokeStyle = "#34d399";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(crosshair.x, crosshair.y, 16, 0, Math.PI * 2);
      ctx.moveTo(crosshair.x - 22, crosshair.y); ctx.lineTo(crosshair.x + 22, crosshair.y);
      ctx.moveTo(crosshair.x, crosshair.y - 22); ctx.lineTo(crosshair.x, crosshair.y + 22);
      ctx.stroke();

      ctx.fillStyle = "#fff";
      ctx.font = "bold 15px sans-serif";
      ctx.fillText("Top-Corner Hits: " + hits + "   |   Click to Shoot!", 20, 295);
      rafId = requestAnimationFrame(loopSho);
    }
    rafId = requestAnimationFrame(loopSho);
  }

  /* -----------------------------------------------------------------------
   * 2. PASSING: TIKI-TAKA PINBALL (Canvas)
   * ----------------------------------------------------------------------- */
  else if (drillId === "drill_pas") {
    stage.innerHTML = '<canvas id="mg-canvas" width="620" height="320"></canvas>';
    var canvas2 = document.getElementById("mg-canvas");
    var ctx2 = canvas2.getContext("2d");
    var passes = 0;
    var nodes = [
      { x: 110, y: 90 }, { x: 310, y: 70 }, { x: 510, y: 95 },
      { x: 150, y: 230 }, { x: 310, y: 250 }, { x: 480, y: 225 }
    ];
    var activeIdx = 1;
    var ballPos = { x: 110, y: 90 };
    var defX = 310, defDir = 1;

    function onPassClick(e) {
      var rect = canvas2.getBoundingClientRect();
      var mx = ((e.clientX - rect.left) / rect.width) * 620;
      var my = ((e.clientY - rect.top) / rect.height) * 320;
      var tgt = nodes[activeIdx];
      if (Math.hypot(mx - tgt.x, my - tgt.y) <= 34) {
        SFX.pass();
        passes++;
        ballPos = { x: tgt.x, y: tgt.y };
        var next = Math.floor(Math.random() * nodes.length);
        if (next === activeIdx) next = (activeIdx + 1) % nodes.length;
        activeIdx = next;
      } else {
        SFX.miss();
      }
    }
    canvas2.addEventListener("click", onPassClick);
    activeMiniGameCleanup = function () { canvas2.removeEventListener("click", onPassClick); };

    function loopPas(now) {
      var elapsed = now - startTime;
      timerEl.textContent = Math.max(0, (duration - elapsed) / 1000).toFixed(1) + "s";
      if (elapsed >= duration) return endDrill(Math.min(100, passes * 11));

      defX += defDir * 3.4;
      if (defX < 140 || defX > 480) defDir *= -1;

      ctx2.fillStyle = "#064e3b";
      ctx2.fillRect(0, 0, 620, 320);
      ctx2.strokeStyle = "rgba(255,255,255,0.2)";
      ctx2.strokeRect(25, 25, 570, 270);

      // Defender
      ctx2.fillStyle = "#f43f5e";
      ctx2.beginPath();
      ctx2.arc(defX, 160, 18, 0, Math.PI * 2);
      ctx2.fill();

      nodes.forEach(function (n, idx) {
        var isTarget = idx === activeIdx;
        ctx2.beginPath();
        ctx2.arc(n.x, n.y, isTarget ? 24 : 16, 0, Math.PI * 2);
        ctx2.fillStyle = isTarget ? "#06b6d4" : "#1e293b";
        ctx2.fill();
        ctx2.strokeStyle = isTarget ? "#fff" : "#64748b";
        ctx2.lineWidth = isTarget ? 3 : 1.5;
        ctx2.stroke();
      });

      // Ball
      ctx2.fillStyle = "#fbbf24";
      ctx2.beginPath();
      ctx2.arc(ballPos.x, ballPos.y, 9, 0, Math.PI * 2);
      ctx2.fill();

      ctx2.fillStyle = "#fff";
      ctx2.font = "bold 15px sans-serif";
      ctx2.fillText("Completed Passes: " + passes + "   |   Click Glowing Cyan Teammates!", 20, 305);
      rafId = requestAnimationFrame(loopPas);
    }
    rafId = requestAnimationFrame(loopPas);
  }

  /* -----------------------------------------------------------------------
   * 3. DRIBBLING: DEFENDER SLALOM & NUTMEG (Canvas)
   * ----------------------------------------------------------------------- */
  else if (drillId === "drill_dri") {
    stage.innerHTML = '<canvas id="mg-canvas" width="620" height="320"></canvas>';
    var canvas3 = document.getElementById("mg-canvas");
    var ctx3 = canvas3.getContext("2d");
    var px = 310, score = 0;
    var cones = [];
    for (var i = 0; i < 6; i++) {
      cones.push({ x: 100 + Math.random() * 420, y: -i * 95, passed: false });
    }
    function onMoveDri(e) {
      var rect = canvas3.getBoundingClientRect();
      px = Math.max(40, Math.min(580, ((e.clientX - rect.left) / rect.width) * 620));
    }
    canvas3.addEventListener("mousemove", onMoveDri);
    activeMiniGameCleanup = function () { canvas3.removeEventListener("mousemove", onMoveDri); };

    function loopDri(now) {
      var elapsed = now - startTime;
      timerEl.textContent = Math.max(0, (duration - elapsed) / 1000).toFixed(1) + "s";
      if (elapsed >= duration) return endDrill(Math.max(15, Math.min(100, 50 + score * 6)));

      ctx3.fillStyle = "#064e3b";
      ctx3.fillRect(0, 0, 620, 320);

      cones.forEach(function (c) {
        c.y += 4.2;
        if (!c.passed && c.y > 265) {
          c.passed = true;
          if (Math.abs(px - c.x) < 28) {
            score -= 2;
            SFX.tackle();
          } else {
            score += 1;
            SFX.pass();
          }
        }
        if (c.y > 340) {
          c.y = -40;
          c.x = 70 + Math.random() * 480;
          c.passed = false;
        }
        ctx3.fillStyle = "#f43f5e";
        ctx3.beginPath();
        ctx3.arc(c.x, c.y, 17, 0, Math.PI * 2);
        ctx3.fill();
      });

      ctx3.fillStyle = "#a855f7";
      ctx3.beginPath();
      ctx3.arc(px, 265, 16, 0, Math.PI * 2);
      ctx3.fill();
      ctx3.strokeStyle = "#fff";
      ctx3.stroke();

      ctx3.fillStyle = "#fff";
      ctx3.font = "bold 15px sans-serif";
      ctx3.fillText("Defenders Beaten: " + Math.max(0, score) + "   |   Move Mouse to Weave!", 20, 28);
      rafId = requestAnimationFrame(loopDri);
    }
    rafId = requestAnimationFrame(loopDri);
  }

  /* -----------------------------------------------------------------------
   * 4. PACE: SPRINT & HURDLE RHYTHM (Buttons / Keys)
   * ----------------------------------------------------------------------- */
  else if (drillId === "drill_pac") {
    var strides = 0, lastSide = "";
    stage.innerHTML =
      '<div class="subcard" style="text-align:center;padding:22px;">' +
        '<div style="font-size:13px;color:var(--text-muted);margin-bottom:8px;">Alternate LEFT and RIGHT rapidly (or press A / D keys) to hit top sprint speed!</div>' +
        '<div id="pac-meters" class="mono" style="font-size:32px;font-weight:900;color:#34d399;margin:14px 0;">0.0 m</div>' +
        '<div class="flex-row" style="justify-content:center;gap:16px;">' +
          '<button type="button" id="btn-left" class="btn-secondary" style="padding:16px 32px;font-size:16px;">◀ LEFT (A)</button>' +
          '<button type="button" id="btn-right" class="btn-secondary" style="padding:16px 32px;font-size:16px;">RIGHT (D) ▶</button>' +
        '</div>' +
      '</div>';

    function step(side) {
      if (side !== lastSide) {
        lastSide = side;
        strides++;
        SFX.click();
        var mEl = document.getElementById("pac-meters");
        if (mEl) mEl.textContent = (strides * 1.45).toFixed(1) + " m";
      }
    }
    function onKeyPac(e) {
      if (e.key === "a" || e.key === "A" || e.key === "ArrowLeft") step("L");
      if (e.key === "d" || e.key === "D" || e.key === "ArrowRight") step("R");
    }
    document.getElementById("btn-left").onclick = function () { step("L"); };
    document.getElementById("btn-right").onclick = function () { step("R"); };
    window.addEventListener("keydown", onKeyPac);
    activeMiniGameCleanup = function () { window.removeEventListener("keydown", onKeyPac); };

    function loopPac(now) {
      var elapsed = now - startTime;
      timerEl.textContent = Math.max(0, (duration - elapsed) / 1000).toFixed(1) + "s";
      if (elapsed >= duration) return endDrill(Math.min(100, Math.round((strides / 68) * 100)));
      rafId = requestAnimationFrame(loopPac);
    }
    rafId = requestAnimationFrame(loopPac);
  }

  /* -----------------------------------------------------------------------
   * 5. PHYSICAL: IRON BARBELL BALANCE (Hold / Tap Zone)
   * ----------------------------------------------------------------------- */
  else if (drillId === "drill_phy") {
    var pos = 50, vel = 0, pressing = false, inZoneFrames = 0, totalFrames = 0;
    stage.innerHTML =
      '<div class="subcard" style="text-align:center;padding:24px;">' +
        '<div style="font-size:13px;color:var(--text-muted);margin-bottom:14px;">Hold the button (or Spacebar) to lift the bar and keep it inside the <strong style="color:#34d399;">GREEN ZONE</strong>!</div>' +
        '<div style="position:relative;height:36px;background:#1e293b;border-radius:10px;overflow:hidden;border:1px solid #475569;margin-bottom:18px;">' +
          '<div style="position:absolute;left:36%;width:28%;top:0;bottom:0;background:rgba(16,185,129,0.28);border-left:2px solid #34d399;border-right:2px solid #34d399;"></div>' +
          '<div id="phy-marker" style="position:absolute;left:50%;top:3px;bottom:3px;width:12px;margin-left:-6px;background:#fbbf24;border-radius:4px;"></div>' +
        '</div>' +
        '<button type="button" id="phy-hold-btn" class="btn-primary" style="padding:14px 36px;">HOLD TO PUSH BARBELL</button>' +
      '</div>';

    var holdBtn = document.getElementById("phy-hold-btn");
    holdBtn.onmousedown = function () { pressing = true; };
    holdBtn.onmouseup = function () { pressing = false; };
    holdBtn.onmouseleave = function () { pressing = false; };
    function onKeyPhyDown(e) { if (e.code === "Space") pressing = true; }
    function onKeyPhyUp(e) { if (e.code === "Space") pressing = false; }
    window.addEventListener("keydown", onKeyPhyDown);
    window.addEventListener("keyup", onKeyPhyUp);
    activeMiniGameCleanup = function () {
      window.removeEventListener("keydown", onKeyPhyDown);
      window.removeEventListener("keyup", onKeyPhyUp);
    };

    function loopPhy(now) {
      var elapsed = now - startTime;
      timerEl.textContent = Math.max(0, (duration - elapsed) / 1000).toFixed(1) + "s";
      if (elapsed >= duration) return endDrill(Math.round((inZoneFrames / Math.max(1, totalFrames)) * 100));

      vel += pressing ? 0.42 : -0.36;
      vel += (Math.random() - 0.5) * 0.25;
      vel *= 0.92;
      pos = Math.max(4, Math.min(96, pos + vel));
      totalFrames++;
      if (pos >= 36 && pos <= 64) inZoneFrames++;

      var mk = document.getElementById("phy-marker");
      if (mk) mk.style.left = pos + "%";
      rafId = requestAnimationFrame(loopPhy);
    }
    rafId = requestAnimationFrame(loopPhy);
  }

  /* -----------------------------------------------------------------------
   * 6. HEADING: CROSS-BOX HEADER TIMING (Canvas)
   * ----------------------------------------------------------------------- */
  else if (drillId === "drill_hea") {
    stage.innerHTML = '<canvas id="mg-canvas" width="620" height="300"></canvas>';
    var canvas6 = document.getElementById("mg-canvas");
    var ctx6 = canvas6.getContext("2d");
    var ballX = 40, ballSpeed = 6.2, headers = 0;

    function triggerHeader() {
      SFX.kick();
      if (Math.abs(ballX - 310) <= 36) {
        headers++;
        SFX.goal();
        ballX = 30;
        ballSpeed = 6.0 + headers * 0.55;
      } else {
        SFX.miss();
      }
    }
    function onKeyHea(e) { if (e.code === "Space") triggerHeader(); }
    canvas6.addEventListener("click", triggerHeader);
    window.addEventListener("keydown", onKeyHea);
    activeMiniGameCleanup = function () {
      canvas6.removeEventListener("click", triggerHeader);
      window.removeEventListener("keydown", onKeyHea);
    };

    function loopHea(now) {
      var elapsed = now - startTime;
      timerEl.textContent = Math.max(0, (duration - elapsed) / 1000).toFixed(1) + "s";
      if (elapsed >= duration) return endDrill(Math.min(100, headers * 20));

      ballX += ballSpeed;
      if (ballX > 610) ballX = 20;
      var arcY = 170 - Math.sin((ballX / 620) * Math.PI) * 95;

      ctx6.fillStyle = "#064e3b";
      ctx6.fillRect(0, 0, 620, 300);
      // Sweet spot ring
      ctx6.strokeStyle = "#fbbf24";
      ctx6.lineWidth = 3;
      ctx6.beginPath();
      ctx6.arc(310, 78, 34, 0, Math.PI * 2);
      ctx6.stroke();

      // Ball
      ctx6.fillStyle = "#fff";
      ctx6.beginPath();
      ctx6.arc(ballX, arcY, 13, 0, Math.PI * 2);
      ctx6.fill();

      ctx6.fillStyle = "#fff";
      ctx6.font = "bold 15px sans-serif";
      ctx6.fillText("Bullet Headers Scored: " + headers + "   |   Click or Space when ball enters Gold Ring!", 20, 275);
      rafId = requestAnimationFrame(loopHea);
    }
    rafId = requestAnimationFrame(loopHea);
  }

  /* -----------------------------------------------------------------------
   * 7. DEFENDING: LAST-MAN SLIDE TACKLE (Canvas)
   * ----------------------------------------------------------------------- */
  else if (drillId === "drill_def") {
    stage.innerHTML = '<canvas id="mg-canvas" width="620" height="300"></canvas>';
    var canvas7 = document.getElementById("mg-canvas");
    var ctx7 = canvas7.getContext("2d");
    var attX = 40, attSpeed = 5.8, tackles = 0;

    function triggerTackle() {
      SFX.tackle();
      if (Math.abs(attX - 310) <= 38) {
        tackles++;
        SFX.goal();
        attX = 30;
        attSpeed = 5.8 + tackles * 0.5;
      } else {
        SFX.miss();
      }
    }
    function onKeyDef(e) { if (e.code === "Space") triggerTackle(); }
    canvas7.addEventListener("click", triggerTackle);
    window.addEventListener("keydown", onKeyDef);
    activeMiniGameCleanup = function () {
      canvas7.removeEventListener("click", triggerTackle);
      window.removeEventListener("keydown", onKeyDef);
    };

    function loopDef(now) {
      var elapsed = now - startTime;
      timerEl.textContent = Math.max(0, (duration - elapsed) / 1000).toFixed(1) + "s";
      if (elapsed >= duration) return endDrill(Math.min(100, tackles * 20));

      attX += attSpeed;
      if (attX > 610) attX = 20;

      ctx7.fillStyle = "#064e3b";
      ctx7.fillRect(0, 0, 620, 300);
      // Tackle zone
      ctx7.fillStyle = "rgba(20, 184, 166, 0.25)";
      ctx7.fillRect(272, 95, 76, 110);
      ctx7.strokeStyle = "#14b8a6";
      ctx7.strokeRect(272, 95, 76, 110);

      // Striker
      ctx7.fillStyle = "#f43f5e";
      ctx7.beginPath();
      ctx7.arc(attX, 150, 18, 0, Math.PI * 2);
      ctx7.fill();

      ctx7.fillStyle = "#fff";
      ctx7.font = "bold 15px sans-serif";
      ctx7.fillText("Clean Tackles: " + tackles + "   |   Click or Space when Striker enters Teal Box!", 20, 275);
      rafId = requestAnimationFrame(loopDef);
    }
    rafId = requestAnimationFrame(loopDef);
  }

  /* -----------------------------------------------------------------------
   * 8. MENTAL: TACTICAL WHITEBOARD MEMORY (Sequence Grid)
   * ----------------------------------------------------------------------- */
  else {
    var seq = [0, 1, 2, 3, 4, 5].sort(function () { return Math.random() - 0.5; }).slice(0, 5);
    var userIdx = 0, showing = true, correctCount = 0;

    var gridHtml = '<div class="subcard" style="text-align:center;"><div id="men-status" style="font-weight:800;color:#fbbf24;margin-bottom:12px;">Memorize the 5-node tactical sequence...</div><div class="grid-3" style="max-width:420px;margin:0 auto;">';
    for (var n = 0; n < 6; n++) {
      gridHtml += '<button type="button" class="btn-secondary men-node" data-idx="' + n + '" style="height:68px;font-size:18px;">#' + (n + 1) + '</button>';
    }
    gridHtml += '</div></div>';
    stage.innerHTML = gridHtml;

    var btns = stage.querySelectorAll(".men-node");
    seq.forEach(function (nodeIdx, stepOrder) {
      setTimeout(function () {
        btns.forEach(function (b) { b.style.background = ""; });
        if (btns[nodeIdx]) {
          btns[nodeIdx].style.background = "#06b6d4";
          SFX.pass();
        }
      }, stepOrder * 450 + 250);
    });

    setTimeout(function () {
      btns.forEach(function (b) { b.style.background = ""; });
      showing = false;
      var st = document.getElementById("men-status");
      if (st) st.textContent = "Now click the 5 nodes in the EXACT order!";
    }, seq.length * 450 + 450);

    btns.forEach(function (btn) {
      btn.onclick = function () {
        if (showing) return;
        var picked = parseInt(btn.getAttribute("data-idx"), 10);
        if (picked === seq[userIdx]) {
          btn.style.background = "#10b981";
          SFX.pass();
          correctCount++;
          userIdx++;
          if (userIdx >= seq.length) {
            endDrill(100);
          }
        } else {
          btn.style.background = "#f43f5e";
          SFX.miss();
          endDrill(Math.round((correctCount / seq.length) * 85));
        }
      };
    });

    function loopMen(now) {
      var elapsed = now - startTime;
      timerEl.textContent = Math.max(0, (duration - elapsed) / 1000).toFixed(1) + "s";
      if (elapsed >= duration) return endDrill(Math.round((correctCount / seq.length) * 100));
      rafId = requestAnimationFrame(loopMen);
    }
    rafId = requestAnimationFrame(loopMen);
  }
}
