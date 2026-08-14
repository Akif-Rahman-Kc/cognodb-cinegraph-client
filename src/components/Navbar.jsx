import { Link, NavLink } from 'react-router-dom';
import SearchBar from './SearchBar.jsx';

const links = [
  { to: '/', label: 'Home', end: true },
  { to: '/movies', label: 'Movies' },
  { to: '/explore', label: 'Explore' },
  { to: '/search', label: 'Search' },
];

function navClass({ isActive }) {
  return ['nav-link', isActive ? 'nav-link-active' : ''].join(' ');
}

export default function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.06] bg-cinema-950/90 backdrop-blur-md">
      <div className="page-container">
        {/* Desktop / tablet top bar */}
        <div className="flex h-14 items-center gap-4 sm:h-16 sm:gap-6">
          <Link
            to="/"
            className="shrink-0 rounded-md font-display text-lg font-semibold tracking-tight text-cinema-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold/70 sm:text-xl"
            aria-label="CineGraph home"
          >
            Cine<span className="text-gold">Graph</span>
          </Link>

          <nav
            className="hidden items-center gap-0.5 md:flex"
            aria-label="Primary"
          >
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={navClass}
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          <div className="ml-auto hidden min-w-0 max-w-sm flex-1 lg:block">
            <SearchBar size="sm" compact idPrefix="nav" />
          </div>
        </div>

        {/* Mobile nav — horizontal scroll, no second search to reduce clutter */}
        <nav
          className="-mx-4 flex gap-1 overflow-x-auto border-t border-white/[0.04] px-4 py-2 md:hidden"
          aria-label="Primary mobile"
        >
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                [
                  'shrink-0 rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-gold-soft text-gold'
                    : 'text-cinema-300 hover:bg-white/[0.04] hover:text-cinema-100',
                ].join(' ')
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  );
}
