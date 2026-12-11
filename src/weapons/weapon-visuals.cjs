'use strict';
const assert = require('node:assert/strict');
const weaponVisualNote = '<p class="weapon-visual-note">Effect backgrounds use the game’s own sprites and colors, with motion and framing adapted for the guide. Effects that change during play show one version.</p>';

// Web art direction keyed by an emitter's sprite texture: the CSS motion that
// stands in for the native particle motion, and a ranking weight for the four
// layer slots. Everything else a layer shows comes from the decoded emitter:
// its baked preview sprites (atlas cell, colour and second texture applied by
// the extractor) and its blend.
const treatments = {
  e_j_0014_watersplash_a: ['mist', 80], e_j_0021_bldanim_f: ['mist', 85],
  e_j_0073_aura_b: ['aura', 70],
  e_j_0081_fireanim_bf: ['flame', 85], e_j_0082_fireanim_beb: ['flame', 85],
  e_j_0090_glass_four: ['petals', 70], e_j_0091_glow_four: ['aura', 60],
  e_j_0102_hamon_l: ['rays', 70], e_j_0120_kamifubuki_a: ['petals', 100], e_j_0121_kamifubuki_b: ['petals', 95],
  e_j_0130_kaminari_a: ['arcs', 95], e_j_0170_kirari_a: ['sparks', 80],
  e_j_0233_radialpat_d: ['rays', 65], e_j_0234_radialpat_e: ['rays', 70],
  e_j_0296_uneune: ['arcs', 80], e_j_0297_waterface: ['mist', 80],
  e_j_0320_whirl_a: ['rays', 90], e_j_0321_whirl_b: ['rays', 60],
  e_j_0360_kenatugray_fine: ['sweep', 30], e_j_0361_spark_b: ['sparks', 70], e_j_0363_suppari_uv: ['sweep', 30],
  e_o_2001_tubu_a: ['sparks', 40], e_o_2016_tame_hono: ['aura', 65],
  e_o_2032_hit_hikari: ['sparks', 60], e_o_2067_hana_e: ['petals', 100],
  e_o_2081_sakura: ['petals', 100], e_w_1010_ring_blue: ['rays', 85],
};
// The fixed four-vertex blade plane. It becomes the weapon's glow colour,
// never an ambient background strip.
const bladePlane = 'e_j_0352_katana_zanzo.dds';
const stem = id => id.replace(/\.dds$/, '');
const hex = rgb => '#' + rgb.map(value => Math.round(Math.min(1, Math.max(0, value)) * 255).toString(16).padStart(2, '0')).join('');
const effectAsset = /^assets\/weapon-effects\/[a-z0-9_-]+\.webp$/;

