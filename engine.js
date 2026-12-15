/* =========================================================================
 * ENGINE.JS — CAREER STATE, POSITION SCENARIOS, 2D PITCH REPLAY & SEASONS
 * ========================================================================= */

var state = {
  screen: "create",
  player: null,
  season: null,
  activeMatch: null,
  lastSeasonSummary: null,
  transferOffers: [],
  hallOfFame: []
};

var activeReplayRaf = null;
var activeReplayDoneCb = null;

try {
  var savedHof = localStorage.getItem("footlife_eras_hof_v1");
  if (savedHof) state.hallOfFame = JSON.parse(savedHof) || [];
} catch (e) {}

function saveHallOfFame() {
  try {
    localStorage.setItem("footlife_eras_hof_v1", JSON.stringify(state.hallOfFame));
  } catch (e) {}
}

function getEraByYear(year) {
  for (var i = 0; i < ERAS.length; i++) {
    if (year >= ERAS[i].startYear && year <= ERAS[i].endYear) {
      return ERAS[i];
    }
  }
  return ERAS[ERAS.length - 1];
}

function getEraById(id) {
  return ERAS.find(function (e) { return e.id === id; }) || ERAS[2];
}

function getClubById(id) {
  return CLUBS.find(function (c) { return c.id === id; }) || CLUBS[0];
}

function getNationalityByCode(code) {
  return NATIONALITIES.find(function (n) { return n.code === code; }) || NATIONALITIES[0];
}

function formatMoney(amount) {
  var abs = Math.abs(amount);
  var sign = amount < 0 ? "-" : "";
  if (abs >= 1000000) return sign + "£" + (abs / 1000000).toFixed(2) + "m";
  if (abs >= 1000) return sign + "£" + Math.round(abs / 1000) + "k";
  return sign + "£" + Math.round(abs);
}

function calcEffectiveOvr(player) {
  if (!player) return 65;
  var posMeta = POSITIONS[player.pos] || POSITIONS.ST;
  var era = getEraByYear(player.year);
  var weightedSum = 0;
  var weightTotal = 0;

  SKILLS_META.forEach(function (s) {
    var baseW = posMeta.weights[s.key] || 0.05;
    var eraMult = (era.metaWeights && era.metaWeights[s.key]) ? era.metaWeights[s.key] : 1.0;
    var effectiveW = baseW * eraMult;
    var statVal = player.stats[s.key] || 60;
    weightedSum += statVal * effectiveW;
    weightTotal += effectiveW;
  });

  var raw = weightTotal > 0 ? weightedSum / weightTotal : 65;
  var fitPenalty = player.fit < 70 ? (70 - player.fit) * 0.12 : 0;
  return Math.max(45, Math.min(99, Math.round(raw - fitPenalty)));
}

function checkUltraUnlocks(player) {
  var newlyUnlocked = [];
  if (!player.unlockedUltras) player.unlockedUltras = [];
  ULTRA_SKILLS.forEach(function (u) {
    if (player.unlockedUltras.indexOf(u.id) === -1 && (player.stats[u.skillKey] || 0) >= u.unlockLevel) {
      player.unlockedUltras.push(u.id);
      newlyUnlocked.push(u);
    }
  });
  return newlyUnlocked;
}

function getUnlockedUltraObjects(player) {
  if (!player || !player.unlockedUltras) return [];
  return ULTRA_SKILLS.filter(function (u) {
    return player.unlockedUltras.indexOf(u.id) !== -1;
  });
}

function startNewCareer(cfg) {
  SFX.init();
  SFX.whistle();

  var era = getEraById(cfg.eraId || "commercial_boom");
  var year = parseInt(cfg.startYear, 10) || era.defaultYear;
  var actualEra = getEraByYear(year);
  var pos = POSITIONS[cfg.pos] ? cfg.pos : "ST";
  var posMeta = POSITIONS[pos];

  var stats = {};
  SKILLS_META.forEach(function (s) {
    var base = posMeta.baseStats[s.key] || 60;
    var jitter = Math.floor(Math.random() * 5) - 2;
    stats[s.key] = Math.max(35, Math.min(82, base + jitter));
  });

  var club = getClubById(cfg.clubId || "ajax");
  var startWage = Math.round(actualEra.wageMin * (0.9 + (club.baseRating - 78) * 0.08));

  var player = {
    name: (cfg.name && cfg.name.trim()) ? cfg.name.trim() : "Lucas Silva",
    nat: cfg.nat || "BRA",
    pos: pos,
    age: 16,
    year: year,
    eraId: actualEra.id,
    eraShifted: false,
    clubId: club.id,
    contractYears: 2,
    wage: Math.max(50, startWage),
    bank: 0,
    fit: 96,
    mor: 86,
    stats: stats,
    unlockedUltras: [],
    cups: 0,
    ballonDors: 0,
    careerApps: 0,
    careerGoals: 0,
    careerAssists: 0,
    history: []
  };

  checkUltraUnlocks(player);

  state.player = player;
  state.lastSeasonSummary = null;
  state.activeMatch = null;
  initNewSeasonState(player);
  state.screen = "hub";

  if (typeof renderApp === "function") renderApp();
}

