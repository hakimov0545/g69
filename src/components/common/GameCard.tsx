import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, Bookmark, Star, Calendar, CheckCircle2, ArrowUpRight } from 'lucide-react';
import { App as AntdApp } from 'antd';
import { Game } from '../../types';
import { useLibraryStore } from '../../store/useLibraryStore';
import { formatReleaseDate, getMetacriticColor } from '../../utils/formatters';
import { SafeImage } from './SafeImage';
import { PlatformBadges } from './PlatformBadges';

interface GameCardProps {
  game: Game;
}

export const GameCard: React.FC<GameCardProps> = ({ game }) => {
  const { message } = AntdApp.useApp();
  const { favorites, wishlist, played, toggleFavorite, toggleWishlist } = useLibraryStore();

  const isFav = favorites.includes(game.id);
  const isWish = wishlist.includes(game.id);
  const isPlayed = played.includes(game.id);

  const handleFavorite = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const added = toggleFavorite(game.id);
    message.success(added ? `Added "${game.name}" to Favorites` : `Removed from Favorites`);
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const added = toggleWishlist(game.id);
    message.success(added ? `Saved "${game.name}" to Wishlist` : `Removed from Wishlist`);
  };

  return (
    <Link
      to={`/games/${game.slug}`}
      className="gv-card group relative flex flex-col overflow-hidden rounded-2xl"
    >
      {/* Cover */}
      <div className="relative aspect-[16/10] w-full overflow-hidden">
        <SafeImage
          src={game.background_image}
          alt={game.name}
          fallbackTitle={game.name}
          className="h-full w-full transition-transform duration-500 group-hover:scale-105"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0d101b] via-black/20 to-transparent" />

        {/* Top badges */}
        <div className="absolute left-3 right-3 top-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            {game.metacritic && (
              <span
                className={`rounded-lg border px-2 py-0.5 font-mono text-xs font-bold backdrop-blur-md ${getMetacriticColor(
                  game.metacritic
                )}`}
              >
                {game.metacritic}
              </span>
            )}
            {isPlayed && (
              <span className="inline-flex items-center gap-1 rounded-lg border border-emerald-400/60 bg-black/80 px-2 py-0.5 text-[11px] font-semibold text-emerald-300 backdrop-blur-md">
                <CheckCircle2 className="h-3 w-3" />
                Played
              </span>
            )}
          </div>

          {/* Quick action buttons */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleFavorite}
              aria-label="Toggle favorite"
              className={`flex h-8 w-8 items-center justify-center rounded-lg border backdrop-blur-md transition-all ${
                isFav
                  ? 'border-rose-500/60 bg-rose-500/25 text-rose-300'
                  : 'border-white/15 bg-black/50 text-slate-300 hover:border-rose-400/50 hover:text-rose-300'
              }`}
            >
              <Heart className={`h-4 w-4 ${isFav ? 'fill-current' : ''}`} />
            </button>
            <button
              type="button"
              onClick={handleWishlist}
              aria-label="Toggle wishlist"
              className={`flex h-8 w-8 items-center justify-center rounded-lg border backdrop-blur-md transition-all ${
                isWish
                  ? 'border-violet-500/60 bg-violet-500/30 text-violet-200'
                  : 'border-white/15 bg-black/50 text-slate-300 hover:border-violet-400/50 hover:text-violet-200'
              }`}
            >
              <Bookmark className={`h-4 w-4 ${isWish ? 'fill-current' : ''}`} />
            </button>
          </div>
        </div>

        {/* Bottom overlay rating */}
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
          <PlatformBadges platforms={game.platforms} compact />
          <div className="flex items-center gap-1 rounded-lg border border-amber-400/25 bg-black/65 px-2 py-0.5 text-xs font-semibold text-amber-300 backdrop-blur-md">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            <span>{game.rating.toFixed(1)}</span>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <div className="mb-2 flex flex-wrap gap-1.5">
            {game.genres.slice(0, 3).map((genre) => (
              <span
                key={genre.slug}
                className="rounded-md border border-violet-500/20 bg-violet-500/10 px-2 py-0.5 text-[11px] font-medium text-violet-300"
              >
                {genre.name}
              </span>
            ))}
          </div>

          <h3 className="mb-1.5 flex items-start justify-between gap-2 font-display text-base font-bold leading-snug text-white transition-colors group-hover:text-violet-300">
            <span className="line-clamp-1">{game.name}</span>
            <ArrowUpRight className="mt-0.5 h-4 w-4 shrink-0 opacity-0 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
          </h3>

          <p className="mb-3 line-clamp-2 text-xs leading-relaxed text-slate-400">
            {game.short_summary}
          </p>
        </div>

        <div className="flex items-center justify-between border-t border-white/5 pt-3 text-xs text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 text-sky-400" />
            {formatReleaseDate(game.released)}
          </span>
          <span className="font-mono text-[11px] text-slate-500">
            {game.added.toLocaleString()} players
          </span>
        </div>
      </div>
    </Link>
  );
};
