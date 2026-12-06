export const RANKED_CLIENT_URL = 'assets/shogi-native-client.js';
// The client's own default payload URL; the public build fingerprints both strings alike.
const RANKED_PAYLOAD_URL = 'assets/shogi-native-payload.js';
let factoryLoad;
let prefetch;

export function loadRankedEngine() {
  factoryLoad ??= new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = RANKED_CLIENT_URL;
    script.onload = () => {
      script.remove();
      if (typeof script.createNativeShogiEngine === 'function') resolve(script.createNativeShogiEngine);
      else reject(new Error('Could not initialize the original Kenzan CPU.'));
    };
    script.onerror = () => {
      script.remove();
      reject(new Error('Could not load the original Kenzan CPU.'));
    };
    document.head.append(script);
  }).catch(error => {
    factoryLoad = undefined;
    throw error;
  });
  return factoryLoad;
}

// The packed CPU is a few megabytes and otherwise downloads when it first replies. While a
// match against it is open, fetch both files into the HTTP cache at low priority once the page
// is idle; the client later loads them from there. Pages opened from disk skip this.
export function prefetchRankedEngine() {
  if (prefetch || typeof fetch !== 'function' || !/^https?:$/.test(globalThis.location?.protocol)) return;
  const later = globalThis.requestIdleCallback ?? (callback => setTimeout(callback, 500));
  prefetch = new Promise(resolve => later(resolve, { timeout: 3000 }))
    .then(() => Promise.all([RANKED_CLIENT_URL, RANKED_PAYLOAD_URL].map(url => fetch(url, { priority: 'low' })
      .then(response => response.ok ? response.arrayBuffer() : Promise.reject(new Error(response.statusText))))))
    .then(() => {}, () => { prefetch = undefined; });
}
