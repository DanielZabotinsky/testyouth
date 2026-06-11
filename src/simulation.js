import { ATTACK_POSITIONS, DEFENSE_POSITIONS } from './constants.js';
import { avg, clamp, rand, randInt, round } from './util.js';

function primary(player) { return player.positions?.[0] || 'CM'; }
function isKeeper(player) { return primary(player) === 'GK'; }
function isAttacker(player) { return ATTACK_POSITIONS.has(primary(player)); }
function isDefender(player) { return DEFENSE_POSITIONS.has(primary(player)); }

function roster(team, rosterKey) {
  return team.rosters?.[rosterKey] || [];
}

function rosterRating(players) {
  return avg(players.map(p => Number(p.ovr || 0)));
}

function attackRating(players) {
  const atks = players.filter(isAttacker);
  return avg((atks.length ? atks : players).map(p => Number(p.ovr || 0)));
}

function defenseRating(players) {
  const defs = players.filter(isDefender);
  return avg((defs.length ? defs : players).map(p => Number(p.ovr || 0)));
}

function weightedPlayer(players, predicate = () => true) {
  const pool = players.filter(predicate);
  const usable = pool.length ? pool : players;
  const total = usable.reduce((sum, p) => sum + Math.max(1, p.ovr || 1), 0);
  let roll = rand() * total;
  for (const player of usable) {
    roll -= Math.max(1, player.ovr || 1);
    if (roll <= 0) return player;
  }
  return usable[0];
}

function poisson(lambda) {
  const L = Math.exp(-lambda);
  let k = 0;
  let p = 1;
  do {
    k++;
    p *= rand();
  } while (p > L);
  return k - 1;
}

function initTable(team) {
  return { teamId: team.id, team: team.name, P: 0, W: 0, D: 0, L: 0, GF: 0, GA: 0, Pts: 0 };
}

function initStat(player, team) {
  return {
    playerId: player.id,
    player: player.name,
    team: team.name,
    position: primary(player),
    ovr: player.ovr,
    goals: 0,
    assists: 0,
    chances: 0,
    passAccuracy: 0,
    passes: 0,
    tackles: 0,
    interceptions: 0,
    cleanSheets: 0,
    hardSaves: 0,
    keeperRatio: 0
  };
}

function qualityLevel(player, qualityName) {
  return player.qualities?.find(q => q.name === qualityName)?.level || 0;
}

function traitBoost(player) {
  let boost = 1;
  if (player.traits?.includes('Goat')) boost += 0.16;
  if (player.traits?.includes('False positive')) boost += 0.08;
  return boost;
}

function addDerivedStats(stat, player, teamAvg, matches) {
  const relative = clamp((player.ovr || 1) / Math.max(1, teamAvg), 0.6, 1.55) * traitBoost(player);
  const position = primary(player);
  const q = name => qualityLevel(player, name);

  stat.chances += Math.round((q('Vision') + q('Passing') + q('Dribbling') + player.ovr / 18) * relative * randInt(1, 3));
  stat.passAccuracy = round(clamp(62 + player.ovr * 0.42 + q('Passing') * 2.1 + q('Consistency') * 1.3 + (rand() * 5), 50, 99), 1);
  stat.passes += Math.round((18 + player.ovr * 0.9 + q('Passing') * 10 + q('Teamwork') * 7) * relative * matches / 2.5);
  if (['CB', 'RB', 'LB', 'DM', 'CM'].includes(position)) {
    stat.tackles += Math.round((q('Tackling') * 5 + q('Strength') * 2 + player.ovr / 7) * relative * matches / 2);
    stat.interceptions += Math.round((q('Interceptions') * 5 + q('Defensive positioning') * 3 + player.ovr / 8) * relative * matches / 2);
  }
  if (isKeeper(player)) {
    stat.hardSaves += Math.round((q('Quick Reflexes') * 5 + q('1v1') * 4 + player.ovr / 6) * relative * matches / 2);
  }
}

