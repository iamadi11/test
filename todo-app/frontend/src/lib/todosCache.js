import { getTodos } from '@/api/todos';

const cache = new Map();
let invalidated = false;

function buildKey(params = {}) {
  const { limit = null, after = null, before = null } = params;
  return JSON.stringify({ limit, after, before });
}

export function invalidateCache() {
  invalidated = true;
}

export function setCache(params, result) {
  cache.set(buildKey(params), result);
}

export function getCache(params) {
  return cache.has(buildKey(params)) ? cache.get(buildKey(params)) : null;
}

// Stores the outgoing page under the reverse-navigation key so that going
// back after a forward navigation (or forward after a backward one) is a
// cache hit with no API call.
export function storeOutgoingPage(requestParams, outgoingPage, incomingResult) {
  if (!outgoingPage || outgoingPage.todos.length === 0) return;

  const { limit } = requestParams;
  const pageData = {
    data: outgoingPage.todos,
    nextCursor: outgoingPage.nextCursor,
    prevCursor: outgoingPage.prevCursor,
    hasNext: outgoingPage.hasNext,
    hasPrev: outgoingPage.hasPrev,
  };

  if ('after' in requestParams && incomingResult.prevCursor != null) {
    setCache({ limit, before: incomingResult.prevCursor }, pageData);
  } else if ('before' in requestParams && incomingResult.nextCursor != null) {
    setCache({ limit, after: incomingResult.nextCursor }, pageData);
  }
}

export async function fetchWithCache(params = {}) {
  if (invalidated) {
    cache.clear();
    invalidated = false;
  }

  const key = buildKey(params);

  if (cache.has(key)) {
    return cache.get(key);
  }

  const result = await getTodos(params);
  cache.set(key, result);
  return result;
}
