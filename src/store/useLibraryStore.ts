import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface LibraryState {
  favorites: number[];
  wishlist: number[];
  played: number[];
  library: number[];
  toggleFavorite: (gameId: number) => boolean;
  toggleWishlist: (gameId: number) => boolean;
  togglePlayed: (gameId: number) => boolean;
  toggleLibrary: (gameId: number) => boolean;
  isFavorite: (gameId: number) => boolean;
  isWishlisted: (gameId: number) => boolean;
  isPlayed: (gameId: number) => boolean;
  isInLibrary: (gameId: number) => boolean;
}

export const useLibraryStore = create<LibraryState>()(
  persist(
    (set, get) => ({
      favorites: [326292, 494384],
      wishlist: [500401, 800101, 704122],
      played: [3498, 4200, 3328],
      library: [326292, 3498, 494384, 3328, 4200, 58751],

      toggleFavorite: (gameId) => {
        const exists = get().favorites.includes(gameId);
        const favorites = exists
          ? get().favorites.filter((id) => id !== gameId)
          : [...get().favorites, gameId];
        const library = exists
          ? get().library
          : Array.from(new Set([...get().library, gameId]));
        set({ favorites, library });
        return !exists;
      },

      toggleWishlist: (gameId) => {
        const exists = get().wishlist.includes(gameId);
        const wishlist = exists
          ? get().wishlist.filter((id) => id !== gameId)
          : [...get().wishlist, gameId];
        set({ wishlist });
        return !exists;
      },

      togglePlayed: (gameId) => {
        const exists = get().played.includes(gameId);
        const played = exists
          ? get().played.filter((id) => id !== gameId)
          : [...get().played, gameId];
        const library = exists
          ? get().library
          : Array.from(new Set([...get().library, gameId]));
        set({ played, library });
        return !exists;
      },

      toggleLibrary: (gameId) => {
        const exists = get().library.includes(gameId);
        const library = exists
          ? get().library.filter((id) => id !== gameId)
          : [...get().library, gameId];
        set({ library });
        return !exists;
      },

      isFavorite: (gameId) => get().favorites.includes(gameId),
      isWishlisted: (gameId) => get().wishlist.includes(gameId),
      isPlayed: (gameId) => get().played.includes(gameId),
      isInLibrary: (gameId) => get().library.includes(gameId),
    }),
    {
      name: 'gameverse-library-storage',
    }
  )
);
