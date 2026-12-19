import KDBush from 'kdbush';
import {EXTENT} from '../data/extent.ts';

import type {SymbolInstanceArray} from '../data/array_types.g.ts';
import type {SymbolInstance} from '../data/array_types.g.ts';
import type {OverscaledTileID} from '../tile/tile_id.ts';
import type {SymbolBucket} from '../data/bucket/symbol_bucket.ts';
import type {StyleLayer} from '../style/style_layer.ts';
import type {Tile} from '../tile/tile.ts';

/*
    The CrossTileSymbolIndex generally works on the assumption that
    a conceptual "unique symbol" can be identified by the text of
    the label combined with the anchor point (and, for sources with
    `promoteId`, the feature id, see `symbol_layout.ts`). The goal is to assign
    these conceptual "unique symbols" a shared crossTileID that can be
    used by Placement to keep fading opacity states consistent and to
    deduplicate labels.

    The CrossTileSymbolIndex indexes all the current symbol instances and
    their crossTileIDs. When a symbol bucket gets added or updated, the
    index assigns a crossTileID to each of it's symbol instances by either
    matching it with an existing id or assigning a new one.
*/

// Round anchor positions to roughly 4 pixel grid
const roundingFactor = 512 / EXTENT / 2;

export const KDBUSH_THRESHHOLD = 128;

type SingleSymbol = {x: number; y: number; id: number};

type SymbolsByKeyEntry = {
    index?: KDBush;
    positions?: Array<{x: number; y: number}>;
    crossTileIDs: number[];
};

// Fast path for the native MapLibre 6.19.0 SymbolInstanceArray layout.
// The rebuild guards the offsets against array_types.g.ts. No references to
// worker data survive construction. Re-entry and removal use native tile IDs.
const RECORD_WORDS = 17;
const ID_WORD = 12;
const KEY_HALF = 8;
function packedSymbols(a: SymbolInstanceArray): boolean {
    return a.bytesPerElement === RECORD_WORDS * 4 && !!a.int16 && !!a.uint16 && !!a.uint32;
}

// Each chain is traversed in the same order as the symbol array, including
// coincident keys. Bound scans and fall back to the full spatial index if
// any slot becomes crowded. The hash table is sized to this tile only.
class DenseIndex {
    private constructor(
        private heads: Uint32Array,
        private entries: Uint32Array
    ) {}

    static build(a: SymbolInstanceArray): DenseIndex | undefined {
        if (a.length < 64 || !packedSymbols(a)) return;
        const size = 1 << Math.ceil(Math.log2(Math.min(65536, 2 * a.length)));
        const heads = new Uint32Array(size);
        const entries = new Uint32Array((a.length + 1) * 4);
        const counts = new Uint8Array(size);
        const {int16, uint16, uint32} = a;
        for (let i = a.length - 1; i >= 0; i--) {
            const word = i * RECORD_WORDS;
            const key = uint16[2 * word + KEY_HALF];
            const slot = key & (size - 1);
            if (++counts[slot] > 16) return;
            const at = (i + 1) * 4;
            entries[at] = heads[slot];
            entries[at + 1] = key;
            // Each rounded coordinate fits comfortably in a signed half-word.
            entries[at + 2] = (Math.floor(int16[2 * word] * roundingFactor) << 16) |
                (Math.floor(int16[2 * word + 1] * roundingFactor) & 65535);
            entries[at + 3] = uint32[word + ID_WORD];
            heads[slot] = at;
        }
        return new DenseIndex(heads, entries);
    }

