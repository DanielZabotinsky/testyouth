import { state, getActiveTeam } from './state.js';
import { ROSTERS, GENERATION_POSITIONS, DEVELOPMENT_TRAITS } from './constants.js';
import { createGeneratedPlayer, blankPlayer, normalizePlayer } from './generator.js';
import { saveLocal, exportPayload, clearLocal } from './storage.js';
import { downloadJson, stars, starLevel, clamp } from './util.js';
import { t, tq, applyTranslations } from './i18n.js';
import { ageAllTeams } from './development.js';
import { runLeagueSimulation } from './simulation.js';

const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>'"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[ch]));
}

function setupMode() {
  return document.querySelector('input[name="setupMode"]:checked')?.value || 'generated';
}

function rosterLabel(key) {
  return key === 'pro' ? t('professional') : ROSTERS[key].label;
}

function selectedTemplates() {
  const libraryTemplates = state.data.teams.filter(team => state.selectedTemplateIds.has(team.id));
  return [...libraryTemplates, ...state.customTemplates];
}

function formatQualities(player) {
  const qualityChips = (player.qualities || []).map(q => `<span class="quality-chip">${escapeHtml(tq(q.name))} ${starLevel(q.level)}</span>`).join('');
  const traitChips = (player.traits || []).map(trait => `<span class="quality-chip trait">${escapeHtml(tq(trait))}</span>`).join('');
  return `<div class="quality-list">${qualityChips}${traitChips}</div>`;
}

function playerTable(players, rosterKey, teamId) {
  if (!players.length) return `<p class="notice">${t('noPlayers')}</p>`;
  return `<div class="table-wrap"><table>
    <thead><tr>
      <th>${t('playerName')}</th><th>${t('nationality')}</th><th>${t('age')}</th><th>${t('positions')}</th><th>${t('height')}</th><th>${t('foot')}</th><th>${t('ovr')}</th><th>${t('potential')}</th><th>${t('qualities')}</th><th>${t('actions')}</th>
    </tr></thead>
    <tbody>
      ${players.slice().sort((a,b) => (b.ovr || 0) - (a.ovr || 0)).map(player => `<tr>
        <td><strong>${escapeHtml(player.name)}</strong></td>
        <td>${escapeHtml(player.nationality)}</td>
        <td>${player.age}</td>
        <td>${escapeHtml((player.positions || []).join(' / '))}</td>
        <td>${player.height} cm</td>
        <td>${escapeHtml(player.dominantFoot)}</td>
        <td><strong>${player.ovr}</strong></td>
        <td>${player.potential}</td>
        <td>${formatQualities(player)}</td>
        <td><div class="actions">
          <button class="icon-btn" data-action="edit-player" data-team-id="${teamId}" data-roster="${rosterKey}" data-player-id="${player.id}">${t('edit')}</button>
          ${rosterKey !== 'pro' ? `<button class="icon-btn" data-action="send-pro" data-team-id="${teamId}" data-roster="${rosterKey}" data-player-id="${player.id}">${t('sendToPro')}</button>` : ''}
          <button class="icon-btn" data-action="delete-player" data-team-id="${teamId}" data-roster="${rosterKey}" data-player-id="${player.id}">${t('delete')}</button>
        </div></td>
      </tr>`).join('')}
    </tbody>
  </table></div>`;
}

function findPlayer(teamId, rosterKey, playerId) {
  const team = state.teams.find(t => t.id === teamId);
  const roster = team?.rosters?.[rosterKey] || [];
  const player = roster.find(p => p.id === playerId);
  return { team, roster, player };
}

function removePlayer(teamId, rosterKey, playerId) {
  const { roster, player } = findPlayer(teamId, rosterKey, playerId);
  if (!roster || !player) return null;
  roster.splice(roster.indexOf(player), 1);
  return player;
}

export function renderStart() {
  const query = ($('#teamSearch')?.value || '').toLowerCase();
  const teams = state.data.teams.filter(team => [team.name, team.country, team.league].join(' ').toLowerCase().includes(query));
  $('#teamGrid').innerHTML = teams.map(team => `
    <article class="team-card ${state.selectedTemplateIds.has(team.id) ? 'selected' : ''}">
      <strong>${escapeHtml(team.name)}</strong>
      <span class="muted">${escapeHtml(team.league)} · ${escapeHtml(team.country)}</span>
      <span class="stars">Y ${stars(team.youthLevel)} · D ${stars(team.developmentLevel)}</span>
      <button class="${state.selectedTemplateIds.has(team.id) ? 'secondary-btn' : 'primary-btn'}" data-action="toggle-template" data-team-id="${team.id}">
        ${state.selectedTemplateIds.has(team.id) ? 'Remove' : 'Add'}
      </button>
    </article>
  `).join('');
  renderSelectedList();
}

