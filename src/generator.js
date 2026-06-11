import { ROSTERS, GENERATION_POSITIONS, ALL_POSITIONS, POSITION_QUALITY_MAP, DEVELOPMENT_TRAITS } from './constants.js';
import { clamp, deepClone, normal, pick, rand, randInt, chance, uid, weightedPick } from './util.js';

function ageForRoster(rosterKey) {
  const group = ROSTERS[rosterKey];
  return randInt(group.min, group.max);
}

function nationalityForTeam(team, namesData) {
  const nationalities = Object.keys(namesData.nationalities);
  const home = team.country;
  const youth = Number(team.youthLevel || 3);
  const homeWeight = clamp(100 - youth * 7, 46, 94);
  const entries = [{ value: home, weight: homeWeight }];
  nationalities.forEach(nat => {
    if (nat !== home) entries.push({ value: nat, weight: youth <= 2 ? 0.4 : youth });
  });
  const selected = weightedPick(entries);
  return namesData.nationalities[selected] ? selected : pick(nationalities);
}

function nameForNationality(nationality, namesData) {
  const nationalities = Object.keys(namesData.nationalities);
  const primary = namesData.nationalities[nationality] || namesData.nationalities[pick(nationalities)];
  const mixedSurname = chance(0.045);
  const mixedFirst = chance(0.018);
  const surnameData = mixedSurname ? namesData.nationalities[pick(nationalities)] : primary;
  const firstData = mixedFirst ? namesData.nationalities[pick(nationalities)] : primary;
  return `${pick(firstData.firstNames)} ${pick(surnameData.surnames)}`;
}

function generatePotential(youthLevel) {
  const youth = Number(youthLevel || 3);
  let value = normal(43 + youth * 4.15, 8.5);

  if (chance(0.0025 * youth)) value += randInt(7, 13);
  if (chance(0.00022 * youth * youth)) value += randInt(12, 21);
  if (chance(0.009 * (8 - youth))) value -= randInt(8, 18);

  if (value > 90 && chance(0.86)) value = normal(87, 1.4);
  if (value > 96) value = normal(94.5, 1.2);
  return clamp(Math.round(value), 24, 96);
}

function maybeTraits(potential) {
  const traits = [];
  if (chance(0.075)) traits.push('Late bloomer');
  if (chance(0.035)) traits.push('False positive');
  if (potential >= 88 && chance(0.32)) traits.push('Goat');
  return traits;
}

export function maturityCurve(age, traits = []) {
  const has = trait => traits.includes(trait);
  let midpoint = 18.6;
  let steepness = 0.42;
  let floor = 0.11;
  let ceiling = 0.93;

  if (has('Late bloomer')) { midpoint += 2.2; steepness = 0.36; ceiling = 0.96; }
  if (has('False positive')) { midpoint -= 2.0; steepness = 0.63; ceiling = 0.80; }
  if (has('Goat')) { midpoint -= 3.2; steepness = 0.78; ceiling = 0.98; floor = 0.20; }

  const curve = floor + (ceiling - floor) / (1 + Math.exp(-steepness * (age - midpoint)));
  return clamp(curve, 0.05, 0.99);
}

function ovrFromPotential(age, potential, teamDev, traits = []) {
  const curve = maturityCurve(age, traits);
  const raw = potential * curve - 4.5 + Number(teamDev || 3) * 0.55 + normal(0, 2.6);
  return clamp(Math.round(raw), 1, 99);
}

function finalHeightForPosition(position) {
  const base = {
    GK: [188, 6], CB: [187, 6], ST: [181, 7], CF: [179, 7], DM: [180, 6],
    CM: [176, 6], AM: [174, 6], RB: [175, 6], LB: [175, 6], RW: [173, 6], LW: [173, 6], RM: [174, 6], LM: [174, 6]
  }[position] || [177, 7];
  return clamp(Math.round(normal(base[0], base[1])), 158, 204);
}

export function heightAtAge(finalHeight, age, traits = []) {
  let midpoint = traits.includes('Late bloomer') ? 16.4 : 14.2;
  let ratio = 0.59 + 0.41 / (1 + Math.exp(-0.72 * (age - midpoint)));
  if (age <= 10) ratio -= 0.06;
  return clamp(Math.round(finalHeight * ratio), 110, finalHeight);
}

function secondaryPositions(mainPosition) {
  const neighbors = {
    RB: ['CB', 'RM', 'LB'], LB: ['CB', 'LM', 'RB'], CB: ['DM', 'RB', 'LB'], DM: ['CM', 'CB'],
    CM: ['DM', 'AM', 'RM', 'LM'], AM: ['CM', 'CF', 'RW', 'LW'], RW: ['RM', 'LW', 'ST'], LW: ['LM', 'RW', 'ST'],
    ST: ['CF', 'RW', 'LW'], CF: ['ST', 'AM'], GK: []
  }[mainPosition] || [];
  if (!neighbors.length || chance(0.56)) return [];
  return [pick(neighbors)];
}

