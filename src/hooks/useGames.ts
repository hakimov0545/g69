import { useQuery } from '@tanstack/react-query';
import {
  fetchGameBySlugOrId,
  fetchGames,
  fetchHomeShowcase,
  fetchSimilarGames,
} from '../services/rawgApi';
import { Game, GameFilters } from '../types';

export function useHomeShowcase() {
  return useQuery({
    queryKey: ['home-showcase'],
    queryFn: fetchHomeShowcase,
    staleTime: 1000 * 60 * 5,
  });
}

export function useGamesCatalog(filters: GameFilters) {
  return useQuery({
    queryKey: ['games-catalog', filters],
    queryFn: () => fetchGames(filters),
    staleTime: 1000 * 60 * 3,
    placeholderData: (prev) => prev,
  });
}

export function useQuickSearch(searchText: string) {
  return useQuery({
    queryKey: ['quick-search', searchText],
    queryFn: () => fetchGames({ search: searchText, pageSize: 6, ordering: 'popularity' }),
    enabled: searchText.trim().length >= 2,
    staleTime: 1000 * 60 * 2,
  });
}

export function useGameDetails(slugOrId: string | undefined) {
  return useQuery({
    queryKey: ['game-detail', slugOrId],
    queryFn: () => fetchGameBySlugOrId(slugOrId!),
    enabled: Boolean(slugOrId),
    staleTime: 1000 * 60 * 5,
  });
}

export function useSimilarGames(game: Game | undefined) {
  return useQuery({
    queryKey: ['similar-games', game?.id],
    queryFn: () => fetchSimilarGames(game!),
    enabled: Boolean(game),
    staleTime: 1000 * 60 * 5,
  });
}
