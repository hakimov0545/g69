import axios from 'axios';
import { MOCK_GAMES } from '../data/mockGames';
import { GAME_CATEGORIES } from '../data/categories';
import { Game, GameFilters, PaginatedGamesResult, PlatformName } from '../types';

const RAWG_BASE_URL = 'https://api.rawg.io/api';
const API_KEY_STORAGE = 'gameverse_rawg_api_key';

export function getRawgApiKey(): string {
  const envKey = import.meta.env.VITE_RAWG_API_KEY as string | undefined;
  const localKey = typeof window !== 'undefined' ? localStorage.getItem(API_KEY_STORAGE) : null;
  return (localKey || envKey || '').trim();
}

export function setRawgApiKey(key: string): void {
  if (typeof window === 'undefined') return;
  const trimmed = key.trim();
  if (trimmed) {
    localStorage.setItem(API_KEY_STORAGE, trimmed);
  } else {
    localStorage.removeItem(API_KEY_STORAGE);
  }
}

const rawgClient = axios.create({
  baseURL: RAWG_BASE_URL,
  timeout: 7000,
});

interface RawgPlatformEntry {
  platform: { id: number; name: string; slug: string };
  requirements?: { minimum?: string; recommended?: string };
}

interface RawgGameDto {
  id: number;
  slug: string;
  name: string;
  released?: string;
  background_image?: string;
  rating?: number;
  rating_top?: number;
  ratings_count?: number;
  metacritic?: number | null;
  playtime?: number;
  added?: number;
  esrb_rating?: { name: string } | null;
  genres?: { id: number; name: string; slug: string }[];
  platforms?: RawgPlatformEntry[];
  developers?: { id: number; name: string; slug: string }[];
  publishers?: { id: number; name: string; slug: string }[];
  description_raw?: string;
  short_screenshots?: { id: number; image: string }[];
  tags?: { name: string }[];
}

function normalizePlatformName(name: string): PlatformName {
  const lower = name.toLowerCase();
  if (lower.includes('pc')) return 'PC';
  if (lower.includes('playstation 5')) return 'PlayStation 5';
  if (lower.includes('playstation 4')) return 'PlayStation 4';
  if (lower.includes('xbox series')) return 'Xbox Series S/X';
  if (lower.includes('xbox one')) return 'Xbox One';
  if (lower.includes('switch')) return 'Nintendo Switch';
  return 'PC';
}

function normalizeRawgGame(dto: RawgGameDto): Game {
  const pcEntry = dto.platforms?.find((p) => p.platform.slug === 'pc');
  const minText = pcEntry?.requirements?.minimum;
  const recText = pcEntry?.requirements?.recommended;

  return {
    id: dto.id,
    slug: dto.slug,
    name: dto.name,
    released: dto.released || 'TBA',
    background_image:
      dto.background_image ||
      'https://media.rawg.io/media/games/26d/26d4437715bee60138dab4a7c8c59c92.jpg',
    rating: dto.rating ?? 4.2,
    rating_top: dto.rating_top ?? 5,
    ratings_count: dto.ratings_count ?? 0,
    metacritic: dto.metacritic ?? null,
    playtime: dto.playtime ?? 25,
    added: dto.added ?? 1000,
    esrb_rating: dto.esrb_rating?.name,
    genres: (dto.genres || []).map((g) => ({
      id: g.id,
      name: g.name,
      slug: g.slug === 'role-playing-games-rpg' ? 'rpg' : g.slug,
    })),
    platforms: (dto.platforms || []).slice(0, 5).map((p) => ({
      id: p.platform.id,
      name: normalizePlatformName(p.platform.name),
      slug: p.platform.slug,
    })),
    developers: dto.developers || [],
    publishers: dto.publishers || [],
    short_summary:
      dto.description_raw?.slice(0, 180).trim() ||
      `Explore ${dto.name}, featuring acclaimed gameplay, rich environments, and unforgettable moments.`,
    description_raw:
      dto.description_raw ||
      `${dto.name} delivers an immersive experience across dynamic worlds with refined mechanics and atmospheric presentation.`,
    screenshots: (dto.short_screenshots || []).map((s) => ({ id: s.id, image: s.image })),
    tags: (dto.tags || []).slice(0, 6).map((t) => t.name),
    requirements:
      minText || recText
        ? {
            minimum: {
              os: 'Windows 10 64-bit',
              processor: minText || 'Intel Core i5 / AMD Ryzen 5',
              memory: '8 GB RAM',
              graphics: 'GTX 1060 / RX 580',
              storage: '60 GB SSD',
            },
            recommended: {
              os: 'Windows 11 64-bit',
              processor: recText || 'Intel Core i7 / AMD Ryzen 7',
              memory: '16 GB RAM',
              graphics: 'RTX 3070 / RX 6800',
              storage: '60 GB NVMe SSD',
            },
          }
        : undefined,
  };
}

