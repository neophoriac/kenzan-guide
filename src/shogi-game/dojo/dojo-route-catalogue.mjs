// The dojo's own copy of the recorded lines it teaches (data/shogi/dojo-routes.json, written by
// tools/game-data/export_dojo_routes.mjs from guide release 0.3.7's routes), read from its packed
// copy (../route-pack.mjs). The guide's routes.json changes as its routes grow; the dojo's lessons
// keep citing the lines they were written for.
import packed from '../../../data/shogi/dojo-routes-packed.json' with { type: 'json' };
import { unpackRoutes } from '../route-pack.mjs';

export default unpackRoutes(packed);
