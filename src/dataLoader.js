export async function loadData() {
  const [teams, names, knownPlayers] = await Promise.all([
    fetch('data/teams.json').then(r => r.json()),
    fetch('data/names.json').then(r => r.json()),
    fetch('data/knownPlayers.json').then(r => r.json())
  ]);
  return { teams, names, knownPlayers };
}
