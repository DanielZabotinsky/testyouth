import { state } from './state.js';

const dict = {
  en: {
    appTitle: 'Youth Academy Generator', appSubtitle: 'Generate, develop, transfer and simulate European football youth squads.',
    startTitle: 'Create or import a setup', startHelp: 'Choose teams from the database, create a custom club, or import a saved setup.',
    setupMode: 'Setup mode', modeGenerated: 'Generate all youth players', modeKnown: 'Use known-data seed and generate missing players', modeManual: 'Create empty teams and add players manually',
    importTitle: 'Import setup', importHelp: 'Import a JSON export made by this app.', selectedTeams: 'Selected teams', noneSelected: 'No teams selected yet.', startButton: 'Start academy',
    chooseTeams: 'Choose teams', chooseTeamsHelp: 'The included data covers eight major European leagues as editable starter data.', customTeamTitle: 'Create a new team',
    teamName: 'Team name', country: 'Country', league: 'League', youthLevel: 'Youth level', developmentLevel: 'Development level', addCustomTeam: 'Add custom team',
    searchTeams: 'Search teams, countries, leagues...', ageOneYear: '+ 1 year', exportSetup: 'Export setup', newSetup: 'New setup',
    playerName: 'Name', nationality: 'Nationality', age: 'Age', positions: 'Position(s)', height: 'Height', foot: 'Dominant foot', ovr: 'OVR', potential: 'Potential',
    qualitiesEditor: 'Qualities, one per line: Dribbling=4', traitsEditor: 'Development traits, comma-separated: Late bloomer, False positive, Goat', cancel: 'Cancel', savePlayer: 'Save player',
    transfer: 'Transfers', simulation: 'Simulation', professional: 'Professional', addManual: 'Add manual player', addGenerated: 'Auto-generate player', mainPosition: 'Main position', sendToPro: 'Send to pro', edit: 'Edit', delete: 'Delete',
    roster: 'Roster', actions: 'Actions', qualities: 'Qualities', traits: 'Traits', currentRoster: 'Current roster', sourceTeam: 'Source team', destinationTeam: 'Destination team', destinationRoster: 'Destination roster', movePlayer: 'Move player',
    runSimulation: 'Run simulation', simulationHelp: 'Runs a simple round-robin league. Match results use roster, attack and defense OVR. Reports are estimated from player quality and relative strength.',
    table: 'Table', reports: 'Reports', topScorer: 'Top scorer', topAssists: 'Top assists', chancesCreated: 'Top chances created', passAccuracy: 'Top pass accuracy', passesMade: 'Top passes made', tacklesMade: 'Top tackles made', interceptionsMade: 'Top interceptions made', cleanSheets: 'Top clean sheets', hardSaves: 'Top hard saves', keeperRatio: 'Top goals prevented / suffered ratio',
    player: 'Player', team: 'Team', value: 'Value', played: 'P', won: 'W', drawn: 'D', lost: 'L', goalsFor: 'GF', goalsAgainst: 'GA', points: 'Pts', noPlayers: 'No players in this roster.', dataNote: 'Known-player data is starter seed data, not a live scouting database. Edit or import your own JSON for full accuracy.',
    year: 'Year', all: 'All', saved: 'Saved.', imported: 'Imported setup.', setupNeeded: 'Select at least one team or add a custom team.', customTeamNeeded: 'Add a name for the custom team.',
    confirmedReset: 'Start a new setup and clear local progress?', autoAged: 'All youth players aged one year. Rosters were reorganized by age; professionals stayed stored.'
  },
  pt: {
    appTitle: 'Gerador de Categorias de Base', appSubtitle: 'Gere, desenvolva, transfira e simule elencos de base do futebol europeu.',
    startTitle: 'Criar ou importar um setup', startHelp: 'Escolha times da base, crie um clube próprio ou importe um setup salvo.',
    setupMode: 'Modo do setup', modeGenerated: 'Gerar todos os jogadores da base', modeKnown: 'Usar dados conhecidos iniciais e gerar os faltantes', modeManual: 'Criar times vazios e adicionar jogadores manualmente',
    importTitle: 'Importar setup', importHelp: 'Importe um JSON exportado por este app.', selectedTeams: 'Times selecionados', noneSelected: 'Nenhum time selecionado ainda.', startButton: 'Iniciar base',
    chooseTeams: 'Escolher times', chooseTeamsHelp: 'Os dados incluídos cobrem oito grandes ligas europeias como base editável.', customTeamTitle: 'Criar novo time',
    teamName: 'Nome do time', country: 'País', league: 'Liga', youthLevel: 'Nível de base', developmentLevel: 'Nível de desenvolvimento', addCustomTeam: 'Adicionar time',
    searchTeams: 'Buscar times, países, ligas...', ageOneYear: '+ 1 ano', exportSetup: 'Exportar setup', newSetup: 'Novo setup',
    playerName: 'Nome', nationality: 'Nacionalidade', age: 'Idade', positions: 'Posição(ões)', height: 'Altura', foot: 'Pé dominante', ovr: 'OVR', potential: 'Potencial',
    qualitiesEditor: 'Qualidades, uma por linha: Dribbling=4', traitsEditor: 'Traços de desenvolvimento, separados por vírgula: Late bloomer, False positive, Goat', cancel: 'Cancelar', savePlayer: 'Salvar jogador',
    transfer: 'Transferências', simulation: 'Simulação', professional: 'Profissional', addManual: 'Adicionar manualmente', addGenerated: 'Gerar jogador', mainPosition: 'Posição principal', sendToPro: 'Enviar ao profissional', edit: 'Editar', delete: 'Excluir',
    roster: 'Elenco', actions: 'Ações', qualities: 'Qualidades', traits: 'Traços', currentRoster: 'Elenco atual', sourceTeam: 'Time de origem', destinationTeam: 'Time de destino', destinationRoster: 'Elenco de destino', movePlayer: 'Transferir jogador',
    runSimulation: 'Rodar simulação', simulationHelp: 'Roda uma liga simples em turno único. Resultados usam OVR do elenco, ataque e defesa. Relatórios são estimados por qualidade e força relativa.',
    table: 'Tabela', reports: 'Relatórios', topScorer: 'Artilheiro', topAssists: 'Assistências', chancesCreated: 'Chances criadas', passAccuracy: 'Precisão de passe', passesMade: 'Passes feitos', tacklesMade: 'Desarmes', interceptionsMade: 'Interceptações', cleanSheets: 'Clean sheets', hardSaves: 'Defesas difíceis', keeperRatio: 'Gols evitados / sofridos',
    player: 'Jogador', team: 'Time', value: 'Valor', played: 'J', won: 'V', drawn: 'E', lost: 'D', goalsFor: 'GP', goalsAgainst: 'GC', points: 'Pts', noPlayers: 'Nenhum jogador neste elenco.', dataNote: 'Os dados conhecidos são apenas uma base inicial, não um banco de scout ao vivo. Edite ou importe seu próprio JSON para precisão total.',
    year: 'Ano', all: 'Todos', saved: 'Salvo.', imported: 'Setup importado.', setupNeeded: 'Selecione pelo menos um time ou adicione um time próprio.', customTeamNeeded: 'Adicione um nome para o time.',
    confirmedReset: 'Começar um novo setup e limpar o progresso local?', autoAged: 'Todos os jovens envelheceram um ano. Os elencos foram reorganizados por idade; profissionais ficaram armazenados.'
  }
};