function mapGenreSlugToRawg(genre?: string): string | undefined {
  if (!genre || genre === 'all') return undefined;
  const found = GAME_CATEGORIES.find((c) => c.slug === genre || c.rawgSlug === genre);
  return found ? found.rawgSlug : genre;
}

function mapPlatformToRawgId(platform?: string): string | undefined {
  if (!platform || platform === 'all') return undefined;
  const map: Record<string, string> = {
    PC: '4',
    'PlayStation 5': '187',
    'PlayStation 4': '18',
    'Xbox Series S/X': '186',
    'Nintendo Switch': '7',
  };
  return map[platform];
}

function mapOrderingToRawg(ordering?: GameFilters['ordering']): string {
  switch (ordering) {
    case 'rating':
      return '-metacritic,-rating';
    case 'released':
      return '-released';
    case 'name':
      return 'name';
    case 'popularity':
    default:
      return '-added';
  }
}

export function filterMockGames(filters: GameFilters): PaginatedGamesResult {
  const {
    search = '',
    genre = 'all',
    platform = 'all',
    year = 'all',
    ordering = 'popularity',
    page = 1,
    pageSize = 9,
  } = filters;

  const q = search.trim().toLowerCase();

  let list = MOCK_GAMES.filter((game) => {
    if (q) {
      const matchName = game.name.toLowerCase().includes(q);
      const matchGenre = game.genres.some((g) => g.name.toLowerCase().includes(q));
      const matchDev = game.developers.some((d) => d.name.toLowerCase().includes(q));
      const matchTag = game.tags.some((t) => t.toLowerCase().includes(q));
      if (!matchName && !matchGenre && !matchDev && !matchTag) return false;
    }

    if (genre && genre !== 'all') {
      const normalizedGenre = genre === 'role-playing-games-rpg' ? 'rpg' : genre.toLowerCase();
      const hasGenre = game.genres.some(
        (g) => g.slug.toLowerCase() === normalizedGenre || g.name.toLowerCase() === normalizedGenre
      );
      if (!hasGenre) return false;
    }

    if (platform && platform !== 'all') {
      const hasPlatform = game.platforms.some(
        (p) => p.name.toLowerCase() === platform.toLowerCase()
      );
      if (!hasPlatform) return false;
    }

    if (year && year !== 'all') {
      if (!game.released.startsWith(year)) return false;
    }

    return true;
  });

  list = [...list].sort((a, b) => {
    switch (ordering) {
      case 'rating':
        return (b.metacritic ?? b.rating * 20) - (a.metacritic ?? a.rating * 20);
      case 'released':
        return new Date(b.released).getTime() - new Date(a.released).getTime();
      case 'name':
        return a.name.localeCompare(b.name);
      case 'popularity':
      default:
        return b.added - a.added;
    }
  });

  const count = list.length;
  const totalPages = Math.max(1, Math.ceil(count / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * pageSize;
  const results = list.slice(start, start + pageSize);

  return {
    results,
    count,
    page: safePage,
    pageSize,
    totalPages,
    source: 'mock',
  };
}

export async function fetchGames(filters: GameFilters = {}): Promise<PaginatedGamesResult> {
  const apiKey = getRawgApiKey();
  const page = filters.page ?? 1;
  const pageSize = filters.pageSize ?? 9;

  if (!apiKey) {
    return filterMockGames(filters);
  }

  try {
    const params: Record<string, string | number> = {
      key: apiKey,
      page,
      page_size: pageSize,
      ordering: mapOrderingToRawg(filters.ordering),
    };

    if (filters.search?.trim()) params.search = filters.search.trim();
    const rawgGenre = mapGenreSlugToRawg(filters.genre);
    if (rawgGenre) params.genres = rawgGenre;
    const rawgPlatform = mapPlatformToRawgId(filters.platform);
    if (rawgPlatform) params.platforms = rawgPlatform;
    if (filters.year && filters.year !== 'all') {
      params.dates = `${filters.year}-01-01,${filters.year}-12-31`;
    }

    const { data } = await rawgClient.get<{ count: number; results: RawgGameDto[] }>('/games', {
      params,
    });

    const results = (data.results || []).map(normalizeRawgGame);
    return {
      results,
      count: data.count || results.length,
      page,
      pageSize,
      totalPages: Math.max(1, Math.ceil((data.count || results.length) / pageSize)),
      source: 'rawg',
    };
  } catch {
    return filterMockGames(filters);
  }
}

export async function fetchGameBySlugOrId(slugOrId: string): Promise<Game> {
  const localMatch = MOCK_GAMES.find(
    (g) => g.slug === slugOrId || String(g.id) === String(slugOrId)
  );

  const apiKey = getRawgApiKey();
  if (!apiKey) {
    if (!localMatch) {
      throw new Error('Game not found');
    }
    return localMatch;
  }

  try {
    const [detailRes, shotsRes] = await Promise.all([
      rawgClient.get<RawgGameDto>(`/games/${slugOrId}`, { params: { key: apiKey } }),
      rawgClient
        .get<{ results: { id: number; image: string }[] }>(`/games/${slugOrId}/screenshots`, {
          params: { key: apiKey },
        })
        .catch(() => ({ data: { results: [] } })),
    ]);

    const normalized = normalizeRawgGame(detailRes.data);
    if (shotsRes.data.results?.length) {
      normalized.screenshots = shotsRes.data.results;
    }
    return normalized;
  } catch {
    if (localMatch) return localMatch;
    throw new Error('Unable to load game details');
  }
}

export async function fetchSimilarGames(game: Game): Promise<Game[]> {
  const primaryGenre = game.genres[0]?.slug;
  const apiKey = getRawgApiKey();

  if (apiKey) {
    try {
      const { data } = await rawgClient.get<{ results: RawgGameDto[] }>('/games', {
        params: {
          key: apiKey,
          genres: mapGenreSlugToRawg(primaryGenre),
          page_size: 5,
          ordering: '-rating',
        },
      });
      const list = (data.results || [])
        .map(normalizeRawgGame)
        .filter((item) => item.id !== game.id)
        .slice(0, 4);
      if (list.length > 0) return list;
    } catch {
      // Fallback to mock similar games
    }
  }

  return MOCK_GAMES.filter(
    (item) =>
      item.id !== game.id &&
      item.genres.some((g) => game.genres.some((target) => target.slug === g.slug))
  ).slice(0, 4);
}

export async function fetchHomeShowcase() {
  const apiKey = getRawgApiKey();
  if (apiKey) {
    try {
      const [trendingRes, newRes, topRes] = await Promise.all([
        rawgClient.get<{ results: RawgGameDto[] }>('/games', {
          params: { key: apiKey, ordering: '-added', page_size: 8 },
        }),
        rawgClient.get<{ results: RawgGameDto[] }>('/games', {
          params: { key: apiKey, ordering: '-released', dates: '2024-01-01,2026-12-31', page_size: 8 },
        }),
        rawgClient.get<{ results: RawgGameDto[] }>('/games', {
          params: { key: apiKey, ordering: '-metacritic', page_size: 8 },
        }),
      ]);

      const trending = (trendingRes.data.results || []).map(normalizeRawgGame);
      const newReleases = (newRes.data.results || []).map(normalizeRawgGame);
      const topRated = (topRes.data.results || []).map(normalizeRawgGame);
      const featured = topRated.slice(0, 4);

      if (trending.length > 0) {
        return {
          heroGames: trending.slice(0, 4),
          trending,
          newReleases,
          topRated,
          featured,
          source: 'rawg' as const,
        };
      }
    } catch {
      // Fallback cleanly to curated mock showcase
    }
  }

  const heroGames = MOCK_GAMES.filter((g) => g.isFeatured).slice(0, 4);
  const trending = MOCK_GAMES.filter((g) => g.isTrending);
  const newReleases = [...MOCK_GAMES]
    .sort((a, b) => new Date(b.released).getTime() - new Date(a.released).getTime())
    .slice(0, 8);
  const topRated = [...MOCK_GAMES]
    .sort((a, b) => (b.metacritic ?? 0) - (a.metacritic ?? 0))
    .slice(0, 8);
  const featured = MOCK_GAMES.filter((g) => g.isFeatured);

  return {
    heroGames,
    trending,
    newReleases,
    topRated,
    featured,
    source: 'mock' as const,
  };
}
