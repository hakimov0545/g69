export function formatReleaseDate(dateStr: string): string {
  if (!dateStr || dateStr === 'TBA') return 'TBA';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatRelativeDate(dateStr: string): string {
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return 'Recently';
  const diffDays = Math.floor((Date.now() - date.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays <= 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 30) return `${diffDays}d ago`;
  return formatReleaseDate(dateStr);
}

export function getMetacriticColor(score: number | null): string {
  if (!score) return 'text-slate-300 border-slate-500/60 bg-black/75';
  if (score >= 90) return 'text-emerald-300 border-emerald-400/60 bg-black/80';
  if (score >= 75) return 'text-sky-300 border-sky-400/60 bg-black/80';
  return 'text-amber-300 border-amber-400/60 bg-black/80';
}
