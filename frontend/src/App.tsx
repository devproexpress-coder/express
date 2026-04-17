import { Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from './components/common/AppLayout';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LoginPage } from './pages/auth/LoginPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { SupplierDashboardPage } from './pages/supplier/SupplierDashboardPage';
import { StoreDashboardPage } from './pages/store/StoreDashboardPage';
import { CatalogPage } from './pages/store/CatalogPage';
import { OrdersPage } from './pages/orders/OrdersPage';
import { ProductsPage } from './pages/supplier/ProductsPage';

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <AppLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<RoleDashboard />} />
          <Route
            path="admin"
            element={
              <ProtectedRoute role="ADMIN">
                <AdminDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="supplier/products"
            element={
              <ProtectedRoute role="SUPPLIER">
                <ProductsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="store/catalog"
            element={
              <ProtectedRoute role="STORE">
                <CatalogPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="orders"
            element={
              <ProtectedRoute>
                <OrdersPage />
              </ProtectedRoute>
            }
          />
        </Route>
      </Routes>
    </AuthProvider>
  );
}

function RoleDashboard() {
  return (
    <ProtectedRoute>
      <RoleSwitch />
    </ProtectedRoute>
  );
}

function RoleSwitch() {
  const { user } = useAuth();
  const role = user?.role;

  if (role === 'ADMIN') {
    return <AdminDashboardPage />;
  }

  if (role === 'SUPPLIER') {
    return <SupplierDashboardPage />;
  }

  return <StoreDashboardPage />;
}
