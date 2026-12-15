/* =========================================================================
 * DATA.JS — SKILLS, ULTRA SKILLS, DRILLS, POSITIONS, ERAS, CLUBS & LEGENDS
 * ========================================================================= */

var SKILLS_META = [
  { key: "SHO", name: "Shooting", color: "#f59e0b" },
  { key: "PAS", name: "Passing", color: "#06b6d4" },
  { key: "DRI", name: "Dribbling", color: "#a855f7" },
  { key: "PAC", name: "Pace", color: "#10b981" },
  { key: "PHY", name: "Physical", color: "#f97316" },
  { key: "HEA", name: "Heading", color: "#f43f5e" },
  { key: "DEF", name: "Defending", color: "#14b8a6" },
  { key: "MEN", name: "Mental", color: "#818cf8" }
];

var ULTRA_SKILLS = [
  {
    id: "knuckleball_trivela",
    skillKey: "SHO",
    unlockLevel: 82,
    name: "Knuckleball & Trivela",
    tag: "Signature Strike",
    desc: "+10% shot conversion, +4% season goals, golden curved shot trail.",
    oddsBonus: 10,
    goalMult: 1.04,
    assistMult: 1.0,
    injuryMult: 1.0,
    bdorBonus: 0,
    animType: "trivela",
    actionLabel: "ULTRA: Outside-Foot Knuckleball Trivela"
  },
  {
    id: "eye_of_needle",
    skillKey: "PAS",
    unlockLevel: 82,
    name: "Eye-of-the-Needle Pass",
    tag: "Visionary Assist",
    desc: "+11% key pass success, +5% season assists, cyan laser pass trail.",
    oddsBonus: 11,
    goalMult: 1.0,
    assistMult: 1.05,
    injuryMult: 1.0,
    bdorBonus: 0,
    animType: "laser_pass",
    actionLabel: "ULTRA: Eye-of-the-Needle Split Pass"
  },
  {
    id: "phantom_elastico",
    skillKey: "DRI",
    unlockLevel: 82,
    name: "Phantom Elastico",
    tag: "1v1 Ankle-Breaker",
    desc: "+10% 1v1 dribble breakthrough, violet afterimage dribble weave.",
    oddsBonus: 10,
    goalMult: 1.02,
    assistMult: 1.02,
    injuryMult: 1.0,
    bdorBonus: 0,
    animType: "elastico",
    actionLabel: "ULTRA: Phantom Elastico 1v1 Burst"
  },
  {
    id: "afterburner_burst",
    skillKey: "PAC",
    unlockLevel: 82,
    name: "Afterburner Burst",
    tag: "Counter Surge",
    desc: "+10% counter-attack success & emerald speed streak trail.",
    oddsBonus: 10,
    goalMult: 1.02,
    assistMult: 1.02,
    injuryMult: 0.95,
    bdorBonus: 0,
    animType: "afterburner",
    actionLabel: "ULTRA: Afterburner Counter-Attack Surge"
  },
  {
    id: "unmovable_juggernaut",
    skillKey: "PHY",
    unlockLevel: 82,
    name: "Unmovable Juggernaut",
    tag: "Iron Body",
    desc: "-35% injury risk, +9% physical shield & volley success.",
    oddsBonus: 9,
    goalMult: 1.02,
    assistMult: 1.01,
    injuryMult: 0.65,
    bdorBonus: 0,
    animType: "juggernaut",
    actionLabel: "ULTRA: Unmovable Juggernaut Shield & Strike"
  },
  {
    id: "hangtime_header",
    skillKey: "HEA",
    unlockLevel: 82,
    name: "Hang-Time Bullet Header",
    tag: "Aerial Dominance",
    desc: "+11% aerial header conversion (+14% in pre-2000 eras).",
    oddsBonus: 11,
    goalMult: 1.04,
    assistMult: 1.0,
    injuryMult: 1.0,
    bdorBonus: 0,
    animType: "bullet_header",
    actionLabel: "ULTRA: Hang-Time Towering Bullet Header"
  },
  {
    id: "maldini_sweep",
    skillKey: "DEF",
    unlockLevel: 82,
    name: "Maldini Clean Sweep",
    tag: "Defensive Mastery",
    desc: "+12% defensive tackle/press stop rate, +1.2 Ballon d'Or prestige.",
    oddsBonus: 12,
    goalMult: 1.0,
    assistMult: 1.02,
    injuryMult: 0.9,
    bdorBonus: 1.2,
    animType: "clean_sweep",
    actionLabel: "ULTRA: Maldini Clean Sweep Interception"
  },
  {
    id: "iceman_clutch",
    skillKey: "MEN",
    unlockLevel: 82,
    name: "Iceman Big-Game Clutch",
    tag: "Final-Minute Ice",
    desc: "+10% late-game & Final composure, +2.0 Ballon d'Or prestige.",
    oddsBonus: 10,
    goalMult: 1.02,
    assistMult: 1.02,
    injuryMult: 1.0,
    bdorBonus: 2.0,
    animType: "iceman",
    actionLabel: "ULTRA: Iceman Cold-Blooded Decider"
  }
];

