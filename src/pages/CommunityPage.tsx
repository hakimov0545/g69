import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Input, Select, Button, Modal, Rate, Switch, Avatar, Tag, App as AntdApp } from 'antd';
import {
  MessageSquareText,
  PenSquare,
  Search,
  Trophy,
  Flame,
  ThumbsUp,
  Award,
} from 'lucide-react';
import { useCommunityStore } from '../store/useCommunityStore';
import { useAuthStore } from '../store/useAuthStore';
import { MOCK_GAMES } from '../data/mockGames';
import { ReviewCard } from '../components/community/ReviewCard';
import { EmptyState } from '../components/common/StateFeedback';

type ReviewSort = 'popular' | 'recent' | 'rating';

export const CommunityPage: React.FC = () => {
  const { message } = AntdApp.useApp();
  const navigate = useNavigate();
  const currentUser = useAuthStore((s) => s.currentUser);
  const { reviews, addReview } = useCommunityStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<ReviewSort>('popular');
  const [filterGameId, setFilterGameId] = useState<number | 'all'>('all');

  // Review composer modal
  const [composerOpen, setComposerOpen] = useState(false);
  const [selectedGameId, setSelectedGameId] = useState<number>(MOCK_GAMES[0].id);
  const [stars, setStars] = useState(4.5);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [pros, setPros] = useState('');
  const [cons, setCons] = useState('');
  const [playtime, setPlaytime] = useState('30');
  const [recommended, setRecommended] = useState(true);

  const filteredReviews = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...reviews]
      .filter((r) => {
        if (filterGameId !== 'all' && r.gameId !== filterGameId) return false;
        if (!q) return true;
        return (
          r.title.toLowerCase().includes(q) ||
          r.content.toLowerCase().includes(q) ||
          r.gameName.toLowerCase().includes(q) ||
          r.authorName.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (sortBy === 'popular') return b.likes - a.likes;
        if (sortBy === 'rating') return b.rating - a.rating;
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
  }, [reviews, searchQuery, sortBy, filterGameId]);

  const topContributors = useMemo(() => {
    const map = new Map<
      string,
      { name: string; username: string; avatar: string; rank: string; likes: number; count: number }
    >();

    for (const rev of reviews) {
      const prev = map.get(rev.authorId);
      if (prev) {
        prev.likes += rev.likes;
        prev.count += 1;
      } else {
        map.set(rev.authorId, {
          name: rev.authorName,
          username: rev.authorUsername,
          avatar: rev.authorAvatar,
          rank: rev.authorRank,
          likes: rev.likes,
          count: 1,
        });
      }
    }

    return Array.from(map.values())
      .sort((a, b) => b.likes - a.likes)
      .slice(0, 5);
  }, [reviews]);

  const handleOpenComposer = () => {
    if (!currentUser) {
      message.info('Sign in to publish a review.');
      navigate('/auth');
      return;
    }
    setComposerOpen(true);
  };

  const handlePublish = () => {
    if (!currentUser) return;
    const game = MOCK_GAMES.find((g) => g.id === selectedGameId) || MOCK_GAMES[0];
    if (!title.trim() || !content.trim()) {
      message.warning('Please enter a review title and content.');
      return;
    }

    addReview(
      {
        gameId: game.id,
        gameSlug: game.slug,
        gameName: game.name,
        gameImage: game.background_image,
        rating: Math.round(stars * 2),
        title: title.trim(),
        content: content.trim(),
        pros: pros
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        cons: cons
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        playtimeHours: Number(playtime) || undefined,
        recommended,
      },
      currentUser
    );

    setComposerOpen(false);
    setTitle('');
    setContent('');
    setPros('');
    setCons('');
    message.success('Review published to GameVerse Community!');
  };

  const totalLikes = reviews.reduce((acc, r) => acc + r.likes, 0);
  const avgScore = reviews.length
    ? (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1)
    : '0.0';

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-violet-500/30 bg-violet-500/10 px-3 py-0.5 text-xs font-semibold text-violet-300">
            <MessageSquareText className="h-3.5 w-3.5" />
            <span>Player Voices</span>
          </div>
          <h1 className="font-display text-3xl font-bold text-white sm:text-4xl">
            Community & Reviews
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Read in-depth critiques, debate verdicts, and share your own ratings.
          </p>
        </div>

        <Button
          type="primary"
          size="large"
          icon={<PenSquare className="h-4 w-4" />}
          onClick={handleOpenComposer}
        >
          Write a Review
        </Button>
      </div>

      {/* Filters Bar */}
      <div className="gv-glass mb-8 grid grid-cols-1 gap-3 rounded-2xl p-4 sm:grid-cols-3">
        <Input
          size="large"
          allowClear
          prefix={<Search className="h-4 w-4 text-slate-400" />}
          placeholder="Search reviews, games, or authors..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />

        <Select
          size="large"
          value={filterGameId}
          onChange={(val) => setFilterGameId(val)}
          options={[
            { value: 'all', label: 'All Games' },
            ...MOCK_GAMES.map((g) => ({ value: g.id, label: g.name })),
          ]}
        />

        <Select
          size="large"
          value={sortBy}
          onChange={(val) => setSortBy(val)}
          options={[
            { value: 'popular', label: 'Sort: Most Helpful' },
            { value: 'recent', label: 'Sort: Most Recent' },
            { value: 'rating', label: 'Sort: Highest Score' },
          ]}
        />
      </div>

      {/* Layout */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Feed */}
        <div className="space-y-5 lg:col-span-8">
          {filteredReviews.length > 0 ? (
            filteredReviews.map((review) => (
              <ReviewCard key={review.id} review={review} showGameBanner />
            ))
          ) : (
            <EmptyState
              title="No matching reviews"
              description="Be the first to share your thoughts on this title or clear your search filter."
              actionLabel="Write a Review"
              onAction={handleOpenComposer}
            />
          )}
        </div>

        {/* Sidebar */}
        <aside className="space-y-6 lg:col-span-4">
          {/* Community Pulse */}
          <div className="gv-glass rounded-2xl p-5">
            <h3 className="mb-4 flex items-center gap-2 font-display text-lg font-bold text-white">
              <Flame className="h-5 w-5 text-rose-400" />
              <span>Community Pulse</span>
            </h3>
            <div className="grid grid-cols-3 gap-2.5 text-center">
              <div className="rounded-xl border border-white/10 bg-black/30 p-3">
                <div className="font-mono text-xl font-bold text-white">{reviews.length}</div>
                <div className="text-[11px] text-slate-400">Reviews</div>
              </div>
              <div className="rounded-xl border border-white/10 bg-black/30 p-3">
                <div className="font-mono text-xl font-bold text-violet-300">{avgScore}</div>
                <div className="text-[11px] text-slate-400">Avg / 10</div>
              </div>
              <div className="rounded-xl border border-white/10 bg-black/30 p-3">
                <div className="font-mono text-xl font-bold text-sky-300">{totalLikes}</div>
                <div className="text-[11px] text-slate-400">Upvotes</div>
              </div>
            </div>
          </div>

          {/* Top Critics */}
          <div className="gv-glass rounded-2xl p-5">
            <h3 className="mb-4 flex items-center gap-2 font-display text-lg font-bold text-white">
              <Trophy className="h-5 w-5 text-amber-400" />
              <span>Top Reviewers</span>
            </h3>
            <div className="space-y-3">
              {topContributors.map((author, idx) => (
                <div
                  key={author.username}
                  className="flex items-center justify-between gap-3 rounded-xl border border-white/5 bg-black/30 p-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="font-mono text-xs font-bold text-slate-500">
                      #{idx + 1}
                    </span>
                    <Avatar src={author.avatar} size={36} />
                    <div className="min-w-0">
                      <div className="truncate text-sm font-semibold text-white">
                        {author.name}
                      </div>
                      <div className="flex items-center gap-1 text-[11px] text-violet-300">
                        <Award className="h-3 w-3" />
                        <span className="truncate">{author.rank}</span>
                      </div>
                    </div>
                  </div>
                  <Tag color="blue" className="m-0 inline-flex items-center gap-1">
                    <ThumbsUp className="h-3 w-3" /> {author.likes}
                  </Tag>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>

      {/* Write Review Modal */}
      <Modal
        open={composerOpen}
        onCancel={() => setComposerOpen(false)}
        onOk={handlePublish}
        okText="Publish Review"
        title={<span className="font-display text-lg font-bold text-white">Publish Game Review</span>}
      >
        <div className="space-y-4 pt-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-400">Select Game</label>
            <Select
              className="w-full"
              showSearch
              optionFilterProp="label"
              value={selectedGameId}
              onChange={(val) => setSelectedGameId(val)}
              options={MOCK_GAMES.map((g) => ({ value: g.id, label: g.name }))}
            />
          </div>

          <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 p-3">
            <span className="text-sm font-medium text-slate-200">Score</span>
            <div className="flex items-center gap-3">
              <Rate allowHalf value={stars} onChange={setStars} />
              <span className="font-mono text-sm font-bold text-violet-300">
                {Math.round(stars * 2)}/10
              </span>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-400">Headline</label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Give your review a punchy headline..."
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-400">Review</label>
            <Input.TextArea
              rows={4}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Share your honest critique..."
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-400">
                Pros (comma separated)
              </label>
              <Input
                value={pros}
                onChange={(e) => setPros(e.target.value)}
                placeholder="Fluid combat, Lore"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-400">
                Cons (comma separated)
              </label>
              <Input
                value={cons}
                onChange={(e) => setCons(e.target.value)}
                placeholder="Steep learning curve"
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
                value={playtime}
                onChange={(e) => setPlaytime(e.target.value)}
              />
            </div>
            <div className="flex items-center gap-2 pt-5">
              <Switch checked={recommended} onChange={setRecommended} />
              <span className="text-xs font-medium text-slate-300">Recommended</span>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
};
