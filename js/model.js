const clamp = (value) => Math.max(0, Math.min(100, value));
const initial = [62, 70, 65, 66];
const seasons = {
  Spring: [4, 0, 2, 0],
  Summer: [-8, 0, -3, -2],
  Autumn: [-2, 3, 0, 0],
  Winter: [3, 4, 0, 1],
};
function legacyProject(before, turn, choice) {
  if (before[1] + choice.delta[1] < 0) return null;
  return before.map((value, i) => clamp(value + seasons[turn.season][i] + choice.delta[i]));
}
function scenario(
  [inflow, evaporation, demand, effort],
  [a, b, c, d, e, f] = [0.18, 0.12, 0.1, 0.12, 0.06, 0.04],
  start = [60, 60, 60],
) {
  const rows = [start.map(clamp)];
  for (let i = 0; i < 8; i++) {
    const [w, h, q] = rows.at(-1);
    const water = clamp(w + a * inflow - b * evaporation - c * demand);
    rows.push([
      water,
      clamp(h + d * (water - h) + e * effort),
      clamp(q + 0.1 * (water - q) + f * effort),
    ]);
  }
  return rows;
}

const revisedSeasons = [
  [2, 0, 0, -1],
  [-10, 0, -5, -5],
  [-3, 5, -2, -2],
  [2, 6, -1, -1],
];
const balance = [
  [
    [13, -14, -3, 3],
    [3, -10, -2, 11],
    [0, 0, 0, 0],
  ],
  [
    [5, -14, 16, -2],
    [3, -11, -1, 14],
    [2, 0, 3, -2],
  ],
  [
    [-3, -10, 1, 14],
    [4, -12, 15, -2],
    [0, 0, -1, 3],
  ],
  [
    [13, -13, 1, 2],
    [5, -9, -2, 10],
    [0, 0, -2, 1],
  ],
  [
    [-1, -11, 16, 0],
    [12, -12, 2, 6],
    [0, 0, 2, -1],
  ],
  [
    [3, -13, -2, 16],
    [15, -13, 3, 0],
    [3, 0, -1, -2],
  ],
  [
    [11, -10, 3, 1],
    [2, -11, 12, 9],
    [2, 0, 0, 3],
  ],
  [
    [4, -12, 14, 1],
    [3, -10, 0, 14],
    [0, 0, 1, 3],
  ],
];
function delayed(turn, history) {
  const choiceAt = (index) => history[index]?.choice;
  if (turn.id === 3 && choiceAt(0) === 0)
    return { delta: [4, 0, 0, 2], text: 'The repaired channel is still carrying market boats.' };
  if (turn.id === 3 && choiceAt(0) === 1)
    return { delta: [0, 0, 0, 4], text: 'The spring water deliveries bought households time.' };
  if (turn.id === 5 && choiceAt(1) === 0)
    return {
      delta: [0, 0, 6, 0],
      text: 'Noor finds new growth in the habitat you protected last summer.',
    };
  if (turn.id === 6 && choiceAt(3) === 0)
    return { delta: [5, 0, 0, 0], text: 'Omar opens the gates you paid to repair before winter.' };
  if (turn.id === 7 && choiceAt(2) === 0)
    return {
      delta: [0, 0, 0, 5],
      text: 'The fishing cooperative sends a representative of its own.',
    };
  return { delta: [0, 0, 0, 0], text: '' };
}
// A funded works order clears one outstanding repair. Support leaves the queue intact.
const worksChoice = [0, 0, 1, 0, 0, 1, 0, 0];
function backlog(history) {
  return history.reduce(
    (n, h, i) => Math.max(0, n + (h.choice === 2 ? 1 : h.choice === worksChoice[i] ? -1 : 0)),
    0,
  );
}
function project(before, turn, choice, history = [], rules = 2) {
  if (!choice) return null;
  if (rules === 1) return legacyProject(before, turn, choice);
  const action = balance[turn.id - 1]['ABC'.indexOf(choice.id)];
  if (!action || before[1] + action[1] < 0) return null;
  const season = revisedSeasons[(turn.id - 1) % 4],
    carry = delayed(turn, history).delta;
  const overdue = rules === 3 ? backlog(history) : 0;
  return before.map((n, i) =>
    clamp(n + season[i] + action[i] + carry[i] - (i === 0 || i === 2 ? overdue : 0)),
  );
}
const recoveryTarget = 70;
function ending(values, rules = 2) {
  const condition = Math.min(values[0], values[2], values[3]);
  return condition >= recoveryTarget
    ? 'A foundation for recovery'
    : condition >= (rules === 1 ? 45 : 48)
      ? 'A fragile recovery'
      : 'Unfinished work';
}
