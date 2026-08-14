import { Outlet } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';

export default function MainLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-cinema-950 text-cinema-100">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <Navbar />

      <main id="main-content" className="flex-1 pb-14 pt-6 sm:pb-16 sm:pt-8" tabIndex={-1}>
        <Outlet />
      </main>

      <footer className="mt-auto border-t border-white/[0.06] py-8 sm:py-10">
        <div className="page-container flex flex-col gap-3 text-center sm:flex-row sm:items-center sm:justify-between sm:text-left">
          <div>
            <p className="font-display text-sm font-semibold text-cinema-200">
              CineGraph
            </p>
            <p className="mt-1 text-xs leading-relaxed text-cinema-400 sm:text-sm">
              Movie relationships powered by CognoDB
            </p>
          </div>
          <p className="text-xs text-cinema-400">
            Graph traversals · multi-hop recommendations · openCypher
          </p>
        </div>
      </footer>
    </div>
  );
}
