const checks = {
  pre: [
    [
      'What does partial restoration after a crisis tell us?',
      'Recovery can still be at risk.',
      'The problem has been solved.',
      'The historical loss never happened.',
    ],
    [
      'Why consider both canals and households?',
      'Water, habitat and livelihoods affect each other.',
      'Households have no water needs.',
      'Habitat is independent of water.',
    ],
    [
      'What does a campaign water score describe?',
      'An illustrative game index.',
      'Litres measured in Iraq.',
      'A validated forecast.',
    ],
  ],
  post: [
    [
      'What can happen after wetlands are reflooded?',
      'Water insecurity and habitat pressure can return.',
      'Future shortages become impossible.',
      'All livelihoods recover immediately.',
    ],
    [
      'Why might a lower water supply affect livelihoods?',
      'It can change habitat and the resources people rely on.',
      'It changes budget scores only.',
      'It has no effect outside the river.',
    ],
    [
      'How should you interpret the lab numbers?',
      'As outputs from illustrative assumptions.',
      'As satellite measurements.',
      'As a prediction of future marsh conditions.',
    ],
  ],
};
const explanations = [
  'Recovery can remain vulnerable after reflooding.',
  'Water supply influences habitats and the livelihoods that depend on them.',
  'The scores and lab coefficients are invented for learning.',
];
const form = document.querySelector('#quiz'),
  result = document.querySelector('#quiz-result');
function startCheck(stage) {
  const questions = checks[stage];
  form.hidden = false;
  result.textContent = '';
  form.innerHTML =
    questions
      .map(([prompt, ...options], i) => {
        const order = [0, 1, 2];
        for (let j = order.length - 1; j > 0; j--) {
          const k = Math.floor(Math.random() * (j + 1));
          [order[j], order[k]] = [order[k], order[j]];
        }
        return (
          '<fieldset><legend>' +
          prompt +
          '</legend>' +
          order
            .map(
              (value) =>
                '<label><input required type="radio" name="q' +
                i +
                '" value="' +
                value +
                '"> ' +
                options[value] +
                '</label>',
            )
            .join('') +
          '</fieldset>'
        );
      })
      .join('') + '<button type="submit">Check answers</button>';
  form.onsubmit = (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const score = questions.filter((_, i) => data.get('q' + i) === '0').length;
    try {
      sessionStorage.setItem('marshes-learning-' + stage, String(score));
    } catch {}
    result.textContent =
      score +
      ' out of 3. ' +
      (stage === 'post'
        ? explanations.join(' ')
        : 'Play the campaign before taking the second check.');
  };
  form.querySelector('input').focus();
}
for (const stage of ['pre', 'post'])
  document.getElementById(stage).onclick = () => startCheck(stage);
if (location.hash === '#post') startCheck('post');
