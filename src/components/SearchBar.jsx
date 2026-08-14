import { useEffect, useId, useState } from 'react';
import { useNavigate } from 'react-router-dom';

/**
 * Global search control.
 * - Navigates to /search?q=
 * - Accessible label, submit button, unique ids
 * - Responsive: stacks on very small screens when size is lg
 */
export default function SearchBar({
  initialQuery = '',
  placeholder = 'Search movies, actors, directors…',
  size = 'md',
  autoFocus = false,
  compact = false,
  idPrefix,
  className = '',
}) {
  const reactId = useId();
  const inputId = `${idPrefix || 'search'}-${reactId.replace(/:/g, '')}`;
  const [q, setQ] = useState(initialQuery);
  const navigate = useNavigate();

  // Keep input in sync when navigating between search queries
  useEffect(() => {
    setQ(initialQuery);
  }, [initialQuery]);

  function onSubmit(e) {
    e.preventDefault();
    const value = q.trim();
    if (!value) return;
    navigate(`/search?q=${encodeURIComponent(value)}`);
  }

  const isLarge = size === 'lg';
  const inputPad = isLarge
    ? 'py-3 text-base sm:pl-11'
    : compact
      ? 'py-2 text-sm sm:pl-9'
      : 'py-2.5 text-sm sm:pl-10';

  return (
    <form
      onSubmit={onSubmit}
      className={`w-full ${className}`}
      role="search"
      aria-label="Site search"
    >
      <div
        className={[
          'flex w-full gap-2',
          isLarge ? 'flex-col sm:flex-row' : 'flex-row items-stretch',
        ].join(' ')}
      >
        <div className="relative min-w-0 flex-1">
          <label className="sr-only" htmlFor={inputId}>
            Search movies, actors, and directors
          </label>
          <span
            className={[
              'pointer-events-none absolute left-3 top-1/2 hidden -translate-y-1/2 text-cinema-400 sm:block',
              isLarge ? 'left-3.5' : 'left-3',
            ].join(' ')}
            aria-hidden
          >
            <SearchIcon className={isLarge ? 'h-5 w-5' : 'h-4 w-4'} />
          </span>
          <input
            id={inputId}
            type="search"
            name="q"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={placeholder}
            autoFocus={autoFocus}
            autoComplete="off"
            enterKeyHint="search"
            className={`input-field ${inputPad}`}
          />
        </div>
        <button
          type="submit"
          className={[
            'btn-primary shrink-0',
            isLarge ? 'w-full sm:w-auto sm:px-6' : compact ? 'px-3.5' : 'px-4',
          ].join(' ')}
        >
          Search
        </button>
      </div>
    </form>
  );
}

function SearchIcon({ className = 'h-4 w-4' }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}
