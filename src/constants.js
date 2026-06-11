export const ROSTERS = {
  u23: { label: 'U23', min: 20, max: 23 },
  u19: { label: 'U19', min: 16, max: 19 },
  u15: { label: 'U15', min: 12, max: 15 },
  u11: { label: 'U11', min: 6, max: 11 },
  pro: { label: 'Professional', min: 16, max: 45 }
};

export const GENERATION_POSITIONS = ['GK', 'RB', 'CB', 'LB', 'DM', 'CM', 'AM', 'RW', 'LW', 'ST', 'CF'];
export const ALL_POSITIONS = ['GK', 'RB', 'CB', 'LB', 'DM', 'CM', 'AM', 'RM', 'LM', 'RW', 'LW', 'ST', 'CF'];

export const QUALITIES = [
  'Finishing', 'Long shots', 'Positioning', 'Dribbling', 'Tackling', 'Marking',
  'Interceptions', 'Defensive positioning', 'Aerial ability', 'Strength', 'Discipline',
  'Blocking', 'Stamina', 'Leadership', 'Teamwork', 'Mental toughness', 'Consistency',
  'Determination', 'Pace', 'Passing', 'Ball control', 'Vision', 'Crossing'
];

export const KEEPER_QUALITIES = ['Long Reach', 'Quick Reflexes', 'Positioning', '1v1'];
export const DEVELOPMENT_TRAITS = ['Late bloomer', 'False positive', 'Goat'];

export const POSITION_QUALITY_MAP = {
  GK: ['Long Reach', 'Quick Reflexes', 'Positioning', '1v1', 'Leadership', 'Mental toughness', 'Consistency'],
  RB: ['Pace', 'Crossing', 'Tackling', 'Stamina', 'Teamwork', 'Interceptions'],
  LB: ['Pace', 'Crossing', 'Tackling', 'Stamina', 'Teamwork', 'Interceptions'],
  CB: ['Marking', 'Aerial ability', 'Strength', 'Blocking', 'Defensive positioning', 'Leadership'],
  DM: ['Interceptions', 'Tackling', 'Defensive positioning', 'Passing', 'Discipline', 'Strength'],
  CM: ['Passing', 'Vision', 'Stamina', 'Teamwork', 'Ball control', 'Consistency'],
  AM: ['Vision', 'Ball control', 'Dribbling', 'Passing', 'Long shots', 'Positioning'],
  RM: ['Pace', 'Crossing', 'Dribbling', 'Stamina', 'Teamwork'],
  LM: ['Pace', 'Crossing', 'Dribbling', 'Stamina', 'Teamwork'],
  RW: ['Pace', 'Dribbling', 'Crossing', 'Finishing', 'Ball control'],
  LW: ['Pace', 'Dribbling', 'Crossing', 'Finishing', 'Ball control'],
  ST: ['Finishing', 'Positioning', 'Strength', 'Aerial ability', 'Determination'],
  CF: ['Finishing', 'Positioning', 'Vision', 'Ball control', 'Passing']
};

export const ATTACK_POSITIONS = new Set(['ST', 'CF', 'RW', 'LW', 'AM', 'RM', 'LM']);
export const DEFENSE_POSITIONS = new Set(['GK', 'CB', 'RB', 'LB', 'DM']);