export function renderSelectedList() {
  const selected = selectedTemplates();
  const container = $('#selectedTeamsList');
  if (!selected.length) {
    container.className = 'tag-list empty-state';
    container.textContent = t('noneSelected');
    return;
  }
  container.className = 'tag-list';
  container.innerHTML = selected.map(team => `<span class="tag">${escapeHtml(team.name)} <button data-action="remove-selected" data-team-id="${team.id}">×</button></span>`).join('');
}

export function renderApp() {
  $('#startScreen').classList.add('hidden');
  $('#appScreen').classList.remove('hidden');
  $('#yearCounter').textContent = `${t('year')} ${state.year}`;
  renderTabs();
  if (state.activeTab === 'transfer') renderTransfer();
  else if (state.activeTab === 'simulation') renderSimulation();
  else renderTeamView();
  saveLocal(state);
}

function renderTabs() {
  const tabs = state.teams.map(team => `<button class="tab-btn ${state.activeTab === 'team' && state.activeTeamId === team.id ? 'active' : ''}" data-action="open-team" data-team-id="${team.id}">${escapeHtml(team.name)}</button>`).join('');
  $('#browserTabs').innerHTML = `${tabs}
    <button class="tab-btn ${state.activeTab === 'transfer' ? 'active' : ''}" data-action="open-transfer">${t('transfer')}</button>
    <button class="tab-btn ${state.activeTab === 'simulation' ? 'active' : ''}" data-action="open-simulation">${t('simulation')}</button>`;
}

export function renderTeamView() {
  const team = getActiveTeam();
  if (!team) return;
  state.activeTab = 'team';
  const rosterKey = state.activeRoster || 'u19';
  const players = team.rosters[rosterKey] || [];
  $('#mainContent').innerHTML = `
    <div class="team-header">
      <div>
        <h2>${escapeHtml(team.name)}</h2>
        <p class="muted">${escapeHtml(team.league)} · ${escapeHtml(team.country)}</p>
        <p class="notice">${t('dataNote')}</p>
      </div>
      <div class="level-editor">
        <label><span>${t('youthLevel')}</span><input type="number" min="1" max="7" value="${team.youthLevel}" data-action="team-youth" data-team-id="${team.id}" /></label>
        <label><span>${t('developmentLevel')}</span><input type="number" min="1" max="7" value="${team.developmentLevel}" data-action="team-dev" data-team-id="${team.id}" /></label>
      </div>
    </div>

    <div class="roster-buttons">
      ${Object.keys(ROSTERS).map(key => `<button class="roster-btn ${rosterKey === key ? 'active' : ''}" data-action="change-roster" data-roster="${key}">${rosterLabel(key)} (${team.rosters[key]?.length || 0})</button>`).join('')}
    </div>

    <div class="roster-actions">
      <label><span>${t('mainPosition')}</span><select id="autoPosition">${GENERATION_POSITIONS.map(p => `<option>${p}</option>`).join('')}</select></label>
      ${rosterKey !== 'pro' ? `<button class="secondary-btn" data-action="auto-player" data-team-id="${team.id}" data-roster="${rosterKey}">${t('addGenerated')}</button>` : ''}
      <button class="primary-btn" data-action="manual-player" data-team-id="${team.id}" data-roster="${rosterKey}">${t('addManual')}</button>
    </div>

    ${playerTable(players, rosterKey, team.id)}
  `;
}

