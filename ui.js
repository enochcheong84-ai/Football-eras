/* =========================================================================
 * UI.JS — SCREEN RENDERING, HEADER SYNC, CREATION WIZARD & HALL OF FAME
 * ========================================================================= */

window.onerror = function (msg, url, lineNo) {
  var banner = document.getElementById("fatal-error-banner");
  if (banner) {
    banner.classList.remove("hidden");
    banner.textContent = "Runtime Error: " + msg + " (Line " + lineNo + ")";
  }
};

var createDraft = {
  name: "Lucas Silva",
  nat: "BRA",
  pos: "WNG",
  eraId: "commercial_boom",
  startYear: 1993,
  clubId: "ajax"
};

function randomizePlayerName() {
  SFX.click();
  var fn = FIRST_NAMES[Math.floor(Math.random() * FIRST_NAMES.length)];
  var ln = LAST_NAMES[Math.floor(Math.random() * LAST_NAMES.length)];
  createDraft.name = fn + " " + ln;
  renderApp();
}

function selectCreateEra(eraId) {
  SFX.click();
  var era = getEraById(eraId);
  createDraft.eraId = era.id;
  createDraft.startYear = era.defaultYear;
  renderApp();
}

function selectCreatePos(posKey) {
  SFX.click();
  if (POSITIONS[posKey]) {
    createDraft.pos = posKey;
    renderApp();
  }
}

function updateCreateField(field, value) {
  if (field === "startYear") {
    var era = getEraById(createDraft.eraId);
    var yr = parseInt(value, 10) || era.defaultYear;
    createDraft.startYear = Math.max(era.startYear, Math.min(Math.min(era.endYear, 2030), yr));
  } else {
    createDraft[field] = value;
  }
}

