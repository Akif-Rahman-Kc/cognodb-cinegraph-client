/**
 * Lightweight skeleton primitives for loading placeholders.
 * Prefer these over spinners for content-heavy layouts.
 */

export function Skeleton({ className = '' }) {
  return <div className={`skeleton ${className}`} aria-hidden />;
}

export function MovieCardSkeleton() {
  return (
    <div className="card-surface overflow-hidden" aria-hidden>
      <Skeleton className="aspect-[2/3] w-full rounded-none" />
      <div className="space-y-2 p-3">
        <Skeleton className="h-4 w-[80%]" />
        <Skeleton className="h-3 w-[35%]" />
      </div>
    </div>
  );
}

export function MovieGridSkeleton({ count = 10 }) {
  return (
    <div
      className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-5"
      role="status"
      aria-label="Loading movies"
      aria-busy="true"
    >
      <span className="sr-only">Loading movies…</span>
      {Array.from({ length: count }).map((_, i) => (
        <MovieCardSkeleton key={i} />
      ))}
    </div>
  );
}

export function PersonCardSkeleton() {
  return (
    <div className="card-surface flex gap-3 p-3" aria-hidden>
      <Skeleton className="h-14 w-14 shrink-0 rounded-lg" />
      <div className="flex flex-1 flex-col justify-center gap-2">
        <Skeleton className="h-3.5 w-[65%]" />
        <Skeleton className="h-3 w-[45%]" />
      </div>
    </div>
  );
}

export function PersonGridSkeleton({ count = 6 }) {
  return (
    <div
      className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
      role="status"
      aria-label="Loading people"
      aria-busy="true"
    >
      <span className="sr-only">Loading…</span>
      {Array.from({ length: count }).map((_, i) => (
        <PersonCardSkeleton key={i} />
      ))}
    </div>
  );
}

export function DetailHeroSkeleton() {
  return (
    <div
      className="grid gap-8 sm:grid-cols-[160px_1fr]"
      role="status"
      aria-label="Loading details"
      aria-busy="true"
    >
      <span className="sr-only">Loading…</span>
      <Skeleton className="mx-auto h-48 w-32 rounded-xl sm:mx-0 sm:h-56 sm:w-40" />
      <div className="space-y-3">
        <Skeleton className="h-3 w-16" />
        <Skeleton className="h-8 w-[70%]" />
        <Skeleton className="h-4 w-[30%]" />
        <Skeleton className="h-16 w-full max-w-xl" />
        <div className="flex gap-2 pt-2">
          <Skeleton className="h-10 w-28 rounded-lg" />
          <Skeleton className="h-10 w-28 rounded-lg" />
        </div>
      </div>
    </div>
  );
}

export function SearchListSkeleton({ count = 6 }) {
  return (
    <div
      className="divide-y divide-white/[0.06] overflow-hidden rounded-xl border border-white/[0.06] bg-cinema-850/60"
      role="status"
      aria-label="Loading search results"
      aria-busy="true"
    >
      <span className="sr-only">Loading search results…</span>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="flex items-center gap-3 px-4 py-3.5" aria-hidden>
          <Skeleton className="h-5 w-14 rounded" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-3.5 w-[50%]" />
            <Skeleton className="h-3 w-[75%]" />
          </div>
        </div>
      ))}
    </div>
  );
}
