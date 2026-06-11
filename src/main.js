import { state } from './state.js';
import { loadData } from './dataLoader.js';
import { loadLocal } from './storage.js';
import { applyTranslations } from './i18n.js';
import { attachUiHandlers, renderStart, renderApp } from './ui.js';

async function boot() {
  state.data = await loadData();
  const local = loadLocal();
  if (local?.teams?.length) {
    state.teams = local.teams;
    state.year = local.year || 0;
    state.language = local.language || 'en';
    state.activeTeamId = local.activeTeamId || state.teams[0]?.id || null;
    state.activeRoster = local.activeRoster || 'u19';
  }
  applyTranslations();
  attachUiHandlers();
  if (state.teams.length) renderApp();
  else renderStart();
}

boot().catch(error => {
  console.error(error);
  document.body.innerHTML = `<main class="panel"><h1>Could not start app</h1><p>${error.message}</p><p>Run it from a local server or GitHub Pages so JSON files can be fetched.</p></main>`;
});