    match(tile: OverscaledTileID, instances: SymbolInstanceArray, incoming: OverscaledTileID,
        used: Record<number, boolean>): void {
        const {heads, entries} = this;
        const local = tile.canonical;
        const {x, y, z} = incoming.canonical;
        const tolerance = Math.max(1, Math.pow(2, local.z - z));
        const scale = roundingFactor / Math.pow(2, z - local.z);
        const dx = local.x * EXTENT * roundingFactor, dy = local.y * EXTENT * roundingFactor;
        const {int16, uint16, uint32} = instances;
        const direct = packedSymbols(instances);
        for (let i = 0; i < instances.length; i++) {
            const word = i * RECORD_WORDS;
            const symbol = direct ? undefined : instances.get(i);
            if (symbol ? symbol.crossTileID : uint32[word + ID_WORD]) continue;
            const key = symbol ? symbol.key : uint16[word * 2 + KEY_HALF];
            let at = heads[key & (heads.length - 1)];
            if (!at) continue;
            const tx = Math.floor((x * EXTENT + (symbol ? symbol.anchorX : int16[word * 2])) * scale - dx);
            const ty = Math.floor((y * EXTENT + (symbol ? symbol.anchorY : int16[word * 2 + 1])) * scale - dy);
            for (; at; at = entries[at]) {
                if (entries[at + 1] !== key) continue;
                const point = entries[at + 2], id = entries[at + 3];
                if (Math.abs((point >> 16) - tx) > tolerance ||
                    Math.abs((point << 16 >> 16) - ty) > tolerance || used[id]) continue;
                used[id] = true;
                if (symbol) symbol.crossTileID = id;
                else uint32[word + ID_WORD] = id;
                break;
            }
        }
    }

    release(used: Record<number, boolean>): void {
        for (let i = 7; i < this.entries.length; i += 4) delete used[this.entries[i]];
    }
}

class TileLayerIndex {
    private dense?: DenseIndex;
    // Most promoted IDs occur once per bucket. Store one position and ID
    // directly. Only repeated keys need lists and potentially a spatial index.
    private _symbolsByKey = new Map<number, SingleSymbol | SymbolsByKeyEntry>();

    constructor(public tileID: OverscaledTileID, symbolInstances: SymbolInstanceArray, public bucketInstanceId: number) {
        this.dense = DenseIndex.build(symbolInstances);
        if (this.dense) return;
        const repeated: SymbolsByKeyEntry[] = [];
        for (let i = 0; i < symbolInstances.length; i++) {
            const symbol = symbolInstances.get(i);
            const key = symbol.key;
            const x = Math.floor(symbol.anchorX * roundingFactor);
            const y = Math.floor(symbol.anchorY * roundingFactor);
            const id = symbol.crossTileID;
            const prior = this._symbolsByKey.get(key);
            if (!prior) {
                this._symbolsByKey.set(key, {x, y, id});
            } else if ('id' in prior) {
                const group = {positions: [{x: prior.x, y: prior.y}, {x, y}], crossTileIDs: [prior.id, id]};
                this._symbolsByKey.set(key, group);
                repeated.push(group);
            } else {
                prior.positions.push({x, y});
                prior.crossTileIDs.push(id);
            }
        }

        for (const entry of repeated) {
            if (entry.positions.length <= KDBUSH_THRESHHOLD) continue;
            const index = new KDBush(entry.positions.length, 16, Uint16Array);
            for (const {x, y} of entry.positions) index.add(x, y);
            index.finish();
            delete entry.positions;
            entry.index = index;
        }
    }


    // Converts the coordinates of the input symbol instance into coordinates that be can compared
    // against other symbols in this index. Coordinates are:
    // (1) local-tile-based (so after correction we get x,y values relative to our local anchorX/Y)
    // (2) converted to the z-scale of this TileLayerIndex
    // (3) down-sampled by "roundingFactor" from tile coordinate precision in order to be
    //     more tolerant of small differences between tiles.
    getScaledCoordinates(symbolInstance: SymbolInstance, childTileID: OverscaledTileID): {x: number; y: number} {
        const {x: localX, y: localY, z: localZ} = this.tileID.canonical;
        const {x, y, z} = childTileID.canonical;

        const zDifference = z - localZ;
        const scale = roundingFactor / Math.pow(2, zDifference);
        const xWorld = (x * EXTENT + symbolInstance.anchorX) * scale;
        const yWorld = (y * EXTENT + symbolInstance.anchorY) * scale;
        const xOffset = localX * EXTENT * roundingFactor;
        const yOffset = localY * EXTENT * roundingFactor;
        return {
            x: Math.floor(xWorld - xOffset),
            y: Math.floor(yWorld - yOffset)
        };
    }