var TRAINING_DRILLS = [
  {
    id: "drill_sho",
    type: "SHO",
    name: "Top Bins Sniper",
    primary: "SHO",
    primaryGain: 0.40,
    secondary: "MEN",
    secondaryGain: 0.14,
    desc: "Aim moving crosshair into glowing top-corner targets past a diving keeper.",
    mentors: ["Finisher", "Poacher", "Complete Forward"]
  },
  {
    id: "drill_pas",
    type: "PAS",
    name: "Tiki-Taka Pinball",
    primary: "PAS",
    primaryGain: 0.40,
    secondary: "DRI",
    secondaryGain: 0.14,
    desc: "Click highlighted teammates before the pass clock expires while red defenders patrol.",
    mentors: ["Playmaker", "Maestro", "Total Footballer"]
  },
  {
    id: "drill_dri",
    type: "DRI",
    name: "Defender Slalom & Nutmeg",
    primary: "DRI",
    primaryGain: 0.40,
    secondary: "PAC",
    secondaryGain: 0.14,
    desc: "Steer through slalom gates and press Space/Click to nutmeg lunging defenders.",
    mentors: ["Dribbler", "Maverick", "Playmaker"]
  },
  {
    id: "drill_pac",
    type: "PAC",
    name: "Sprint & Hurdle Rhythm",
    primary: "PAC",
    primaryGain: 0.40,
    secondary: "PHY",
    secondaryGain: 0.14,
    desc: "Alternate Left/Right strides for speed and press Space/Up to clear hurdles.",
    mentors: ["Speedster", "Complete Forward", "Box-to-Box"]
  },
  {
    id: "drill_phy",
    type: "PHY",
    name: "Iron Barbell Balance",
    primary: "PHY",
    primaryGain: 0.40,
    secondary: "DEF",
    secondaryGain: 0.14,
    desc: "Hold/tap to keep the marker in the shrinking green zone while deflecting medicine balls.",
    mentors: ["Box-to-Box", "Stopper", "Complete Forward"]
  },
  {
    id: "drill_hea",
    type: "HEA",
    name: "Cross-Box Header Timing",
    primary: "HEA",
    primaryGain: 0.42,
    secondary: "PHY",
    secondaryGain: 0.14,
    desc: "Press Space/Click at the exact apex as whipped crosses curve into the box.",
    mentors: ["Poacher", "Stopper", "Complete Forward"]
  },
  {
    id: "drill_def",
    type: "DEF",
    name: "Last-Man Slide Tackle",
    primary: "DEF",
    primaryGain: 0.40,
    secondary: "MEN",
    secondaryGain: 0.14,
    desc: "Time clean tackles on sprinting attackers in the box while avoiding the referee.",
    mentors: ["Stopper", "Sweeper", "Box-to-Box"]
  },
  {
    id: "drill_men",
    type: "MEN",
    name: "Tactical Whiteboard Memory",
    primary: "MEN",
    primaryGain: 0.40,
    secondary: "PAS",
    secondaryGain: 0.14,
    desc: "Watch a flashing 4-to-6 node pass pattern and click the nodes back in exact order.",
    mentors: ["Maestro", "Sweeper", "Playmaker"]
  }
];

