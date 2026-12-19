# Raster order, pin processing, local glyph sampling and camera motion

This package contains the source recipe for the reviewed patch used by Atlas’s
published MapLibre GL JS 6.19.0 main module. The worker, CSS, license and upstream
package metadata remain unchanged. The [active provenance](../../provenance.json)
identifies the shipped artifacts; the [recipe provenance](provenance.json)
records the exact source inputs, expected outputs and historical evidence hashes.

## Package contents

| File | Purpose |
| --- | --- |
| [README.md](README.md) | Scope, external inputs and reproduction limits |
| [provenance.json](provenance.json) | Immutable input/output hashes and historical evidence |
| [rebuild.mjs](rebuild.mjs) | Guarded rebuild recipe |
| [raster-order-placement.patch](raster-order-placement.patch) | All source changes for review |
| [overlays/glyph_manager.ts](overlays/glyph_manager.ts) | Exact glyph rasterizer overlay |
| [overlays/cross_tile_symbol_index.ts](overlays/cross_tile_symbol_index.ts) | Compact storage for unique keys |
| [overlays/placement.ts](overlays/placement.ts) | Opacity updates for standalone icons |
| [overlays/style.ts](overlays/style.ts) | Exact reviewed Style module |
| [overlays/pauseable_placement.ts](overlays/pauseable_placement.ts) | Exact reviewed placement module |
| [overlays/drag_pan.ts](overlays/drag_pan.ts) | Optional pan duration callback on DragPanOptions |
| [overlays/handler_inertia.ts](overlays/handler_inertia.ts) | Apply that callback to pure pans at release |
| [overlays/mercator_camera_motions.ts](overlays/mercator_camera_motions.ts) | Start flat identity glides at the release position near vertical edges |
| [overlays/draw_symbol.ts](overlays/draw_symbol.ts) | Identify fixed map text that can ignore the tile's collision size |
| [overlays/symbol_size.ts](overlays/symbol_size.ts) | Evaluate camera sizes at the drawn zoom for that text |
| [LICENSE.txt](LICENSE.txt) | Upstream BSD attribution and license |

## What changes

Raster add/remove/move operations can retain a stable symbol-only placement
cursor. Other structural layer mutations keep the original sticky restart
behavior. Ordered native layer-reference checks catch same-ID replacement,
and the new traversal/placement pair is published after construction succeeds.
That placement change leaves camera, collision, opacity, worker and tile policies unchanged.

The separate pan extension lets a viewer supply `panDuration(ms)`. The SDK
computes the usual duration from its own samples and speed cap. For a pure
pan it accepts a positive finite duration in milliseconds and scales the
distance by the same ratio. This preserves the initial speed. Unconfigured
maps and combined pan/zoom gestures retain the SDK result. The viewer's
native camera bridge sets the curve. After a rebuild, try gentle and fast
drags, then reverse direction at each edge while the map is still moving.
The map should follow the new drag without jumping.

The camera overlay handles a flat identity pan whose offset reaches the
latitude limit. It eases the pixel offset from the release center to keep
the first frame continuous. It leaves sampling, duration, easing, combined
gestures and the native constraint solver unchanged. The Mercator projection
uses the original path.

When drawing fixed map-aligned point labels that ignore placement and always
allow overlap, the painter can use the current camera size even if it exceeds
the old tile's layout size. The style's own cap still applies. To check a
rebuild, zoom quickly across an integer level and compare a heading on the
first frame with the same heading after tiles settle at that exact zoom.
Its width should stay the same. Check ordinary collision limits and icon sizes
separately.

The glyph overlay supersamples local single-glyph distance fields at 192 px
and averages aligned 4×4 samples into the original 48 px grid. Padding and
radius scale together. The original bitmap extent, bearings, advance,
worker format and packing stay intact. Wide clusters retain the original
path to limit scratch memory. The extra raster work occurs on a glyph cache
miss. Each ordinary rasterizer holds about 1.5 MiB of extra scratch grids.

Rebuilding uses a source loader at each original upstream module ID; the
prepared upstream files stay unchanged. Paths such as `src/style/style.ts` in
the provenance identify files in the upstream SDK source tree, not files at the
root of this guide repository.

## Inputs

The prepared SDK/dependency directory is an **external prerequisite**. It is
not included in this package or the guide repository. Provide it explicitly;
it must contain:

