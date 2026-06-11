const STORAGE_KEY = 'football-youth-academy-sim-state-v1';

export function saveLocal(state) {
  const payload = {
    version: 1,
    year: state.year,
    language: state.language,
    activeTeamId: state.activeTeamId,
    activeRoster: state.activeRoster,
    teams: state.teams
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
}

export function loadLocal() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return null;
  try { return JSON.parse(raw); } catch { return null; }
}

export function clearLocal() {
  localStorage.removeItem(STORAGE_KEY);
}

export function exportPayload(state) {
  return {
    app: 'football-youth-academy-sim',
    version: 1,
    exportedAt: new Date().toISOString(),
    year: state.year,
    teams: state.teams
  };
}
