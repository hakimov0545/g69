import React from 'react';
import { Monitor, Gamepad2, Tv } from 'lucide-react';
import { PlatformName } from '../../types';

interface PlatformBadgesProps {
  platforms: { id: number; name: PlatformName; slug: string }[];
  compact?: boolean;
}

export const PlatformBadges: React.FC<PlatformBadgesProps> = ({ platforms, compact = false }) => {
  const unique = Array.from(new Map(platforms.map((p) => [p.name, p])).values()).slice(0, 4);

  const renderIcon = (name: PlatformName) => {
    if (name === 'PC') return <Monitor className="h-3.5 w-3.5 text-sky-300" />;
    if (name.includes('PlayStation')) return <Gamepad2 className="h-3.5 w-3.5 text-blue-400" />;
    if (name.includes('Xbox')) return <Tv className="h-3.5 w-3.5 text-emerald-400" />;
    return <Gamepad2 className="h-3.5 w-3.5 text-rose-400" />;
  };

  if (compact) {
    return (
      <div className="flex items-center gap-1.5" title={unique.map((p) => p.name).join(', ')}>
        {unique.map((platform) => (
          <span
            key={platform.name}
            className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-white/10 bg-black/40"
            title={platform.name}
          >
            {renderIcon(platform.name)}
          </span>
        ))}
      </div>
    );
  }

  return (
    <div className="flex flex-wrap gap-2">
      {unique.map((platform) => (
        <span
          key={platform.name}
          className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-xs font-medium text-slate-200"
        >
          {renderIcon(platform.name)}
          <span>{platform.name}</span>
        </span>
      ))}
    </div>
  );
};
