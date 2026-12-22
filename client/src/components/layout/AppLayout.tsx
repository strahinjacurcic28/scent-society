
import { Link, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <div>
      <header>
        <Link to="/">SCENT SOCIETY</Link>

        <nav>
          <Link to="/marketplace">Marketplace</Link>
          <Link to="/favorites">Favorites</Link>
          <Link to="/messages">Messages</Link>
          <Link to="/profile">Profile</Link>
        </nav>

        <div>
          <span>{user?.displayName}</span>
          <button onClick={handleLogout}>Logout</button>
        </div>
      </header>

      <main>
        <Outlet />
      </main>
    </div>
  );
}
