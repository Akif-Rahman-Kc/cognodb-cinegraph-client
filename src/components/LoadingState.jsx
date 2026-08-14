export default function LoadingState({
  label = 'Loading…',
  className = '',
  compact = false,
}) {
  return (
    <div
      className={[
        'flex flex-col items-center justify-center gap-3 text-cinema-400',
        compact ? 'py-8' : 'py-14 sm:py-16',
        className,
      ].join(' ')}
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <div
        className="h-8 w-8 rounded-full border-2 border-cinema-700 border-t-gold motion-safe:animate-spin"
        aria-hidden
      />
      <p className="text-sm font-medium text-cinema-300">{label}</p>
    </div>
  );
}