export function renderTransfer() {
  state.activeTab = 'transfer';
  const sourceTeamId = $('#sourceTeam')?.value || state.teams[0]?.id;
  const sourceRoster = $('#sourceRoster')?.value || 'u19';
  const destinationTeamId = $('#destinationTeam')?.value || state.teams.find(t => t.id !== sourceTeamId)?.id || state.teams[0]?.id;
  const destinationRoster = $('#destinationRoster')?.value || sourceRoster;
  const sourceTeam = state.teams.find(team => team.id === sourceTeamId) || state.teams[0];
  const players = sourceTeam?.rosters?.[sourceRoster] || [];

  $('#mainContent').innerHTML = `
    <h2>${t('transfer')}</h2>
    <div class="transfer-grid">
      <label><span>${t('sourceTeam')}</span><select id="sourceTeam">${state.teams.map(team => `<option value="${team.id}" ${team.id === sourceTeamId ? 'selected' : ''}>${escapeHtml(team.name)}</option>`).join('')}</select></label>
      <label><span>${t('currentRoster')}</span><select id="sourceRoster">${Object.keys(ROSTERS).map(key => `<option value="${key}" ${key === sourceRoster ? 'selected' : ''}>${rosterLabel(key)}</option>`).join('')}</select></label>
      <label><span>${t('player')}</span><select id="transferPlayer">${players.map(p => `<option value="${p.id}">${escapeHtml(p.name)} · ${p.age} · ${(p.positions || []).join('/')}</option>`).join('')}</select></label>
      <label><span>${t('destinationTeam')}</span><select id="destinationTeam">${state.teams.map(team => `<option value="${team.id}" ${team.id === destinationTeamId ? 'selected' : ''}>${escapeHtml(team.name)}</option>`).join('')}</select></label>
      <label><span>${t('destinationRoster')}</span><select id="destinationRoster">${Object.keys(ROSTERS).map(key => `<option value="${key}" ${key === destinationRoster ? 'selected' : ''}>${rosterLabel(key)}</option>`).join('')}</select></label>
      <button class="primary-btn" data-action="move-player">${t('movePlayer')}</button>
    </div>
    ${playerTable(players, sourceRoster, sourceTeam.id)}
  `;
}

function reportTable(rows, field) {
  if (!rows.length) return `<p class="muted">—</p>`;
  return `<div class="table-wrap"><table><thead><tr><th>${t('player')}</th><th>${t('team')}</th><th>Pos</th><th>${t('ovr')}</th><th>${t('value')}</th></tr></thead><tbody>
    ${rows.map(row => `<tr><td>${escapeHtml(row.player)}</td><td>${escapeHtml(row.team)}</td><td>${row.position}</td><td>${row.ovr}</td><td><strong>${row[field]}</strong></td></tr>`).join('')}
  </tbody></table></div>`;
}

export function renderSimulation() {
  state.activeTab = 'simulation';
  const rosterKey = $('#simRoster')?.value || state.lastSimulation?.rosterKey || 'u19';
  const result = state.lastSimulation;
  $('#mainContent').innerHTML = `
    <h2>${t('simulation')}</h2>
    <p class="muted">${t('simulationHelp')}</p>
    <div class="sim-controls">
      <label><span>${t('roster')}</span><select id="simRoster"><option value="u23" ${rosterKey === 'u23' ? 'selected' : ''}>U23</option><option value="u19" ${rosterKey === 'u19' ? 'selected' : ''}>U19</option></select></label>
      <button class="primary-btn" data-action="run-simulation">${t('runSimulation')}</button>
    </div>
    ${result ? renderSimulationResult(result) : ''}
  `;
}

function renderSimulationResult(result) {
  const reportFields = [
    ['topScorer', 'goals'], ['topAssists', 'assists'], ['chancesCreated', 'chances'], ['passAccuracy', 'passAccuracy'], ['passesMade', 'passes'],
    ['tacklesMade', 'tackles'], ['interceptionsMade', 'interceptions'], ['cleanSheets', 'cleanSheets'], ['hardSaves', 'hardSaves'], ['keeperRatio', 'keeperRatio']
  ];
  return `
    <h3>${t('table')}</h3>
    <div class="table-wrap"><table class="league-table"><thead><tr>
      <th>${t('team')}</th><th>${t('played')}</th><th>${t('won')}</th><th>${t('drawn')}</th><th>${t('lost')}</th><th>${t('goalsFor')}</th><th>${t('goalsAgainst')}</th><th>GD</th><th>${t('points')}</th>
    </tr></thead><tbody>
      ${result.table.map(row => `<tr><td><strong>${escapeHtml(row.team)}</strong></td><td>${row.P}</td><td>${row.W}</td><td>${row.D}</td><td>${row.L}</td><td>${row.GF}</td><td>${row.GA}</td><td>${row.GF - row.GA}</td><td><strong>${row.Pts}</strong></td></tr>`).join('')}
    </tbody></table></div>
    <h3>${t('reports')}</h3>
    ${reportFields.map(([key, field]) => `<details class="report"><summary>${t(key)}</summary>${reportTable(result.reports[key], field)}</details>`).join('')}
  `;
}