var DRILL_COMBOS = [
  { name: "Total Football Engine", req: ["drill_pas", "drill_pac"], desc: "+15% Synergy (+0.18 PAS, +0.18 PAC)", bonus: { PAS: 0.18, PAC: 0.18 } },
  { name: "Complete Target Man", req: ["drill_hea", "drill_phy"], desc: "+15% Synergy (+0.20 HEA, +0.16 PHY)", bonus: { HEA: 0.20, PHY: 0.16 } },
  { name: "Clinical Assassin", req: ["drill_sho", "drill_men"], desc: "+15% Synergy (+0.20 SHO, +0.16 MEN)", bonus: { SHO: 0.20, MEN: 0.16 } },
  { name: "Gegenpress Monster", req: ["drill_def", "drill_pac"], desc: "+15% Synergy (+0.18 DEF, +0.18 PAC)", bonus: { DEF: 0.18, PAC: 0.18 } },
  { name: "Artista Playmaker", req: ["drill_pas", "drill_dri"], desc: "+15% Synergy (+0.18 PAS, +0.18 DRI)", bonus: { PAS: 0.18, DRI: 0.18 } }
];

var INTENSITIES = [
  { id: "light", name: "Light Recovery", xpMult: 0.80, fitDelta: 14, injRisk: 1, desc: "0.80x XP • +14% Fit • 1% Inj" },
  { id: "balanced", name: "Balanced Camp", xpMult: 1.00, fitDelta: 0, injRisk: 4, desc: "1.00x XP • Steady Fit • 4% Inj" },
  { id: "grueling", name: "Grueling Double-Sessions", xpMult: 1.30, fitDelta: -12, injRisk: 13, desc: "1.30x XP • -12% Fit • 13% Inj" }
];

var NATIONALITIES = [
  { code: "ENG", name: "England", flag: "🏴󠁧󠁢󠁥󠁮󠁧󠁿", cup: "UEFA Euro" },
  { code: "BRA", name: "Brazil", flag: "🇧🇷", cup: "Copa América" },
  { code: "ARG", name: "Argentina", flag: "🇦🇷", cup: "Copa América" },
  { code: "FRA", name: "France", flag: "🇫🇷", cup: "UEFA Euro" },
  { code: "ESP", name: "Spain", flag: "🇪🇸", cup: "UEFA Euro" },
  { code: "GER", name: "Germany", flag: "🇩🇪", cup: "UEFA Euro" },
  { code: "ITA", name: "Italy", flag: "🇮🇹", cup: "UEFA Euro" },
  { code: "NED", name: "Netherlands", flag: "🇳🇱", cup: "UEFA Euro" },
  { code: "POR", name: "Portugal", flag: "🇵🇹", cup: "UEFA Euro" },
  { code: "JPN", name: "Japan", flag: "🇯🇵", cup: "AFC Asian Cup" },
  { code: "NGA", name: "Nigeria", flag: "🇳🇬", cup: "Africa Cup of Nations" }
];