function initNewSeasonState(player) {
  var posMeta = POSITIONS[player.pos] || POSITIONS.ST;
  var defaultDrills = posMeta.drills.slice(0, 2);

  state.season = {
    phase: "training", // "training" | "matches"
    selectedDrills: defaultDrills,
    intensity: "balanced",
    drillResults: {},
    trainingReport: null,
    matches: [],
    currentMatchIdx: 0,
    apps: 0,
    goals: 0,
    assists: 0,
    ratings: []
  };
}

function toggleDrillSelection(drillId) {
  if (!state.season || state.season.phase !== "training") return;
  SFX.click();
  var list = state.season.selectedDrills;
  var idx = list.indexOf(drillId);
  if (idx !== -1) {
    list.splice(idx, 1);
  } else {
    if (list.length >= 2) list.shift();
    list.push(drillId);
  }
  if (typeof renderApp === "function") renderApp();
}

function setTrainingIntensity(intensityId) {
  if (!state.season || state.season.phase !== "training") return;
  SFX.click();
  state.season.intensity = intensityId;
  if (typeof renderApp === "function") renderApp();
}

function executeTrainingCamp() {
  var p = state.player;
  var s = state.season;
  if (!p || !s || s.selectedDrills.length === 0) return;
  SFX.whistle();

  var intensity = INTENSITIES.find(function (i) { return i.id === s.intensity; }) || INTENSITIES[1];
  var ageFactor = p.age <= 21 ? 1.25 : p.age <= 27 ? 1.0 : p.age <= 31 ? 0.72 : 0.45;
  var gains = {};
  SKILLS_META.forEach(function (sk) { gains[sk.key] = 0; });

  s.selectedDrills.forEach(function (dId) {
    var drill = TRAINING_DRILLS.find(function (d) { return d.id === dId; });
    if (!drill) return;
    var res = s.drillResults[dId];
    var medalMult = res ? res.mult : 0.85;
    var totalMult = intensity.xpMult * ageFactor * medalMult;

    gains[drill.primary] += drill.primaryGain * totalMult * 4.2;
    gains[drill.secondary] += drill.secondaryGain * totalMult * 4.2;
  });

  // Check Drill Combo Synergy
  var activeCombo = null;
  DRILL_COMBOS.forEach(function (c) {
    if (s.selectedDrills.indexOf(c.req[0]) !== -1 && s.selectedDrills.indexOf(c.req[1]) !== -1) {
      activeCombo = c;
      Object.keys(c.bonus).forEach(function (k) {
        gains[k] = (gains[k] || 0) + c.bonus[k] * 4.0;
      });
    }
  });

  var statChanges = [];
  SKILLS_META.forEach(function (sk) {
    var rawGain = gains[sk.key] || 0;
    // Slight natural decline over age 32 for PAC/PHY
    if (p.age >= 32 && (sk.key === "PAC" || sk.key === "PHY")) {
      rawGain -= (p.age - 31) * 0.45;
    }
    var delta = Math.round(rawGain);
    if (delta !== 0) {
      var oldVal = p.stats[sk.key];
      var newVal = Math.max(30, Math.min(99, oldVal + delta));
      p.stats[sk.key] = newVal;
      if (newVal !== oldVal) {
        statChanges.push({ key: sk.key, oldVal: oldVal, newVal: newVal, delta: newVal - oldVal });
      }
    }
  });

  // Injury check
  var injMult = 1.0;
  getUnlockedUltraObjects(p).forEach(function (u) { injMult *= u.injuryMult; });
  var injured = Math.random() * 100 < (intensity.injRisk * injMult);

  p.fit = Math.max(48, Math.min(100, p.fit + intensity.fitDelta - (injured ? 16 : 0)));
  p.mor = Math.max(40, Math.min(100, p.mor + (injured ? -8 : 4)));

  var newUltras = checkUltraUnlocks(p);
  if (newUltras.length > 0) SFX.ultra();

  s.trainingReport = {
    intensityName: intensity.name,
    activeCombo: activeCombo,
    statChanges: statChanges,
    injured: injured,
    newUltras: newUltras
  };

  s.matches = generateSeasonMatches(p);
  s.currentMatchIdx = 0;
  s.phase = "matches";

  if (typeof renderApp === "function") renderApp();
}

function generateSeasonMatches(player) {
  var rivals = CLUBS.filter(function (c) { return c.id !== player.clubId; });
  rivals.sort(function () { return Math.random() - 0.5; });

  var natObj = getNationalityByCode(player.nat);
  var isIntlYear = player.year % 2 === 0;
  var intlComp = (player.year % 4 === 2) ? "FIFA World Cup" : natObj.cup;

  return [
    {
      id: "m1",
      comp: "Domestic League • Matchday 1",
      oppName: rivals[0].name,
      oppRating: rivals[0].baseRating,
      importance: 1.0,
      isFinal: false,
      played: false,
      resultText: ""
    },
    {
      id: "m2",
      comp: "Fierce League Derby",
      oppName: rivals[1].name,
      oppRating: rivals[1].baseRating + 2,
      importance: 1.15,
      isFinal: false,
      played: false,
      resultText: ""
    },
    {
      id: "m3",
      comp: "Domestic Cup Semi-Final",
      oppName: rivals[2].name,
      oppRating: rivals[2].baseRating + 1,
      importance: 1.25,
      isFinal: false,
      played: false,
      resultText: ""
    },
    {
      id: "m4",
      comp: "Continental Champions Cup",
      oppName: rivals[3].name,
      oppRating: Math.min(92, rivals[3].baseRating + 4),
      importance: 1.35,
      isFinal: true,
      played: false,
      resultText: ""
    },
    {
      id: "m5",
      comp: isIntlYear ? (intlComp + " Knockout") : "Championship Title Decider",
      oppName: isIntlYear ? (player.nat === "BRA" ? "Argentina XI" : "Brazil XI") : rivals[4].name,
      oppRating: 86,
      importance: 1.5,
      isFinal: true,
      played: false,
      resultText: ""
    }
  ];
}

