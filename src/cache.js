export const TTL = 5 * 60 * 1000;
export function isFresh(record, now=Date.now()) {
  return !!record && now-record.savedAt >= 0 && now-record.savedAt < TTL;
}
export function needsRequest(record, force=false, now=Date.now()) {
  return force || !isFresh(record,now);
}
export function readFavorites(storage) {
  try { const list=JSON.parse(storage.getItem('favoriteCities') || '[]'); return Array.isArray(list) ? [...new Set(list.filter(x=>typeof x==='string'))] : []; }
  catch { return []; }
}
export function toggleFavorite(list,name) { return list.includes(name) ? list.filter(x=>x!==name) : [...list,name]; }
export function saveFavorites(storage,list) { try { storage.setItem('favoriteCities',JSON.stringify(list)); return true; } catch { return false; } }
