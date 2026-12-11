import React from 'react';
import { AlertTriangle, Gamepad2, RotateCcw } from 'lucide-react';
import { Button } from 'antd';

interface EmptyStateProps {
  title?: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title = 'No games found',
  description = 'Try adjusting your search query or clearing active filters.',
  actionLabel,
  onAction,
}) => (
  <div className="gv-glass flex flex-col items-center justify-center rounded-3xl px-6 py-16 text-center">
    <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-violet-500/30 bg-violet-500/10 text-violet-300">
      <Gamepad2 className="h-7 w-7" />
    </div>
    <h3 className="mb-2 font-display text-xl font-bold text-white">{title}</h3>
    <p className="mb-6 max-w-md text-sm text-slate-400">{description}</p>
    {actionLabel && onAction && (
      <Button type="primary" onClick={onAction} icon={<RotateCcw className="h-4 w-4" />}>
        {actionLabel}
      </Button>
    )}
  </div>
);

interface ErrorStateProps {
  title?: string;
  description?: string;
  onRetry?: () => void;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  title = 'Something went wrong',
  description = 'We could not load the requested data. Please check your connection and try again.',
  onRetry,
}) => (
  <div className="gv-glass flex flex-col items-center justify-center rounded-3xl border border-rose-500/25 px-6 py-16 text-center">
    <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-rose-500/30 bg-rose-500/15 text-rose-400">
      <AlertTriangle className="h-7 w-7" />
    </div>
    <h3 className="mb-2 font-display text-xl font-bold text-white">{title}</h3>
    <p className="mb-6 max-w-md text-sm text-slate-400">{description}</p>
    {onRetry && (
      <Button type="primary" onClick={onRetry} icon={<RotateCcw className="h-4 w-4" />}>
        Retry
      </Button>
    )}
  </div>
);