    findMatches(symbolInstances: SymbolInstanceArray, newTileID: OverscaledTileID, zoomCrossTileIDs: {
        [crossTileID: number]: boolean;
    }): void {
        if (this.dense) return this.dense.match(this.tileID, symbolInstances, newTileID, zoomCrossTileIDs);
        const tolerance = this.tileID.canonical.z < newTileID.canonical.z ? 1 : Math.pow(2, this.tileID.canonical.z - newTileID.canonical.z);

        for (let i = 0; i < symbolInstances.length; i++) {
            const symbolInstance = symbolInstances.get(i);
            if (symbolInstance.crossTileID) {
                // already has a match, skip
                continue;
            }

            const entry = this._symbolsByKey.get(symbolInstance.key);
            if (!entry) {
                // No symbol with this key in this bucket
                continue;
            }

            const scaledSymbolCoord = this.getScaledCoordinates(symbolInstance, newTileID);

            if ('id' in entry) {
                if (Math.abs(entry.x - scaledSymbolCoord.x) <= tolerance &&
                    Math.abs(entry.y - scaledSymbolCoord.y) <= tolerance &&
                    !zoomCrossTileIDs[entry.id]) {
                    zoomCrossTileIDs[entry.id] = true;
                    symbolInstance.crossTileID = entry.id;
                }
            } else if (entry.index) {
                this.findMatchesForIndexedEntry(entry, symbolInstance, scaledSymbolCoord, tolerance, zoomCrossTileIDs);
            } else if (entry.positions) {
                this.findMatchesForNonIndexedEntry(entry, symbolInstance, scaledSymbolCoord, tolerance, zoomCrossTileIDs);
            }
        }
    }

    /**
     * Matches a symbol instance against an entry backed by a KDBush spatial index
     * (used for keys with more than {@link KDBUSH_THRESHHOLD} symbols).
     *
     * Matches any symbol with the same key whose coordinates are within one grid
     * unit (with a 4px grid, this covers a 12px by 12px area). The lowest-index
     * unclaimed candidate is claimed in a single pass rather than sorting the
     * whole result set on every query: `range()` can return many candidates where
     * symbols are coincident (e.g. stacked point markers), so a per-query sort
     * would dominate placement cost on dense layers.
     *
     * Once a symbol is marked duplicate against a parent symbol, no other symbol
     * at the same zoom level may duplicate against the same parent (see issue #5993).
     */
    private findMatchesForIndexedEntry(entry: SymbolsByKeyEntry, symbolInstance: SymbolInstance, scaledSymbolCoord: {x: number; y: number}, tolerance: number, zoomCrossTileIDs: {
        [crossTileID: number]: boolean;
    }): void {
        const indexes = entry.index.range(
            scaledSymbolCoord.x - tolerance,
            scaledSymbolCoord.y - tolerance,
            scaledSymbolCoord.x + tolerance,
            scaledSymbolCoord.y + tolerance);

        let bestIndex = Infinity;
        for (const candidate of indexes) {
            if (candidate < bestIndex && !zoomCrossTileIDs[entry.crossTileIDs[candidate]]) {
                bestIndex = candidate;
            }
        }
        if (bestIndex !== Infinity) {
            const crossTileID = entry.crossTileIDs[bestIndex];
            zoomCrossTileIDs[crossTileID] = true;
            symbolInstance.crossTileID = crossTileID;
        }
    }

    /**
     * Matches a symbol instance against an entry that stores its positions as a
     * plain array (used for keys with at most {@link KDBUSH_THRESHHOLD} symbols).
     *
     * Matches any symbol with the same key whose coordinates are within one grid
     * unit (with a 4px grid, this covers a 12px by 12px area). Positions are
     * stored in symbol-instance order, so the first unclaimed match is also the
     * lowest-index one.
     *
     * Once a symbol is marked duplicate against a parent symbol, no other symbol
     * at the same zoom level may duplicate against the same parent (see issue #5993).
     */
    private findMatchesForNonIndexedEntry(entry: SymbolsByKeyEntry, symbolInstance: SymbolInstance, scaledSymbolCoord: {x: number; y: number}, tolerance: number, zoomCrossTileIDs: {
        [crossTileID: number]: boolean;
    }): void {
        for (let i = 0; i < entry.positions.length; i++) {
            const thisTileSymbol = entry.positions[i];
            const crossTileID = entry.crossTileIDs[i];

            if (Math.abs(thisTileSymbol.x - scaledSymbolCoord.x) <= tolerance &&
                Math.abs(thisTileSymbol.y - scaledSymbolCoord.y) <= tolerance &&
                !zoomCrossTileIDs[crossTileID]) {
                zoomCrossTileIDs[crossTileID] = true;
                symbolInstance.crossTileID = crossTileID;
                break;
            }
        }
    }

