export default function EmptyState({
  title = 'Nothing here yet',
  description = 'Try a different search or browse popular movies.',
  action = null,
}) {
  return (
    <div
      className="card-surface px-5 py-12 text-center sm:px-8 sm:py-14"
      role="status"
    >
      <div
        className="mx-auto mb-4 flex h-11 w-11 items-center justify-center rounded-full border border-gold/20 bg-gold-soft text-gold"
        aria-hidden
      >
        <svg
          className="h-5 w-5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
        >
          <circle cx="12" cy="12" r="8" />
          <path d="M12 8v4M12 16h.01" />
        </svg>
      </div>
      <h2 className="font-display text-lg font-semibold text-cinema-100">
        {title}
      </h2>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-cinema-400">
        {description}
      </p>
      {action ? (
        <div className="mt-6 flex flex-wrap justify-center gap-2">{action}</div>
      ) : null}
    </div>
  );
}