export function runLeagueSimulation(teams, rosterKey) {
  const eligible = teams.filter(team => roster(team, rosterKey).length >= 5);
  const table = new Map(eligible.map(team => [team.id, initTable(team)]));
  const stats = new Map();
  const matches = [];

  for (const team of eligible) {
    for (const player of roster(team, rosterKey)) {
      stats.set(player.id, initStat(player, team));
    }
  }

  for (let i = 0; i < eligible.length; i++) {
    for (let j = i + 1; j < eligible.length; j++) {
      const home = eligible[i];
      const away = eligible[j];
      const hp = roster(home, rosterKey);
      const ap = roster(away, rosterKey);
      const homeAtk = attackRating(hp);
      const awayAtk = attackRating(ap);
      const homeDef = defenseRating(hp);
      const awayDef = defenseRating(ap);
      const homeLambda = clamp(1.05 + (homeAtk - awayDef) / 18 + rosterRating(hp) / 130, 0.15, 4.4);
      const awayLambda = clamp(0.95 + (awayAtk - homeDef) / 18 + rosterRating(ap) / 135, 0.10, 4.1);
      const homeGoals = poisson(homeLambda);
      const awayGoals = poisson(awayLambda);

      matches.push({ home: home.name, away: away.name, homeGoals, awayGoals });
      const ht = table.get(home.id);
      const at = table.get(away.id);
      ht.P++; at.P++;
      ht.GF += homeGoals; ht.GA += awayGoals;
      at.GF += awayGoals; at.GA += homeGoals;
      if (homeGoals > awayGoals) { ht.W++; at.L++; ht.Pts += 3; }
      else if (awayGoals > homeGoals) { at.W++; ht.L++; at.Pts += 3; }
      else { ht.D++; at.D++; ht.Pts++; at.Pts++; }

      for (let g = 0; g < homeGoals; g++) {
        const scorer = weightedPlayer(hp, p => isAttacker(p) || primary(p) === 'CM');
        stats.get(scorer.id).goals++;
        const assister = weightedPlayer(hp, p => p.id !== scorer.id && !isKeeper(p));
        if (assister) stats.get(assister.id).assists++;
      }
      for (let g = 0; g < awayGoals; g++) {
        const scorer = weightedPlayer(ap, p => isAttacker(p) || primary(p) === 'CM');
        stats.get(scorer.id).goals++;
        const assister = weightedPlayer(ap, p => p.id !== scorer.id && !isKeeper(p));
        if (assister) stats.get(assister.id).assists++;
      }

      if (awayGoals === 0) hp.filter(isKeeper).forEach(p => stats.get(p.id).cleanSheets++);
      if (homeGoals === 0) ap.filter(isKeeper).forEach(p => stats.get(p.id).cleanSheets++);
    }
  }

  const matchCountByTeam = Math.max(1, eligible.length - 1);
  for (const team of eligible) {
    const players = roster(team, rosterKey);
    const teamAvg = rosterRating(players);
    for (const player of players) addDerivedStats(stats.get(player.id), player, teamAvg, matchCountByTeam);
  }

  for (const stat of stats.values()) {
    if (stat.position === 'GK') {
      const teamRow = [...table.values()].find(row => row.team === stat.team);
      const suffered = Math.max(1, teamRow?.GA || 1);
      stat.keeperRatio = round(stat.hardSaves / suffered, 2);
    }
  }

  const tableRows = [...table.values()].sort((a, b) => b.Pts - a.Pts || (b.GF - b.GA) - (a.GF - a.GA) || b.GF - a.GF);
  const statRows = [...stats.values()];
  const top = (field, filter = () => true) => statRows.filter(filter).sort((a, b) => b[field] - a[field]).slice(0, 10);

  return {
    rosterKey,
    table: tableRows,
    matches,
    reports: {
      topScorer: top('goals'),
      topAssists: top('assists'),
      chancesCreated: top('chances'),
      passAccuracy: top('passAccuracy'),
      passesMade: top('passes'),
      tacklesMade: top('tackles'),
      interceptionsMade: top('interceptions'),
      cleanSheets: top('cleanSheets', s => s.position === 'GK'),
      hardSaves: top('hardSaves', s => s.position === 'GK'),
      keeperRatio: top('keeperRatio', s => s.position === 'GK')
    }
  };
}
