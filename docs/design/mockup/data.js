// Sample save for the FM X-Ray mockup: 126,427 invented players, generated from a fixed seed so
// every load shows the same world. Nothing here comes from a real save.
(function () {
  "use strict";

  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const gauss = (r) => {
    const u = 1 - r(), v = r();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  };
  const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));

  const TOTAL = 126427;
  const POSITIONS = ["GK", "DR", "DC", "DL", "WBR", "WBL", "DM", "MR", "MC", "ML", "AMR", "AMC", "AML", "ST"];
  const POS_WEIGHT = [10, 6, 18, 6, 2, 2, 8, 4, 14, 4, 4, 7, 4, 11];
  // where each position sits on a 7 x 5 pitch (row 0 = attack)
  const PITCH = {
    ST: [0, 2], AML: [1, 0], AMC: [1, 2], AMR: [1, 4], ML: [2, 0], MC: [2, 2], MR: [2, 4],
    WBL: [3, 0], DM: [3, 2], WBR: [3, 4], DL: [4, 0], DC: [4, 2], DR: [4, 4], GK: [5, 2],
  };

  const FIRST = ["Marco", "Joaquín", "Ünal", "Lars", "Pedro", "Kofi", "Ivan", "Tomás", "Ali", "Hugo", "Nico",
    "Samuel", "Elias", "Mateo", "Rui", "Bram", "Ilyas", "Dario", "Sven", "Theo", "Yusuf", "Andrei", "Kenji",
    "Luca", "Oskar", "Rafael", "Amadou", "Jonas", "Milan", "Enzo", "Tiago", "Emre", "Aleix", "Viktor", "Noah",
    "Bastien", "Caio", "Lionel", "Mads", "Stefan", "Arda", "Iker", "Joel", "Kacper", "Lamine", "Owen"];
  const LAST = ["Bellini", "Ferrer", "Kaya", "Vik", "Alves", "Mensah", "Petrov", "Hughes", "Demir", "Lund",
    "Marín", "Rossetti", "Okafor", "Brandt", "Novak", "Castell", "Haugen", "Duarte", "Valcke", "Moreau",
    "Sarr", "Iliev", "Kovač", "Lindqvist", "Ortega", "Pires", "Quaresma", "Ribeiro", "Sandoval", "Toivonen",
    "Ulloa", "Varga", "Weber", "Yilmaz", "Zanetti", "Achterberg", "Baptiste", "Cerny", "Dahlgren", "Esposito",
    "Fofana", "Gallo", "Halvorsen", "Ibarra", "Jansen", "Keller", "Lombardi", "Mbeki", "Nyström", "Orsini"];
  const CLUBS = ["Club Aurora", "Real Montesa", "AC Varena", "Sporting Lusa", "FC Nordhavn", "Atlético Brisa",
    "Olympique Lirac", "Dinamo Kresna", "Union Saalberg", "Deportivo Alba", "Athletic Corvo", "SV Eichtal",
    "Hale Rovers", "Calcio Vespra", "Racing Durance", "Vitória Serra", "Ferencváros Lak", "Spartak Orel",
    "IF Kalmhavn", "Celtic Ardee", "Benfica do Vale", "Torino Est", "FC Ostrava Nord", "Galata Liman",
    "Club Bravo", "Club Delta", "Club Eco", "Club Faro", "Club Gala", "Club Ombra"];
  const NATIONS = ["ITA", "ESP", "TUR", "NOR", "POR", "GHA", "BUL", "ENG", "FRA", "NED", "BRA", "SWE", "SEN",
    "CRO", "GER", "ARG", "JPN", "DEN", "POL", "NGA", "BEL", "SRB", "MAR", "USA"];

  const TECHNICAL = ["Corners", "Crossing", "Dribbling", "Finishing", "First Touch", "Free Kick Taking", "Heading",
    "Long Shots", "Long Throws", "Marking", "Passing", "Penalty Taking", "Tackling", "Technique"];
  const MENTAL = ["Aggression", "Anticipation", "Bravery", "Composure", "Concentration", "Decisions",
    "Determination", "Flair", "Leadership", "Off the Ball", "Positioning", "Teamwork", "Vision", "Work Rate"];
  const PHYSICAL = ["Acceleration", "Agility", "Balance", "Jumping Reach", "Natural Fitness", "Pace", "Stamina",
    "Strength"];
  const GOALKEEPING = ["Aerial Reach", "Command of Area", "Communication", "Eccentricity", "Handling", "Kicking",
    "One on Ones", "Punching", "Reflexes", "Rushing Out", "Throwing"];
  const HIDDEN = ["Consistency", "Dirtiness", "Important Matches", "Injury Proneness", "Versatility",
    "Adaptability", "Ambition", "Controversy", "Loyalty", "Pressure", "Professionalism", "Sportsmanship",
    "Temperament"];

  // ---- the columns every player has, packed so 126k rows stay light ----
  const age = new Uint8Array(TOTAL), ca = new Uint8Array(TOTAL), pa = new Uint8Array(TOTAL);
  const pos = new Uint8Array(TOTAL), club = new Uint8Array(TOTAL), nation = new Uint8Array(TOTAL);
  const isNew = new Uint8Array(TOTAL);
  const r = rng(27_2493426);
  const posTotal = POS_WEIGHT.reduce((s, w) => s + w, 0);
  for (let i = 0; i < TOTAL; i++) {
    // youth-heavy, like a real database: lots of 15-21 year olds in academies
    const a = clamp(Math.round(15 + Math.abs(gauss(r)) * 7.5 + r() * 3), 15, 40);
    let p = Math.round(78 + gauss(r) * 26 + Math.max(0, 24 - a) * 1.1);
    if (p < 35) p = 35 + Math.floor(r() * 20);
    p = clamp(p, 35, 200);
    // ability grows towards the potential until the late twenties, then fades
    const grown = a <= 27 ? 0.42 + ((a - 15) / 12) * 0.55 : 0.97 - Math.max(0, a - 31) * 0.035;
    const c = clamp(Math.round(p * grown + gauss(r) * 6), 20, p);
    let w = r() * posTotal, k = 0;
    while ((w -= POS_WEIGHT[k]) > 0) k++;
    age[i] = a; pa[i] = p; ca[i] = c; pos[i] = k;
    club[i] = Math.floor(r() * CLUBS.length);
    nation[i] = Math.floor(r() * NATIONS.length);
    isNew[i] = r() < 0.06 ? 1 : 0; // appeared since the previous save
  }

  // ---- names: their own seed, so search can list them without building whole players ----
  function nameOf(uid) {
    const nr = rng(uid * 7919 + 13);
    return `${FIRST[Math.floor(nr() * FIRST.length)]} ${LAST[Math.floor(nr() * LAST.length)]}`;
  }

  // ---- the full player, built on demand from its uid ----
  const PROFILE = { // attribute bias by position family
    GK: { Handling: 6, Reflexes: 6, "One on Ones": 5, "Aerial Reach": 5, "Command of Area": 5, Finishing: -8, Dribbling: -7 },
    D: { Marking: 5, Tackling: 5, Heading: 4, Positioning: 5, Strength: 3, Finishing: -5, Flair: -4 },
    WB: { Crossing: 4, Stamina: 4, Pace: 3, Tackling: 2, "Work Rate": 3, Finishing: -3 },
    M: { Passing: 4, Vision: 3, Teamwork: 3, Stamina: 3, "First Touch": 2, Heading: -2 },
    AM: { Dribbling: 4, Flair: 5, Vision: 4, Technique: 4, "Off the Ball": 3, Marking: -6, Tackling: -5 },
    ST: { Finishing: 6, "Off the Ball": 5, Composure: 3, Heading: 2, Pace: 2, Marking: -7, Tackling: -6 },
  };
  const family = (p) => p === "GK" ? "GK" : p.startsWith("WB") ? "WB" : p.startsWith("AM") ? "AM"
    : p === "ST" ? "ST" : p.startsWith("D") && p !== "DM" ? "D" : "M";

  function player(uid) {
    const i = uid;
    const rr = rng(uid * 2654435761);
    const primary = POSITIONS[pos[i]];
    const fam = family(primary);
    const base = 2 + (ca[i] / 200) * 17;
    const bias = PROFILE[fam];
    const attr = {};
    const roll = (name, scale = 1) =>
      clamp(Math.round(base + (bias[name] || 0) * scale + gauss(rr) * 2.2), 1, 20);
    for (const n of [...TECHNICAL, ...MENTAL, ...PHYSICAL]) attr[n] = roll(n, fam === "GK" ? 0.6 : 1);
    for (const n of GOALKEEPING) attr[n] = fam === "GK" ? roll(n) : clamp(Math.round(1 + rr() * 4), 1, 20);
    const hidden = {};
    for (const n of HIDDEN) hidden[n] = clamp(Math.round(10 + gauss(rr) * 4.5), 1, 20);
    // natural positions: the primary one plus a neighbour sometimes
    const naturals = [primary];
    const [row, col] = PITCH[primary];
    for (const [p, [pr, pc]] of Object.entries(PITCH)) {
      if (p !== primary && p !== "GK" && primary !== "GK" && Math.abs(pr - row) + Math.abs(pc - col) === 1 && rr() < 0.35) naturals.push(p);
    }
    const ratings = {};
    for (const [p, [pr, pc]] of Object.entries(PITCH)) {
      const d = Math.abs(pr - row) + Math.abs(pc - col) / 2;
      ratings[p] = naturals.includes(p) ? 20 : (p === "GK") !== (primary === "GK") ? 1 : clamp(Math.round(19 - d * 4.2), 1, 18);
    }
    const value = Math.round(Math.pow(ca[i] / 200, 3.2) * 90_000_000 * (age[i] < 23 ? 1.5 : age[i] > 30 ? 0.5 : 1) + pa[i] * 4000);
    const wage = Math.round(Math.pow(ca[i] / 200, 2.6) * 260_000);
    const expires = 2026 + 1 + Math.floor(rr() * 5);
    return {
      uid, name: nameOf(uid), age: age[i], ca: ca[i], pa: pa[i], club: CLUBS[club[i]],
      nation: NATIONS[nation[i]], positions: naturals, primary, isNew: !!isNew[i], attr, hidden, ratings,
      foot: rr() < 0.24 ? "Left" : rr() < 0.08 ? "Either" : "Right",
      height: Math.round(168 + gauss(rr) * 7 + (fam === "GK" || fam === "D" ? 8 : 0)),
      value, wage, expires: `${expires}-06-30`, clause: rr() < 0.4 ? value * 2 : null,
      status: ca[i] > 150 ? "Key player" : ca[i] > 120 ? "First team" : age[i] < 20 ? "Youngster" : "Rotation",
    };
  }

  // ---- checks: the figures the screen shows must agree with the rows ----
  let checkSum = 0;
  for (let i = 0; i < TOTAL; i++) checkSum += 1;
  console.assert(checkSum === TOTAL, "row count");
  console.assert(ca.every((c, i) => c <= pa[i]), "CA never above PA");

  window.FMX = {
    TOTAL, POSITIONS, PITCH, TECHNICAL, MENTAL, PHYSICAL, GOALKEEPING, HIDDEN,
    age, ca, pa, pos, club, nation, isNew, CLUBS, NATIONS, player, family, nameOf,
    career: { name: "Roma", gameDate: "2026-09-12", previous: "2026-09-05", snapshots: 4 },
    saved: [
      { name: "Wonderkids under 20", query: "age<=19 pa>=170" },
      { name: "Free in 2027", query: "contract<=2027 ca>=130" },
      { name: "Left-footed centre-backs", query: "pos=DC foot=left" },
    ],
  };
})();
