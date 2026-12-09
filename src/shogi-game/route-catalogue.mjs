// The guide's recorded routes for the Shogi board: routes.json's content, read from its packed copy
// (route-pack.mjs) as stored deflated in routes-packed.deflated.json (inflate.mjs), which keeps the
// board script within its size cap (user, 2026-12-09). tools/game-data/pack_shogi_routes.mjs writes
// both copies; the guide build and the route importer run it after routes.json changes.
import deflated from '../../data/shogi/routes-packed.deflated.json' with { type: 'json' };
import { inflateRaw } from './inflate.mjs';
import { unpackRoutes } from './route-pack.mjs';

const bytes = Uint8Array.from(atob(deflated.data), character => character.charCodeAt(0));

export default unpackRoutes(JSON.parse(new TextDecoder().decode(inflateRaw(bytes, deflated.size))));
