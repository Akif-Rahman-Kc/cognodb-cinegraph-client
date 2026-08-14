import { Link } from 'react-router-dom';

export default function SectionHeader({
  eyebrow,
  title,
  description,
  actionTo,
  actionLabel,
  as: Heading = 'h2',
}) {
  return (
    <div className="mb-5 flex flex-col gap-3 sm:mb-6 sm:flex-row sm:items-end sm:justify-between sm:gap-6">
      <div className="max-w-2xl space-y-1.5 sm:space-y-2">
        {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
        <Heading className="section-title">{title}</Heading>
        {description ? (
          <p className="body-muted max-w-xl">{description}</p>
        ) : null}
      </div>
      {actionTo && actionLabel ? (
        <Link
          to={actionTo}
          className="btn-ghost shrink-0 self-start sm:self-auto"
        >
          {actionLabel}
        </Link>
      ) : null}
    </div>
  );
}
