import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Flame,
  Sparkles,
  Trophy,
  Star,
  Search,
  Bookmark,
  Heart,
  ChevronRight,
  Zap,
  Compass,
  Play,
} from 'lucide-react';
import { App as AntdApp } from 'antd';
import { useHomeShowcase } from '../hooks/useGames';
import { GAME_CATEGORIES } from '../data/categories';
import { useLibraryStore } from '../store/useLibraryStore';
import { formatReleaseDate } from '../utils/formatters';
import { GameCard } from '../components/common/GameCard';
import { GameCardSkeleton } from '../components/common/GameCardSkeleton';
import { SafeImage } from '../components/common/SafeImage';
import { PlatformBadges } from '../components/common/PlatformBadges';
import { SectionHeader } from '../components/common/SectionHeader';
import { ErrorState } from '../components/common/StateFeedback';

export const HomePage: React.FC = () => {
  const { message } = AntdApp.useApp();
  const navigate = useNavigate();
  const { data, isLoading, isError, refetch } = useHomeShowcase();
  const { wishlist, favorites, toggleWishlist, toggleFavorite } = useLibraryStore();

  const [heroIndex, setHeroIndex] = useState(0);
  const [heroSearch, setHeroSearch] = useState('');

  const heroGames = data?.heroGames ?? [];
  const activeHero = heroGames[heroIndex] || heroGames[0];

  useEffect(() => {
    if (heroGames.length <= 1) return;
    const timer = setInterval(() => {
      setHeroIndex((prev) => (prev + 1) % heroGames.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [heroGames.length]);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (heroSearch.trim()) {
      navigate(`/catalog?search=${encodeURIComponent(heroSearch.trim())}`);
    } else {
      navigate('/catalog');
    }
  };

  if (isError) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <ErrorState
          title="Could not load GameVerse spotlight"
          onRetry={() => refetch()}
        />
      </div>
    );
  }

  return (
    <div className="pb-12">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden border-b border-white/10">
        {activeHero ? (
          <div className="relative min-h-[540px] lg:min-h-[610px]">
            <SafeImage
              src={activeHero.background_image}
              alt={activeHero.name}
              className="absolute inset-0 h-full w-full scale-105 object-cover transition-all duration-700"
            />
            {/* Cinematic overlays */}
            <div className="absolute inset-0 bg-gradient-to-r from-[#07080d] via-[#07080d]/85 to-[#07080d]/35" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#07080d] via-transparent to-[#07080d]/50" />

            <div className="relative mx-auto flex max-w-7xl flex-col justify-between gap-8 px-4 py-12 sm:px-6 lg:flex-row lg:items-end lg:px-8 lg:py-16">
              <div className="max-w-2xl animate-fade-in-up">
                <div className="mb-4 flex flex-wrap items-center gap-2.5">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-400/40 bg-violet-500/20 px-3 py-1 text-xs font-semibold text-violet-200 backdrop-blur-md">
                    <Sparkles className="h-3.5 w-3.5 text-violet-300" />
                    Featured Spotlight
                  </span>
                  {activeHero.metacritic && (
                    <span className="rounded-full border border-emerald-400/40 bg-emerald-500/15 px-3 py-1 font-mono text-xs font-bold text-emerald-300 backdrop-blur-md">
                      Metacritic {activeHero.metacritic}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/30 bg-amber-500/15 px-3 py-1 text-xs font-semibold text-amber-300 backdrop-blur-md">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    {activeHero.rating.toFixed(2)}
                  </span>
                </div>

                <h1 className="mb-3 font-display text-4xl font-bold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
                  {activeHero.name}
                </h1>

                <p className="mb-5 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
                  {activeHero.short_summary}
                </p>

                <div className="mb-6 flex flex-wrap items-center gap-4">
                  <PlatformBadges platforms={activeHero.platforms} />
                  <span className="text-xs text-slate-400">
                    Released {formatReleaseDate(activeHero.released)}
                  </span>
                </div>

                {/* Action CTAs */}
                <div className="flex flex-wrap items-center gap-3">
                  <Link
                    to={`/games/${activeHero.slug}`}
                    className="gv-btn-primary inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold text-white"
                  >
                    <Play className="h-4 w-4 fill-current" />
                    <span>Explore Game</span>
                  </Link>

                  <button
                    type="button"
                    onClick={() => {
                      const added = toggleWishlist(activeHero.id);
                      message.success(
                        added ? `Added "${activeHero.name}" to Wishlist` : 'Removed from Wishlist'
                      );
                    }}
                    className={`inline-flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold backdrop-blur-md transition-all ${
                      wishlist.includes(activeHero.id)
                        ? 'border-violet-400 bg-violet-500/25 text-white'
                        : 'border-white/15 bg-white/10 text-slate-100 hover:border-violet-400/60 hover:bg-white/15'
                    }`}
                  >
                    <Bookmark
                      className={`h-4 w-4 ${
                        wishlist.includes(activeHero.id) ? 'fill-current text-violet-300' : ''
                      }`}
                    />
                    <span>{wishlist.includes(activeHero.id) ? 'Wishlisted' : 'Add to Wishlist'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const added = toggleFavorite(activeHero.id);
                      message.success(
                        added ? `Added "${activeHero.name}" to Favorites` : 'Removed from Favorites'
                      );
                    }}
                    aria-label="Favorite featured game"
                    className={`flex h-11 w-11 items-center justify-center rounded-xl border backdrop-blur-md transition-all ${
                      favorites.includes(activeHero.id)
                        ? 'border-rose-400 bg-rose-500/25 text-rose-300'
                        : 'border-white/15 bg-white/10 text-slate-200 hover:border-rose-400/50'
                    }`}
                  >
                    <Heart
                      className={`h-5 w-5 ${favorites.includes(activeHero.id) ? 'fill-current' : ''}`}
                    />
                  </button>
                </div>
              </div>

              {/* Hero Switcher Cards */}
              <div className="flex flex-row gap-2.5 overflow-x-auto pb-1 lg:flex-col lg:w-72">
                {heroGames.map((item, idx) => {
                  const selected = idx === heroIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setHeroIndex(idx)}
                      className={`flex min-w-[210px] items-center gap-3 rounded-2xl border p-2.5 text-left backdrop-blur-xl transition-all lg:min-w-0 ${
                        selected
                          ? 'border-violet-400/70 bg-violet-600/20 shadow-neon-sm'
                          : 'border-white/10 bg-black/55 hover:border-white/25 hover:bg-black/75'
                      }`}
                    >
                      <SafeImage
                        src={item.background_image}
                        alt={item.name}
                        className="h-12 w-16 shrink-0 rounded-xl"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="truncate font-display text-xs font-bold text-white">
                          {item.name}
                        </div>
                        <div className="mt-0.5 flex items-center gap-2 text-[11px] text-slate-400">
                          <span>{item.genres[0]?.name}</span>
                          <span className="text-amber-300">★ {item.rating.toFixed(1)}</span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          <div className="h-[520px] animate-pulse bg-[#0e111d]" />
        )}
      </section>

      {/* QUICK SEARCH & DISCOVERY BAR */}
      <section className="mx-auto -mt-7 max-w-5xl px-4 sm:px-6 lg:px-8 relative z-10">
        <form
          onSubmit={handleHeroSearch}
          className="gv-glass flex flex-col gap-3 rounded-2xl p-3 shadow-card sm:flex-row sm:items-center"
        >
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-violet-400" />
            <input
              type="text"
              value={heroSearch}
              onChange={(e) => setHeroSearch(e.target.value)}
              placeholder="Find your next obsession — search Elden Ring, Cyberpunk, Horror, RPG..."
              className="h-11 w-full rounded-xl border border-white/10 bg-[#0b0e18] pl-10 pr-4 text-sm text-white placeholder-slate-500 outline-none focus:border-violet-500"
            />
          </div>
          <div className="flex items-center gap-2">
            <button
              type="submit"
              className="gv-btn-primary h-11 flex-1 cursor-pointer rounded-xl border-0 px-6 text-sm font-semibold text-white sm:flex-initial"
            >
              Search Catalog
            </button>
            <Link
              to="/catalog"
              className="inline-flex h-11 items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-4 text-sm font-medium text-slate-200 hover:border-sky-400/50 hover:text-white"
            >
              <Compass className="h-4 w-4 text-sky-400" />
              <span>Browse All</span>
            </Link>
          </div>
        </form>
      </section>

      {/* MAIN CONTENT SECTIONS */}
      <div className="mx-auto mt-14 max-w-7xl space-y-16 px-4 sm:px-6 lg:px-8">
        {/* TRENDING GAMES */}
        <section>
          <SectionHeader
            badge="Hot Right Now"
            icon={<Flame className="h-3 w-3 text-rose-400" />}
            title="Trending Games"
            subtitle="Most played and discussed titles across the GameVerse community."
            actionTo="/catalog?ordering=popularity"
            actionLabel="All Trending"
          />
          {isLoading ? (
            <GameCardSkeleton count={6} />
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {data?.trending.slice(0, 6).map((game) => (
                <GameCard key={game.id} game={game} />
              ))}
            </div>
          )}
        </section>

        {/* FEATURED EDITORIAL SPOTLIGHT */}
        <section>
          <SectionHeader
            badge="Editor's Choice"
            icon={<Zap className="h-3 w-3 text-sky-400" />}
            title="Featured Games"
            subtitle="Hand-picked experiences with unforgettable worlds and mechanics."
            actionTo="/catalog"
            actionLabel="Explore Catalog"
          />
          {isLoading ? (
            <GameCardSkeleton count={4} />
          ) : (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {data?.featured.slice(0, 4).map((game) => (
                <Link
                  key={game.id}
                  to={`/games/${game.slug}`}
                  className="gv-card group relative flex min-h-[230px] overflow-hidden rounded-2xl"
                >
                  <SafeImage
                    src={game.background_image}
                    alt={game.name}
                    className="absolute inset-0 h-full w-full transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#080a12] via-[#080a12]/75 to-transparent" />
                  <div className="relative mt-auto flex w-full flex-col justify-end p-5">
                    <div className="mb-2 flex items-center gap-2">
                      {game.genres.slice(0, 2).map((g) => (
                        <span
                          key={g.slug}
                          className="rounded-md border border-sky-400/30 bg-sky-500/20 px-2 py-0.5 text-[11px] font-semibold text-sky-200"
                        >
                          {g.name}
                        </span>
                      ))}
                      <span className="ml-auto flex items-center gap-1 rounded-md bg-black/60 px-2 py-0.5 text-xs font-semibold text-amber-300">
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                        {game.rating.toFixed(1)}
                      </span>
                    </div>
                    <h3 className="font-display text-xl font-bold text-white group-hover:text-violet-300">
                      {game.name}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-xs text-slate-300">{game.short_summary}</p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* NEW RELEASES */}
        <section>
          <SectionHeader
            badge="Fresh Drops"
            icon={<Sparkles className="h-3 w-3 text-violet-400" />}
            title="New Releases"
            subtitle="Recently launched blockbusters and standout hits."
            actionTo="/catalog?ordering=released"
            actionLabel="All New Releases"
          />
          {isLoading ? (
            <GameCardSkeleton count={6} />
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {data?.newReleases.slice(0, 6).map((game) => (
                <GameCard key={game.id} game={game} />
              ))}
            </div>
          )}
        </section>

        {/* TOP RATED GAMES */}
        <section>
          <SectionHeader
            badge="Hall of Fame"
            icon={<Trophy className="h-3 w-3 text-amber-400" />}
            title="Top Rated Games"
            subtitle="Highest Metacritic and community-scored masterpieces."
            actionTo="/catalog?ordering=rating"
            actionLabel="Full Leaderboard"
          />
          {isLoading ? (
            <GameCardSkeleton count={6} />
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {data?.topRated.slice(0, 6).map((game) => (
                <GameCard key={game.id} game={game} />
              ))}
            </div>
          )}
        </section>

        {/* BROWSE BY GENRE */}
        <section>
          <SectionHeader
            badge="12 Curated Genres"
            title="Browse by Genre"
            subtitle="Jump straight into your favorite style of play."
            actionTo="/categories"
            actionLabel="All Categories"
          />
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {GAME_CATEGORIES.map((category) => (
              <Link
                key={category.slug}
                to={`/categories/${category.slug}`}
                className="gv-card group relative overflow-hidden rounded-2xl p-4"
              >
                <div
                  className={`absolute inset-0 bg-gradient-to-br ${category.gradient} opacity-75 transition-opacity group-hover:opacity-100`}
                />
                <div className="relative flex items-center justify-between gap-2">
                  <div>
                    <h3 className="font-display text-base font-bold text-white group-hover:text-violet-200">
                      {category.name}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-xs text-slate-300/85">
                      {category.description}
                    </p>
                  </div>
                  <ChevronRight className="h-5 w-5 shrink-0 text-slate-400 transition-transform group-hover:translate-x-1 group-hover:text-white" />
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