/* -------------------------------------------------------------------------
 * POSITION-SPECIFIC MATCH SCENARIOS (INCLUDING WNG, CDM, FB, ST, CAM, CM, CB)
 * ------------------------------------------------------------------------- */
function buildMatchScenario(match, player, momentIdx) {
  var minute = momentIdx === 0 ? (32 + Math.floor(Math.random() * 14)) : (76 + Math.floor(Math.random() * 14));
  var pos = player.pos;
  var scenario = {
    minute: minute,
    title: "",
    desc: "",
    choices: []
  };

  if (pos === "WNG") {
    if (momentIdx === 0) {
      scenario.title = "Touchline 1v1 Isolation";
      scenario.desc = "You receive the ball wide on the flank against an isolated full-back. Space opens inside and down the line.";
      scenario.choices = [
        { label: "Cut Inside & Whip Far-Post Curler", primaryStat: "SHO", secondaryStat: "DRI", outcomeType: "GOAL", animType: "trivela", baseBonus: 4 },
        { label: "Burst to Byline & Cut-Back Cross", primaryStat: "PAC", secondaryStat: "PAS", outcomeType: "ASSIST", animType: "afterburner", baseBonus: 6 },
        { label: "Step-Over Nutmeg & Drive into Box", primaryStat: "DRI", secondaryStat: "PAC", outcomeType: "GOAL", animType: "elastico", baseBonus: 3 }
      ];
    } else {
      scenario.title = "Lightning Counter-Attack Down the Wing";
      scenario.desc = "Your team wins possession deep. Forty yards of open turf stretch ahead along the touchline!";
      scenario.choices = [
        { label: "Ignite Turbo Sprint & Finish Near Post", primaryStat: "PAC", secondaryStat: "SHO", outcomeType: "GOAL", animType: "afterburner", baseBonus: 5 },
        { label: "Early Diagonal Whipped Cross to Striker", primaryStat: "PAS", secondaryStat: "MEN", outcomeType: "ASSIST", animType: "laser_pass", baseBonus: 7 },
        { label: "Ghost Back-Post Run for Tap-In Volley", primaryStat: "MEN", secondaryStat: "SHO", outcomeType: "GOAL", animType: "standard_shot", baseBonus: 4 }
      ];
    }
  } else if (pos === "CDM") {
    if (momentIdx === 0) {
      scenario.title = "High-Press Escape & Quarterback Tempo";
      scenario.desc = "Two pressing forwards swarm you in the center circle while your wingers dart behind the defense.";
      scenario.choices = [
        { label: "Drop Shoulder & Ping 50-Yard Switch Pass", primaryStat: "PAS", secondaryStat: "MEN", outcomeType: "ASSIST", animType: "laser_pass", baseBonus: 6 },
        { label: "Shield Under Contact & Thread Vertical Ball", primaryStat: "PHY", secondaryStat: "PAS", outcomeType: "ASSIST", animType: "juggernaut", baseBonus: 5 },
        { label: "Step Forward & Unleash Screamer from 28 Yards", primaryStat: "SHO", secondaryStat: "PHY", outcomeType: "GOAL", animType: "trivela", baseBonus: -2 }
      ];
    } else {
      scenario.title = "Counter-Attack Danger — Opponent 3v2 Break";
      scenario.desc = "The opposition #10 breaks past midfield at full speed with your backline retreating!";
      scenario.choices = [
        { label: "Read Pass Lane & Step Up for Interception", primaryStat: "DEF", secondaryStat: "MEN", outcomeType: "SAVE", animType: "clean_sweep", baseBonus: 7 },
        { label: "Crunch Clean Slide Tackle Outside the Box", primaryStat: "DEF", secondaryStat: "PHY", outcomeType: "SAVE", animType: "clean_sweep", baseBonus: 5 },
        { label: "Hold Position & Launch Counter-Attack Pass", primaryStat: "MEN", secondaryStat: "PAS", outcomeType: "ASSIST", animType: "laser_pass", baseBonus: 4 }
      ];
    }
  } else if (pos === "FB") {
    if (momentIdx === 0) {
      scenario.title = "Full-Back Overlap into Final Third";
      scenario.desc = "Your winger tucks inside, leaving the entire flank open for your overlapping sprint near the corner flag.";
      scenario.choices = [
        { label: "Whip Bending Early Cross to Target Man", primaryStat: "PAS", secondaryStat: "PAC", outcomeType: "ASSIST", animType: "laser_pass", baseBonus: 6 },
        { label: "Underlap Cut-Back to Penalty Spot", primaryStat: "PAC", secondaryStat: "DRI", outcomeType: "ASSIST", animType: "afterburner", baseBonus: 5 },
        { label: "Surprise Near-Post Hammer Shot", primaryStat: "SHO", secondaryStat: "PAC", outcomeType: "GOAL", animType: "standard_shot", baseBonus: 0 }
      ];
    } else {
      scenario.title = "Back-Post Crisis vs Star Winger";
      scenario.desc = "A dangerous cross floats toward your far post with an unmarked attacker charging in!";
      scenario.choices = [
        { label: "Leap & Power Clear Header Under Pressure", primaryStat: "HEA", secondaryStat: "PHY", outcomeType: "SAVE", animType: "bullet_header", baseBonus: 6 },
        { label: "Recovery Sprint & Last-Ditch Block Tackle", primaryStat: "PAC", secondaryStat: "DEF", outcomeType: "SAVE", animType: "clean_sweep", baseBonus: 7 },
        { label: "Step Up Cleanly to Spring Offside Trap", primaryStat: "MEN", secondaryStat: "DEF", outcomeType: "SAVE", animType: "iceman", baseBonus: 4 }
      ];
    }
  } else if (pos === "ST") {
    if (momentIdx === 0) {
      scenario.title = "Through on Goal — Keeper Rushing Out";
      scenario.desc = "A defense-splitting pass puts you 1v1 with the goalkeeper closing down the angle.";
      scenario.choices = [
        { label: "Low Driven Finish into Bottom Corner", primaryStat: "SHO", secondaryStat: "MEN", outcomeType: "GOAL", animType: "standard_shot", baseBonus: 6 },
        { label: "Round the Keeper with Explosive Touch", primaryStat: "DRI", secondaryStat: "PAC", outcomeType: "GOAL", animType: "elastico", baseBonus: 4 },
        { label: "Square Unselfish Tap-In to Teammate", primaryStat: "PAS", secondaryStat: "MEN", outcomeType: "ASSIST", animType: "laser_pass", baseBonus: 7 }
      ];
    } else {
      scenario.title = "Whipped Cross into Crowded Penalty Box";
      scenario.desc = "A curling delivery arrives at chest height between two towering center-backs.";
      scenario.choices = [
        { label: "Towering Bullet Header Downward", primaryStat: "HEA", secondaryStat: "PHY", outcomeType: "GOAL", animType: "bullet_header", baseBonus: 6 },
        { label: "Pin Defender & Acrobatic Half-Volley", primaryStat: "PHY", secondaryStat: "SHO", outcomeType: "GOAL", animType: "juggernaut", baseBonus: 4 },
        { label: "Cushioned Knockdown Layoff for Midfielder", primaryStat: "HEA", secondaryStat: "PAS", outcomeType: "ASSIST", animType: "laser_pass", baseBonus: 6 }
      ];
    }
  } else if (pos === "CAM") {
    if (momentIdx === 0) {
      scenario.title = "Pocket of Space Between the Lines";
      scenario.desc = "You turn on the half-turn 22 yards out as your striker darts across the center-back's blindside.";
      scenario.choices = [
        { label: "Disguised Reverse Through-Ball", primaryStat: "PAS", secondaryStat: "MEN", outcomeType: "ASSIST", animType: "laser_pass", baseBonus: 7 },
        { label: "Glide Past Marker & Finesse Top Bins", primaryStat: "DRI", secondaryStat: "SHO", outcomeType: "GOAL", animType: "trivela", baseBonus: 4 },
        { label: "Lobbed Scoop Pass Over High Line", primaryStat: "PAS", secondaryStat: "DRI", outcomeType: "ASSIST", animType: "laser_pass", baseBonus: 5 }
      ];
    } else {
      scenario.title = "Direct Free Kick — 24 Yards Out";
      scenario.desc = "The wall lines up just outside the D. The stadium goes dead silent.";
      scenario.choices = [
        { label: "Dipping Top-Corner Curler Over Wall", primaryStat: "SHO", secondaryStat: "MEN", outcomeType: "GOAL", animType: "trivela", baseBonus: 5 },
        { label: "Clever Set-Piece Slip Pass into Box", primaryStat: "PAS", secondaryStat: "MEN", outcomeType: "ASSIST", animType: "laser_pass", baseBonus: 6 },
        { label: "Thunderous Knuckleball Strike", primaryStat: "SHO", secondaryStat: "PHY", outcomeType: "GOAL", animType: "trivela", baseBonus: 3 }
      ];
    }
  } else if (pos === "CM") {
    if (momentIdx === 0) {
      scenario.title = "Midfield Engine Room — Transition Decision";
      scenario.desc = "You win a loose second ball in midfield with options to dictate the attack.";
      scenario.choices = [
        { label: "Tempo-Splitting Through Pass to Winger", primaryStat: "PAS", secondaryStat: "MEN", outcomeType: "ASSIST", animType: "laser_pass", baseBonus: 6 },
        { label: "Late Lampard-Style Surge into the Box", primaryStat: "PAC", secondaryStat: "SHO", outcomeType: "GOAL", animType: "afterburner", baseBonus: 4 },
        { label: "Press-Resistant Roulette & Switch Play", primaryStat: "DRI", secondaryStat: "PAS", outcomeType: "ASSIST", animType: "elastico", baseBonus: 5 }
      ];
    } else {
      scenario.title = "85th-Minute Box-to-Box Hustle";
      scenario.desc = "Legs are heavy as the opposition mounts a late siege outside your box.";
      scenario.choices = [
        { label: "Track Runner & Win Crucial Recovery Tackle", primaryStat: "DEF", secondaryStat: "PHY", outcomeType: "SAVE", animType: "clean_sweep", baseBonus: 6 },
        { label: "One-Touch Counter Pass into Space", primaryStat: "PAS", secondaryStat: "MEN", outcomeType: "ASSIST", animType: "laser_pass", baseBonus: 5 },
        { label: "Edge-of-Box Volley on Cleared Corner", primaryStat: "SHO", secondaryStat: "MEN", outcomeType: "GOAL", animType: "iceman", baseBonus: 3 }
      ];
    }
  } else {
    // CB
    if (momentIdx === 0) {
      scenario.title = "Last-Man 1v1 Duel vs Star Striker";
      scenario.desc = "A long ball isolates you against the opposition's fastest forward on the counter.";
      scenario.choices = [
        { label: "Jockey & Time Clean Standing Tackle", primaryStat: "DEF", secondaryStat: "MEN", outcomeType: "SAVE", animType: "clean_sweep", baseBonus: 7 },
        { label: "Outmuscle Shoulder-to-Shoulder & Clear", primaryStat: "PHY", secondaryStat: "DEF", outcomeType: "SAVE", animType: "juggernaut", baseBonus: 6 },
        { label: "Beckenbauer Carry Out & Long Through-Ball", primaryStat: "PAS", secondaryStat: "DRI", outcomeType: "ASSIST", animType: "laser_pass", baseBonus: 2 }
      ];
    } else {
      scenario.title = "89th-Minute Corner Kick — Both Boxes";
      scenario.desc = "An inswinging corner is whipped into the six-yard box in the dying seconds!";
      scenario.choices = [
        { label: "Dominate Aerial Duel & Clear Danger", primaryStat: "HEA", secondaryStat: "PHY", outcomeType: "SAVE", animType: "bullet_header", baseBonus: 7 },
        { label: "Attack Near Post for Bullet Header Goal", primaryStat: "HEA", secondaryStat: "SHO", outcomeType: "GOAL", animType: "bullet_header", baseBonus: 3 },
        { label: "Organize Line & Block Goal-Bound Shot", primaryStat: "DEF", secondaryStat: "MEN", outcomeType: "SAVE", animType: "iceman", baseBonus: 6 }
      ];
    }
  }

  // Append up to 1 unlocked Ultra Skill choice relevant to the moment
  var ultras = getUnlockedUltraObjects(player);
  if (ultras.length > 0) {
    var pickedUltra = ultras[(momentIdx + match.oppRating) % ultras.length];
    var ultraOutcome = (pickedUltra.skillKey === "DEF") ? "SAVE" : (pickedUltra.skillKey === "PAS" ? "ASSIST" : "GOAL");
    scenario.choices.push({
      label: pickedUltra.actionLabel,
      primaryStat: pickedUltra.skillKey,
      secondaryStat: "MEN",
      outcomeType: ultraOutcome,
      animType: pickedUltra.animType,
      baseBonus: pickedUltra.oddsBonus,
      isUltra: true,
      ultraName: pickedUltra.name
    });
  }

  // Compute transparent odds for each choice
  var era = getEraByYear(player.year);
  scenario.choices.forEach(function (ch) {
    var pStat = player.stats[ch.primaryStat] || 65;
    var sStat = player.stats[ch.secondaryStat] || 60;
    var metaBonus = ((era.metaWeights[ch.primaryStat] || 1.0) - 1.0) * 28;
    var rawChance = (pStat * 0.62 + sStat * 0.25) - (match.oppRating * 0.18) + (ch.baseBonus || 0) + metaBonus;
    if (match.isFinal && player.unlockedUltras.indexOf("iceman_clutch") !== -1) {
      rawChance += 10;
    }
    ch.chance = Math.max(24, Math.min(94, Math.round(rawChance)));
  });

  return scenario;
}

