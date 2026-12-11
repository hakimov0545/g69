import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { INITIAL_REVIEWS } from '../data/mockReviews';
import { Review, ReviewComment, UserProfile } from '../types';

interface CommunityState {
  reviews: Review[];
  addReview: (
    payload: {
      gameId: number;
      gameSlug: string;
      gameName: string;
      gameImage: string;
      rating: number;
      title: string;
      content: string;
      pros: string[];
      cons: string[];
      playtimeHours?: number;
      recommended: boolean;
    },
    author: UserProfile
  ) => Review;
  deleteReview: (reviewId: string) => void;
  toggleLike: (reviewId: string, userId: string) => void;
  addComment: (reviewId: string, content: string, author: UserProfile) => void;
}

export const useCommunityStore = create<CommunityState>()(
  persist(
    (set, get) => ({
      reviews: INITIAL_REVIEWS,

      addReview: (payload, author) => {
        const authorExistingCount = get().reviews.filter((r) => r.authorId === author.id).length;
        const newReview: Review = {
          id: `rev-${Date.now()}`,
          gameId: payload.gameId,
          gameSlug: payload.gameSlug,
          gameName: payload.gameName,
          gameImage: payload.gameImage,
          authorId: author.id,
          authorName: author.displayName,
          authorUsername: author.username,
          authorAvatar: author.avatar,
          authorRank: author.gamerRank,
          authorReviewsCount: authorExistingCount + 1,
          rating: payload.rating,
          title: payload.title,
          content: payload.content,
          pros: payload.pros,
          cons: payload.cons,
          likes: 0,
          likedBy: [],
          comments: [],
          createdAt: new Date().toISOString(),
          playtimeHours: payload.playtimeHours,
          recommended: payload.recommended,
        };

        set({ reviews: [newReview, ...get().reviews] });
        return newReview;
      },

      deleteReview: (reviewId) => {
        set({ reviews: get().reviews.filter((r) => r.id !== reviewId) });
      },

      toggleLike: (reviewId, userId) => {
        set({
          reviews: get().reviews.map((review) => {
            if (review.id !== reviewId) return review;
            const hasLiked = review.likedBy.includes(userId);
            return {
              ...review,
              likes: hasLiked ? Math.max(0, review.likes - 1) : review.likes + 1,
              likedBy: hasLiked
                ? review.likedBy.filter((id) => id !== userId)
                : [...review.likedBy, userId],
            };
          }),
        });
      },

      addComment: (reviewId, content, author) => {
        const clean = content.trim();
        if (!clean) return;
        const newComment: ReviewComment = {
          id: `c-${Date.now()}`,
          authorId: author.id,
          authorName: author.displayName,
          authorAvatar: author.avatar,
          content: clean,
          createdAt: new Date().toISOString(),
        };

        set({
          reviews: get().reviews.map((review) =>
            review.id === reviewId
              ? { ...review, comments: [...review.comments, newComment] }
              : review
          ),
        });
      },
    }),
    {
      name: 'gameverse-community-storage',
    }
  )
);