var POSITIONS = {
  ST: {
    label: "Striker",
    weights: { SHO: 0.30, PAC: 0.18, DRI: 0.14, HEA: 0.14, PHY: 0.11, MEN: 0.08, PAS: 0.04, DEF: 0.01 },
    baseStats: { SHO: 70, PAS: 56, DRI: 66, PAC: 69, PHY: 65, HEA: 66, DEF: 34, MEN: 61 },
    drills: ["drill_sho", "drill_hea", "drill_pac", "drill_men"]
  },
  WNG: {
    label: "Winger",
    weights: { PAC: 0.27, DRI: 0.26, SHO: 0.20, PAS: 0.15, MEN: 0.06, PHY: 0.03, HEA: 0.02, DEF: 0.01 },
    baseStats: { SHO: 66, PAS: 64, DRI: 71, PAC: 72, PHY: 56, HEA: 46, DEF: 36, MEN: 62 },
    drills: ["drill_pac", "drill_dri", "drill_sho", "drill_pas"]
  },
  CAM: {
    label: "Attacking Midfielder",
    weights: { PAS: 0.28, DRI: 0.24, SHO: 0.18, MEN: 0.15, PAC: 0.09, PHY: 0.03, HEA: 0.02, DEF: 0.01 },
    baseStats: { SHO: 65, PAS: 71, DRI: 70, PAC: 65, PHY: 55, HEA: 48, DEF: 40, MEN: 67 },
    drills: ["drill_pas", "drill_dri", "drill_sho", "drill_men"]
  },
  CM: {
    label: "Central Midfielder",
    weights: { PAS: 0.28, MEN: 0.20, DRI: 0.16, DEF: 0.14, PHY: 0.11, PAC: 0.06, SHO: 0.04, HEA: 0.01 },
    baseStats: { SHO: 57, PAS: 70, DRI: 65, PAC: 61, PHY: 63, HEA: 55, DEF: 63, MEN: 67 },
    drills: ["drill_pas", "drill_pac", "drill_phy", "drill_men"]
  },
  CDM: {
    label: "Defensive Midfielder",
    weights: { DEF: 0.28, PAS: 0.24, PHY: 0.18, MEN: 0.16, DRI: 0.07, HEA: 0.04, PAC: 0.02, SHO: 0.01 },
    baseStats: { SHO: 48, PAS: 68, DRI: 61, PAC: 58, PHY: 68, HEA: 62, DEF: 71, MEN: 68 },
    drills: ["drill_def", "drill_pas", "drill_phy", "drill_men"]
  },
  FB: {
    label: "Full-Back",
    weights: { DEF: 0.26, PAC: 0.25, PAS: 0.18, PHY: 0.14, DRI: 0.09, MEN: 0.05, HEA: 0.02, SHO: 0.01 },
    baseStats: { SHO: 46, PAS: 64, DRI: 63, PAC: 70, PHY: 65, HEA: 56, DEF: 69, MEN: 62 },
    drills: ["drill_def", "drill_pac", "drill_pas", "drill_phy"]
  },
  CB: {
    label: "Center Back",
    weights: { DEF: 0.32, PHY: 0.22, HEA: 0.20, MEN: 0.14, PAC: 0.08, PAS: 0.03, DRI: 0.01, SHO: 0.00 },
    baseStats: { SHO: 36, PAS: 56, DRI: 51, PAC: 61, PHY: 69, HEA: 70, DEF: 71, MEN: 64 },
    drills: ["drill_def", "drill_hea", "drill_phy", "drill_men"]
  }
};

