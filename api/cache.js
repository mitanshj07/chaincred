const cache = new Map();
const scoredWallets = new Map();

function get(key) {
  const entry = cache.get(key);
  if (!entry) return null;
  if (entry.expiresAt <= Date.now()) {
    cache.delete(key);
    return null;
  }
  return entry.value;
}

function set(key, value, ttlMs = 10 * 60 * 1000) {
  cache.set(key, {
    value,
    expiresAt: Date.now() + ttlMs
  });
  return value;
}

async function remember(key, ttlMs, loader) {
  const cached = get(key);
  if (cached) return cached;
  const value = await loader();
  set(key, value, ttlMs);
  return value;
}

function storeScoredWallet(address, payload) {
  scoredWallets.set(address.toLowerCase(), {
    ...payload,
    address,
    scoredAt: new Date().toISOString()
  });
}

function leaderboard(limit = 10) {
  return [...scoredWallets.values()]
    .sort((a, b) => (b.scores?.overallScore || 0) - (a.scores?.overallScore || 0))
    .slice(0, limit);
}

module.exports = {
  get,
  set,
  remember,
  storeScoredWallet,
  leaderboard
};
