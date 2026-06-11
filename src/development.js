import { rosterFromAge, heightAtAge, maturityCurve } from './generator.js';
import { clamp, normal, chance, randInt } from './util.js';

function potentialShift(player, team) {
  if (player.age >= 16) return 0;
  const youth = Number(team.youthLevel || 3);
  const dev = Number(team.developmentLevel || 3);
  const score = (youth + dev) / 2;
  if (score >= 6 && chance(0.16)) return randInt(1, 2);
  if (score >= 5 && chance(0.08)) return 1;
  if (score <= 2 && chance(0.10)) return -1;
  return 0;
}

function newOvr(player, team) {
  const dev = Number(team.developmentLevel || 3);
  const target = player.potential * maturityCurve(player.age, player.traits || []);
  const gap = target - player.ovr;
  let growth = Math.max(0, gap) * (0.12 + dev * 0.025) + normal(0, 0.75);

  if (player.traits?.includes('False positive') && player.age <= 18) growth += 1.25;
  if (player.traits?.includes('Goat') && player.age <= 18) growth += 1.8;
  if (player.traits?.includes('Late bloomer') && player.age < 17) growth -= 0.6;
  if (player.traits?.includes('Late bloomer') && player.age >= 19) growth += 1.1;

  if (dev <= 2) growth *= 0.62;
  if (dev >= 6) growth *= 1.18;
  if (player.age > 23) growth *= 0.25;

  return clamp(Math.round(player.ovr + growth), 0, 99);
}

export function ageAllTeams(teams) {
  for (const team of teams) {
    const newRosters = { u23: [], u19: [], u15: [], u11: [], pro: team.rosters.pro || [] };

    for (const rosterKey of ['u23', 'u19', 'u15', 'u11']) {
      for (const player of team.rosters[rosterKey] || []) {
        const before = { age: player.age, ovr: player.ovr, potential: player.potential, positions: [...(player.positions || [])] };
        player.age += 1;
        player.potential = clamp(player.potential + potentialShift(player, team), 0, 99);
        if (player.finalHeight) player.height = heightAtAge(player.finalHeight, player.age, player.traits || []);
        player.ovr = newOvr(player, team);

        if (chance(0.025) && player.age <= 18 && player.positions?.length) {
          const softMoves = {
            DM: 'CM', CM: 'AM', AM: 'CF', CF: 'ST', ST: 'CF', RW: 'LW', LW: 'RW', RB: 'CB', LB: 'CB', CB: 'DM'
          };
          const newPos = softMoves[player.positions[0]];
          if (newPos && !player.positions.includes(newPos)) player.positions.push(newPos);
        }

        player.history = player.history || [];
        player.history.push({ year: before, after: { age: player.age, ovr: player.ovr, potential: player.potential, positions: player.positions } });

        if (player.age > 23) newRosters.pro.push(player);
        else newRosters[rosterFromAge(player.age)].push(player);
      }
    }

    team.rosters = newRosters;
  }
}
