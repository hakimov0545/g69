import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ThumbsUp,
  MessageCircle,
  Send,
  Trash2,
  Award,
  Clock,
  CheckCircle2,
  XCircle,
  Plus,
  Minus,
} from 'lucide-react';
import { Avatar, Button, Tag, Popconfirm, App as AntdApp } from 'antd';
import { Review } from '../../types';
import { useAuthStore } from '../../store/useAuthStore';
import { useCommunityStore } from '../../store/useCommunityStore';
import { formatRelativeDate } from '../../utils/formatters';
import { SafeImage } from '../common/SafeImage';

interface ReviewCardProps {
  review: Review;
  showGameBanner?: boolean;
}

export const ReviewCard: React.FC<ReviewCardProps> = ({ review, showGameBanner = true }) => {
  const { message } = AntdApp.useApp();
  const currentUser = useAuthStore((s) => s.currentUser);
  const { toggleLike, addComment, deleteReview } = useCommunityStore();

  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');

  const isLiked = currentUser ? review.likedBy.includes(currentUser.id) : false;
  const isAuthor = currentUser?.id === review.authorId;

  const handleLike = () => {
    if (!currentUser) {
      message.warning('Please sign in to like reviews.');
      return;
    }
    toggleLike(review.id, currentUser.id);
  };

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      message.warning('Please sign in to post a comment.');
      return;
    }
    if (!commentText.trim()) return;
    addComment(review.id, commentText, currentUser);
    setCommentText('');
    setShowComments(true);
    message.success('Comment posted!');
  };

  return (
    <article className="gv-glass rounded-2xl p-5 transition-colors hover:border-violet-500/30">
      {/* Optional Game Header */}
      {showGameBanner && (
        <Link
          to={`/games/${review.gameSlug}`}
          className="mb-4 flex items-center gap-3 rounded-xl border border-white/10 bg-black/30 p-2.5 transition-colors hover:border-violet-400/40"
        >
          <SafeImage
            src={review.gameImage}
            alt={review.gameName}
            className="h-12 w-20 shrink-0 rounded-lg"
          />
          <div className="min-w-0 flex-1">
            <div className="truncate font-display text-sm font-bold text-white">
              {review.gameName}
            </div>
            <div className="text-xs text-violet-300">View Game Details →</div>
          </div>
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-violet-500/40 bg-violet-500/20 font-mono text-sm font-bold text-white">
            {review.rating}/10
          </div>
        </Link>
      )}

      {/* Author Row */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Avatar src={review.authorAvatar} size={42} className="border border-violet-400/50" />
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-display text-sm font-bold text-white">
                {review.authorName}
              </span>
              <span className="text-xs text-slate-400">@{review.authorUsername}</span>
              <Tag color="purple" className="m-0 inline-flex items-center gap-1 text-[10px]">
                <Award className="h-3 w-3" />
                {review.authorRank}
              </Tag>
            </div>
            <div className="mt-0.5 flex flex-wrap items-center gap-3 text-xs text-slate-400">
              <span>{review.authorReviewsCount} reviews</span>
              <span>•</span>
              <span>{formatRelativeDate(review.createdAt)}</span>
              {review.playtimeHours ? (
                <>
                  <span>•</span>
                  <span className="inline-flex items-center gap-1 text-sky-300">
                    <Clock className="h-3 w-3" /> {review.playtimeHours}h played
                  </span>
                </>
              ) : null}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {!showGameBanner && (
            <span className="rounded-xl border border-violet-500/40 bg-violet-500/20 px-3 py-1 font-mono text-sm font-bold text-white">
              {review.rating}/10
            </span>
          )}
          <span
            className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1 text-xs font-semibold ${
              review.recommended
                ? 'border-emerald-500/35 bg-emerald-500/15 text-emerald-300'
                : 'border-rose-500/35 bg-rose-500/15 text-rose-300'
            }`}
          >
            {review.recommended ? (
              <>
                <CheckCircle2 className="h-3.5 w-3.5" /> Recommended
              </>
            ) : (
              <>
                <XCircle className="h-3.5 w-3.5" /> Mixed / Skip
              </>
            )}
          </span>
          {isAuthor && (
            <Popconfirm
              title="Delete this review?"
              onConfirm={() => {
                deleteReview(review.id);
                message.success('Review deleted.');
              }}
              okText="Delete"
              cancelText="Cancel"
            >
              <Button size="small" danger type="text" icon={<Trash2 className="h-4 w-4" />} />
            </Popconfirm>
          )}
        </div>
      </div>

      {/* Body */}
      <h3 className="mb-2 font-display text-lg font-bold text-white">{review.title}</h3>
      <p className="mb-4 text-sm leading-relaxed text-slate-300">{review.content}</p>

      {/* Pros / Cons */}
      {(review.pros.length > 0 || review.cons.length > 0) && (
        <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {review.pros.length > 0 && (
            <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3">
              <div className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-300">
                Highlights
              </div>
              <ul className="m-0 list-none space-y-1 p-0 text-xs text-slate-300">
                {review.pros.map((pro, i) => (
                  <li key={i} className="flex items-start gap-1.5">
                    <Plus className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                    <span>{pro}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {review.cons.length > 0 && (
            <div className="rounded-xl border border-rose-500/20 bg-rose-500/5 p-3">
              <div className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-rose-300">
                Drawbacks
              </div>
              <ul className="m-0 list-none space-y-1 p-0 text-xs text-slate-300">
                {review.cons.map((con, i) => (
                  <li key={i} className="flex items-start gap-1.5">
                    <Minus className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-400" />
                    <span>{con}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Footer interactions */}
      <div className="flex items-center justify-between border-t border-white/10 pt-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleLike}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-all ${
              isLiked
                ? 'border-violet-500/60 bg-violet-500/20 text-violet-200'
                : 'border-white/10 bg-white/5 text-slate-300 hover:border-violet-400/40 hover:text-white'
            }`}
          >
            <ThumbsUp className={`h-3.5 w-3.5 ${isLiked ? 'fill-current' : ''}`} />
            <span>Helpful ({review.likes})</span>
          </button>

          <button
            type="button"
            onClick={() => setShowComments((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-300 transition-colors hover:border-sky-400/40 hover:text-white"
          >
            <MessageCircle className="h-3.5 w-3.5 text-sky-400" />
            <span>Comments ({review.comments.length})</span>
          </button>
        </div>
      </div>

      {/* Comments Section */}
      {showComments && (
        <div className="mt-4 space-y-3 border-t border-white/10 pt-4">
          {review.comments.length > 0 ? (
            <div className="space-y-2.5">
              {review.comments.map((comment) => (
                <div
                  key={comment.id}
                  className="flex gap-2.5 rounded-xl border border-white/5 bg-black/30 p-3"
                >
                  <Avatar src={comment.authorAvatar} size={28} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-semibold text-white">{comment.authorName}</span>
                      <span className="text-slate-500">
                        {formatRelativeDate(comment.createdAt)}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-300">{comment.content}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-500">No comments yet. Start the discussion!</p>
          )}

          <form onSubmit={handleCommentSubmit} className="flex gap-2">
            <input
              type="text"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder={
                currentUser ? 'Add a comment to this review...' : 'Sign in to comment...'
              }
              className="h-9 flex-1 rounded-xl border border-white/10 bg-[#0b0e18] px-3 text-xs text-white placeholder-slate-500 outline-none focus:border-violet-500"
            />
            <Button
              type="primary"
              htmlType="submit"
              size="middle"
              icon={<Send className="h-3.5 w-3.5" />}
            >
              Post
            </Button>
          </form>
        </div>
      )}
    </article>
  );
};