- `upstream/`: the immutable official 6.19.0 source tree, entry points, generated
  source, package metadata, exact release tsconfig and license;
- `package.json` and `package-lock.json` for the reviewed build dependencies;
- `node_modules/` with those dependencies, including Rolldown 1.3.2.

Keep that directory structure when relocating the prepared environment.
Standard package resolution then reaches the reviewed dependencies from the
SDK source. Nothing is installed automatically or globally. The known build
used Node 24.18.0. Exact output hashes remain the final reproduction guard.

The exact dependency-lock, source and configuration hashes are recorded in the
recipe provenance. A fresh dependency install or an arbitrary checkout of the
same release is not established to satisfy those hashes. This package does not
provide an automatic preparation or dependency-installation tool. No absolute
workspace path is baked into the recipe.

## Rebuild

With that matching external environment prepared, run the included recipe from
any working directory and provide both arguments:

    node "<patch directory>/rebuild.mjs" --prepared-root "<prepared SDK/dependency directory>" --output-dir "<separate output directory>"

The output directory must be outside both the patch package and prepared
inputs. Use a dedicated build directory. The recipe writes:

- original/: rebuilt official main, worker, source maps and original license;
- patched/: patched main, unchanged worker, source maps and original license;
- confirm/: a second patched main build and source map, plus the license;
- rebuild-receipt.json: paths, tool identity, input binding and output hashes.

The recipe first checks the immutable source, tsconfig, package, license,
dependency-lock, rebuild-script, patch and overlay hashes. Its own executable
hash is bound in `build.rebuildScript`; changing that script requires a reviewed
recipe revision. It reproduces the official main and
worker, checks the combined main against the recorded hash, verifies
that the worker remains byte-identical, then reproduces the patched main again.
Every patched source-map entry must contain the exact overlay text.
Source-map paths can change when inputs move; JavaScript output bytes and
sourcesContent hashes must still match.

Expected original and patched hashes are stored directly in the recipe provenance.
The recipe never reads the active Atlas vendor directory, so it still works
after that directory’s main module is patched. It also does not copy anything
into the active vendor directory, update product provenance or publish files.
CSS and upstream package metadata are outside the changed artifact set.

## Pin checks

For 64 or more symbols the fast index can read the pinned packed layout.
It falls back to the ordinary index if a slot exceeds 16 entries or the
layout is incompatible. The rebuild checks the upstream generated array
source hash before using fixed field offsets. Duplicate tracking uses a
bounded bitset and a fallback for IDs above 65535. Whole buckets of simple
single-quad icons can write opacity and hidden flags directly. Keep the
ordinary paths for mixed buckets, text, alternate quads and debug data.

The symbol index stores the first anchor and ID directly. A second occurrence
of a key promotes it to the original ordered list. Larger groups retain the
same spatial index threshold. Check duplicates, adjacent tiles, tile removal,
and zooming back across a level. The simple opacity path applies to one icon
quad without text, icon fitting, vertical alternates or collision debug data.
Compare settled pixels, hit results and IDs on both sides of an integer zoom.
Check filtering and selection after the crossing. The historical tests below
predate these optimizations.

## Glyph checks

The combined recipe reproduced the upstream main and worker, the combined
main twice and the unmodified worker. Compare the same face with the previous
placement-only main at maximum zoom. Check contour agreement against a
separate full-size canvas drawing and measure isolated narrow stems during
zoom in both directions. Check ordinary and authored curved names separately.
Use the native scene contract for zoom limits and fallback behavior.

## Historical placement evidence and limits

The accepted isolated candidate passes 69/69 tests for both original and
patched variants, including real native classes and a small glyph/collision/
duplicate fixture. Its clean baseline matches the official distribution;
the patched main reproduces and the worker stays official.

The historical portable-rebuild check also reproduced the official baseline,
patched main, repeated patched main and unchanged worker. Its receipt hashes
are retained for provenance; the private receipts are not included or required
at rebuild time. This documentation update did not rerun that rebuild or the
69-check native gate. Those focused checks are not a TypeScript typecheck,
a general WebGL restoration test or proof of ordinary-motion performance.

If a guard fails, keep the inputs and output for inspection. Do not change an
expected hash merely to accept a different compiler, source revision or patch.
Review the difference and issue a separately validated revision instead.
