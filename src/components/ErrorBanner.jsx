import { getUserFacingError } from '../utils/userFacingError.js';

/**
 * User-facing error panel.
 * Pass either title+message, or an `error` object (ApiError / Error).
 */
export default function ErrorBanner({
  title,
  message,
  error,
  onRetry,
}) {
  const mapped = error ? getUserFacingError(error) : null;
  const displayTitle = title || mapped?.title || 'Something went wrong';
  const displayMessage =
    message || mapped?.message || 'Please try again.';
  const showRetry =
    typeof onRetry === 'function' &&
    (error ? mapped?.canRetry !== false : true);

  return (
    <div
      className="rounded-xl border border-rose/25 bg-rose-soft px-4 py-4 sm:px-5"
      role="alert"
    >
      <div className="flex gap-3">
        <span
          className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-rose/15 text-rose"
          aria-hidden
        >
          <svg
            className="h-4 w-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          >
            <circle cx="12" cy="12" r="9" />
            <path d="M12 8v5M12 16h.01" />
          </svg>
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-cinema-100">{displayTitle}</p>
          <p className="mt-1 text-sm leading-relaxed text-cinema-300">
            {displayMessage}
          </p>
          {mapped?.code ? (
            <p className="mt-2 font-mono text-[10px] uppercase tracking-wide text-cinema-400/80">
              {mapped.code}
              {mapped.status != null && mapped.status > 0
                ? ` · HTTP ${mapped.status}`
                : ''}
            </p>
          ) : null}
          {showRetry ? (
            <button
              type="button"
              onClick={onRetry}
              className="btn-ghost mt-3 min-h-10 px-3 py-2 text-xs"
            >
              Try again
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
