import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Heart,
  Bookmark,
  CheckCircle2,
  Library,
  Star,
  Calendar,
  Clock,
  Building2,
  Cpu,
  HardDrive,
  Monitor,
  MessageSquarePlus,
  Images,
  Sparkles,
} from 'lucide-react';
import { Modal, Rate, Input, Switch, Button, App as AntdApp } from 'antd';
import { useGameDetails, useSimilarGames } from '../hooks/useGames';
import { useLibraryStore } from '../store/useLibraryStore';
import { useAuthStore } from '../store/useAuthStore';
import { useCommunityStore } from '../store/useCommunityStore';
import { formatReleaseDate, getMetacriticColor } from '../utils/formatters';
import { SafeImage } from '../components/common/SafeImage';
import { PlatformBadges } from '../components/common/PlatformBadges';
import { GameCard } from '../components/common/GameCard';
import { ReviewCard } from '../components/community/ReviewCard';
import { ErrorState } from '../components/common/StateFeedback';

export const GameDetailsPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { message } = AntdApp.useApp();

  const { data: game, isLoading, isError, refetch } = useGameDetails(slug);
  const { data: similarGames } = useSimilarGames(game);

  const currentUser = useAuthStore((s) => s.currentUser);
  const {
    favorites,
    wishlist,
    played,
    library,
    toggleFavorite,
    toggleWishlist,
    togglePlayed,
    toggleLibrary,
  } = useLibraryStore();

  const { reviews, addReview } = useCommunityStore();

  const [lightboxImage, setLightboxImage] = useState<string | null>(null);
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewContent, setReviewContent] = useState('');
  const [reviewStars, setReviewStars] = useState(4.5);
  const [reviewPlaytime, setReviewPlaytime] = useState('25');
  const [reviewPros, setReviewPros] = useState('');
  const [reviewCons, setReviewCons] = useState('');
  const [reviewRecommended, setReviewRecommended] = useState(true);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="h-80 animate-pulse rounded-3xl bg-[#121523]" />
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="h-64 animate-pulse rounded-2xl bg-[#121523] lg:col-span-2" />
          <div className="h-64 animate-pulse rounded-2xl bg-[#121523]" />
        </div>
      </div>
    );
  }

  if (isError || !game) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16">
        <ErrorState
          title="Game not found"
          description="We could not locate this title in RAWG or the GameVerse catalog."
          onRetry={() => refetch()}
        />
      </div>
    );
  }

  const isFav = favorites.includes(game.id);
  const isWish = wishlist.includes(game.id);
  const isPlayed = played.includes(game.id);
  const isInLib = library.includes(game.id);

  const gameReviews = reviews.filter(
    (r) => r.gameId === game.id || r.gameSlug === game.slug
  );

  const gallery =
    game.screenshots.length > 0
      ? game.screenshots
      : [{ id: 1, image: game.background_image }];

  const requirements = game.requirements || {
    minimum: {
      os: 'Windows 10 64-bit',
      processor: 'Intel Core i5-8400 / AMD Ryzen 5 2600',
      memory: '8 GB RAM',
      graphics: 'NVIDIA GeForce GTX 1060 6GB / AMD Radeon RX 580',
      storage: '60 GB SSD',
    },
    recommended: {
      os: 'Windows 11 64-bit',
      processor: 'Intel Core i7-10700K / AMD Ryzen 5 5600X',
      memory: '16 GB RAM',
      graphics: 'NVIDIA GeForce RTX 3060 Ti / AMD Radeon RX 6700 XT',
      storage: '60 GB NVMe SSD',
    },
  };

  const handleOpenReviewModal = () => {
    if (!currentUser) {
      message.info('Please sign in first to write a review.');
      navigate('/auth');
      return;
    }
    setReviewModalOpen(true);
  };

  const handleSubmitReview = () => {
    if (!currentUser) return;
    if (!reviewTitle.trim() || !reviewContent.trim()) {
      message.warning('Please enter both a review headline and your thoughts.');
      return;
    }

    addReview(
      {
        gameId: game.id,
        gameSlug: game.slug,
        gameName: game.name,
        gameImage: game.background_image,
        rating: Math.round(reviewStars * 2),
        title: reviewTitle.trim(),
        content: reviewContent.trim(),
        pros: reviewPros
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        cons: reviewCons
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        playtimeHours: Number(reviewPlaytime) || undefined,
        recommended: reviewRecommended,
      },
      currentUser
    );

    setReviewModalOpen(false);
    setReviewTitle('');
    setReviewContent('');
    setReviewPros('');
    setReviewCons('');
    message.success('Your review has been published!');
  };

  return (
    <div className="pb-16">
      {/* HERO BANNER */}
      <section className="relative overflow-hidden border-b border-white/10">
        <SafeImage
          src={game.background_image}
          alt={game.name}
          className="absolute inset-0 h-full w-full scale-105 object-cover blur-[2px] brightness-50"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#07080d] via-[#07080d]/75 to-[#07080d]/45" />

        <div className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
          <Link
            to="/catalog"
            className="mb-6 inline-flex items-center gap-2 rounded-xl border border-white/10 bg-black/50 px-3.5 py-2 text-xs font-semibold text-slate-200 backdrop-blur-md hover:border-violet-400/50 hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Catalog</span>
          </Link>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
            {/* Cover Poster */}
            <div className="lg:col-span-4">
              <div className="overflow-hidden rounded-2xl border border-white/15 shadow-2xl">
                <SafeImage
                  src={game.background_image}
                  alt={game.name}
                  className="aspect-[16/10] w-full lg:aspect-[4/3]"
                />
              </div>
            </div>

            {/* Primary Info */}
            <div className="lg:col-span-8">
              <div className="mb-3 flex flex-wrap items-center gap-2">
                {game.genres.map((g) => (
                  <Link
                    key={g.slug}
                    to={`/categories/${g.slug}`}
                    className="rounded-lg border border-violet-400/35 bg-violet-500/20 px-2.5 py-1 text-xs font-semibold text-violet-200 hover:bg-violet-500/30"
                  >
                    {g.name}
                  </Link>
                ))}
                {game.esrb_rating && (
                  <span className="rounded-lg border border-white/15 bg-black/50 px-2.5 py-1 text-xs font-medium text-slate-300">
                    {game.esrb_rating}
                  </span>
                )}
              </div>

              <h1 className="mb-4 font-display text-3xl font-bold tracking-tight text-white sm:text-5xl">
                {game.name}
              </h1>

              {/* Metrics */}
              <div className="mb-5 flex flex-wrap items-center gap-4 text-sm">
                <div className="flex items-center gap-1.5 rounded-xl border border-amber-400/30 bg-amber-500/15 px-3 py-1.5 font-semibold text-amber-300">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                  <span>{game.rating.toFixed(2)}</span>
                  <span className="text-xs text-amber-200/70">
                    ({game.ratings_count.toLocaleString()} ratings)
                  </span>
                </div>

                {game.metacritic && (
                  <div
                    className={`rounded-xl border px-3 py-1.5 font-mono text-xs font-bold ${getMetacriticColor(
                      game.metacritic
                    )}`}
                  >
                    METACRITIC {game.metacritic}
                  </div>
                )}

                <span className="inline-flex items-center gap-1.5 text-slate-300">
                  <Calendar className="h-4 w-4 text-sky-400" />
                  {formatReleaseDate(game.released)}
                </span>

                <span className="inline-flex items-center gap-1.5 text-slate-300">
                  <Clock className="h-4 w-4 text-violet-400" />
                  ~{game.playtime}h avg playtime
                </span>
              </div>

              <div className="mb-6">
                <PlatformBadges platforms={game.platforms} />
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => {
                    const added = toggleFavorite(game.id);
                    message.success(
                      added ? `Added "${game.name}" to Favorites` : 'Removed from Favorites'
                    );
                  }}
                  className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition-all ${
                    isFav
                      ? 'border-rose-400 bg-rose-500/25 text-rose-200 shadow-[0_0_16px_rgba(244,63,94,0.3)]'
                      : 'border-white/15 bg-white/10 text-white hover:border-rose-400/60'
                  }`}
                >
                  <Heart className={`h-4 w-4 ${isFav ? 'fill-current' : ''}`} />
                  <span>{isFav ? 'Favorited' : 'Add to Favorites'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const added = toggleWishlist(game.id);
                    message.success(
                      added ? `Added "${game.name}" to Wishlist` : 'Removed from Wishlist'
                    );
                  }}
                  className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition-all ${
                    isWish
                      ? 'border-violet-400 bg-violet-500/25 text-violet-100 shadow-neon-sm'
                      : 'border-white/15 bg-white/10 text-white hover:border-violet-400/60'
                  }`}
                >
                  <Bookmark className={`h-4 w-4 ${isWish ? 'fill-current' : ''}`} />
                  <span>{isWish ? 'In Wishlist' : 'Add to Wishlist'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const added = togglePlayed(game.id);
                    message.success(
                      added ? `Marked "${game.name}" as Played` : 'Unmarked Played status'
                    );
                  }}
                  className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition-all ${
                    isPlayed
                      ? 'border-emerald-400 bg-emerald-500/25 text-emerald-200'
                      : 'border-white/15 bg-white/10 text-white hover:border-emerald-400/60'
                  }`}
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>{isPlayed ? 'Played' : 'Mark as Played'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const added = toggleLibrary(game.id);
                    message.success(
                      added ? `Saved "${game.name}" to My Library` : 'Removed from My Library'
                    );
                  }}
                  className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition-all ${
                    isInLib
                      ? 'border-sky-400 bg-sky-500/25 text-sky-200'
                      : 'border-white/15 bg-white/10 text-white hover:border-sky-400/60'
                  }`}
                >
                  <Library className="h-4 w-4" />
                  <span>{isInLib ? 'In My Library' : 'Add to Library'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* BODY CONTENT */}
      <div className="mx-auto mt-10 max-w-7xl space-y-12 px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          {/* Left 2 cols */}
          <div className="space-y-8 lg:col-span-2">
            {/* About */}
            <div className="gv-glass rounded-2xl p-6">
              <h2 className="mb-3 font-display text-xl font-bold text-white">About the Game</h2>
              <p className="whitespace-pre-line text-sm leading-7 text-slate-300">
                {game.description_raw}
              </p>

              {game.tags.length > 0 && (
                <div className="mt-5 flex flex-wrap gap-2 border-t border-white/10 pt-4">
                  {game.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-slate-300"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Screenshot Gallery */}
            <div className="gv-glass rounded-2xl p-6">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="flex items-center gap-2 font-display text-xl font-bold text-white">
                  <Images className="h-5 w-5 text-violet-400" />
                  <span>Screenshot Gallery</span>
                </h2>
                <span className="text-xs text-slate-400">Click any image to expand</span>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {gallery.map((shot) => (
                  <button
                    key={shot.id}
                    type="button"
                    onClick={() => setLightboxImage(shot.image)}
                    className="group cursor-pointer overflow-hidden rounded-xl border border-white/10 bg-transparent p-0 focus:outline-none"
                  >
                    <SafeImage
                      src={shot.image}
                      alt={`${game.name} screenshot`}
                      className="aspect-video w-full transition-transform duration-300 group-hover:scale-105"
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* PC System Requirements */}
            <div className="gv-glass rounded-2xl p-6">
              <h2 className="mb-4 flex items-center gap-2 font-display text-xl font-bold text-white">
                <Monitor className="h-5 w-5 text-sky-400" />
                <span>PC System Requirements</span>
              </h2>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="rounded-xl border border-white/10 bg-black/30 p-4">
                  <div className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">
                    Minimum Specs
                  </div>
                  <dl className="space-y-2 text-xs">
                    <div className="flex justify-between gap-3">
                      <dt className="text-slate-500">OS</dt>
                      <dd className="text-right text-slate-200">{requirements.minimum.os}</dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-slate-500">Processor</dt>
                      <dd className="text-right text-slate-200">{requirements.minimum.processor}</dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-slate-500">Memory</dt>
                      <dd className="text-right text-slate-200">{requirements.minimum.memory}</dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-slate-500">Graphics</dt>
                      <dd className="text-right text-slate-200">{requirements.minimum.graphics}</dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-slate-500">Storage</dt>
                      <dd className="text-right text-slate-200">{requirements.minimum.storage}</dd>
                    </div>
                  </dl>
                </div>

                <div className="rounded-xl border border-violet-500/25 bg-violet-500/5 p-4">
                  <div className="mb-3 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-violet-300">
                    <Cpu className="h-3.5 w-3.5" />
                    <span>Recommended Specs</span>
                  </div>
                  <dl className="space-y-2 text-xs">
                    <div className="flex justify-between gap-3">
                      <dt className="text-slate-400">OS</dt>
                      <dd className="text-right text-white">{requirements.recommended.os}</dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-slate-400">Processor</dt>
                      <dd className="text-right text-white">{requirements.recommended.processor}</dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-slate-400">Memory</dt>
                      <dd className="text-right text-white">{requirements.recommended.memory}</dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-slate-400">Graphics</dt>
                      <dd className="text-right text-white">{requirements.recommended.graphics}</dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-slate-400">Storage</dt>
                      <dd className="text-right text-white">{requirements.recommended.storage}</dd>
                    </div>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          {/* Right Sidebar Metadata */}
          <aside className="space-y-6">
            <div className="gv-glass rounded-2xl p-6">
              <h3 className="mb-4 font-display text-lg font-bold text-white">Game Information</h3>
              <div className="space-y-4 text-sm">
                <div>
                  <div className="mb-1 flex items-center gap-1.5 text-xs uppercase tracking-wider text-slate-500">
                    <Building2 className="h-3.5 w-3.5 text-violet-400" />
                    Developer
                  </div>
                  <div className="font-medium text-white">
                    {game.developers.length
                      ? game.developers.map((d) => d.name).join(', ')
                      : 'Independent Studio'}
                  </div>
                </div>

                <div>
                  <div className="mb-1 flex items-center gap-1.5 text-xs uppercase tracking-wider text-slate-500">
                    <Sparkles className="h-3.5 w-3.5 text-sky-400" />
                    Publisher
                  </div>
                  <div className="font-medium text-white">
                    {game.publishers.length
                      ? game.publishers.map((p) => p.name).join(', ')
                      : 'Self-Published'}
                  </div>
                </div>

                <div>
                  <div className="mb-1 flex items-center gap-1.5 text-xs uppercase tracking-wider text-slate-500">
                    <Calendar className="h-3.5 w-3.5 text-emerald-400" />
                    Release Date
                  </div>
                  <div className="font-medium text-white">{formatReleaseDate(game.released)}</div>
                </div>

                <div>
                  <div className="mb-1 flex items-center gap-1.5 text-xs uppercase tracking-wider text-slate-500">
                    <HardDrive className="h-3.5 w-3.5 text-amber-400" />
                    Community Tracking
                  </div>
                  <div className="font-medium text-white">
                    {game.added.toLocaleString()} players added
                  </div>
                </div>
              </div>
            </div>

            <div className="gv-glass rounded-2xl border border-violet-500/25 p-6">
              <h3 className="mb-2 font-display text-lg font-bold text-white">
                Played {game.name}?
              </h3>
              <p className="mb-4 text-xs leading-relaxed text-slate-400">
                Share your verdict, score, and tips with the GameVerse community.
              </p>
              <Button
                type="primary"
                block
                size="large"
                icon={<MessageSquarePlus className="h-4 w-4" />}
                onClick={handleOpenReviewModal}
              >
                Write a Review
              </Button>
            </div>
          </aside>
        </div>

        {/* USER REVIEWS SECTION */}
        <section>
          <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-display text-2xl font-bold text-white">
                Player Reviews ({gameReviews.length})
              </h2>
              <p className="text-sm text-slate-400">
                Verified thoughts from GameVerse players.
              </p>
            </div>
            <Button
              type="primary"
              icon={<MessageSquarePlus className="h-4 w-4" />}
              onClick={handleOpenReviewModal}
            >
              Add Review
            </Button>
          </div>

          {gameReviews.length > 0 ? (
            <div className="space-y-4">
              {gameReviews.map((rev) => (
                <ReviewCard key={rev.id} review={rev} showGameBanner={false} />
              ))}
            </div>
          ) : (
            <div className="gv-glass rounded-2xl p-8 text-center">
              <p className="mb-3 text-sm text-slate-400">
                No reviews for {game.name} yet. Be the first to review it!
              </p>
              <Button type="primary" onClick={handleOpenReviewModal}>
                Write the First Review
              </Button>
            </div>
          )}
        </section>

        {/* SIMILAR GAMES */}
        {similarGames && similarGames.length > 0 && (
          <section>
            <h2 className="mb-6 font-display text-2xl font-bold text-white">Similar Games</h2>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {similarGames.map((sim) => (
                <GameCard key={sim.id} game={sim} />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Screenshot Lightbox */}
      <Modal
        open={Boolean(lightboxImage)}
        onCancel={() => setLightboxImage(null)}
        footer={null}
        width={920}
        centered
      >
        {lightboxImage && (
          <img
            src={lightboxImage}
            alt={game.name}
            className="mt-4 w-full rounded-xl object-contain"
          />
        )}
      </Modal>

      {/* Write Review Modal */}
      <Modal
        open={reviewModalOpen}
        onCancel={() => setReviewModalOpen(false)}
        onOk={handleSubmitReview}
        okText="Publish Review"
        title={<span className="font-display text-lg font-bold text-white">Review {game.name}</span>}
      >
        <div className="space-y-4 pt-2">
          <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 p-3">
            <span className="text-sm font-medium text-slate-200">Your Score</span>
            <div className="flex items-center gap-3">
              <Rate allowHalf value={reviewStars} onChange={setReviewStars} />
              <span className="font-mono text-sm font-bold text-violet-300">
                {Math.round(reviewStars * 2)}/10
              </span>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-400">Headline</label>
            <Input
              value={reviewTitle}
              onChange={(e) => setReviewTitle(e.target.value)}
              placeholder="Summarize your verdict..."
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-400">Your Review</label>
            <Input.TextArea
              rows={4}
              value={reviewContent}
              onChange={(e) => setReviewContent(e.target.value)}
              placeholder="What stood out about gameplay, story, visuals, or performance?"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-400">
                Pros (comma separated)
              </label>
              <Input
                value={reviewPros}
                onChange={(e) => setReviewPros(e.target.value)}
                placeholder="Combat, Soundtrack"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-400">
                Cons (comma separated)
              </label>
              <Input
                value={reviewCons}
                onChange={(e) => setReviewCons(e.target.value)}
                placeholder="Long tutorial"
              />
            </div>
          </div>

          <div className="flex items-center justify-between gap-4">
            <div className="flex-1">
              <label className="mb-1 block text-xs font-semibold text-slate-400">
                Hours Played
              </label>
              <Input
                type="number"
                min={0}
                value={reviewPlaytime}
                onChange={(e) => setReviewPlaytime(e.target.value)}
              />
            </div>
            <div className="flex items-center gap-2 pt-5">
              <Switch checked={reviewRecommended} onChange={setReviewRecommended} />
              <span className="text-xs font-medium text-slate-300">Recommended</span>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
};
