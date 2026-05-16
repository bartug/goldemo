import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';

// Layout
import Navbar from './components/layout/Navbar';
import UserSidebar from './components/layout/UserSidebar';
import AdminSidebar from './components/layout/AdminSidebar';

// Pages
import LoginPage from './pages/LoginPage';
import MarketplacePage from './pages/user/MarketplacePage';
import ProductDetailPage from './pages/user/ProductDetailPage';
import VisualSearchPage from './pages/user/VisualSearchPage';
import CartPage from './pages/user/CartPage';
import OrdersPage from './pages/user/OrdersPage';
import ProfilePage from './pages/user/ProfilePage';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminProducts from './pages/admin/AdminProducts';
import AdminUsers from './pages/admin/AdminUsers';
import AdminOrders from './pages/admin/AdminOrders';
import AdminSettings from './pages/admin/AdminSettings';

function ProtectedLayout({ children, role }) {
  const { currentUser } = useApp();
  const [menuOpen, setMenuOpen] = useState(false);

  if (!currentUser) return <Navigate to="/" replace />;
  if (role && currentUser.role !== role) {
    return <Navigate to={currentUser.role === 'admin' ? '/admin' : '/marketplace'} replace />;
  }

  const isAdmin = currentUser.role === 'admin';

  return (
    <div className="min-h-screen bg-dark-900">
      <Navbar
        onMenuToggle={() => setMenuOpen(o => !o)}
        menuOpen={menuOpen}
      />
      <div className="flex pt-16">
        {isAdmin ? (
          <AdminSidebar open={menuOpen} onClose={() => setMenuOpen(false)} />
        ) : (
          <UserSidebar open={menuOpen} onClose={() => setMenuOpen(false)} />
        )}
        <main className="flex-1 lg:ml-60 p-4 lg:p-6 min-h-[calc(100vh-64px)]">
          {children}
        </main>
      </div>
    </div>
  );
}

function AppRoutes() {
  const { currentUser } = useApp();

  return (
    <Routes>
      {/* Public */}
      <Route
        path="/"
        element={
          currentUser
            ? <Navigate to={currentUser.role === 'admin' ? '/admin' : '/marketplace'} replace />
            : <LoginPage />
        }
      />

      {/* User routes */}
      <Route path="/marketplace" element={
        <ProtectedLayout role="jeweler"><MarketplacePage /></ProtectedLayout>
      } />
      <Route path="/product/:id" element={
        <ProtectedLayout role="jeweler"><ProductDetailPage /></ProtectedLayout>
      } />
      <Route path="/visual-search" element={
        <ProtectedLayout role="jeweler"><VisualSearchPage /></ProtectedLayout>
      } />
      <Route path="/cart" element={
        <ProtectedLayout role="jeweler"><CartPage /></ProtectedLayout>
      } />
      <Route path="/orders" element={
        <ProtectedLayout role="jeweler"><OrdersPage /></ProtectedLayout>
      } />
      <Route path="/profile" element={
        <ProtectedLayout role="jeweler"><ProfilePage /></ProtectedLayout>
      } />

      {/* Admin routes */}
      <Route path="/admin" element={
        <ProtectedLayout role="admin"><AdminDashboard /></ProtectedLayout>
      } />
      <Route path="/admin/products" element={
        <ProtectedLayout role="admin"><AdminProducts /></ProtectedLayout>
      } />
      <Route path="/admin/users" element={
        <ProtectedLayout role="admin"><AdminUsers /></ProtectedLayout>
      } />
      <Route path="/admin/orders" element={
        <ProtectedLayout role="admin"><AdminOrders /></ProtectedLayout>
      } />
      <Route path="/admin/settings" element={
        <ProtectedLayout role="admin"><AdminSettings /></ProtectedLayout>
      } />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AppProvider>
  );
}