    releaseIDs(used: Record<number, boolean>): void {
        if (this.dense) return this.dense.release(used);
        for (const entry of this._symbolsByKey.values()) {
            if ('id' in entry) delete used[entry.id];
            else for (const id of entry.crossTileIDs) delete used[id];
        }
    }

}

class CrossTileIDs {
    maxCrossTileID: number;
    constructor() {
        this.maxCrossTileID = 0;
    }
    generate(): number {
        return ++this.maxCrossTileID;
    }
}

class CrossTileSymbolLayerIndex {
    indexes: {
        [zoom in string | number]: {
            [tileId in string | number]: TileLayerIndex;
        };
    };
    usedCrossTileIDs: {
        [zoom in string | number]: {
            [crossTileID: number]: boolean;
        };
    };
    lng: number;

    constructor() {
        this.indexes = {};
        this.usedCrossTileIDs = {};
        this.lng = 0;
    }

    /*
     * Sometimes when a user pans across the antimeridian the longitude value gets wrapped.
     * To prevent labels from flashing out and in we adjust the tileID values in the indexes
     * so that they match the new wrapped version of the map.
     */
    handleWrapJump(lng: number): void {
        const wrapDelta = Math.round((lng - this.lng) / 360);
        if (wrapDelta !== 0) {
            for (const zoom in this.indexes) {
                const zoomIndexes = this.indexes[zoom];
                const newZoomIndex = {};
                for (const key in zoomIndexes) {
                    // change the tileID's wrap and add it to a new index
                    const index = zoomIndexes[key];
                    index.tileID = index.tileID.unwrapTo(index.tileID.wrap + wrapDelta);
                    newZoomIndex[index.tileID.key] = index;
                }
                this.indexes[zoom] = newZoomIndex;
            }
        }
        this.lng = lng;
    }

    addBucket(tileID: OverscaledTileID, bucket: SymbolBucket, crossTileIDs: CrossTileIDs): boolean {
        if (this.indexes[tileID.overscaledZ]?.[tileID.key]) {
            if (this.indexes[tileID.overscaledZ][tileID.key].bucketInstanceId ===
                bucket.bucketInstanceId) {
                return false;
            } else {
                // We're replacing this bucket with an updated version
                // Remove the old bucket's "used crossTileIDs" now so that
                // the new bucket can claim them.
                // The old index entries themselves stick around until
                // 'removeStaleBuckets' is called.
                this.removeBucketCrossTileIDs(tileID.overscaledZ,
                    this.indexes[tileID.overscaledZ][tileID.key]);
            }
        }

        const instances = bucket.symbolInstances;
        const words = packedSymbols(instances) ? instances.uint32 : undefined;
        if (words) {
            for (let i = 0; i < instances.length; i++) words[i * RECORD_WORDS + ID_WORD] = 0;
        } else for (let i = 0; i < bucket.symbolInstances.length; i++) {
            const symbolInstance = bucket.symbolInstances.get(i);
            symbolInstance.crossTileID = 0;
        }

        this.usedCrossTileIDs[tileID.overscaledZ] ||= {};
        const zoomCrossTileIDs = this.usedCrossTileIDs[tileID.overscaledZ];

        for (const zoom in this.indexes) {
            const zoomIndexes = this.indexes[zoom];
            if (Number(zoom) > tileID.overscaledZ) {
                for (const id in zoomIndexes) {
                    const childIndex = zoomIndexes[id];
                    if (childIndex.tileID.isChildOf(tileID)) {
                        childIndex.findMatches(bucket.symbolInstances, tileID, zoomCrossTileIDs);
                    }
                }
            } else {
                const parentCoord = tileID.scaledTo(Number(zoom));
                const parentIndex = zoomIndexes[parentCoord.key];
                if (parentIndex) {
                    parentIndex.findMatches(bucket.symbolInstances, tileID, zoomCrossTileIDs);
                }
            }
        }

        if (words) {
            for (let i = 0; i < instances.length; i++) {
                const offset = i * RECORD_WORDS + ID_WORD;
                if (!words[offset]) {
                    words[offset] = crossTileIDs.generate();
                    zoomCrossTileIDs[words[offset]] = true;
                }
            }
        } else for (let i = 0; i < bucket.symbolInstances.length; i++) {
            const symbolInstance = bucket.symbolInstances.get(i);
            if (!symbolInstance.crossTileID) {
                // symbol did not match any known symbol, assign a new id
                symbolInstance.crossTileID = crossTileIDs.generate();
                zoomCrossTileIDs[symbolInstance.crossTileID] = true;
            }
        }

        if (this.indexes[tileID.overscaledZ] === undefined) {
            this.indexes[tileID.overscaledZ] = {};
        }
        this.indexes[tileID.overscaledZ][tileID.key] = new TileLayerIndex(tileID, bucket.symbolInstances, bucket.bucketInstanceId);

        return true;
    }

