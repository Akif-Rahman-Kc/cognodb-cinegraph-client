import { Routes, Route } from 'react-router-dom';
import MainLayout from './layouts/MainLayout.jsx';
import HomePage from './pages/HomePage.jsx';
import MoviesPage from './pages/MoviesPage.jsx';
import MovieDetailsPage from './pages/MovieDetailsPage.jsx';
import ActorDetailsPage from './pages/ActorDetailsPage.jsx';
import DirectorDetailsPage from './pages/DirectorDetailsPage.jsx';
import SearchResultsPage from './pages/SearchResultsPage.jsx';
import GraphExplorerPage from './pages/GraphExplorerPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';

export default function App() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/movies" element={<MoviesPage />} />
        <Route path="/movies/:id" element={<MovieDetailsPage />} />
        <Route path="/actors/:id" element={<ActorDetailsPage />} />
        <Route path="/directors/:id" element={<DirectorDetailsPage />} />
        <Route path="/search" element={<SearchResultsPage />} />
        <Route path="/explore" element={<GraphExplorerPage />} />
        <Route path="/explore/:movieId" element={<GraphExplorerPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
