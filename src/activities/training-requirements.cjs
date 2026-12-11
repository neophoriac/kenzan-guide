// Renders a training row's requirement sentence as a requirement checklist from
// data/requirements/training.json (source "training"); see src/requirements/entry-requirements.cjs.
const registry = require('../../data/requirements/training.json');
const { entryRequirements } = require('../requirements/entry-requirements.cjs');

const training = entryRequirements('training', registry);

// Lessons that teach a training Revelation: Revelation id -> lesson row key.
const lessonByRevelation = new Map(['komaki', 'inventions', 'other', 'outdoor']
  .flatMap(name => require(`../../data/activities/training-${name}.json`))
  .flatMap(({ id, entries }) => entries.filter(entry => entry.revelation).map(entry => [entry.revelation, `${id}-${entry.id}`])));

// The teaching lesson's checklist, under the same item keys as its training row, or undefined.
function renderRevelationLessonRequirements(revelation, name) {
  const lesson = lessonByRevelation.get(revelation);
  return lesson && training.render(lesson, name);
}

module.exports = {
  renderRevelationLessonRequirements,
  renderTrainingRequirements: training.render,
  trainingRequirementLinks: training.links,
  trainingRequirementKeys: training.keys,
};