function openMatch(matchIdx) {
  var p = state.player;
  var s = state.season;
  if (!p || !s || !s.matches[matchIdx]) return;
  SFX.whistle();

  var match = s.matches[matchIdx];
  state.activeMatch = {
    matchIdx: matchIdx,
    match: match,
    momentIdx: 0,
    userGoals: 0,
    oppGoals: 0,
    playerGoals: 0,
    playerAssists: 0,
    playerSaves: 0,
    rating: 6.6,
    logs: [],
    replaying: false,
    replayBanner: "",
    replayColor: "#10b981",
    scenario: buildMatchScenario(match, p, 0)
  };
  state.screen = "match";
  if (typeof renderApp === "function") renderApp();
}

function playMatchChoice(choiceIdx) {
  var am = state.activeMatch;
  var p = state.player;
  if (!am || !p || am.replaying) return;

  var ch = am.scenario.choices[choiceIdx];
  if (!ch) return;

  if (ch.isUltra) SFX.ultra();
  else SFX.kick();

  var roll = Math.random() * 100;
  var success = roll < ch.chance;
  var varOverturned = false;

  // Modern Press 2018+ VAR drama check on tight goals
  if (success && ch.outcomeType === "GOAL" && p.year >= 2018 && Math.random() < 0.09) {
    success = false;
    varOverturned = true;
  }

  var bannerText = "";
  var bannerColor = "#10b981";

  if (success) {
    if (ch.outcomeType === "GOAL") {
      am.userGoals++;
      am.playerGoals++;
      am.rating = Math.min(10.0, am.rating + 1.25);
      bannerText = ch.isUltra ? ("⚡ ULTRA GOAL! (" + am.scenario.minute + "')") : ("⚽ GOOOAL! (" + am.scenario.minute + "')");
      bannerColor = ch.isUltra ? "#f59e0b" : "#10b981";
      am.logs.push(am.scenario.minute + "' — " + bannerText + " via " + ch.label);
    } else if (ch.outcomeType === "ASSIST") {
      am.userGoals++;
      am.playerAssists++;
      am.rating = Math.min(10.0, am.rating + 1.05);
      bannerText = "🎯 CLINICAL ASSIST! (" + am.scenario.minute + "')";
      bannerColor = "#06b6d4";
      am.logs.push(am.scenario.minute + "' — " + bannerText + " via " + ch.label);
    } else {
      am.playerSaves++;
      am.rating = Math.min(10.0, am.rating + 1.0);
      bannerText = "🛡️ CLUTCH DEFENSIVE STOP! (" + am.scenario.minute + "')";
      bannerColor = "#14b8a6";
      am.logs.push(am.scenario.minute + "' — " + bannerText + " via " + ch.label);
    }
  } else {
    am.rating = Math.max(5.2, am.rating - 0.25);
    if (Math.random() < 0.45) am.oppGoals++;
    if (varOverturned) {
      bannerText = "📺 VAR CHECK: OFFSIDE! NO GOAL";
      bannerColor = "#f43f5e";
    } else {
      bannerText = ch.outcomeType === "SAVE" ? "⚠️ ATTACKER BROKE THROUGH!" : "❌ SAVED / BLOCKED!";
      bannerColor = "#f43f5e";
    }
    am.logs.push(am.scenario.minute + "' — " + bannerText + " (" + ch.label + ")");
  }

  am.replaying = true;
  am.replayBanner = bannerText;
  am.replayColor = bannerColor;

  if (typeof renderApp === "function") renderApp();

  runPitchReplay(ch.animType || "standard_shot", success, function () {
    if (success) SFX.goal();
    else SFX.miss();

    am.replaying = false;
    if (am.momentIdx === 0) {
      am.momentIdx = 1;
      am.scenario = buildMatchScenario(am.match, p, 1);
      if (typeof renderApp === "function") renderApp();
    } else {
      completeCurrentMatch();
    }
  });
}

