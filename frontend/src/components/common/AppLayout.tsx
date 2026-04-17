import { Link, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export function AppLayout() {
  const { user, logout } = useAuth();

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div>
          <p className="eyebrow">Orders Platform</p>
          <h1 className="sidebar-title">Pilotage multi-fournisseurs</h1>
        </div>

        <nav className="nav-list">
          <Link to="/dashboard">Dashboard</Link>
          <Link to="/orders">Commandes</Link>
          {user?.role === 'ADMIN' && <Link to="/admin">Administration</Link>}
          {user?.role === 'SUPPLIER' && <Link to="/supplier/products">Catalogue</Link>}
          {user?.role === 'STORE' && <Link to="/store/catalog">Catalogue fournisseurs</Link>}
        </nav>

        <button className="ghost-button" onClick={logout}>
          Deconnexion
        </button>
      </aside>

      <main className="content">
        <header className="topbar">
          <div>
            <p className="eyebrow">Connecte en tant que</p>
            <h2>
              {user?.firstName} {user?.lastName}
            </h2>
          </div>
          <span className="role-badge">{user?.role}</span>
        </header>
        <Outlet />
      </main>
    </div>
  );
}
