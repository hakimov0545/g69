import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Input, Select, Pagination, Tag, Button } from 'antd';
import { Search, SlidersHorizontal, RotateCcw, Compass } from 'lucide-react';
import { GAME_CATEGORIES, PLATFORM_OPTIONS, YEAR_OPTIONS } from '../data/categories';
import { useGamesCatalog } from '../hooks/useGames';
import { GameFilters } from '../types';
import { GameCard } from '../components/common/GameCard';
import { GameCardSkeleton } from '../components/common/GameCardSkeleton';
import { EmptyState, ErrorState } from '../components/common/StateFeedback';

export const CatalogPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const urlSearch = searchParams.get('search') || '';
  const urlGenre = searchParams.get('genre') || 'all';
  const urlPlatform = searchParams.get('platform') || 'all';
  const urlYear = searchParams.get('year') || 'all';
  const urlOrdering = (searchParams.get('ordering') as GameFilters['ordering']) || 'popularity';
  const urlPage = Number(searchParams.get('page') || '1');

  const [searchInput, setSearchInput] = useState(urlSearch);

  useEffect(() => {
    setSearchInput(urlSearch);
  }, [urlSearch]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchInput !== urlSearch) {
        updateParam('search', searchInput);
      }
    }, 280);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchInput]);

  const updateParam = (key: string, value: string | number) => {
    const next = new URLSearchParams(searchParams);
    const strVal = String(value);
    if (!strVal || strVal === 'all') {
      next.delete(key);
    } else {
      next.set(key, strVal);
    }
    if (key !== 'page') {
      next.set('page', '1');
    }
    setSearchParams(next, { replace: true });
  };

  const resetFilters = () => {
    setSearchInput('');
    setSearchParams({}, { replace: true });
  };

  const filters: GameFilters = {
    search: urlSearch,
    genre: urlGenre,
    platform: urlPlatform,
    year: urlYear,
    ordering: urlOrdering,
    page: urlPage,
    pageSize: 9,
  };

  const { data, isLoading, isError, refetch } = useGamesCatalog(filters);

  const hasActiveFilters =
    Boolean(urlSearch) ||
    urlGenre !== 'all' ||
    urlPlatform !== 'all' ||
    urlYear !== 'all' ||
    urlOrdering !== 'popularity';

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-sky-500/30 bg-sky-500/10 px-3 py-0.5 text-xs font-semibold text-sky-300">
            <Compass className="h-3.5 w-3.5" />
            <span>Explore Library</span>
          </div>
          <h1 className="font-display text-3xl font-bold text-white sm:text-4xl">
            Games Catalog
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Search, filter, and sort across curated blockbusters and indie standouts.
          </p>
        </div>

        {data && (
          <div className="flex items-center gap-2">
            <Tag color="purple" className="m-0 rounded-lg px-3 py-1 text-xs font-semibold">
              {data.count} {data.count === 1 ? 'Game' : 'Games'} Found
            </Tag>
            <Tag color={data.source === 'rawg' ? 'green' : 'blue'} className="m-0 rounded-lg px-3 py-1 text-xs">
              {data.source === 'rawg' ? 'RAWG API' : 'Curated DB'}
            </Tag>
          </div>
        )}
      </div>

      {/* Filters Toolbar */}
      <div className="gv-glass mb-8 rounded-2xl p-4 sm:p-5">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
            <SlidersHorizontal className="h-3.5 w-3.5 text-violet-400" />
            <span>Search & Filters</span>
          </div>
          {hasActiveFilters && (
            <Button
              size="small"
              type="text"
              icon={<RotateCcw className="h-3.5 w-3.5" />}
              onClick={resetFilters}
              className="text-violet-300 hover:text-white"
            >
              Reset All
            </Button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <Input
            size="large"
            allowClear
            prefix={<Search className="h-4 w-4 text-slate-400" />}
            placeholder="Search by game title..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />

          <Select
            size="large"
            value={urlGenre}
            onChange={(val) => updateParam('genre', val)}
            options={[
              { value: 'all', label: 'All Genres' },
              ...GAME_CATEGORIES.map((c) => ({ value: c.slug, label: c.name })),
            ]}
          />

          <Select
            size="large"
            value={urlPlatform}
            onChange={(val) => updateParam('platform', val)}
            options={[
              { value: 'all', label: 'All Platforms' },
              ...PLATFORM_OPTIONS.map((p) => ({ value: p, label: p })),
            ]}
          />

          <Select
            size="large"
            value={urlYear}
            onChange={(val) => updateParam('year', val)}
            options={[
              { value: 'all', label: 'Any Release Year' },
              ...YEAR_OPTIONS.map((y) => ({ value: y, label: y })),
            ]}
          />

          <Select
            size="large"
            value={urlOrdering}
            onChange={(val) => updateParam('ordering', val)}
            options={[
              { value: 'popularity', label: 'Sort: Popularity' },
              { value: 'rating', label: 'Sort: Highest Rated' },
              { value: 'released', label: 'Sort: Release Date' },
              { value: 'name', label: 'Sort: Title (A–Z)' },
            ]}
          />
        </div>
      </div>

      {/* Results Grid */}
      {isLoading ? (
        <GameCardSkeleton count={9} />
      ) : isError ? (
        <ErrorState onRetry={() => refetch()} />
      ) : !data?.results.length ? (
        <EmptyState
          title="No games match those filters"
          description="Try broadening your genre, platform, or release year criteria."
          actionLabel="Clear Filters"
          onAction={resetFilters}
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {data.results.map((game) => (
              <GameCard key={game.id} game={game} />
            ))}
          </div>

          {data.count > data.pageSize && (
            <div className="mt-10 flex justify-center">
              <Pagination
                current={data.page}
                pageSize={data.pageSize}
                total={data.count}
                showSizeChanger={false}
                onChange={(nextPage) => {
                  updateParam('page', nextPage);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            </div>
          )}
        </>
      )}
    </div>
  );
};