    removeBucketCrossTileIDs(zoom: string | number, removedBucket: TileLayerIndex): void {
        removedBucket.releaseIDs(this.usedCrossTileIDs[zoom]);
    }

    removeStaleBuckets(currentIDs: {
        [k in string | number]: boolean;
    }): boolean {
        let tilesChanged = false;
        for (const z in this.indexes) {
            const zoomIndexes = this.indexes[z];
            for (const tileKey in zoomIndexes) {
                if (!currentIDs[zoomIndexes[tileKey].bucketInstanceId]) {
                    this.removeBucketCrossTileIDs(z, zoomIndexes[tileKey]);
                    delete zoomIndexes[tileKey];
                    tilesChanged = true;
                }
            }
        }
        return tilesChanged;
    }
}

export class CrossTileSymbolIndex {
    layerIndexes: {[layerId: string]: CrossTileSymbolLayerIndex};
    crossTileIDs: CrossTileIDs;
    maxBucketInstanceId: number;
    bucketsInCurrentPlacement: {[_: number]: boolean};

    constructor() {
        this.layerIndexes = {};
        this.crossTileIDs = new CrossTileIDs();
        this.maxBucketInstanceId = 0;
        this.bucketsInCurrentPlacement = {};
    }

    addLayer(styleLayer: StyleLayer, tiles: Tile[], lng: number): boolean {
        let layerIndex = this.layerIndexes[styleLayer.id];
        if (layerIndex === undefined) {
            layerIndex = this.layerIndexes[styleLayer.id] = new CrossTileSymbolLayerIndex();
        }

        let symbolBucketsChanged = false;
        const currentBucketIDs = {};

        layerIndex.handleWrapJump(lng);

        for (const tile of tiles) {
            const symbolBucket = (tile.getBucket(styleLayer) as any as SymbolBucket);
            if (styleLayer.id !== symbolBucket?.layerIds[0])
                continue;

            if (!symbolBucket.bucketInstanceId) {
                this.maxBucketInstanceId += 1;
                symbolBucket.bucketInstanceId = this.maxBucketInstanceId;
            }

            if (layerIndex.addBucket(tile.tileID, symbolBucket, this.crossTileIDs)) {
                symbolBucketsChanged = true;
            }
            currentBucketIDs[symbolBucket.bucketInstanceId] = true;
        }

        if (layerIndex.removeStaleBuckets(currentBucketIDs)) {
            symbolBucketsChanged = true;
        }

        return symbolBucketsChanged;
    }

    pruneUnusedLayers(usedLayers: string[]): void {
        const usedLayerMap = {};
        for (const usedLayer of usedLayers) {
            usedLayerMap[usedLayer] = true;
        }
        for (const layerId in this.layerIndexes) {
            if (!usedLayerMap[layerId]) {
                delete this.layerIndexes[layerId];
            }
        }
    }
}