var ERAS = [
  {
    id: "pioneers",
    name: "The Golden Pioneers",
    years: "1958–1973",
    startYear: 1958,
    endYear: 1973,
    defaultYear: 1960,
    tagline: "2 pts/win, pre-Bosman loyalty, PHY x1.25 & HEA x1.25 meta, low £/wk wages.",
    rules: [
      "2 Points per Win • 1 Substitution max • Higher physical wear",
      "Pre-Bosman Loyalty: Club holds registration unless transfer requested",
      "Heavy Leather Ball Meta: PHY 1.25x, HEA 1.25x, PAS 0.90x, PAC 0.90x"
    ],
    metaWeights: { SHO: 1.12, PAS: 0.90, DRI: 1.00, PAC: 0.90, PHY: 1.25, HEA: 1.25, DEF: 1.05, MEN: 1.00 },
    wageMin: 60,
    wageMax: 420,
    goalFactor: 1.08,
    wearFactor: 1.25
  },
  {
    id: "total_football",
    name: "Total Football & Grit",
    years: "1974–1989",
    startYear: 1974,
    endYear: 1989,
    defaultYear: 1978,
    tagline: "2 pts/win (until 1981), back-pass allowed, PHY x1.20, DEF x1.15, MEN x1.15.",
    rules: [
      "2 Pts/Win until 1981 (3 Pts/Win in England from 1981)",
      "Back-Pass Allowed: Slower tempo & rugged defensive duels",
      "Grit & Total Football Meta: PHY 1.20x, DEF 1.15x, MEN 1.15x"
    ],
    metaWeights: { SHO: 1.00, PAS: 1.10, DRI: 1.05, PAC: 1.00, PHY: 1.20, HEA: 1.10, DEF: 1.15, MEN: 1.15 },
    wageMin: 650,
    wageMax: 4800,
    goalFactor: 0.92,
    wearFactor: 1.15
  },
  {
    id: "commercial_boom",
    name: "The Commercial Boom",
    years: "1990–2003",
    startYear: 1990,
    endYear: 2003,
    defaultYear: 1993,
    tagline: "3 pts/win, faster tempo, 1995 Bosman Ruling unlocks free agency, booming TV money.",
    rules: [
      "3 Points per Win globally • Back-pass banned in 1992",
      "1995 Bosman Ruling: Unlocks true Free Agency when year >= 1995",
      "Attacking Tempo Meta: SHO 1.15x, DRI 1.15x, PAC 1.12x • TV Wages"
    ],
    metaWeights: { SHO: 1.15, PAS: 1.10, DRI: 1.15, PAC: 1.12, PHY: 1.00, HEA: 1.05, DEF: 1.00, MEN: 1.05 },
    wageMin: 6000,
    wageMax: 70000,
    goalFactor: 1.02,
    wearFactor: 1.00
  },
  {
    id: "tactics_superclubs",
    name: "Tactics & Superclubs",
    years: "2004–2016",
    startYear: 2004,
    endYear: 2016,
    defaultYear: 2008,
    tagline: "Tiki-taka meta (PAS x1.25, DRI x1.20, MEN x1.15), superclub budgets & huge fees.",
    rules: [
      "Tiki-Taka Technical Meta: PAS 1.25x, DRI 1.20x, MEN 1.15x",
      "Billionaire Superclubs & Mega Transfer Fees",
      "Peak Lionel Messi & Cristiano Ronaldo Ballon d'Or Era"
    ],
    metaWeights: { SHO: 1.05, PAS: 1.25, DRI: 1.20, PAC: 1.02, PHY: 0.92, HEA: 0.92, DEF: 1.00, MEN: 1.15 },
    wageMin: 45000,
    wageMax: 260000,
    goalFactor: 1.05,
    wearFactor: 0.92
  },
  {
    id: "modern_press",
    name: "The Modern Press",
    years: "2017–Present",
    startYear: 2017,
    endYear: 2040,
    defaultYear: 2021,
    tagline: "High-pressing meta (PAC x1.25, PHY x1.15), 2018+ VAR active, 5 subs, mega wages.",
    rules: [
      "2018+ VAR Offside Reviews in Key Moments • 5 Substitutions",
      "High-Press Athleticism Meta: PAC 1.25x, PHY 1.15x, DEF 1.08x",
      "Hyper-Inflated Market & Mega Wages (£220k+/wk)"
    ],
    metaWeights: { SHO: 1.05, PAS: 1.10, DRI: 1.10, PAC: 1.25, PHY: 1.15, HEA: 0.95, DEF: 1.08, MEN: 1.02 },
    wageMin: 90000,
    wageMax: 460000,
    goalFactor: 1.10,
    wearFactor: 0.96
  }
];

var CLUBS = [
  { id: "santos", name: "Santos FC", league: "Brazil", baseRating: 78 },
  { id: "ajax", name: "AFC Ajax", league: "Netherlands", baseRating: 80 },
  { id: "real_madrid", name: "Real Madrid", league: "Spain", baseRating: 86 },
  { id: "ac_milan", name: "AC Milan", league: "Italy", baseRating: 83 },
  { id: "man_utd", name: "Manchester United", league: "England", baseRating: 83 },
  { id: "barcelona", name: "FC Barcelona", league: "Spain", baseRating: 85 },
  { id: "bayern", name: "Bayern Munich", league: "Germany", baseRating: 85 },
  { id: "liverpool", name: "Liverpool FC", league: "England", baseRating: 83 },
  { id: "napoli", name: "SSC Napoli", league: "Italy", baseRating: 78 },
  { id: "arsenal", name: "Arsenal FC", league: "England", baseRating: 81 },
  { id: "inter", name: "Inter Milan", league: "Italy", baseRating: 82 },
  { id: "juventus", name: "Juventus", league: "Italy", baseRating: 84 },
  { id: "psg", name: "Paris Saint-Germain", league: "France", baseRating: 80 },
  { id: "dortmund", name: "Borussia Dortmund", league: "Germany", baseRating: 80 },
  { id: "man_city", name: "Manchester City", league: "England", baseRating: 81 }
];