function fillPlayerForm(player, title) {
  $('#playerDialogTitle').textContent = title;
  $('#playerId').value = player.id || '';
  $('#playerName').value = player.name || '';
  $('#playerNationality').value = player.nationality || '';
  $('#playerAge').value = player.age || 16;
  $('#playerPositions').value = (player.positions || ['CM']).join(', ');
  $('#playerHeight').value = player.height || 175;
  $('#playerFoot').value = player.dominantFoot || 'Right';
  $('#playerOvr').value = player.ovr || 40;
  $('#playerPotential').value = player.potential || 70;
  $('#playerQualities').value = (player.qualities || []).map(q => `${q.name}=${q.level}`).join('\n');
  $('#playerTraits').value = (player.traits || []).join(', ');
}

function parseQualities(text) {
  return String(text || '').split('\n').map(line => line.trim()).filter(Boolean).map(line => {
    const [name, rawLevel] = line.split('=').map(part => part.trim());
    return { name, level: clamp(Number(rawLevel || 1), 1, 6) };
  });
}

function readPlayerForm(existing = {}) {
  return normalizePlayer({
    ...existing,
    id: $('#playerId').value || existing.id,
    name: $('#playerName').value.trim(),
    nationality: $('#playerNationality').value.trim(),
    age: $('#playerAge').value,
    positions: $('#playerPositions').value,
    height: $('#playerHeight').value,
    dominantFoot: $('#playerFoot').value,
    ovr: $('#playerOvr').value,
    potential: $('#playerPotential').value,
    qualities: parseQualities($('#playerQualities').value),
    traits: $('#playerTraits').value
  });
}

let editContext = null;

export function openPlayerDialog({ teamId, rosterKey, playerId = null }) {
  const team = state.teams.find(t => t.id === teamId);
  const player = playerId ? findPlayer(teamId, rosterKey, playerId).player : blankPlayer(rosterKey);
  editContext = { teamId, rosterKey, playerId, original: player };
  fillPlayerForm(player, playerId ? t('edit') : t('addManual'));
  $('#playerDialog').showModal();
}

