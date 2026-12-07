import React, { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { PublicRoute } from './PublicRoute';
import { ProtectedRoute } from './ProtectedRoute';
import { RoleRoute } from './RoleRoute';

const ZaikaHomePage = lazy(() => import('../features/home/ZaikaHomePage'));
const LoginPage = lazy(() => import('../features/auth/pages/LoginPage'));
const SignupPage = lazy(() => import('../features/auth/pages/SignupPage'));
const MenuPage = lazy(() => import('../features/storefront/MenuPage'));
const ProductDetailPage = lazy(() => import('../features/storefront/ProductDetailPage'));
const CartPage = lazy(() => import('../features/customer/pages/CartPage'));
const CheckoutPage = lazy(() => import('../features/customer/pages/CheckoutPage'));
const CartAndCheckoutPage = lazy(() => import('../features/storefront/CartAndCheckoutPage'));
const OrdersPage = lazy(() => import('../features/customer/pages/OrdersPage'));
const OrdersHistoryPage = lazy(() => import('../features/storefront/OrdersHistoryPage'));
const SecuritySettingsPage = lazy(() => import('../features/auth/pages/SecuritySettingsPage'));
const OfflinePage = lazy(() => import('../features/offline/OfflinePage'));

const CustomerHomePage = lazy(() => import('../features/customer/pages/CustomerHomePage'));
const UserProfilePage = lazy(() => import('../features/customer/pages/UserProfilePage'));
const AdminLoginPage = lazy(() => import('../features/admin/pages/AdminLoginPage'));
const AdminDashboardPage = lazy(() => import('../features/admin/pages/AdminDashboardPage'));
const CookDashboardPage = lazy(() => import('../features/cook/pages/CookDashboardPage'));

const PageLoader = () => (
  <div className="flex min-h-screen items-center justify-center bg-[#0A0A0A]">
    <div className="h-10 w-10 animate-spin rounded-full border-2 border-[#F26B0F] border-t-transparent" />
  </div>
);

export const AppRoutes = () => {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        {/* Public Storefront & Offline Game */}
        <Route path="/" element={<LoginPage />} />
        <Route path="/menu" element={<Navigate to="/customerhome" replace />} />
        <Route path="/menu/:slug" element={<Navigate to="/customerhome" replace />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/store-cart" element={<CartAndCheckoutPage mode="cart" />} />
        <Route path="/offline" element={<OfflinePage />} />

        {/* Public Only Auth Routes */}
        <Route element={<PublicRoute />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
        </Route>

        <Route path="/admin/login" element={<AdminLoginPage />} />

        {/* Authenticated Routes */}
        <Route element={<ProtectedRoute />}>
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/store-checkout" element={<CartAndCheckoutPage mode="checkout" />} />
          <Route path="/orders" element={<OrdersPage />} />
          <Route path="/orders/:orderId" element={<OrdersPage />} />
          <Route path="/store-orders/:orderNumber" element={<OrdersHistoryPage />} />
          <Route path="/settings/security" element={<SecuritySettingsPage />} />
          <Route path="/profile" element={<UserProfilePage />} />

          <Route element={<RoleRoute requiredRole="CUSTOMER" />}>
            <Route path="/customerhome" element={<CustomerHomePage />} />
            <Route path="/user/home" element={<Navigate to="/menu" replace />} />
          </Route>

          <Route element={<RoleRoute requiredRole="ADMIN" />}>
            <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
          </Route>

          <Route element={<RoleRoute requiredRole="COOK" />}>
            <Route path="/cook/dashboard" element={<CookDashboardPage />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
};

export default AppRoutes;