var LEGENDS = [
  { id: "pele", name: "Pelé", nat: "BRA", pos: "ST", arch: "Complete Forward", start: 1958, end: 1974, peakS: 1958, peakE: 1970, peakOvr: 97, scorer: 1.35, stints: [{ s: 1958, e: 1974, club: "santos" }] },
  { id: "distefano", name: "Alfredo Di Stéfano", nat: "ARG", pos: "ST", arch: "Complete Forward", start: 1958, end: 1964, peakS: 1958, peakE: 1962, peakOvr: 95, scorer: 1.22, stints: [{ s: 1958, e: 1964, club: "real_madrid" }] },
  { id: "puskas", name: "Ferenc Puskás", nat: "ESP", pos: "ST", arch: "Finisher", start: 1958, end: 1966, peakS: 1959, peakE: 1963, peakOvr: 94, scorer: 1.30, stints: [{ s: 1958, e: 1966, club: "real_madrid" }] },
  { id: "eusebio", name: "Eusébio", nat: "POR", pos: "ST", arch: "Speedster", start: 1961, end: 1975, peakS: 1962, peakE: 1969, peakOvr: 94, scorer: 1.28, stints: [{ s: 1961, e: 1975, club: "arsenal" }] },
  { id: "best", name: "George Best", nat: "ENG", pos: "WNG", arch: "Dribbler", start: 1964, end: 1973, peakS: 1966, peakE: 1971, peakOvr: 93, scorer: 1.05, stints: [{ s: 1964, e: 1973, club: "man_utd" }] },
  { id: "beckenbauer", name: "Franz Beckenbauer", nat: "GER", pos: "CB", arch: "Sweeper", start: 1965, end: 1977, peakS: 1968, peakE: 1976, peakOvr: 95, scorer: 0.45, stints: [{ s: 1965, e: 1977, club: "bayern" }] },

  { id: "cruyff", name: "Johan Cruyff", nat: "NED", pos: "CAM", arch: "Total Footballer", start: 1968, end: 1981, peakS: 1971, peakE: 1978, peakOvr: 96, scorer: 1.08, stints: [{ s: 1968, e: 1973, club: "ajax" }, { s: 1974, e: 1978, club: "barcelona" }, { s: 1979, e: 1981, club: "ajax" }] },
  { id: "dalglish", name: "Kenny Dalglish", nat: "ENG", pos: "ST", arch: "Playmaker", start: 1977, end: 1988, peakS: 1978, peakE: 1985, peakOvr: 92, scorer: 1.12, stints: [{ s: 1977, e: 1988, club: "liverpool" }] },
  { id: "maradona", name: "Diego Maradona", nat: "ARG", pos: "CAM", arch: "Maverick", start: 1979, end: 1992, peakS: 1982, peakE: 1990, peakOvr: 97, scorer: 1.18, stints: [{ s: 1979, e: 1981, club: "santos" }, { s: 1982, e: 1983, club: "barcelona" }, { s: 1984, e: 1992, club: "napoli" }] },
  { id: "platini", name: "Michel Platini", nat: "FRA", pos: "CAM", arch: "Maestro", start: 1976, end: 1987, peakS: 1982, peakE: 1986, peakOvr: 94, scorer: 1.16, stints: [{ s: 1976, e: 1981, club: "psg" }, { s: 1982, e: 1987, club: "juventus" }] },
  { id: "vanbasten", name: "Marco van Basten", nat: "NED", pos: "ST", arch: "Finisher", start: 1983, end: 1993, peakS: 1987, peakE: 1992, peakOvr: 95, scorer: 1.28, stints: [{ s: 1983, e: 1986, club: "ajax" }, { s: 1987, e: 1993, club: "ac_milan" }] },
  { id: "gullit", name: "Ruud Gullit", nat: "NED", pos: "CM", arch: "Box-to-Box", start: 1983, end: 1994, peakS: 1987, peakE: 1991, peakOvr: 93, scorer: 0.92, stints: [{ s: 1983, e: 1986, club: "ajax" }, { s: 1987, e: 1994, club: "ac_milan" }] },

  { id: "maldini", name: "Paolo Maldini", nat: "ITA", pos: "FB", arch: "Stopper", start: 1988, end: 2007, peakS: 1990, peakE: 2004, peakOvr: 95, scorer: 0.30, stints: [{ s: 1988, e: 2007, club: "ac_milan" }] },
  { id: "baggio", name: "Roberto Baggio", nat: "ITA", pos: "CAM", arch: "Playmaker", start: 1988, end: 2001, peakS: 1990, peakE: 1995, peakOvr: 94, scorer: 1.12, stints: [{ s: 1988, e: 1994, club: "juventus" }, { s: 1995, e: 1997, club: "ac_milan" }, { s: 1998, e: 2001, club: "inter" }] },
  { id: "ronaldo9", name: "Ronaldo Nazário", nat: "BRA", pos: "ST", arch: "Speedster", start: 1994, end: 2007, peakS: 1996, peakE: 2002, peakOvr: 97, scorer: 1.34, stints: [{ s: 1994, e: 1995, club: "ajax" }, { s: 1996, e: 1996, club: "barcelona" }, { s: 1997, e: 2001, club: "inter" }, { s: 2002, e: 2007, club: "real_madrid" }] },
  { id: "zidane", name: "Zinedine Zidane", nat: "FRA", pos: "CAM", arch: "Maestro", start: 1994, end: 2006, peakS: 1998, peakE: 2004, peakOvr: 96, scorer: 0.92, stints: [{ s: 1994, e: 1995, club: "psg" }, { s: 1996, e: 2000, club: "juventus" }, { s: 2001, e: 2006, club: "real_madrid" }] },
  { id: "beckham", name: "David Beckham", nat: "ENG", pos: "CM", arch: "Maestro", start: 1995, end: 2009, peakS: 1998, peakE: 2004, peakOvr: 91, scorer: 0.80, stints: [{ s: 1995, e: 2002, club: "man_utd" }, { s: 2003, e: 2007, club: "real_madrid" }, { s: 2008, e: 2009, club: "ac_milan" }] },
  { id: "henry", name: "Thierry Henry", nat: "FRA", pos: "ST", arch: "Speedster", start: 1997, end: 2009, peakS: 2000, peakE: 2006, peakOvr: 95, scorer: 1.26, stints: [{ s: 1997, e: 1998, club: "juventus" }, { s: 1999, e: 2006, club: "arsenal" }, { s: 2007, e: 2009, club: "barcelona" }] },

  { id: "ronaldinho", name: "Ronaldinho", nat: "BRA", pos: "WNG", arch: "Maverick", start: 2001, end: 2011, peakS: 2004, peakE: 2006, peakOvr: 95, scorer: 1.08, stints: [{ s: 2001, e: 2002, club: "psg" }, { s: 2003, e: 2007, club: "barcelona" }, { s: 2008, e: 2011, club: "ac_milan" }] },
  { id: "xavi", name: "Xavi Hernández", nat: "ESP", pos: "CM", arch: "Maestro", start: 2001, end: 2015, peakS: 2008, peakE: 2013, peakOvr: 94, scorer: 0.65, stints: [{ s: 2001, e: 2015, club: "barcelona" }] },
  { id: "iniesta", name: "Andrés Iniesta", nat: "ESP", pos: "CM", arch: "Playmaker", start: 2003, end: 2018, peakS: 2008, peakE: 2015, peakOvr: 94, scorer: 0.70, stints: [{ s: 2003, e: 2018, club: "barcelona" }] },
  { id: "ibrahimovic", name: "Zlatan Ibrahimović", nat: "NED", pos: "ST", arch: "Complete Forward", start: 2002, end: 2020, peakS: 2008, peakE: 2016, peakOvr: 93, scorer: 1.24, stints: [{ s: 2002, e: 2003, club: "ajax" }, { s: 2004, e: 2005, club: "juventus" }, { s: 2006, e: 2008, club: "inter" }, { s: 2009, e: 2009, club: "barcelona" }, { s: 2010, e: 2011, club: "ac_milan" }, { s: 2012, e: 2015, club: "psg" }, { s: 2016, e: 2020, club: "man_utd" }] },
  { id: "busquets", name: "Sergio Busquets", nat: "ESP", pos: "CDM", arch: "Maestro", start: 2009, end: 2022, peakS: 2011, peakE: 2018, peakOvr: 92, scorer: 0.25, stints: [{ s: 2009, e: 2022, club: "barcelona" }] },
  { id: "messi", name: "Lionel Messi", nat: "ARG", pos: "CAM", arch: "Playmaker", start: 2005, end: 2025, peakS: 2009, peakE: 2019, peakOvr: 98, scorer: 1.40, stints: [{ s: 2005, e: 2020, club: "barcelona" }, { s: 2021, e: 2025, club: "psg" }] },
  { id: "cristiano", name: "Cristiano Ronaldo", nat: "POR", pos: "ST", arch: "Complete Forward", start: 2004, end: 2025, peakS: 2008, peakE: 2018, peakOvr: 98, scorer: 1.40, stints: [{ s: 2004, e: 2008, club: "man_utd" }, { s: 2009, e: 2017, club: "real_madrid" }, { s: 2018, e: 2020, club: "juventus" }, { s: 2021, e: 2025, club: "man_utd" }] },

  { id: "kdb", name: "Kevin De Bruyne", nat: "GER", pos: "CAM", arch: "Maestro", start: 2015, end: 2027, peakS: 2018, peakE: 2024, peakOvr: 94, scorer: 0.95, stints: [{ s: 2015, e: 2027, club: "man_city" }] },
  { id: "salah", name: "Mohamed Salah", nat: "NGA", pos: "WNG", arch: "Speedster", start: 2017, end: 2028, peakS: 2018, peakE: 2025, peakOvr: 94, scorer: 1.26, stints: [{ s: 2017, e: 2028, club: "liverpool" }] },
  { id: "mbappe", name: "Kylian Mbappé", nat: "FRA", pos: "WNG", arch: "Speedster", start: 2017, end: 2033, peakS: 2020, peakE: 2029, peakOvr: 96, scorer: 1.35, stints: [{ s: 2017, e: 2023, club: "psg" }, { s: 2024, e: 2033, club: "real_madrid" }] },
  { id: "haaland", name: "Erling Haaland", nat: "GER", pos: "ST", arch: "Poacher", start: 2020, end: 2034, peakS: 2022, peakE: 2030, peakOvr: 96, scorer: 1.42, stints: [{ s: 2020, e: 2021, club: "dortmund" }, { s: 2022, e: 2034, club: "man_city" }] },
  { id: "vinicius", name: "Vinícius Jr.", nat: "BRA", pos: "WNG", arch: "Dribbler", start: 2019, end: 2033, peakS: 2022, peakE: 2030, peakOvr: 94, scorer: 1.15, stints: [{ s: 2019, e: 2033, club: "real_madrid" }] },
  { id: "bellingham", name: "Jude Bellingham", nat: "ENG", pos: "CM", arch: "Box-to-Box", start: 2020, end: 2035, peakS: 2023, peakE: 2032, peakOvr: 94, scorer: 1.02, stints: [{ s: 2020, e: 2022, club: "dortmund" }, { s: 2023, e: 2035, club: "real_madrid" }] },
  { id: "yamal", name: "Lamine Yamal", nat: "ESP", pos: "WNG", arch: "Dribbler", start: 2023, end: 2040, peakS: 2026, peakE: 2036, peakOvr: 95, scorer: 1.12, stints: [{ s: 2023, e: 2040, club: "barcelona" }] }
];

var FIRST_NAMES = ["Lucas", "Mateo", "Thiago", "Leo", "Julian", "Gabriel", "Marco", "Liam", "Hugo", "Enzo", "Rafael", "Noah", "Kai", "Sora", "Diego", "Jude", "Victor"];
var LAST_NAMES = ["Silva", "Costa", "Mendes", "Alvarez", "Rossi", "Moreau", "Bauer", "Sterling", "De Vries", "Sato", "Reyes", "Ferreira", "Conti", "Navarro", "Osimhen", "Valverde"];
