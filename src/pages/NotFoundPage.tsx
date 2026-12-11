import React from 'react';
import { Link } from 'react-router-dom';
import { Gamepad2, Home } from 'lucide-react';

export const NotFoundPage: React.FC = () => (
  <div className="mx-auto flex min-h-[65vh] max-w-xl flex-col items-center justify-center px-4 text-center">
    <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-violet-500/35 bg-violet-500/15 text-violet-300">
      <Gamepad2 className="h-8 w-8" />
    </div>
    <h1 className="mb-2 font-display text-4xl font-bold text-white">404 — Level Not Found</h1>
    <p className="mb-6 text-sm text-slate-400">
      This sector of GameVerse hasn’t been discovered yet. Let’s warp back to base.
    </p>
    <Link
      to="/"
      className="gv-btn-primary inline-flex items-center gap-2 rounded-xl px-6 py-2.5 text-sm font-semibold text-white"
    >
      <Home className="h-4 w-4" />
      <span>Return Home</span>
    </Link>
  </div>
);
