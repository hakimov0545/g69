import React from 'react';

interface GameCardSkeletonProps {
  count?: number;
}

export const GameCardSkeleton: React.FC<GameCardSkeletonProps> = ({ count = 6 }) => {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="overflow-hidden rounded-2xl border border-white/10 bg-[#121521]"
        >
          <div className="aspect-[16/10] w-full animate-pulse bg-[#1b2033]" />
          <div className="space-y-3 p-4">
            <div className="flex gap-2">
              <div className="h-5 w-14 animate-pulse rounded bg-[#1d2238]" />
              <div className="h-5 w-16 animate-pulse rounded bg-[#1d2238]" />
            </div>
            <div className="h-5 w-3/4 animate-pulse rounded bg-[#1f253c]" />
            <div className="h-4 w-full animate-pulse rounded bg-[#181d30]" />
            <div className="h-4 w-2/3 animate-pulse rounded bg-[#181d30]" />
          </div>
        </div>
      ))}
    </div>
  );
};