const qualityPt = {
  'Finishing': 'Finalização', 'Long shots': 'Chutes de longe', 'Positioning': 'Posicionamento', 'Dribbling': 'Drible',
  'Tackling': 'Desarme', 'Marking': 'Marcação', 'Interceptions': 'Interceptações', 'Defensive positioning': 'Posicionamento defensivo',
  'Aerial ability': 'Jogo aéreo', 'Strength': 'Força', 'Discipline': 'Disciplina', 'Blocking': 'Bloqueio',
  'Stamina': 'Fôlego', 'Leadership': 'Liderança', 'Teamwork': 'Trabalho em equipe', 'Mental toughness': 'Força mental',
  'Consistency': 'Consistência', 'Determination': 'Determinação', 'Pace': 'Velocidade', 'Passing': 'Passe',
  'Ball control': 'Controle de bola', 'Vision': 'Visão', 'Crossing': 'Cruzamento', 'Long Reach': 'Alcance',
  'Quick Reflexes': 'Reflexos rápidos', '1v1': '1v1', 'Late bloomer': 'Desenvolvimento tardio', 'False positive': 'Falso positivo', 'Goat': 'GOAT'
};

export function t(key) {
  return dict[state.language]?.[key] || dict.en[key] || key;
}

export function tq(key) {
  return state.language === 'pt' ? (qualityPt[key] || key) : key;
}

export function applyTranslations(root = document) {
  root.querySelectorAll('[data-i18n]').forEach(el => {
    el.textContent = t(el.dataset.i18n);
  });
  root.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
    el.placeholder = t(el.dataset.i18nPlaceholder);
  });
  const btn = document.getElementById('translateBtn');
  if (btn) btn.textContent = state.language === 'en' ? 'PT' : 'EN';
}