function skipReplay() {
  if (activeReplayRaf) {
    cancelAnimationFrame(activeReplayRaf);
    activeReplayRaf = null;
  }
  if (activeReplayDoneCb) {
    var cb = activeReplayDoneCb;
    activeReplayDoneCb = null;
    cb();
  }
}

function runPitchReplay(animType, success, onDone) {
  var canvas = document.getElementById("replay-canvas");
  if (!canvas) {
    if (onDone) onDone();
    return;
  }
  var ctx = canvas.getContext("2d");
  var duration = 2200;
  var start = performance.now();
  activeReplayDoneCb = onDone;

  var trailColor = "#fbbf24";
  if (animType === "laser_pass") trailColor = "#06b6d4";
  else if (animType === "elastico") trailColor = "#a855f7";
  else if (animType === "afterburner") trailColor = "#34d399";
  else if (animType === "clean_sweep" || animType === "iceman") trailColor = "#14b8a6";

  function frame(now) {
    var t = Math.min(1, (now - start) / duration);

    // Draw Pitch
    ctx.fillStyle = "#065f46";
    ctx.fillRect(0, 0, 640, 280);
    ctx.strokeStyle = "rgba(255,255,255,0.32)";
    ctx.lineWidth = 2;
    ctx.strokeRect(20, 20, 600, 240);
    // Halfway & Penalty Box
    ctx.beginPath();
    ctx.moveTo(320, 20); ctx.lineTo(320, 260);
    ctx.strokeRect(490, 65, 130, 150);
    ctx.stroke();

    // Goal Net
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 4;
    ctx.strokeRect(616, 105, 14, 70);

    // Player & Ball coordinates
    var startX = 240, startY = 175;
    var endX = success ? 618 : 575;
    var endY = success ? 132 : 70;

    var curX = startX + (endX - startX) * t;
    var curveOffset = Math.sin(t * Math.PI) * (animType === "trivela" ? -48 : animType === "elastico" ? Math.sin(t * 14) * 18 : -22);
    var curY = startY + (endY - startY) * t + curveOffset;

    // Trail
    ctx.strokeStyle = trailColor;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.quadraticCurveTo((startX + endX) / 2, (startY + endY) / 2 + curveOffset * 1.4, curX, curY);
    ctx.stroke();

    // Defender & Keeper dots
    ctx.fillStyle = "#f43f5e";
    ctx.beginPath();
    ctx.arc(460, 145 + Math.sin(t * 4) * 15, 11, 0, Math.PI * 2);
    ctx.arc(602, 140 + (success ? 22 * t : -16 * t), 11, 0, Math.PI * 2);
    ctx.fill();

    // Active Player dot
    ctx.fillStyle = "#34d399";
    ctx.beginPath();
    ctx.arc(startX + t * 90, startY, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Ball
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(curX, curY, 7, 0, Math.PI * 2);
    ctx.fill();

    if (t < 1) {
      activeReplayRaf = requestAnimationFrame(frame);
    } else {
      activeReplayRaf = null;
      var cb = activeReplayDoneCb;
      activeReplayDoneCb = null;
      if (cb) cb();
    }
  }

  activeReplayRaf = requestAnimationFrame(frame);
}

function completeCurrentMatch() {
  var am = state.activeMatch;
  var s = state.season;
  var p = state.player;
  if (!am || !s || !p) return;

  // Background simulation goals based on club strength vs opponent
  var club = getClubById(p.clubId);
  if (club.baseRating > am.match.oppRating && Math.random() < 0.55) am.userGoals++;
  if (am.match.oppRating > club.baseRating && Math.random() < 0.55) am.oppGoals++;
  if (am.match.isFinal && am.userGoals === am.oppGoals) {
    if (Math.random() < 0.58) am.userGoals++;
    else am.oppGoals++;
  }

  var won = am.userGoals > am.oppGoals;
  var drew = am.userGoals === am.oppGoals;

  am.match.played = true;
  am.match.won = won;
  am.match.resultText = (won ? "W " : drew ? "D " : "L ") + am.userGoals + "-" + am.oppGoals +
    " (" + am.playerGoals + "G, " + am.playerAssists + "A, " + am.rating.toFixed(1) + ")";

  s.apps += 8;
  s.goals += am.playerGoals;
  s.assists += am.playerAssists;
  s.ratings.push(am.rating);
  s.currentMatchIdx++;

  var era = getEraByYear(p.year);
  p.fit = Math.max(45, p.fit - Math.round(7 * era.wearFactor));
  p.mor = Math.max(40, Math.min(100, p.mor + (won ? 4 : drew ? 0 : -4)));

  state.activeMatch = null;
  state.screen = "hub";
  if (typeof renderApp === "function") renderApp();
}

function finishSeason() {
  var p = state.player;
  var s = state.season;
  if (!p || !s) return;
  SFX.goal();

  var era = getEraByYear(p.year);
  var club = getClubById(p.clubId);
  var ovr = calcEffectiveOvr(p);

  // Ultra multipliers
  var goalMult = era.goalFactor;
  var assistMult = 1.0;
  var bdorBonus = 0;
  getUnlockedUltraObjects(p).forEach(function (u) {
    goalMult *= u.goalMult;
    assistMult *= u.assistMult;
    bdorBonus += u.bdorBonus;
  });

  // Simulate rest-of-season stats by position
  var posGoalBase = { ST: 18, WNG: 13, CAM: 10, CM: 6, CDM: 2, FB: 2, CB: 2 }[p.pos] || 8;
  var posAssistBase = { ST: 6, WNG: 12, CAM: 14, CM: 11, CDM: 6, FB: 9, CB: 2 }[p.pos] || 7;
  var ovrScale = Math.max(0.55, (ovr - 52) / 34);

  var simApps = 32 + Math.floor(Math.random() * 8);
  var simGoals = Math.max(0, Math.round((posGoalBase * ovrScale * goalMult) + (Math.random() * 6 - 2)));
  var simAssists = Math.max(0, Math.round((posAssistBase * ovrScale * assistMult) + (Math.random() * 5 - 2)));

  var totalApps = s.apps + simApps;
  var totalGoals = s.goals + simGoals;
  var totalAssists = s.assists + simAssists;

  var avgRating = s.ratings.length > 0
    ? (s.ratings.reduce(function (a, b) { return a + b; }, 0) / s.ratings.length)
    : 7.0;
  avgRating = Math.min(9.8, Math.max(6.2, avgRating + (ovr - 75) * 0.02));

  // Trophies
  var teamStrength = club.baseRating * 0.65 + ovr * 0.35;
  var wonLeague = Math.random() * 100 < (teamStrength - 42);
  var wonDomesticCup = s.matches[2] && s.matches[2].won;
  var wonContinental = s.matches[3] && s.matches[3].won;
  var wonIntl = (p.year % 2 === 0) && s.matches[4] && s.matches[4].won;

  var trophiesThisYear = [];
  if (wonLeague) trophiesThisYear.push(club.league + " Title");
  if (wonDomesticCup) trophiesThisYear.push("Domestic Cup");
  if (wonContinental) trophiesThisYear.push("Continental Champions Cup");
  if (wonIntl) trophiesThisYear.push(s.matches[4].comp.replace(" Knockout", ""));

  p.cups += trophiesThisYear.length;
  p.careerApps += totalApps;
  p.careerGoals += totalGoals;
  p.careerAssists += totalAssists;
  p.bank += p.wage * 52;

  // Ballon d'Or Calculation vs Historical Legends
  var playerBdorScore = (ovr * 0.85) + (totalGoals * 0.55) + (totalAssists * 0.45) + (trophiesThisYear.length * 6.5) + (avgRating * 2.5) + bdorBonus;
  var candidates = [{ name: p.name + " (You)", club: club.name, score: playerBdorScore, isUser: true }];

  LEGENDS.forEach(function (leg) {
    if (p.year >= leg.start && p.year <= leg.end) {
      var inPeak = p.year >= leg.peakS && p.year <= leg.peakE;
      var legOvr = inPeak ? leg.peakOvr : (leg.peakOvr - 4);
      var stint = leg.stints.find(function (st) { return p.year >= st.s && p.year <= st.e; }) || leg.stints[0];
      var legClub = getClubById(stint.club).name;
      var legScore = (legOvr * 0.88) + (leg.scorer * 16) + (Math.random() * 10);
      candidates.push({ name: leg.name, club: legClub, score: legScore, isUser: false });
    }
  });

  candidates.sort(function (a, b) { return b.score - a.score; });
  var top5 = candidates.slice(0, 5);
  var wonBdor = top5[0] && top5[0].isUser;
  if (wonBdor) p.ballonDors++;

  p.history.push({
    year: p.year,
    age: p.age,
    club: club.name,
    ovr: ovr,
    apps: totalApps,
    goals: totalGoals,
    assists: totalAssists,
    rating: avgRating.toFixed(2),
    trophies: trophiesThisYear.slice(),
    wonBdor: wonBdor
  });

  // Advance Age & Year
  var oldEraId = getEraByYear(p.year).id;
  p.age++;
  p.year++;
  p.contractYears = Math.max(0, p.contractYears - 1);
  var newEra = getEraByYear(p.year);
  var eraShiftMsg = null;
  if (newEra.id !== oldEraId) {
    p.eraId = newEra.id;
    p.eraShifted = true;
    eraShiftMsg = "Welcome to " + newEra.name + " (" + newEra.years + ")! Meta weights & wages have evolved.";
  } else if (p.year === 1995) {
    eraShiftMsg = "1995 Bosman Ruling Enacted! True Free Agency is now unlocked across world football.";
  }

  state.lastSeasonSummary = {
    seasonYear: p.year - 1,
    clubName: club.name,
    ovr: ovr,
    apps: totalApps,
    goals: totalGoals,
    assists: totalAssists,
    avgRating: avgRating.toFixed(2),
    trophies: trophiesThisYear,
    top5Bdor: top5,
    wonBdor: wonBdor,
    eraShiftMsg: eraShiftMsg
  };

  generateTransferOffers();
  state.screen = "summary";
  if (typeof renderApp === "function") renderApp();
}

function generateTransferOffers() {
  var p = state.player;
  var ovr = calcEffectiveOvr(p);
  var era = getEraByYear(p.year);
  var currentClub = getClubById(p.clubId);

  var offers = [];
  // Renewal Offer from Current Club
  var renewWage = Math.round(Math.max(p.wage * 1.08, era.wageMin + (ovr - 65) * ((era.wageMax - era.wageMin) / 30)));
  offers.push({
    clubId: currentClub.id,
    clubName: currentClub.name + " (Renewal)",
    league: currentClub.league,
    rating: currentClub.baseRating,
    wage: renewWage,
    years: p.age >= 32 ? 1 : 3,
    isRenewal: true
  });

  // 3 External Club Offers
  var others = CLUBS.filter(function (c) { return c.id !== p.clubId; });
  others.sort(function () { return Math.random() - 0.5; });
  others.slice(0, 3).forEach(function (c) {
    var wageScale = Math.max(0.2, Math.min(1.3, (ovr - 62) / 32));
    var offerWage = Math.round(era.wageMin + wageScale * (era.wageMax - era.wageMin) * (0.85 + Math.random() * 0.3));
    offers.push({
      clubId: c.id,
      clubName: c.name,
      league: c.league,
      rating: c.baseRating,
      wage: offerWage,
      years: p.age >= 32 ? 1 : 3,
      isRenewal: false
    });
  });

  state.transferOffers = offers;
}

function acceptContractOffer(offerIdx) {
  var p = state.player;
  var offer = state.transferOffers[offerIdx];
  if (!p || !offer) return;
  SFX.whistle();

  p.clubId = offer.clubId;
  p.wage = offer.wage;
  p.contractYears = offer.years;
  p.fit = 96;
  p.mor = Math.min(100, p.mor + 5);

  initNewSeasonState(p);
  state.screen = "hub";
  if (typeof renderApp === "function") renderApp();
}

function retireCareer() {
  var p = state.player;
  if (!p) return;
  SFX.goal();

  var peakOvr = p.history.reduce(function (m, h) { return Math.max(m, h.ovr); }, calcEffectiveOvr(p));
  state.hallOfFame.unshift({
    name: p.name,
    nat: p.nat,
    pos: p.pos,
    yearsActive: (p.year - (p.age - 16)) + "–" + p.year,
    peakOvr: peakOvr,
    apps: p.careerApps,
    goals: p.careerGoals,
    assists: p.careerAssists,
    cups: p.cups,
    ballonDors: p.ballonDors,
    bank: p.bank
  });
  saveHallOfFame();

  state.screen = "hall_of_fame";
  if (typeof renderApp === "function") renderApp();
}
