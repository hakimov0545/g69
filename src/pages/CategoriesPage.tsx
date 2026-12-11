import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Select } from 'antd';
import {
  Sword,
  Compass,
  Wand2,
  Crosshair,
  Brain,
  Gauge,
  Trophy,
  Skull,
  Plane,
  Flame,
  Puzzle,
  Tent,
  Grid2x2,
} from 'lucide-react';
import { GAME_CATEGORIES } from '../data/categories';
import { useGamesCatalog } from '../hooks/useGames';
import { GameFilters, GenreSlug } from '../types';
import { SafeImage } from '../components/common/SafeImage';
import { GameCard } from '../components/common/GameCard';
import { GameCardSkeleton } from '../components/common/GameCardSkeleton';
import { EmptyState, ErrorState } from '../components/common/StateFeedback';

const GENRE_ICONS: Record<GenreSlug, React.ReactNode> = {
  action: <Sword className="h-5 w-5" />,
  adventure: <Compass className="h-5 w-5" />,
  rpg: <Wand2 className="h-5 w-5" />,
  shooter: <Crosshair className="h-5 w-5" />,
  strategy: <Brain className="h-5 w-5" />,
  racing: <Gauge className="h-5 w-5" />,
  sports: <Trophy className="h-5 w-5" />,
  horror: <Skull className="h-5 w-5" />,
  simulation: <Plane className="h-5 w-5" />,
  fighting: <Flame className="h-5 w-5" />,
  puzzle: <Puzzle className="h-5 w-5" />,
  survival: <Tent className="h-5 w-5" />,
};

export const CategoriesPage: React.FC = () => {
  const { genre } = useParams<{ genre?: string }>();
  const navigate = useNavigate();
  const [ordering, setOrdering] = useState<GameFilters['ordering']>('rating');

  const activeSlug = (genre || 'action') as GenreSlug;
  const activeCategory =
    GAME_CATEGORIES.find((c) => c.slug === activeSlug) || GAME_CATEGORIES[0];

  const { data, isLoading, isError, refetch } = useGamesCatalog({
    genre: activeCategory.slug,
    ordering,
    page: 1,
    pageSize: 12,
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8">
        <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-violet-500/30 bg-violet-500/10 px-3 py-0.5 text-xs font-semibold text-violet-300">
          <Grid2x2 className="h-3.5 w-3.5" />
          <span>12 Game Genres</span>
        </div>
        <h1 className="font-display text-3xl font-bold text-white sm:text-4xl">
          Browse Categories
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Select any genre below to dive into top-rated games tailored to that playstyle.
        </p>
      </div>

      {/* 12 Category Tiles */}
      <div className="mb-12 grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-4">
        {GAME_CATEGORIES.map((cat) => {
          const isSelected = cat.slug === activeCategory.slug;
          return (
            <button
              key={cat.slug}
              type="button"
              onClick={() => navigate(`/categories/${cat.slug}`)}
              className={`group relative overflow-hidden rounded-2xl border p-4 text-left transition-all ${
                isSelected
                  ? 'border-violet-400 shadow-neon-sm ring-1 ring-violet-400/40'
                  : 'border-white/10 bg-[#121521] hover:border-white/25'
              }`}
            >
              <SafeImage
                src={cat.coverImage}
                alt={cat.name}
                className="absolute inset-0 h-full w-full opacity-20 transition-transform duration-500 group-hover:scale-110 group-hover:opacity-30"
              />
              <div
                className={`absolute inset-0 bg-gradient-to-br ${cat.gradient} ${
                  isSelected ? 'opacity-95' : 'opacity-80'
                }`}
              />
              <div className="relative z-10 flex items-start justify-between gap-2">
                <div>
                  <div
                    className="mb-2.5 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-black/40 text-white"
                    style={{ boxShadow: isSelected ? `0 0 18px ${cat.accentColor}66` : undefined }}
                  >
                    {GENRE_ICONS[cat.slug]}
                  </div>
                  <h3 className="font-display text-base font-bold text-white">{cat.name}</h3>
                  <p className="mt-1 line-clamp-2 text-xs text-slate-300/85">
                    {cat.description}
                  </p>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Category Header & Games */}
      <div className="mb-6 flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-[#101320]/90 p-5 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3.5">
          <div
            className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/15 bg-violet-500/15 text-white"
            style={{ boxShadow: `0 0 24px ${activeCategory.accentColor}44` }}
          >
            {GENRE_ICONS[activeCategory.slug]}
          </div>
          <div>
            <h2 className="font-display text-2xl font-bold text-white">
              {activeCategory.name} Games
            </h2>
            <p className="text-xs text-slate-400">{activeCategory.description}</p>
          </div>
        </div>

        <Select
          size="large"
          value={ordering}
          onChange={(val) => setOrdering(val)}
          className="w-full sm:w-52"
          options={[
            { value: 'rating', label: 'Sort: Highest Rated' },
            { value: 'popularity', label: 'Sort: Most Popular' },
            { value: 'released', label: 'Sort: Newest First' },
          ]}
        />
      </div>

      {isLoading ? (
        <GameCardSkeleton count={6} />
      ) : isError ? (
        <ErrorState onRetry={() => refetch()} />
      ) : !data?.results.length ? (
        <EmptyState title={`No ${activeCategory.name} games available`} />
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {data.results.map((game) => (
            <GameCard key={game.id} game={game} />
          ))}
        </div>
      )}
    </div>
  );
};
