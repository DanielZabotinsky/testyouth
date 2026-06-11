# Youth Academy Generator & League Simulator

A static multi-file web app for creating football academy setups, generating youth rosters, developing players over time, transferring players between clubs, exporting/importing saves, and running simple U23/U19 league simulations.

## Run locally

Because the app loads JSON files with `fetch`, open it through a local server instead of double-clicking `index.html`.

```bash
python -m http.server 8000
```

Then open:

```text
http://localhost:8000
```

## GitHub Pages

Upload the repository contents to GitHub and enable Pages from the repository settings. Use the root folder as the Pages source.

## Files

```text
index.html
styles.css
src/
  constants.js
  dataLoader.js
  development.js
  generator.js
  i18n.js
  main.js
  simulation.js
  state.js
  storage.js
  ui.js
data/
  teams.json
  names.json
  knownPlayers.json
```

## Important notes

- `teams.json` is editable starter data for eight major European leagues.
- `names.json` includes 25 nationality pools. The generator combines first names and surnames to create thousands of possible combinations, with rare mixed-nationality names.
- `knownPlayers.json` is a small starter seed, not a live or authoritative scouting database.
- Player OVR and potential are game values, not factual claims.
- Exported saves are JSON and can be re-imported from the start screen.

## Main mechanics

- Teams have 1–7 star Youth Level and Development Level.
- Four youth rosters are generated: U23, U19, U15, U11.
- Each generated youth roster starts with 33 players: 3 players for each generation position.
- Players can have multiple positions, qualities with 1–6 stars, and development traits.
- The +1 year button ages youth players, grows height, develops OVR, shifts under-16 potential, and moves players into the correct age roster.
- Players over 23 automatically move to the Professional roster.
- Manually moved professionals are stored and stop being developed by youth mechanics.
- U23 and U19 simulations run as simplified leagues using team, attack, and defense OVR.
