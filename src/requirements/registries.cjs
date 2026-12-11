// Every requirement checklist registry, keyed by the source name used in
// data-requirement keys. The build embeds them as #requirement-registries for
// the save reader (src/tracker/save-requirement-checks.js).
const registries = {
  coliseum: require('../../data/activities/coliseum-requirements.json'),
  substories: require('../../data/requirements/substories.json'),
  training: require('../../data/requirements/training.json'),
  revelations: require('../../data/requirements/revelations.json'),
  ultimate: require('../../data/requirements/ultimate.json'),
  'weapon-stock': require('../../data/requirements/weapon-stock.json'),
  sideshows: require('../../data/requirements/sideshows.json'),
  restaurant: require('../../data/requirements/restaurant.json'),
};

function renderRequirementRegistries() {
  return `<script type="application/json" id="requirement-registries">${JSON.stringify(registries).replaceAll('<', '\u003c')}</script>`;
}

module.exports = { registries, renderRequirementRegistries };
