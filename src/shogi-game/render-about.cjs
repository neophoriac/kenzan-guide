const { readFileSync } = require('node:fs');
const { resolve } = require('node:path');
const { marked } = require('marked');
const { ui } = require('./dojo/copy/index.mjs');

class AboutArticleRenderer extends marked.Renderer {
  table(token) {
    return `<div class="table-wrap">${super.table(token)}</div>`;
  }
}

function renderArticle(file) {
  const article = readFileSync(resolve(__dirname, '../../docs/research', file), 'utf8');
  return marked.parse(article, {
    renderer: new AboutArticleRenderer(),
    walkTokens(token) {
      if (token.type === 'heading') token.depth = Math.min(6, token.depth + 2);
    },
  });
}

const tabs = [
  {
    id: 'routes',
    label: 'Winning routes',
    content: renderArticle('shogi-finding-winning-routes.md'),
  },
  {
    id: 'engine',
    label: 'Kenzan CPU',
    content: renderArticle('shogi-how-kenzan-chooses-a-move.md'),
  },
  {
    id: 'engines',
    label: 'Engines',
    content: renderArticle('shogi-engines-in-the-guide.md'),
  },
  {
    id: 'board',
    label: 'Using the board',
    content: `
      <h3>Routes, practice, and hints</h3>
      <h4>Follow a route alongside Kenzan</h4>
      <p>Choose Challenge routes, Ranked routes or Story routes, then select the match and who moves first. For the Old Man in Chapter 10, choose the answer you gave when he asked whether you’re any good at shogi. Follow Kiryu’s arrow. When the guide knows several CPU replies, tap the destination you saw in your game. If the reply differs, choose <strong>Different CPU reply</strong> and enter it. The board mirrors your match, and <strong>Suggest a move</strong> is available on Kiryu’s turn.</p>
      <h4>Practice a match</h4>
      <p>In Free play, pick a challenge, ranked or story opponent to play against the original Kenzan CPU. Each match uses its original board, rules, and CPU settings. In Challenge 4, captured pieces leave play. Turn on <strong>Allow Undo in Free Play</strong> in Shogi settings to use <strong>Undo move</strong> against any opponent. The switch disables Take Back. Turn it off to use your remaining Take Backs again.</p>
      <p>Most named matches give you three uses of <strong>Take Back</strong>, which removes the CPU’s reply and your move before it. The dots beside it show the uses left, and a new match or Restart refills them. Ranked matches 27 to 30, Challenges 1 and 5 and the Final Challenge have none. With Take Back enabled, if the CPU’s move checkmates you or leaves you no legal move while you have a use left, the guide offers a Take Back before the loss counts. Turn on <strong>Hints in Kenzan Free Play</strong> in Shogi settings for move suggestions against named opponents. Choose General CPU to set the engine and difficulty yourself and get suggestions on your turn.</p>
      <p>Where suggestions are available, the arrow beside <strong>Suggest a move</strong> also offers <strong>Deep analysis</strong>, which gives the engine up to eight seconds to compare up to three moves. The search runs in the same bubble, and the best moves so far appear as the engine finds them. Select one to preview it on the board, even while the search goes on; the arrows beside it step through the others. <strong>Stop</strong> ends the search and keeps the moves found so far, and <strong>Play suggested move</strong> applies the preview.</p>
      <h4>${ui.about.title}</h4>
      <p>${ui.about.body}</p>
      <h4>Read the board and engine label</h4>
      <p>Files run from 9 to 1 across the board and ranks run from a to i down it. A drop places a piece from a hand onto the board. Drag it there or select it and then the destination. For example, <code>B*3c</code> means drop a bishop on 3c. A trailing <code>+</code> marks a promotion.</p>
      <p>The label above the board tells you when you’re following a recorded route or using a live engine. General CPU and move suggestions have separate engine choices. The Engines tab describes each engine and what Automatic picks. Challenge 4 hints use rules that keep captured pieces out of play.</p>`,
  },
];

function renderShogiAbout(icon) {
  return `<dialog class="shogi-about" id="shogi-about" data-shogi-about aria-labelledby="shogi-about-title">
    <header class="shogi-about-header">
      <h2 id="shogi-about-title">About Shogi</h2>
      <button class="shogi-tool" type="button" data-shogi-about-close aria-label="Close About Shogi">${icon('M6 6l12 12M18 6 6 18')}</button>
    </header>
    <div class="shogi-about-tabs" role="tablist" aria-label="About Shogi topics">
      ${tabs.map(({ id, label }, index) => `<button type="button" role="tab" id="shogi-about-tab-${id}" aria-controls="shogi-about-${id}"
        aria-selected="${index === 0}" tabindex="${index === 0 ? 0 : -1}">${label}</button>`).join('')}
    </div>
    ${tabs.map(({ id, content }, index) => `<section class="shogi-about-panel" id="shogi-about-${id}" role="tabpanel"
      aria-labelledby="shogi-about-tab-${id}" tabindex="0"${index === 0 ? '' : ' hidden'}>
      ${content}
    </section>`).join('')}
  </dialog>`;
}

module.exports = { renderShogiAbout };