function buildWeaponVisuals(data, weapons) {
  assert.equal(data.schemaVersion, 3, 'Unsupported weapon visual data');
  const effects = new Map(data.effects.map(effect => [effect.id, effect]));
  const textures = new Map(data.textures.map(texture => [texture.id, texture]));
  const previews = new Map(data.previews.map(preview => [preview.src, preview]));
  assert.equal(previews.size, data.previews.length, 'Duplicate effect preview');
  const expected = new Map(weapons.map(weapon => [weapon.id, weapon]));
  assert.equal(effects.size, data.effects.length, 'Duplicate native effect');
  assert.equal(textures.size, data.textures.length, 'Duplicate native texture');
  assert.equal(new Set(data.weapons.map(weapon => weapon.id)).size, expected.size, 'Weapon visual coverage differs');
  assert.equal(data.weapons.length, expected.size, 'Weapon visual coverage differs');
  for (const texture of textures.values()) {
    assert(effectAsset.test(texture.src), 'Unsafe native effect asset');
    assert(texture.width > 0 && texture.height > 0 && /^[a-f0-9]{64}$/.test(texture.webpSha256));
  }
  for (const preview of previews.values()) {
    assert(effectAsset.test(preview.src), 'Unsafe effect preview asset');
    assert(preview.width > 0 && preview.height > 0 && /^[a-f0-9]{64}$/.test(preview.webpSha256));
    assert(textures.has(preview.texture) && (preview.multiply === null || textures.has(preview.multiply)), 'Preview without native textures');
  }
  for (const effect of effects.values()) {
    assert(['particle', 'conditional'].includes(effect.kind));
    for (const ref of effect.textureRefs) assert(textures.has(ref.textureId), 'Missing native texture reference');
    if (effect.kind === 'particle') {
      assert(effect.emitters?.length, 'Particle effect without decoded emitters');
      for (const emitter of effect.emitters) {
        assert(['additive', 'alpha'].includes(emitter.blend), 'Unreviewed native blend');
        assert(emitter.color.rgb.length === 3 && emitter.color.rgb.every(Number.isFinite), 'Undecoded emitter colour');
        for (const texture of emitter.textures) assert(textures.has(texture.textureId), 'Missing emitter texture');
        assert(emitter.preview?.rgb.length === 3 && emitter.preview.rgb.every(Number.isFinite), 'Emitter without a preview colour');
        assert(emitter.preview.frames.length && emitter.preview.frames.every(frame => previews.has(frame.src)), 'Emitter without baked previews');
      }
    }
    if (effect.kind === 'conditional') for (const child of effect.children) {
      assert(child.condition && child.qualification, 'Conditional effects need their qualification');
      assert(child.effectId === null || effects.has(child.effectId), 'Missing conditional particle');
    }
  }
  function representative(id, visited = new Set()) {
    assert(effects.has(id) && !visited.has(id), 'Missing or circular native effect');
    const effect = effects.get(id);
    if (effect.kind === 'particle') return { effect, conditional: false };
    // A decorative representative is explicitly not a save-derived state.
    // Select one emitting branch, never union mutually exclusive children.
    const child = effect.children.find(branch => branch.effectId !== null);
    return child ? { ...representative(child.effectId, new Set([...visited, id])), conditional: true, condition: child.condition }
      : { effect: null, conditional: true };
  }
  // One baked preview frame of an emitter, drawn the way the game blends it.
  function layerFor(emitter, index) {
    const [motion] = treatments[stem(emitter.textures[0].textureId)];
    const preview = previews.get(emitter.preview.frames[index].src);
    return { src: preview.src, motion, blend: emitter.blend, aspect: preview.width / preview.height };
  }
  return new Map(data.weapons.map(weapon => {
    const original = expected.get(weapon.id);
    assert(original && original.name === weapon.name && original.itemId === weapon.itemId, 'Native visual weapon identity differs');
    for (const binding of weapon.bindings) assert(effects.has(binding.effectId), 'Unresolved weapon effect');
    const attached = weapon.bindings.filter(binding => binding.activation === 'attached');
    const candidates = attached.length ? attached : weapon.bindings.filter(binding => binding.activation === 'weapon-event');
    const chosen = candidates.map(binding => representative(binding.effectId));
    const emitters = chosen.flatMap(entry => entry.effect?.emitters ?? []);
    const blade = emitters.find(emitter => emitter.textures[0].textureId === bladePlane);
    let glow = null;
    if (blade) {
      // The glow keeps the blade plane's hue; its brightness is adapted.
      const peak = Math.max(...blade.preview.rgb);
      if (peak > 0) glow = hex(blade.preview.rgb.map(value => value / peak));
    }
    const ambient = emitters.filter(emitter => emitter !== blade && emitter.textures[0].textureId !== bladePlane);
    for (const emitter of ambient) assert(treatments[stem(emitter.textures[0].textureId)], 'Bound emitter has no reviewed treatment: ' + emitter.textures[0].textureId);
    const ranked = ambient.map((emitter, order) => ({ emitter, order, weight: treatments[stem(emitter.textures[0].textureId)][1], layer: layerFor(emitter, 0) }))
      .sort((a, b) => b.weight - a.weight || a.order - b.order);
    const layers = [];
    const seen = new Set();
    const add = layer => {
      const key = JSON.stringify(layer);
      if (layers.length < 4 && !seen.has(key)) { seen.add(key); layers.push(layer); }
    };
    for (const row of ranked.slice(0, 3)) add(row.layer);
    // Spare slots show more of the small sprites: the next confetti colours or
    // flower kinds the particles use, otherwise a second copy of the leader.
    for (const row of ranked.filter(entry => entry.layer.motion === 'petals')) {
      for (let index = 1; index < row.emitter.preview.frames.length; index++) add(layerFor(row.emitter, index));
    }
    const petal = layers.find(layer => layer.motion === 'petals');
    if (petal && layers.length < 4) layers.push({ ...petal });
    const conditional = chosen.some(entry => entry.conditional);
    const conditions = [...new Set(chosen.map(entry => entry.condition).filter(Boolean))];
    const shown = layers.length || glow;
    const caption = shown ? `${attached.length ? 'Weapon-attached effect preview.' : 'Weapon-event effect preview, shown still.'} ${conditional ? 'One conditional variant is shown; its appearance can change during play. ' : ''}Native sprites and colors, with motion and framing adapted for the guide.` : '';
    assert(!weapon.bindings.length || layers.length, 'Bound weapon has no reviewed visual treatment: ' + weapon.name);
    return [weapon.id, { layers, glow, caption, still: !attached.length, conditional, conditions,
      nativeEffects: chosen.flatMap(entry => entry.effect ? [entry.effect.id] : []) }];
  }));
}

module.exports = { buildWeaponVisuals, treatments, weaponVisualNote };
