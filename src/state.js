export const state = {
  data: {
    teams: [],
    names: {},
    knownPlayers: []
  },
  selectedTemplateIds: new Set(),
  customTemplates: [],
  teams: [],
  activeTab: 'team',
  activeTeamId: null,
  activeRoster: 'u19',
  year: 0,
  language: 'en',
  lastSimulation: null
};

export function getActiveTeam() {
  return state.teams.find(team => team.id === state.activeTeamId) || state.teams[0] || null;
}
