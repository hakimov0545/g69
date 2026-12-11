import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Avatar, Tabs, Button, Modal, Input, Select, Tag, Progress, App as AntdApp } from 'antd';
import {
  User,
  Edit3,
  Heart,
  Bookmark,
  CheckCircle2,
  Library,
  MessageSquareText,
  MapPin,
  Calendar,
  Award,
  Upload,
  LogOut,
  LogIn,
  BarChart3,
} from 'lucide-react';
import { useAuthStore, PRESET_AVATARS } from '../store/useAuthStore';
import { useLibraryStore } from '../store/useLibraryStore';
import { useCommunityStore } from '../store/useCommunityStore';
import { MOCK_GAMES } from '../data/mockGames';
import { GAME_CATEGORIES } from '../data/categories';
import { GenreSlug } from '../types';
import { formatReleaseDate } from '../utils/formatters';
import { GameCard } from '../components/common/GameCard';
import { ReviewCard } from '../components/community/ReviewCard';
import { EmptyState } from '../components/common/StateFeedback';

export const ProfilePage: React.FC = () => {
  const { message } = AntdApp.useApp();
  const navigate = useNavigate();
  const { currentUser, logout, updateProfile, loginDemo } = useAuthStore();
  const { favorites, wishlist, played, library } = useLibraryStore();
  const reviews = useCommunityStore((s) => s.reviews);

  const [editModalOpen, setEditModalOpen] = useState(false);
  const [displayName, setDisplayName] = useState(currentUser?.displayName || '');
  const [username, setUsername] = useState(currentUser?.username || '');
  const [bio, setBio] = useState(currentUser?.bio || '');
  const [location, setLocation] = useState(currentUser?.location || '');
  const [avatar, setAvatar] = useState(currentUser?.avatar || '');
  const [favGenres, setFavGenres] = useState<GenreSlug[]>(currentUser?.favoriteGenres || []);

  const libraryGames = useMemo(
    () => MOCK_GAMES.filter((g) => library.includes(g.id)),
    [library]
  );
  const favoriteGames = useMemo(
    () => MOCK_GAMES.filter((g) => favorites.includes(g.id)),
    [favorites]
  );
  const wishlistGames = useMemo(
    () => MOCK_GAMES.filter((g) => wishlist.includes(g.id)),
    [wishlist]
  );
  const playedGames = useMemo(
    () => MOCK_GAMES.filter((g) => played.includes(g.id)),
    [played]
  );

  const userReviews = useMemo(
    () =>
      currentUser
        ? reviews.filter(
            (r) => r.authorId === currentUser.id || r.authorUsername === currentUser.username
          )
        : [],
    [reviews, currentUser]
  );

  const avgRating = userReviews.length
    ? (userReviews.reduce((acc, r) => acc + r.rating, 0) / userReviews.length).toFixed(1)
    : '—';

  const genreStats = useMemo(() => {
    const counts = new Map<string, number>();
    libraryGames.forEach((game) => {
      game.genres.forEach((g) => {
        counts.set(g.name, (counts.get(g.name) || 0) + 1);
      });
    });
    const total = Math.max(1, libraryGames.length);
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
      .map(([name, count]) => ({
        name,
        count,
        percent: Math.round((count / total) * 100),
      }));
  }, [libraryGames]);

  if (!currentUser) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <div className="gv-glass rounded-3xl p-10">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-violet-500/35 bg-violet-500/15 text-violet-300">
            <User className="h-8 w-8" />
          </div>
          <h1 className="mb-2 font-display text-3xl font-bold text-white">
            Sign in to View Your Profile
          </h1>
          <p className="mb-6 text-sm text-slate-400">
            Track your GameVerse library, wishlist, played milestones, and published reviews.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link
              to="/auth"
              className="gv-btn-primary inline-flex items-center gap-2 rounded-xl px-6 py-2.5 text-sm font-semibold text-white"
            >
              <LogIn className="h-4 w-4" />
              <span>Sign In / Register</span>
            </Link>
            <Button
              size="large"
              onClick={() => {
                loginDemo();
                message.success('Signed in as Nova Striker!');
              }}
            >
              Quick Demo Login
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const openEditModal = () => {
    setDisplayName(currentUser.displayName);
    setUsername(currentUser.username);
    setBio(currentUser.bio);
    setLocation(currentUser.location || '');
    setAvatar(currentUser.avatar);
    setFavGenres(currentUser.favoriteGenres || []);
    setEditModalOpen(true);
  };

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      message.warning('Please select an image smaller than 2 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setAvatar(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProfile = () => {
    if (!displayName.trim() || !username.trim()) {
      message.warning('Display name and username cannot be empty.');
      return;
    }
    updateProfile({
      displayName: displayName.trim(),
      username: username.trim().toLowerCase(),
      bio: bio.trim(),
      location: location.trim(),
      avatar,
      favoriteGenres: favGenres,
    });
    setEditModalOpen(false);
    message.success('Profile updated!');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Profile Hero Header */}
      <section className="gv-glass relative mb-8 overflow-hidden rounded-3xl p-6 sm:p-8">
        <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-violet-600/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-sky-500/15 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <Avatar
              src={currentUser.avatar}
              size={96}
              className="shrink-0 border-2 border-violet-400/70 shadow-neon-sm"
            />
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
                  {currentUser.displayName}
                </h1>
                <Tag color="purple" className="m-0 inline-flex items-center gap-1 font-semibold">
                  <Award className="h-3.5 w-3.5" />
                  {currentUser.gamerRank}
                </Tag>
              </div>
              <div className="mt-1 text-sm text-violet-300">@{currentUser.username}</div>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-300">
                {currentUser.bio}
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-slate-400">
                {currentUser.location && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-sky-400" />
                    {currentUser.location}
                  </span>
                )}
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5 text-violet-400" />
                  Joined {formatReleaseDate(currentUser.joinedAt)}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5 self-start md:self-center">
            <Button type="primary" icon={<Edit3 className="h-4 w-4" />} onClick={openEditModal}>
              Edit Profile
            </Button>
            <Button
              danger
              icon={<LogOut className="h-4 w-4" />}
              onClick={() => {
                logout();
                message.info('Signed out.');
                navigate('/');
              }}
            >
              Logout
            </Button>
          </div>
        </div>

        {/* Favorite genres */}
        {currentUser.favoriteGenres?.length > 0 && (
          <div className="relative mt-6 flex flex-wrap items-center gap-2 border-t border-white/10 pt-4">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Preferred Genres:
            </span>
            {currentUser.favoriteGenres.map((slug) => {
              const cat = GAME_CATEGORIES.find((c) => c.slug === slug);
              return (
                <Link
                  key={slug}
                  to={`/categories/${slug}`}
                  className="rounded-lg border border-violet-500/30 bg-violet-500/15 px-2.5 py-1 text-xs font-medium text-violet-200 hover:bg-violet-500/25"
                >
                  {cat?.name || slug}
                </Link>
              );
            })}
          </div>
        )}
      </section>

      {/* Gaming Statistics */}
      <section className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-6">
        <div className="gv-glass rounded-2xl p-4">
          <div className="mb-1 flex items-center gap-1.5 text-xs text-slate-400">
            <Library className="h-3.5 w-3.5 text-sky-400" />
            <span>My Library</span>
          </div>
          <div className="font-mono text-2xl font-bold text-white">{libraryGames.length}</div>
        </div>

        <div className="gv-glass rounded-2xl p-4">
          <div className="mb-1 flex items-center gap-1.5 text-xs text-slate-400">
            <Heart className="h-3.5 w-3.5 text-rose-400" />
            <span>Favorites</span>
          </div>
          <div className="font-mono text-2xl font-bold text-rose-300">{favoriteGames.length}</div>
        </div>

        <div className="gv-glass rounded-2xl p-4">
          <div className="mb-1 flex items-center gap-1.5 text-xs text-slate-400">
            <Bookmark className="h-3.5 w-3.5 text-violet-400" />
            <span>Wishlist</span>
          </div>
          <div className="font-mono text-2xl font-bold text-violet-300">{wishlistGames.length}</div>
        </div>

        <div className="gv-glass rounded-2xl p-4">
          <div className="mb-1 flex items-center gap-1.5 text-xs text-slate-400">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
            <span>Played</span>
          </div>
          <div className="font-mono text-2xl font-bold text-emerald-300">{playedGames.length}</div>
        </div>

        <div className="gv-glass rounded-2xl p-4">
          <div className="mb-1 flex items-center gap-1.5 text-xs text-slate-400">
            <MessageSquareText className="h-3.5 w-3.5 text-amber-400" />
            <span>Reviews</span>
          </div>
          <div className="font-mono text-2xl font-bold text-amber-300">{userReviews.length}</div>
        </div>

        <div className="gv-glass rounded-2xl p-4">
          <div className="mb-1 flex items-center gap-1.5 text-xs text-slate-400">
            <BarChart3 className="h-3.5 w-3.5 text-cyan-400" />
            <span>Avg Score</span>
          </div>
          <div className="font-mono text-2xl font-bold text-cyan-300">{avgRating}</div>
        </div>
      </section>

      {/* Genre Breakdown */}
      {genreStats.length > 0 && (
        <section className="gv-glass mb-8 rounded-2xl p-5">
          <h2 className="mb-4 flex items-center gap-2 font-display text-base font-bold text-white">
            <BarChart3 className="h-4 w-4 text-violet-400" />
            <span>Library Genre Breakdown</span>
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {genreStats.map((item) => (
              <div key={item.name} className="rounded-xl border border-white/5 bg-black/30 p-3">
                <div className="mb-1 flex justify-between text-xs font-semibold">
                  <span className="text-slate-200">{item.name}</span>
                  <span className="text-violet-300">{item.count} games</span>
                </div>
                <Progress
                  percent={item.percent}
                  showInfo={false}
                  strokeColor={{ from: '#8b5cf6', to: '#38bdf8' }}
                  trailColor="rgba(255,255,255,0.08)"
                  size="small"
                />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Collections Tabs */}
      <Tabs
        size="large"
        items={[
          {
            key: 'library',
            label: `My Game Library (${libraryGames.length})`,
            children: libraryGames.length ? (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {libraryGames.map((g) => (
                  <GameCard key={g.id} game={g} />
                ))}
              </div>
            ) : (
              <EmptyState
                title="Your library is empty"
                description="Explore the catalog to add games to your collection."
                actionLabel="Browse Catalog"
                onAction={() => navigate('/catalog')}
              />
            ),
          },
          {
            key: 'favorites',
            label: `Favorite Games (${favoriteGames.length})`,
            children: favoriteGames.length ? (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {favoriteGames.map((g) => (
                  <GameCard key={g.id} game={g} />
                ))}
              </div>
            ) : (
              <EmptyState
                title="No favorites yet"
                description="Tap the heart icon on any game to pin your all-time favorites."
              />
            ),
          },
          {
            key: 'wishlist',
            label: `Wishlist (${wishlistGames.length})`,
            children: wishlistGames.length ? (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {wishlistGames.map((g) => (
                  <GameCard key={g.id} game={g} />
                ))}
              </div>
            ) : (
              <EmptyState
                title="Wishlist is empty"
                description="Bookmark upcoming or intriguing titles you want to play next."
              />
            ),
          },
          {
            key: 'played',
            label: `Played Games (${playedGames.length})`,
            children: playedGames.length ? (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {playedGames.map((g) => (
                  <GameCard key={g.id} game={g} />
                ))}
              </div>
            ) : (
              <EmptyState
                title="No played games recorded"
                description="Mark titles as Played on their detail pages to track completions."
              />
            ),
          },
          {
            key: 'reviews',
            label: `Written Reviews (${userReviews.length})`,
            children: userReviews.length ? (
              <div className="space-y-4">
                {userReviews.map((rev) => (
                  <ReviewCard key={rev.id} review={rev} showGameBanner />
                ))}
              </div>
            ) : (
              <EmptyState
                title="No reviews written yet"
                description="Head to Community or any game page to publish your first critique."
                actionLabel="Go to Community"
                onAction={() => navigate('/community')}
              />
            ),
          },
        ]}
      />

      {/* Edit Profile Modal */}
      <Modal
        open={editModalOpen}
        onCancel={() => setEditModalOpen(false)}
        onOk={handleSaveProfile}
        okText="Save Changes"
        title={<span className="font-display text-lg font-bold text-white">Edit Profile</span>}
      >
        <div className="space-y-4 pt-2">
          {/* Avatar Upload & Presets */}
          <div className="flex flex-col items-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-4">
            <Avatar src={avatar} size={76} className="border-2 border-violet-400" />
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-violet-400/50 bg-violet-500/20 px-3.5 py-1.5 text-xs font-semibold text-violet-200 hover:bg-violet-500/30">
              <Upload className="h-3.5 w-3.5" />
              <span>Upload Custom Avatar</span>
              <input type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
            </label>
            <div className="flex flex-wrap justify-center gap-2">
              {PRESET_AVATARS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setAvatar(preset)}
                  className={`cursor-pointer rounded-full border-0 bg-transparent p-0.5 transition-transform ${
                    avatar === preset ? 'ring-2 ring-violet-400 scale-110' : 'opacity-70 hover:opacity-100'
                  }`}
                >
                  <Avatar src={preset} size={32} />
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-400">
                Display Name
              </label>
              <Input value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-400">Username</label>
              <Input
                prefix="@"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-400">Location</label>
            <Input
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="City or Server Region"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-400">Bio</label>
            <Input.TextArea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-400">
              Favorite Genres
            </label>
            <Select
              mode="multiple"
              className="w-full"
              value={favGenres}
              onChange={(vals) => setFavGenres(vals)}
              options={GAME_CATEGORIES.map((c) => ({ value: c.slug, label: c.name }))}
            />
          </div>
        </div>
      </Modal>
    </div>
  );
};
