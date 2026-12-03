import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

// Layouts & Guards
import CustomerLayout from '../layouts/CustomerLayout';
import SellerLayout from '../layouts/SellerLayout';
import ProtectedRoute from '../components/ProtectedRoute';

// Customer Pages
import HomePage from '../pages/customer/HomePage';
import MenuCatalogPage from '../pages/customer/MenuCatalogPage';
import MenuDetailPage from '../pages/customer/MenuDetailPage';
import CartPage from '../pages/customer/CartPage';
import CheckoutPage from '../pages/customer/CheckoutPage';
import OrderHistoryPage from '../pages/customer/OrderHistoryPage';
import ProfilePage from '../pages/customer/ProfilePage';
import NotificationPage from '../pages/customer/NotificationPage';

// Auth Pages
import LoginPage from '../pages/auth/LoginPage';
import RegisterPage from '../pages/auth/RegisterPage';

// Seller Pages
import SellerDashboardPage from '../pages/seller/SellerDashboardPage';
import MenuManagementPage from '../pages/seller/MenuManagementPage';
import CategoryManagementPage from '../pages/seller/CategoryManagementPage';
import AddMenuPage from '../pages/seller/AddMenuPage';
import EditMenuPage from '../pages/seller/EditMenuPage';
import OrderManagementPage from '../pages/seller/OrderManagementPage';
import OrderDetailPage from '../pages/seller/OrderDetailPage';

const AppRoutes = () => {
  return (
    <Routes>
      {/* Customer Website Routes */}
      <Route element={<CustomerLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/menu" element={<MenuCatalogPage />} />
        <Route path="/menu/:id" element={<MenuDetailPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route
          path="/checkout"
          element={
            <ProtectedRoute>
              <CheckoutPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/orders"
          element={
            <ProtectedRoute>
              <OrderHistoryPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/customer/profile"
          element={
            <ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/customer/notifications"
          element={
            <ProtectedRoute allowedRoles={['pelanggan', 'customer']}>
              <NotificationPage />
            </ProtectedRoute>
          }
        />
        <Route path="/register" element={<RegisterPage />} />
      </Route>

      {/* Auth Standalone Routes (Tanpa Navbar & Footer) */}
      <Route path="/login" element={<LoginPage />} />

      {/* Seller Dashboard Routes — Hanya untuk role 'penjual' */}
      <Route
        path="/seller"
        element={
          <ProtectedRoute allowedRoles={['penjual', 'seller']}>
            <SellerLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/seller/dashboard" replace />} />
        <Route path="dashboard" element={<SellerDashboardPage />} />
        <Route path="menu" element={<MenuManagementPage />} />
        <Route path="categories" element={<CategoryManagementPage />} />
        <Route path="menu/add" element={<AddMenuPage />} />
        <Route path="menu/:id/edit" element={<EditMenuPage />} />
        <Route path="orders" element={<OrderManagementPage />} />
        <Route path="orders/:id" element={<OrderDetailPage />} />
        <Route path="profile" element={<ProfilePage />} />
      </Route>

      {/* Catch-all redirect */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default AppRoutes;
