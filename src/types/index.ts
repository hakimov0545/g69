export type PlatformName =
  | 'PC'
  | 'PlayStation 5'
  | 'PlayStation 4'
  | 'Xbox Series S/X'
  | 'Xbox One'
  | 'Nintendo Switch';

export type GenreSlug =
  | 'action'
  | 'adventure'
  | 'rpg'
  | 'shooter'
  | 'strategy'
  | 'racing'
  | 'sports'
  | 'horror'
  | 'simulation'
  | 'fighting'
  | 'puzzle'
  | 'survival';

export interface GenreInfo {
  id: number;
  name: string;
  slug: GenreSlug;
  description: string;
  accentColor: string;
  gradient: string;
  coverImage: string;
  rawgSlug: string;
}

export interface SystemRequirements {
  minimum: {
    os: string;
    processor: string;
    memory: string;
    graphics: string;
    storage: string;
  };
  recommended: {
    os: string;
    processor: string;
    memory: string;
    graphics: string;
    storage: string;
  };
}

export interface Game {
  id: number;
  slug: string;
  name: string;
  released: string;
  background_image: string;
  rating: number;
  rating_top: number;
  ratings_count: number;
  metacritic: number | null;
  playtime: number;
  added: number;
  esrb_rating?: string;
  genres: { id: number; name: string; slug: string }[];
  platforms: { id: number; name: PlatformName; slug: string }[];
  developers: { id: number; name: string; slug: string }[];
  publishers: { id: number; name: string; slug: string }[];
  description_raw: string;
  short_summary: string;
  screenshots: { id: number; image: string }[];
  tags: string[];
  requirements?: SystemRequirements;
  isFeatured?: boolean;
  isTrending?: boolean;
  isNewRelease?: boolean;
}

export interface GameFilters {
  search?: string;
  genre?: string;
  platform?: string;
  year?: string;
  ordering?: 'rating' | 'popularity' | 'released' | 'name';
  page?: number;
  pageSize?: number;
}

export interface PaginatedGamesResult {
  results: Game[];
  count: number;
  page: number;
  pageSize: number;
  totalPages: number;
  source: 'rawg' | 'mock';
}

export interface ReviewComment {
  id: string;
  authorId: string;
  authorName: string;
  authorAvatar: string;
  content: string;
  createdAt: string;
}

export interface Review {
  id: string;
  gameId: number;
  gameSlug: string;
  gameName: string;
  gameImage: string;
  authorId: string;
  authorName: string;
  authorUsername: string;
  authorAvatar: string;
  authorRank: string;
  authorReviewsCount: number;
  rating: number; // 1-10
  title: string;
  content: string;
  pros: string[];
  cons: string[];
  likes: number;
  likedBy: string[];
  comments: ReviewComment[];
  createdAt: string;
  playtimeHours?: number;
  recommended: boolean;
}

export interface UserProfile {
  id: string;
  username: string;
  displayName: string;
  email: string;
  avatar: string;
  bio: string;
  gamerRank: string;
  favoriteGenres: GenreSlug[];
  joinedAt: string;
  location?: string;
}

export interface RegisteredAccount extends UserProfile {
  password: string;
}
