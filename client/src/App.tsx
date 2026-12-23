
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import ProtectedRoute from './components/auth/ProtectedRoute';
import RegisterPage from './pages/auth/RegisterPage';
import LoginPage from './pages/auth/LoginPage';
import AppLayout from './components/layout/AppLayout';
import MarketplacePage from './pages/marketplace/MarketplacePage';
import FragranceDetailsPage from './pages/marketplace/FragranceDetailsPage';

function HomePage() {
  return <h1>Scent Society</h1>;
}

function NotFoundPage() {
  return <h1>404 — Page not found</h1>;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route path="/marketplace" element={<MarketplacePage />} />
            <Route path="/fragrance/:id" element={<FragranceDetailsPage />} />
            <Route path="/favorites" element={<h1>Favorites</h1>} />
            <Route path="/messages" element={<h1>Messages</h1>} />
            <Route path="/profile" element={<h1>Profile</h1>} />
          </Route>
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