export function attachUiHandlers() {
  document.addEventListener('click', event => {
    const actionEl = event.target.closest('[data-action]');
    if (!actionEl) return;
    const action = actionEl.dataset.action;

    if (action === 'toggle-template') {
      const id = actionEl.dataset.teamId;
      state.selectedTemplateIds.has(id) ? state.selectedTemplateIds.delete(id) : state.selectedTemplateIds.add(id);
      renderStart();
    }

    if (action === 'remove-selected') {
      const id = actionEl.dataset.teamId;
      state.selectedTemplateIds.delete(id);
      state.customTemplates = state.customTemplates.filter(t => t.id !== id);
      renderStart();
    }

    if (action === 'open-team') {
      state.activeTab = 'team';
      state.activeTeamId = actionEl.dataset.teamId;
      renderApp();
    }

    if (action === 'open-transfer') {
      state.activeTab = 'transfer';
      renderApp();
    }

    if (action === 'open-simulation') {
      state.activeTab = 'simulation';
      renderApp();
    }

    if (action === 'change-roster') {
      state.activeRoster = actionEl.dataset.roster;
      renderApp();
    }

    if (action === 'auto-player') {
      const team = state.teams.find(t => t.id === actionEl.dataset.teamId);
      const rosterKey = actionEl.dataset.roster;
      const pos = $('#autoPosition')?.value || 'CM';
      team.rosters[rosterKey].push(createGeneratedPlayer(team, rosterKey, pos, state.data.names));
      renderApp();
    }

    if (action === 'manual-player') openPlayerDialog({ teamId: actionEl.dataset.teamId, rosterKey: actionEl.dataset.roster });
    if (action === 'edit-player') openPlayerDialog({ teamId: actionEl.dataset.teamId, rosterKey: actionEl.dataset.roster, playerId: actionEl.dataset.playerId });

    if (action === 'delete-player') {
      removePlayer(actionEl.dataset.teamId, actionEl.dataset.roster, actionEl.dataset.playerId);
      renderApp();
    }

    if (action === 'send-pro') {
      const player = removePlayer(actionEl.dataset.teamId, actionEl.dataset.roster, actionEl.dataset.playerId);
      const team = state.teams.find(t => t.id === actionEl.dataset.teamId);
      if (player && team) team.rosters.pro.push(player);
      renderApp();
    }

    if (action === 'move-player') {
      const sourceTeamId = $('#sourceTeam').value;
      const sourceRoster = $('#sourceRoster').value;
      const playerId = $('#transferPlayer').value;
      const destTeam = state.teams.find(t => t.id === $('#destinationTeam').value);
      const destRoster = $('#destinationRoster').value;
      const player = removePlayer(sourceTeamId, sourceRoster, playerId);
      if (player && destTeam) destTeam.rosters[destRoster].push(player);
      renderApp();
    }

    if (action === 'run-simulation') {
      state.lastSimulation = runLeagueSimulation(state.teams, $('#simRoster')?.value || 'u19');
      renderApp();
    }
  });

  document.addEventListener('change', event => {
    const el = event.target;
    if (['sourceTeam', 'sourceRoster', 'destinationTeam', 'destinationRoster', 'simRoster'].includes(el.id)) {
      if (state.activeTab === 'transfer') renderTransfer();
      if (state.activeTab === 'simulation') renderSimulation();
    }
    if (el.dataset.action === 'team-youth') {
      const team = state.teams.find(t => t.id === el.dataset.teamId);
      if (team) team.youthLevel = clamp(Number(el.value), 1, 7);
      saveLocal(state);
    }
    if (el.dataset.action === 'team-dev') {
      const team = state.teams.find(t => t.id === el.dataset.teamId);
      if (team) team.developmentLevel = clamp(Number(el.value), 1, 7);
      saveLocal(state);
    }
  });

  $('#teamSearch')?.addEventListener('input', renderStart);

  $('#addCustomTeamBtn')?.addEventListener('click', () => {
    const name = $('#customTeamName').value.trim();
    if (!name) return alert(t('customTeamNeeded'));
    const template = {
      id: `custom_${Date.now().toString(36)}`,
      name,
      country: $('#customTeamCountry').value.trim() || 'Custom',
      league: $('#customTeamLeague').value.trim() || 'Custom League',
      youthLevel: clamp(Number($('#customYouth').value || 3), 1, 7),
      developmentLevel: clamp(Number($('#customDev').value || 3), 1, 7),
      custom: true
    };
    state.customTemplates.push(template);
    $('#customTeamName').value = '';
    renderStart();
  });

  $('#startBtn')?.addEventListener('click', async () => {
    const templates = selectedTemplates();
    if (!templates.length) return alert(t('setupNeeded'));
    const { createTeamFromTemplate } = await import('./generator.js');
    state.teams = templates.map(template => createTeamFromTemplate(template, setupMode(), state.data));
    state.activeTeamId = state.teams[0]?.id || null;
    state.activeTab = 'team';
    state.activeRoster = 'u19';
    state.year = 0;
    renderApp();
  });

  $('#ageYearBtn')?.addEventListener('click', () => {
    ageAllTeams(state.teams);
    state.year += 1;
    alert(t('autoAged'));
    renderApp();
  });

  $('#exportBtn')?.addEventListener('click', () => downloadJson(`youth-academy-setup-year-${state.year}.json`, exportPayload(state)));

  $('#newSetupBtn')?.addEventListener('click', () => {
    if (!confirm(t('confirmedReset'))) return;
    clearLocal();
    state.teams = [];
    state.activeTeamId = null;
    state.year = 0;
    $('#appScreen').classList.add('hidden');
    $('#startScreen').classList.remove('hidden');
    renderStart();
  });

  $('#translateBtn')?.addEventListener('click', () => {
    state.language = state.language === 'en' ? 'pt' : 'en';
    applyTranslations();
    if (!$('#appScreen').classList.contains('hidden')) renderApp();
    else renderStart();
  });

  $('#importInput')?.addEventListener('change', async event => {
    const file = event.target.files?.[0];
    if (!file) return;
    const payload = JSON.parse(await file.text());
    state.teams = payload.teams || [];
    state.year = Number(payload.year || 0);
    state.activeTeamId = state.teams[0]?.id || null;
    state.activeTab = 'team';
    alert(t('imported'));
    renderApp();
  });

  $('#playerForm')?.addEventListener('submit', event => {
    event.preventDefault();
    if (!editContext) return;
    const team = state.teams.find(t => t.id === editContext.teamId);
    const roster = team?.rosters?.[editContext.rosterKey];
    if (!team || !roster) return;
    const updated = readPlayerForm(editContext.original || {});
    if (editContext.playerId) {
      const index = roster.findIndex(p => p.id === editContext.playerId);
      if (index >= 0) roster[index] = updated;
    } else {
      roster.push(updated);
    }
    $('#playerDialog').close();
    editContext = null;
    renderApp();
  });
}