function submitCreateForm() {
  var nameInput = document.getElementById("inp-player-name");
  if (nameInput && nameInput.value.trim()) {
    createDraft.name = nameInput.value.trim();
  }
  startNewCareer(createDraft);
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function updateCareerHeader() {
  var hdr = document.getElementById("career-header");
  if (!hdr) return;

  if (!state.player || state.screen === "create" || state.screen === "hall_of_fame") {
    hdr.classList.add("hidden");
    return;
  }

  hdr.classList.remove("hidden");
  var p = state.player;
  var era = getEraByYear(p.year);
  var club = getClubById(p.clubId);
  var ovr = calcEffectiveOvr(p);
  var ultraCount = (p.unlockedUltras || []).length;

  document.getElementById("hdr-pos").textContent = p.pos;
  document.getElementById("hdr-ultras").textContent = ultraCount + "/" + ULTRA_SKILLS.length + "★";
  document.getElementById("hdr-name").textContent = p.name;
  document.getElementById("hdr-nat").textContent = p.nat;
  document.getElementById("hdr-era").textContent = era.name;

  var shiftPill = document.getElementById("hdr-shift-pill");
  if (shiftPill) {
    if (p.eraShifted) shiftPill.classList.remove("hidden");
    else shiftPill.classList.add("hidden");
  }

  document.getElementById("hdr-age").textContent = p.age;
  document.getElementById("hdr-year").textContent = p.year;
  document.getElementById("hdr-club").textContent = club.name;
  document.getElementById("hdr-contract").textContent = "(" + p.contractYears + "y)";
  document.getElementById("hdr-ovr").textContent = ovr;
  document.getElementById("hdr-fit").textContent = p.fit + "%";
  document.getElementById("hdr-mor").textContent = p.mor + "%";
  document.getElementById("hdr-wage").textContent = formatMoney(p.wage) + "/wk";
  document.getElementById("hdr-bank").textContent = formatMoney(p.bank);
  document.getElementById("hdr-cups").textContent = p.cups;
  document.getElementById("hdr-bdor").textContent = p.ballonDors;
}

function renderApp() {
  // Sync mini-game drill results into active season state if present
  if (state.season && state.drillResults) {
    if (!state.season.drillResults) state.season.drillResults = {};
    Object.keys(state.drillResults).forEach(function (k) {
      state.season.drillResults[k] = state.drillResults[k];
    });
  }

  updateCareerHeader();

  var root = document.getElementById("app-root");
  if (!root) return;

  if (state.screen === "create") {
    root.innerHTML = renderCreateScreen();
  } else if (state.screen === "hub") {
    root.innerHTML = renderHubScreen();
  } else if (state.screen === "match") {
    root.innerHTML = renderMatchScreen();
  } else if (state.screen === "summary") {
    root.innerHTML = renderSummaryScreen();
  } else if (state.screen === "hall_of_fame") {
    root.innerHTML = renderHallOfFameScreen();
  }
}

/* =========================================================================
 * 1. CREATE PLAYER & ERA WIZARD
 * ========================================================================= */
function renderCreateScreen() {
  var selectedEra = getEraById(createDraft.eraId);
  var selectedPos = POSITIONS[createDraft.pos] || POSITIONS.WNG;

  var eraCardsHtml = ERAS.map(function (era) {
    var active = era.id === createDraft.eraId;
    var borderStyle = active
      ? "border:2px solid var(--emerald);background:rgba(16,185,129,0.12);"
      : "border:1px solid var(--border-subtle);background:var(--bg-base);";
    return (
      '<div onclick="selectCreateEra(\'' + era.id + '\')" style="cursor:pointer;border-radius:13px;padding:12px;' + borderStyle + '">' +
        '<div class="badge ' + (active ? 'badge-emerald' : 'badge-slate') + '" style="margin-bottom:6px;">' + era.years + '</div>' +
        '<div style="font-weight:800;font-size:14px;color:#fff;margin-bottom:4px;">' + era.name + '</div>' +
        '<div style="font-size:11px;color:var(--text-muted);">' + era.tagline + '</div>' +
      '</div>'
    );
  }).join("");

  var rulesHtml = selectedEra.rules.map(function (r) {
    return '<li style="margin-bottom:4px;color:#cbd5e1;font-size:12px;">' + r + '</li>';
  }).join("");

  var posKeys = Object.keys(POSITIONS);
  var posCardsHtml = posKeys.map(function (pk) {
    var pm = POSITIONS[pk];
    var active = pk === createDraft.pos;
    var isNew = (pk === "WNG" || pk === "CDM" || pk === "FB");
    // Top 3 weighted attributes
    var sortedW = Object.keys(pm.weights).sort(function (a, b) { return pm.weights[b] - pm.weights[a]; }).slice(0, 3);
    var style = active
      ? "border:2px solid var(--emerald);background:rgba(16,185,129,0.12);"
      : "border:1px solid var(--border-subtle);background:var(--bg-base);";

    return (
      '<div onclick="selectCreatePos(\'' + pk + '\')" style="cursor:pointer;border-radius:12px;padding:10px;' + style + '">' +
        '<div class="flex-between" style="margin-bottom:4px;">' +
          '<strong style="font-size:14px;color:' + (active ? '#34d399' : '#fff') + ';">' + pk + '</strong>' +
          (isNew ? '<span class="badge badge-gold" style="font-size:9px;padding:2px 6px;">NEW</span>' : '') +
        '</div>' +
        '<div style="font-size:12px;font-weight:700;color:#e2e8f0;margin-bottom:4px;">' + pm.label + '</div>' +
        '<div style="font-size:10px;color:var(--text-muted);">Key: ' + sortedW.join(" • ") + '</div>' +
      '</div>'
    );
  }).join("");

  var natOptions = NATIONALITIES.map(function (n) {
    return '<option value="' + n.code + '"' + (n.code === createDraft.nat ? ' selected' : '') + '>' + n.flag + ' ' + n.name + ' (' + n.cup + ')</option>';
  }).join("");

  var clubOptions = CLUBS.map(function (c) {
    return '<option value="' + c.id + '"' + (c.id === createDraft.clubId ? ' selected' : '') + '>' + c.name + ' (' + c.league + ' • ' + c.baseRating + ' OVR)</option>';
  }).join("");

  var statPreviewHtml = SKILLS_META.map(function (s) {
    var val = selectedPos.baseStats[s.key] || 60;
    return (
      '<div class="stat-pill">' +
        '<div style="font-size:10px;color:var(--text-muted);font-weight:800;">' + s.key + '</div>' +
        '<div class="mono" style="font-size:14px;font-weight:900;color:' + s.color + ';">~' + val + '</div>' +
      '</div>'
    );
  }).join("");

  return (
    '<div style="max-width:1040px;margin:0 auto;">' +
      '<div class="flex-between" style="margin-bottom:16px;">' +
        '<div>' +
          '<span class="badge badge-emerald">HISTORICAL CAREER SIMULATOR</span>' +
          '<h1 style="font-size:28px;font-weight:900;letter-spacing:-0.02em;margin-top:4px;">FootLife: Eras</h1>' +
          '<p style="color:var(--text-muted);font-size:13px;">Rise from a 16-year-old academy prospect to a Ballon d\'Or immortal across 70+ years of football history.</p>' +
        '</div>' +
        '<div class="flex-row">' +
          '<button type="button" class="btn-secondary" onclick="state.screen=\'hall_of_fame\';renderApp();">🏆 Hall of Fame (' + state.hallOfFame.length + ')</button>' +
        '</div>' +
      '</div>' +

      '<div class="card" style="margin-bottom:16px;">' +
        '<div class="section-title">1. Choose Your Football Era</div>' +
        '<div class="era-grid" style="margin-bottom:14px;">' + eraCardsHtml + '</div>' +
        '<div class="subcard flex-between">' +
          '<div>' +
            '<strong style="font-size:13px;color:#34d399;">' + selectedEra.name + ' Era Rules:</strong>' +
            '<ul style="padding-left:18px;margin-top:6px;">' + rulesHtml + '</ul>' +
          '</div>' +
          '<div style="min-width:160px;">' +
            '<label style="display:block;font-size:11px;font-weight:800;color:var(--text-muted);margin-bottom:4px;">STARTING YEAR</label>' +
            '<input type="number" min="' + selectedEra.startYear + '" max="' + Math.min(selectedEra.endYear, 2030) + '" value="' + createDraft.startYear + '" onchange="updateCreateField(\'startYear\', this.value)" />' +
          '</div>' +
        '</div>' +
      '</div>' +

      '<div class="card">' +
        '<div class="section-title">2. Create Your Wonderkid (Age 16)</div>' +
        '<div class="grid-3" style="margin-bottom:16px;">' +
          '<div>' +
            '<label style="display:block;font-size:11px;font-weight:800;color:var(--text-muted);margin-bottom:5px;">PLAYER NAME</label>' +
            '<div class="flex-row">' +
              '<input type="text" id="inp-player-name" value="' + escapeHtml(createDraft.name) + '" oninput="updateCreateField(\'name\', this.value)" />' +
              '<button type="button" class="btn-secondary" onclick="randomizePlayerName()">🎲</button>' +
            '</div>' +
          '</div>' +
          '<div>' +
            '<label style="display:block;font-size:11px;font-weight:800;color:var(--text-muted);margin-bottom:5px;">NATIONALITY</label>' +
            '<select onchange="updateCreateField(\'nat\', this.value)">' + natOptions + '</select>' +
          '</div>' +
          '<div>' +
            '<label style="display:block;font-size:11px;font-weight:800;color:var(--text-muted);margin-bottom:5px;">STARTING ACADEMY CLUB</label>' +
            '<select onchange="updateCreateField(\'clubId\', this.value)">' + clubOptions + '</select>' +
          '</div>' +
        '</div>' +

        '<label style="display:block;font-size:11px;font-weight:800;color:var(--text-muted);margin-bottom:8px;">SELECT POSITION (7 ROLES WITH UNIQUE MATCH SCENARIOS)</label>' +
        '<div class="grid-4" style="margin-bottom:16px;">' + posCardsHtml + '</div>' +

        '<div class="subcard" style="margin-bottom:18px;">' +
          '<div style="font-size:11px;font-weight:800;color:var(--text-muted);margin-bottom:8px;">ESTIMATED STARTING ATTRIBUTES (' + selectedPos.label.toUpperCase() + ')</div>' +
          '<div class="grid-4">' + statPreviewHtml + '</div>' +
        '</div>' +

        '<div style="text-align:right;">' +
          '<button type="button" class="btn-primary" style="font-size:15px;padding:14px 28px;" onclick="submitCreateForm()">⚽ Sign Pro Contract & Start Career</button>' +
        '</div>' +
      '</div>' +
    '</div>'
  );
}

/* =========================================================================
 * 2. CAREER HUB (PRE-SEASON TRAINING & SEASON FIXTURES)
 * ========================================================================= */
function renderHubScreen() {
  var p = state.player;
  var s = state.season;
  var era = getEraByYear(p.year);
  var posMeta = POSITIONS[p.pos] || POSITIONS.ST;

  // Left side content depends on season phase
  var leftColumnHtml = "";

  if (s.phase === "training") {
    var intensityHtml = INTENSITIES.map(function (it) {
      var active = s.intensity === it.id;
      return (
        '<button type="button" onclick="setTrainingIntensity(\'' + it.id + '\')" class="' + (active ? 'btn-primary' : 'btn-secondary') + '" style="text-align:left;padding:10px 12px;">' +
          '<div style="font-size:13px;font-weight:800;">' + it.name + '</div>' +
          '<div style="font-size:11px;opacity:0.85;margin-top:2px;">' + it.desc + '</div>' +
        '</button>'
      );
    }).join("");

    // Check active combo
    var comboBanner = "";
    DRILL_COMBOS.forEach(function (c) {
      if (s.selectedDrills.indexOf(c.req[0]) !== -1 && s.selectedDrills.indexOf(c.req[1]) !== -1) {
        comboBanner =
          '<div class="subcard" style="border-color:rgba(245,158,11,0.55);background:rgba(245,158,11,0.1);margin-bottom:12px;">' +
            '<span class="badge badge-gold">SYNERGY COMBO ACTIVE</span> ' +
            '<strong style="font-size:13px;color:#fbbf24;margin-left:6px;">' + c.name + ':</strong> ' +
            '<span style="font-size:12px;color:#fef3c7;">' + c.desc + '</span>' +
          '</div>';
      }
    });

    var drillsHtml = TRAINING_DRILLS.map(function (d) {
      var isSelected = s.selectedDrills.indexOf(d.id) !== -1;
      var isRec = posMeta.drills.indexOf(d.id) !== -1;
      var res = s.drillResults && s.drillResults[d.id];
      var borderStyle = isSelected
        ? "border:2px solid var(--emerald);background:rgba(16,185,129,0.10);"
        : "border:1px solid var(--border-subtle);background:var(--bg-base);";

      var medalHtml = res
        ? '<span class="badge ' + (res.tier === 'Gold' ? 'badge-gold' : res.tier === 'Silver' ? 'badge-cyan' : 'badge-slate') + '">' + res.tier + ' (' + res.mult.toFixed(2) + 'x)</span>'
        : '<span class="badge badge-slate">No Drill Played (0.85x)</span>';

      return (
        '<div style="border-radius:13px;padding:12px;' + borderStyle + '">' +
          '<div class="flex-between" style="margin-bottom:6px;">' +
            '<div class="flex-row">' +
              '<span class="badge badge-emerald">' + d.primary + ' +' + d.primaryGain.toFixed(2) + '</span>' +
              '<span class="badge badge-slate">' + d.secondary + ' +' + d.secondaryGain.toFixed(2) + '</span>' +
              (isRec ? '<span class="badge badge-cyan">REC</span>' : '') +
            '</div>' +
            '<button type="button" class="' + (isSelected ? 'btn-primary' : 'btn-secondary') + '" style="padding:5px 10px;font-size:11px;" onclick="toggleDrillSelection(\'' + d.id + '\')">' +
              (isSelected ? '✓ Selected' : '+ Select') +
            '</button>' +
          '</div>' +
          '<div style="font-weight:800;font-size:14px;margin-bottom:4px;">' + d.name + '</div>' +
          '<div style="font-size:11px;color:var(--text-muted);margin-bottom:10px;">' + d.desc + '</div>' +
          '<div class="flex-between">' +
            medalHtml +
            '<button type="button" class="btn-gold" onclick="startTrainingDrill(\'' + d.id + '\')">🎮 Play 12s Drill</button>' +
          '</div>' +
        '</div>'
      );
    }).join("");

    leftColumnHtml =
      '<div class="card">' +
        '<div class="flex-between" style="margin-bottom:10px;">' +
          '<div>' +
            '<span class="badge badge-cyan">PHASE 1 • PRE-SEASON CAMP</span>' +
            '<h2 style="font-size:20px;margin-top:4px;">' + p.year + ' Training Focus (' + s.selectedDrills.length + '/2 Drills)</h2>' +
          '</div>' +
          '<button type="button" class="btn-primary" onclick="executeTrainingCamp()" ' + (s.selectedDrills.length === 0 ? 'disabled style="opacity:0.5;"' : '') + '>' +
            'Complete Camp & Kick Off Season ▶' +
          '</button>' +
        '</div>' +
        '<p style="font-size:12px;color:var(--text-muted);margin-bottom:12px;">Pick up to 2 training drills and play their 12-second mini-games to earn Gold multipliers before the season starts.</p>' +
        '<div class="grid-3" style="margin-bottom:14px;">' + intensityHtml + '</div>' +
        comboBanner +
        '<div class="grid-2">' + drillsHtml + '</div>' +
      '</div>';
  } else {
    // Matches Phase
    var reportHtml = "";
    if (s.trainingReport) {
      var tr = s.trainingReport;
      var changesText = tr.statChanges.length > 0
        ? tr.statChanges.map(function (c) { return c.key + " " + (c.delta > 0 ? "+" + c.delta : c.delta); }).join(" • ")
        : "Maintained baseline conditioning";

      var ultraNotice = tr.newUltras.length > 0
        ? '<div style="margin-top:8px;color:#fbbf24;font-weight:800;">⚡ NEW ULTRA SKILL UNLOCKED: ' + tr.newUltras.map(function (u) { return u.name; }).join(", ") + '!</div>'
        : '';

      reportHtml =
        '<div class="subcard" style="margin-bottom:14px;border-color:rgba(16,185,129,0.4);">' +
          '<div class="flex-between">' +
            '<strong style="font-size:13px;color:#34d399;">Pre-Season Camp Complete (' + tr.intensityName + ')</strong>' +
            (tr.injured ? '<span class="badge badge-rose">Minor Camp Knock (-16% Fit)</span>' : '<span class="badge badge-emerald">Match Sharp</span>') +
          '</div>' +
          '<div style="font-size:12px;color:#cbd5e1;margin-top:4px;">Attribute Gains: <strong>' + changesText + '</strong></div>' +
          ultraNotice +
        '</div>';
    }

    var allPlayed = s.matches.every(function (m) { return m.played; });
    var matchesHtml = s.matches.map(function (m, idx) {
      var isNext = !m.played && idx === s.currentMatchIdx;
      var actionBtn = "";
      if (m.played) {
        actionBtn = '<span class="badge ' + (m.won ? 'badge-emerald' : 'badge-slate') + '">' + m.resultText + '</span>';
      } else if (isNext) {
        actionBtn = '<button type="button" class="btn-primary" style="padding:8px 14px;font-size:12px;" onclick="openMatch(' + idx + ')">⚽ Play Key Moments</button>';
      } else {
        actionBtn = '<span class="badge badge-slate">Upcoming</span>';
      }

      return (
        '<div class="subcard flex-between" style="margin-bottom:10px;' + (isNext ? 'border-color:var(--emerald);' : '') + '">' +
          '<div>' +
            '<div style="font-size:11px;font-weight:800;color:var(--text-muted);">' + m.comp + '</div>' +
            '<div style="font-size:15px;font-weight:800;margin-top:2px;">vs ' + m.oppName + ' <span class="mono" style="font-size:12px;color:var(--text-muted);">(' + m.oppRating + ' OVR)</span></div>' +
          '</div>' +
          '<div>' + actionBtn + '</div>' +
        '</div>'
      );
    }).join("");

    var finishSeasonBanner = allPlayed
      ? '<div class="subcard" style="text-align:center;border-color:var(--gold);background:rgba(245,158,11,0.12);margin-top:14px;">' +
          '<div style="font-weight:800;font-size:15px;color:#fbbf24;margin-bottom:8px;">All Key Fixtures Completed!</div>' +
          '<button type="button" class="btn-primary" onclick="finishSeason()">🏆 Simulate Rest of Season & Ballon d\'Or Gala</button>' +
        '</div>'
      : '';

    leftColumnHtml =
      '<div class="card">' +
        '<div class="flex-between" style="margin-bottom:12px;">' +
          '<div>' +
            '<span class="badge badge-emerald">PHASE 2 • ' + p.year + ' SEASON FIXTURES</span>' +
            '<h2 style="font-size:20px;margin-top:4px;">Key Match Moments (' + p.pos + ' — ' + posMeta.label + ')</h2>' +
          '</div>' +
          '<div class="mono" style="font-size:12px;color:var(--text-muted);">Season Stats: <strong style="color:#fff;">' + s.goals + 'G / ' + s.assists + 'A</strong></div>' +
        '</div>' +
        reportHtml +
        matchesHtml +
        finishSeasonBanner +
      '</div>';
  }

  // Right Sidebar: Era Meta, 8 Attributes, Ultra Skills & Career History
  var metaWeightsHtml = SKILLS_META.map(function (sk) {
    var mult = era.metaWeights[sk.key] || 1.0;
    var color = mult > 1.05 ? "#34d399" : mult < 0.98 ? "#fda4af" : "#94a3b8";
    return '<span class="badge badge-slate" style="color:' + color + ';">' + sk.key + ' ' + mult.toFixed(2) + 'x</span>';
  }).join(" ");

  var statsBarsHtml = SKILLS_META.map(function (sk) {
    var val = p.stats[sk.key] || 60;
    return (
      '<div style="margin-bottom:8px;">' +
        '<div class="flex-between" style="font-size:12px;margin-bottom:3px;">' +
          '<span style="font-weight:700;color:#cbd5e1;">' + sk.name + ' (' + sk.key + ')</span>' +
          '<strong class="mono" style="color:' + (val >= 82 ? '#fbbf24' : sk.color) + ';">' + val + (val >= 82 ? ' ★' : '') + '</strong>' +
        '</div>' +
        '<div class="bar-track"><div class="bar-fill" style="width:' + val + '%;background:' + sk.color + ';"></div></div>' +
      '</div>'
    );
  }).join("");

  var ultrasHtml = ULTRA_SKILLS.map(function (u) {
    var unlocked = (p.unlockedUltras || []).indexOf(u.id) !== -1;
    return (
      '<div class="subcard ' + (unlocked ? 'ultra-border' : '') + '" style="margin-bottom:8px;opacity:' + (unlocked ? '1' : '0.62') + ';">' +
        '<div class="flex-between">' +
          '<strong style="font-size:12px;color:' + (unlocked ? '#fbbf24' : '#cbd5e1') + ';">' + (unlocked ? '⚡ ' : '🔒 ') + u.name + '</strong>' +
          '<span class="badge ' + (unlocked ? 'badge-gold' : 'badge-slate') + '">' + (unlocked ? 'UNLOCKED' : (u.unlockLevel + ' ' + u.skillKey)) + '</span>' +
        '</div>' +
        '<div style="font-size:11px;color:var(--text-muted);margin-top:3px;">' + u.desc + '</div>' +
      '</div>'
    );
  }).join("");

  var historyHtml = p.history.length === 0
    ? '<div style="font-size:12px;color:var(--text-dim);">Complete your debut season to record career milestones.</div>'
    : p.history.slice().reverse().map(function (h) {
        return (
          '<div style="font-size:11px;padding:6px 0;border-bottom:1px solid var(--border-subtle);">' +
            '<div class="flex-between">' +
              '<strong>' + h.year + ' (Age ' + h.age + ') • ' + h.club + '</strong>' +
              '<span class="mono" style="color:#34d399;">' + h.ovr + ' OVR</span>' +
            '</div>' +
            '<div style="color:var(--text-muted);">' + h.apps + ' Apps • ' + h.goals + 'G • ' + h.assists + 'A • Avg ' + h.rating +
              (h.wonBdor ? ' • <strong style="color:#fbbf24;">🥇 Ballon d\'Or</strong>' : '') +
            '</div>' +
          '</div>'
        );
      }).join("");

  return (
    '<div class="main-grid">' +
      '<div>' + leftColumnHtml + '</div>' +
      '<div>' +
        '<div class="card" style="margin-bottom:14px;">' +
          '<div class="section-title">Era Meta Multipliers (' + era.years + ')</div>' +
          '<div class="flex-row" style="margin-bottom:14px;">' + metaWeightsHtml + '</div>' +
          '<div class="section-title">Player Attributes (82+ Unlocks Ultra Skill)</div>' +
          statsBarsHtml +
        '</div>' +

        '<div class="card" style="margin-bottom:14px;">' +
          '<div class="section-title">Signature Ultra Skills</div>' +
          ultrasHtml +
        '</div>' +

        '<div class="card">' +
          '<div class="flex-between" style="margin-bottom:8px;">' +
            '<div class="section-title" style="margin-bottom:0;">Career Log (' + p.careerGoals + 'G / ' + p.careerAssists + 'A)</div>' +
            (p.history.length > 0 ? '<button type="button" class="btn-secondary" style="padding:4px 9px;font-size:11px;color:#fda4af;" onclick="retireCareer()">Retire</button>' : '') +
          '</div>' +
          historyHtml +
        '</div>' +
      '</div>' +
    '</div>'
  );
}

/* =========================================================================
 * 3. MATCHDAY KEY MOMENTS & 2D PITCH REPLAY
 * ========================================================================= */
function renderMatchScreen() {
  var am = state.activeMatch;
  var p = state.player;
  if (!am || !p) return "";

  var club = getClubById(p.clubId);

  var stageAreaHtml = "";
  if (am.replaying) {
    stageAreaHtml =
      '<div class="pitch-wrap" style="margin:14px 0;">' +
        '<canvas id="replay-canvas" width="640" height="280"></canvas>' +
        '<div class="replay-banner-overlay" style="background:' + am.replayColor + ';color:#fff;">' + escapeHtml(am.replayBanner) + '</div>' +
        '<button type="button" class="skip-btn" onclick="skipReplay()">Skip Replay ▶▶</button>' +
      '</div>';
  } else {
    var choicesHtml = am.scenario.choices.map(function (ch, idx) {
      var cls = ch.isUltra ? "btn-choice btn-choice-ultra" : "btn-choice";
      return (
        '<button type="button" class="' + cls + '" style="margin-bottom:10px;" onclick="playMatchChoice(' + idx + ')">' +
          '<div>' +
            '<div style="font-size:14px;font-weight:800;color:' + (ch.isUltra ? '#fbbf24' : '#fff') + ';">' + escapeHtml(ch.label) + '</div>' +
            '<div style="font-size:11px;color:var(--text-muted);margin-top:2px;">Uses ' + ch.primaryStat + ' + ' + ch.secondaryStat + ' • Target: ' + ch.outcomeType + '</div>' +
          '</div>' +
          '<div class="badge ' + (ch.chance >= 70 ? 'badge-emerald' : ch.chance >= 50 ? 'badge-gold' : 'badge-rose') + ' mono" style="font-size:13px;">' +
            ch.chance + '%' +
          '</div>' +
        '</button>'
      );
    }).join("");

    stageAreaHtml =
      '<div class="subcard" style="margin:14px 0;border-color:var(--border-strong);">' +
        '<div class="flex-between" style="margin-bottom:6px;">' +
          '<span class="badge badge-gold">MINUTE ' + am.scenario.minute + '\' • MOMENT ' + (am.momentIdx + 1) + ' OF 2</span>' +
          '<span class="badge badge-purple">' + p.pos + ' SCENARIO</span>' +
        '</div>' +
        '<h3 style="font-size:18px;margin-bottom:4px;">' + escapeHtml(am.scenario.title) + '</h3>' +
        '<p style="font-size:13px;color:#cbd5e1;margin-bottom:14px;">' + escapeHtml(am.scenario.desc) + '</p>' +
        choicesHtml +
      '</div>';
  }

  var logsHtml = am.logs.length === 0
    ? '<div style="font-size:12px;color:var(--text-dim);">Kickoff! Waiting for your first decisive involvement...</div>'
    : am.logs.map(function (l) {
        return '<div style="font-size:12px;padding:4px 0;color:#e2e8f0;">' + escapeHtml(l) + '</div>';
      }).join("");

  return (
    '<div style="max-width:820px;margin:0 auto;">' +
      '<div class="card">' +
        '<div class="flex-between" style="padding-bottom:12px;border-bottom:1px solid var(--border-subtle);">' +
          '<div>' +
            '<span class="badge badge-cyan">' + escapeHtml(am.match.comp) + '</span>' +
            '<h2 style="font-size:20px;margin-top:6px;">' + escapeHtml(club.name) + ' <span class="mono" style="color:#34d399;margin:0 8px;">' + am.userGoals + ' - ' + am.oppGoals + '</span> ' + escapeHtml(am.match.oppName) + '</h2>' +
          '</div>' +
          '<div class="stat-pill">' +
            '<div style="font-size:10px;color:var(--text-muted);font-weight:800;">MATCH RATING</div>' +
            '<div class="mono" style="font-size:18px;font-weight:900;color:#fbbf24;">' + am.rating.toFixed(1) + '</div>' +
          '</div>' +
        '</div>' +

        stageAreaHtml +

        '<div class="subcard">' +
          '<div class="section-title" style="margin-bottom:6px;">Live Match Feed</div>' +
          logsHtml +
        '</div>' +
      '</div>' +
    '</div>'
  );
}

/* =========================================================================
 * 4. SEASON SUMMARY, BALLON D'OR GALA & TRANSFER MARKET
 * ========================================================================= */
function renderSummaryScreen() {
  var sum = state.lastSeasonSummary;
  var p = state.player;
  if (!sum || !p) return "";

  var shiftHtml = sum.eraShiftMsg
    ? '<div class="subcard" style="border-color:var(--gold);background:rgba(245,158,11,0.14);margin-bottom:14px;">' +
        '<strong style="color:#fbbf24;">⏳ HISTORICAL MILESTONE:</strong> <span style="color:#fef3c7;font-size:13px;">' + escapeHtml(sum.eraShiftMsg) + '</span>' +
      '</div>'
    : '';

  var trophiesHtml = sum.trophies.length > 0
    ? sum.trophies.map(function (t) { return '<span class="badge badge-gold">🏆 ' + escapeHtml(t) + '</span>'; }).join(" ")
    : '<span class="badge badge-slate">No Silverware This Season</span>';

  var bdorRowsHtml = sum.top5Bdor.map(function (c, idx) {
    var highlight = c.isUser ? 'background:rgba(16,185,129,0.14);border:1px solid var(--emerald);' : 'background:var(--bg-base);border:1px solid var(--border-subtle);';
    return (
      '<div class="flex-between" style="padding:8px 12px;border-radius:10px;margin-bottom:6px;' + highlight + '">' +
        '<div>' +
          '<strong class="mono" style="color:' + (idx === 0 ? '#fbbf24' : '#94a3b8') + ';margin-right:8px;">#' + (idx + 1) + '</strong>' +
          '<strong>' + escapeHtml(c.name) + '</strong> ' +
          '<span style="font-size:11px;color:var(--text-muted);">(' + escapeHtml(c.club) + ')</span>' +
        '</div>' +
        '<span class="mono" style="font-size:12px;font-weight:800;color:#cbd5e1;">' + Math.round(c.score) + ' pts</span>' +
      '</div>'
    );
  }).join("");

  var offersHtml = state.transferOffers.map(function (of, idx) {
    return (
      '<div class="subcard flex-between" style="margin-bottom:8px;">' +
        '<div>' +
          '<div style="font-weight:800;font-size:14px;">' + escapeHtml(of.clubName) + ' <span class="badge badge-slate">' + of.league + ' • ' + of.rating + ' OVR</span></div>' +
          '<div style="font-size:12px;color:#34d399;margin-top:3px;">Wage: <strong>' + formatMoney(of.wage) + '/wk</strong> • ' + of.years + '-Year Deal</div>' +
        '</div>' +
        '<button type="button" class="' + (of.isRenewal ? 'btn-secondary' : 'btn-primary') + '" onclick="acceptContractOffer(' + idx + ')">Sign Contract</button>' +
      '</div>'
    );
  }).join("");

  return (
    '<div style="max-width:900px;margin:0 auto;">' +
      shiftHtml +
      '<div class="card" style="margin-bottom:16px;">' +
        '<div class="flex-between" style="margin-bottom:12px;">' +
          '<div>' +
            '<span class="badge badge-emerald">' + sum.seasonYear + ' SEASON REVIEW</span>' +
            '<h2 style="font-size:22px;margin-top:4px;">' + escapeHtml(p.name) + ' at ' + escapeHtml(sum.clubName) + '</h2>' +
          '</div>' +
          (sum.wonBdor ? '<span class="badge badge-gold" style="font-size:13px;padding:6px 12px;">🥇 BALLON D\'OR WINNER!</span>' : '') +
        '</div>' +

        '<div class="grid-4" style="margin-bottom:14px;">' +
          '<div class="stat-pill"><div style="font-size:10px;color:var(--text-muted);">APPEARANCES</div><div class="mono" style="font-size:18px;font-weight:900;">' + sum.apps + '</div></div>' +
          '<div class="stat-pill"><div style="font-size:10px;color:var(--text-muted);">GOALS</div><div class="mono" style="font-size:18px;font-weight:900;color:#34d399;">' + sum.goals + '</div></div>' +
          '<div class="stat-pill"><div style="font-size:10px;color:var(--text-muted);">ASSISTS</div><div class="mono" style="font-size:18px;font-weight:900;color:#67e8f9;">' + sum.assists + '</div></div>' +
          '<div class="stat-pill"><div style="font-size:10px;color:var(--text-muted);">AVG RATING</div><div class="mono" style="font-size:18px;font-weight:900;color:#fbbf24;">' + sum.avgRating + '</div></div>' +
        '</div>' +

        '<div style="margin-bottom:16px;">' + trophiesHtml + '</div>' +

        '<div class="section-title">Ballon d\'Or Top 5 Standings</div>' +
        bdorRowsHtml +
      '</div>' +

      '<div class="card">' +
        '<div class="flex-between" style="margin-bottom:10px;">' +
          '<div>' +
            '<div class="section-title" style="margin-bottom:2px;">Summer Transfer Window (Now Age ' + p.age + ' • Year ' + p.year + ')</div>' +
            '<div style="font-size:12px;color:var(--text-muted);">Choose your club for next season or hang up your boots.</div>' +
          '</div>' +
          '<button type="button" class="btn-secondary" style="color:#fda4af;" onclick="retireCareer()">Retire & Enter Hall of Fame</button>' +
        '</div>' +
        offersHtml +
      '</div>' +
    '</div>'
  );
}

/* =========================================================================
 * 5. HALL OF FAME
 * ========================================================================= */
function renderHallOfFameScreen() {
  var listHtml = state.hallOfFame.length === 0
    ? '<div class="subcard" style="text-align:center;padding:28px;color:var(--text-muted);">No retired legends yet. Complete a career and retire to enshrine your player here!</div>'
    : state.hallOfFame.map(function (h) {
        return (
          '<div class="subcard flex-between" style="margin-bottom:10px;">' +
            '<div>' +
              '<div class="flex-row">' +
                '<strong style="font-size:16px;color:#fff;">' + escapeHtml(h.name) + '</strong>' +
                '<span class="badge badge-emerald">' + h.pos + '</span>' +
                '<span class="badge badge-slate">' + h.nat + ' • ' + h.yearsActive + '</span>' +
              '</div>' +
              '<div style="font-size:12px;color:var(--text-muted);margin-top:4px;">' +
                h.apps + ' Apps • ' + h.goals + ' Goals • ' + h.assists + ' Assists • Net Worth ' + formatMoney(h.bank) +
              '</div>' +
            '</div>' +
            '<div style="text-align:right;">' +
              '<div class="mono" style="font-weight:900;color:#fbbf24;">' + h.cups + ' 🏆 • ' + h.ballonDors + ' 🥇</div>' +
              '<div style="font-size:11px;color:#34d399;">Peak ' + h.peakOvr + ' OVR</div>' +
            '</div>' +
          '</div>'
        );
      }).join("");

  return (
    '<div style="max-width:860px;margin:0 auto;">' +
      '<div class="card">' +
        '<div class="flex-between" style="margin-bottom:16px;">' +
          '<div>' +
            '<span class="badge badge-gold">IMMORTALS</span>' +
            '<h2 style="font-size:24px;margin-top:4px;">FootLife: Eras Hall of Fame</h2>' +
          '</div>' +
          '<button type="button" class="btn-primary" onclick="state.screen=\'create\';renderApp();">+ Start New Career</button>' +
        '</div>' +
        listHtml +
      '</div>' +
    '</div>'
  );
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", renderApp);
} else {
  renderApp();
}
