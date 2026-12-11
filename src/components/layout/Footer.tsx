import React from 'react';
import { Link } from 'react-router-dom';
import { Gamepad2, Sparkles, Compass, MessageSquareText, User } from 'lucide-react';
import { GAME_CATEGORIES } from '../../data/categories';

export const Footer: React.FC = () => {
  return (
    <footer className="mt-20 border-t border-white/10 bg-[#05060a]/90">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-4">
          <div className="md:col-span-1">
            <Link to="/" className="mb-3 flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-blue-500">
                <Gamepad2 className="h-5 w-5 text-white" />
              </div>
              <span className="font-display text-xl font-bold text-white">
                Game<span className="text-violet-400">Verse</span>
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-slate-400">
              Your next-gen hub to discover critically acclaimed games, track your backlog, and
              share reviews with passionate players worldwide.
            </p>
          </div>

          <div>
            <h4 className="mb-3 font-display text-xs font-semibold uppercase tracking-wider text-slate-300">
              Explore
            </h4>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li>
                <Link to="/" className="inline-flex items-center gap-2 hover:text-violet-300">
                  <Sparkles className="h-3.5 w-3.5" /> Home Spotlight
                </Link>
              </li>
              <li>
                <Link to="/catalog" className="inline-flex items-center gap-2 hover:text-violet-300">
                  <Compass className="h-3.5 w-3.5" /> Games Catalog
                </Link>
              </li>
              <li>
                <Link to="/community" className="inline-flex items-center gap-2 hover:text-violet-300">
                  <MessageSquareText className="h-3.5 w-3.5" /> Community Reviews
                </Link>
              </li>
              <li>
                <Link to="/profile" className="inline-flex items-center gap-2 hover:text-violet-300">
                  <User className="h-3.5 w-3.5" /> My Game Library
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <h4 className="mb-3 font-display text-xs font-semibold uppercase tracking-wider text-slate-300">
              Top Genres
            </h4>
            <div className="flex flex-wrap gap-2">
              {GAME_CATEGORIES.map((cat) => (
                <Link
                  key={cat.slug}
                  to={`/categories/${cat.slug}`}
                  className="rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-violet-400/50 hover:bg-violet-500/15 hover:text-white"
                >
                  {cat.name}
                </Link>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-white/5 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>© {new Date().getFullYear()} GameVerse Platform. Built for gamers.</p>
          <p>
            Game metadata powered by{' '}
            <a
              href="https://rawg.io/"
              target="_blank"
              rel="noreferrer"
              className="text-violet-400 hover:underline"
            >
              RAWG Video Games Database
            </a>{' '}
            with curated fallback support.
          </p>
        </div>
      </div>
    </footer>
  );
};
