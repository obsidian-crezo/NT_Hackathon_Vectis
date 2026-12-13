const resultColours = ['#8fcbca', '#e0bb78', '#b1cb9a', '#e5a38b'];
function campaignLedger(history, rules = 2) {
  const rows = [initial, ...history.map((entry) => entry.after)];
  const final = rows.at(-1);
  return {
    rows,
    metrics: final.map((value, i) => {
      const target = i === 1 ? null : recoveryTarget;
      return {
        start: initial[i],
        value,
        change: value - initial[i],
        target,
        gap: target === null ? null : value - target,
      };
    }),
    rule: rules,
  };
}
function resultsLedger(history, rules) {
  const { rows, metrics } = campaignLedger(history, rules);
  const strongest = metrics
    .map((_, i) => i)
    .filter((i) => i !== 1)
    .sort((a, b) => metrics[b].change - metrics[a].change)[0];
  const challenge = metrics
    .map((_, i) => i)
    .filter((i) => i !== 1)
    .sort((a, b) => metrics[a].gap - metrics[b].gap)[0];
  const tradeoff = history
    .map((entry, step) => {
      const changes = entry.after.map((value, i) => ({
        name: names[i],
        delta: value - entry.before[i],
      }));
      const gain = changes.reduce((best, item) => (item.delta > best.delta ? item : best));
      const loss = changes.reduce((worst, item) => (item.delta < worst.delta ? item : worst));
      return {
        step,
        gain,
        loss,
        spread: gain.delta > 0 && loss.delta < 0 ? gain.delta - loss.delta : 0,
      };
    })
    .sort((a, b) => b.spread - a.spread)[0];
  const tradeoffNote = tradeoff?.spread
    ? `Season ${tradeoff.step + 1} had the largest observed trade-off: ${tradeoff.gain.name.toLowerCase()} rose ${tradeoff.gain.delta} points while ${tradeoff.loss.name.toLowerCase()} fell ${-tradeoff.loss.delta}. These changes include seasonal effects as well as the order.`
    : 'No season recorded both a gain and a loss.';
  const plot = metrics
    .map(
      (_, i) =>
        '<polyline fill="none" stroke="' +
        resultColours[i] +
        '" stroke-width="2" stroke-dasharray="' +
        ['none', '6 3', '2 2', '9 3 2 3'][i] +
        '" points="' +
        rows.map((row, step) => 32 + step * 38 + ',' + (116 - row[i])).join(' ') +
        '"/>',
    )
    .join('');
  const ledger = metrics
    .map(
      (m, i) =>
        `<tr><th scope="row"><span class="result-dot" style="--series:${resultColours[i]}"></span>${names[i]}</th><td>${m.start}</td><td>${m.value}</td><td>${sign(m.change)}</td><td>${m.target ?? '—'}</td><td>${m.gap === null ? '—' : sign(m.gap)}</td></tr>`,
    )
    .join('');
  return `<div class="result-analysis"><section><h3>Final ledger</h3><table><thead><tr><th scope="col">Index</th><th scope="col">Start</th><th scope="col">End</th><th scope="col">Change</th><th scope="col">Target</th><th scope="col">Gap</th></tr></thead><tbody>${ledger}</tbody></table><p>${tradeoffNote}</p><p class="ledger-note">Target ${recoveryTarget} is the game benchmark for the strongest ending. Budget is tracked separately.</p><p>${metrics[strongest].change > 0 ? 'Strongest improvement: ' + names[strongest] + ' ' + sign(metrics[strongest].change) + '.' : 'Water, habitat and wellbeing ended at or below their starting levels.'} ${metrics[challenge].gap < 0 ? 'Largest remaining gap: ' + names[challenge] + ' finished ' + Math.abs(metrics[challenge].gap) + ' points below target.' : 'All three recovery indices reached the benchmark.'}</p></section><section><h3>Eight seasons in office</h3><svg class="chart" viewBox="0 0 350 142" role="img" aria-label="Campaign resource trends over eight seasons. The table below lists every value."><path d="M32 15V116H337 M32 66H337" fill="none" stroke="#9d8a68"/><g fill="#e8dcc0" font-size="9"><text x="4" y="20">100</text><text x="9" y="69">50</text><text x="14" y="118">0</text><text x="32" y="132">0</text><text x="166" y="132">Season</text><text x="332" y="132">8</text></g>${plot}</svg><p class="series-legend">${names.map((n, i) => '<span style="--series:' + resultColours[i] + '">' + n + '</span>').join('')}</p><details><summary>Season values</summary><table><thead><tr><th>Season</th>${names.map((n) => '<th>' + n + '</th>').join('')}</tr></thead><tbody>${rows.map((row, i) => '<tr><th>' + i + '</th>' + row.map((n) => '<td>' + n + '</td>').join('') + '</tr>').join('')}</tbody></table></details></section></div>`;
}
