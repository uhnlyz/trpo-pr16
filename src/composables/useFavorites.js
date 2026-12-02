import { ref } from 'vue';
import { readFavorites, toggleFavorite, saveFavorites } from '../cache.js';
export function useFavorites() {
  const favorites = ref(readFavorites(localStorage)), storageError=ref('');
  function toggle(name) {
    if (!name) return;
    favorites.value=toggleFavorite(favorites.value,name);
    storageError.value=saveFavorites(localStorage,favorites.value) ? '' : 'Не удалось сохранить избранное.';
  }
  return {favorites,toggle,storageError};
}