function generateQualities(mainPosition, traits) {
  const pool = POSITION_QUALITY_MAP[mainPosition] || POSITION_QUALITY_MAP.CM;
  const count = mainPosition === 'GK' ? randInt(2, 4) : randInt(2, 5);
  const qualities = [];
  const used = new Set();
  while (qualities.length < count) {
    const quality = chance(0.82) ? pick(pool) : pick(Object.values(POSITION_QUALITY_MAP).flat());
    if (used.has(quality)) continue;
    used.add(quality);
    let level = randInt(1, 4);
    if (chance(0.13)) level = 5;
    if (chance(0.012) || (traits.includes('Goat') && chance(0.06))) level = 6;
    qualities.push({ name: quality, level });
  }
  return qualities;
}

function foot() {
  return weightedPick([
    { value: 'Right', weight: 70 },
    { value: 'Left', weight: 26 },
    { value: 'Both', weight: 4 }
  ]);
}

export function createGeneratedPlayer(team, rosterKey, mainPosition = pick(GENERATION_POSITIONS), namesData = {}) {
  const age = ageForRoster(rosterKey);
  const nationality = nationalityForTeam(team, namesData);
  let potential = generatePotential(team.youthLevel);
  let traits = maybeTraits(potential);

  if (traits.includes('False positive')) {
    potential = clamp(potential - randInt(4, 13), 20, 84);
  }
  if (traits.includes('Goat')) {
    potential = clamp(potential + randInt(0, 3), 88, 97);
  }

  const positions = [mainPosition, ...secondaryPositions(mainPosition)];
  const finalHeight = finalHeightForPosition(mainPosition);
  return {
    id: uid('p'),
    name: nameForNationality(nationality, namesData),
    generated: true,
    nationality,
    age,
    positions,
    height: heightAtAge(finalHeight, age, traits),
    finalHeight,
    dominantFoot: foot(),
    ovr: ovrFromPotential(age, potential, team.developmentLevel, traits),
    potential,
    qualities: generateQualities(mainPosition, traits),
    traits,
    history: []
  };
}

export function createTeamFromTemplate(template, mode, data) {
  const team = {
    id: uid('team'),
    templateId: template.id,
    name: template.name,
    country: template.country,
    league: template.league,
    youthLevel: Number(template.youthLevel || 3),
    developmentLevel: Number(template.developmentLevel || 3),
    rosters: { u23: [], u19: [], u15: [], u11: [], pro: [] }
  };

  if (mode === 'manual') return team;

  if (mode === 'known') {
    const known = data.knownPlayers.filter(player => player.teamId === template.id);
    for (const raw of known) {
      const player = deepClone(raw);
      player.id = uid('p');
      player.generated = false;
      player.positions = player.positions?.length ? player.positions : ['CM'];
      player.qualities = player.qualities || [];
      player.traits = player.traits || [];
      player.finalHeight = player.finalHeight || player.height;
      player.history = [];
      const roster = rosterFromAge(player.age);
      team.rosters[roster].push(player);
    }
  }

  for (const rosterKey of ['u23', 'u19', 'u15', 'u11']) {
    const byMainPosition = new Map();
    for (const player of team.rosters[rosterKey]) {
      const main = player.positions?.[0] || 'CM';
      byMainPosition.set(main, (byMainPosition.get(main) || 0) + 1);
    }
    for (const pos of GENERATION_POSITIONS) {
      const existing = byMainPosition.get(pos) || 0;
      for (let i = existing; i < 3; i++) {
        team.rosters[rosterKey].push(createGeneratedPlayer(team, rosterKey, pos, data.names));
      }
    }
  }
  return team;
}

export function rosterFromAge(age) {
  if (age >= 20 && age <= 23) return 'u23';
  if (age >= 16 && age <= 19) return 'u19';
  if (age >= 12 && age <= 15) return 'u15';
  return 'u11';
}

export function blankPlayer(rosterKey = 'u19') {
  return {
    id: uid('p'), name: '', generated: false, nationality: '', age: ageForRoster(rosterKey), positions: ['CM'],
    height: 175, finalHeight: 180, dominantFoot: 'Right', ovr: 45, potential: 70, qualities: [], traits: [], history: []
  };
}

export function normalizePlayer(player) {
  const positions = String(player.positions || '').split(',').map(p => p.trim().toUpperCase()).filter(Boolean);
  const traits = String(player.traits || '').split(',').map(t => t.trim()).filter(t => DEVELOPMENT_TRAITS.includes(t));
  return {
    ...player,
    age: clamp(Number(player.age), 5, 45),
    height: clamp(Number(player.height), 90, 230),
    finalHeight: Math.max(Number(player.finalHeight || player.height), Number(player.height)),
    ovr: clamp(Number(player.ovr), 0, 99),
    potential: clamp(Number(player.potential), 0, 99),
    positions: positions.length ? positions.filter(p => ALL_POSITIONS.includes(p)) : ['CM'],
    traits
  };
}
