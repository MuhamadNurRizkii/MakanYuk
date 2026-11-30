import React, { useState } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/authContext';
import { ShoppingCart, MapPin, ChevronDown, UtensilsCrossed, Clock, User, LogOut, LayoutDashboard, Store } from 'lucide-react';

const CustomerLayout = () => {
  const location = useLocation();
  const { cartCount, showToast } = useApp();
  const { session, user: authUser, profile, logout: authLogout } = useAuth();
  const [profileOpen, setProfileOpen] = useState(false);

  const isActive = (path) => {
    if (path === '/' && location.pathname === '/') return true;
    if (path !== '/' && location.pathname.startsWith(path)) return true;
    return false;
  };

  const isLoggedIn = !!session?.user;
  const displayName = profile?.nama || authUser?.user_metadata?.nama || authUser?.email?.split('@')[0] || "Mahasiswa";
  const displayShortName = displayName.split(' ')[0];
  const isSeller = profile?.role === 'seller' || profile?.role === 'penjual' || authUser?.email?.includes('penjual') || authUser?.email?.includes('seller');
  const roleBadge = isSeller ? "Mitra Kantin" : (profile?.role || "Mahasiswa");
  const displayEmail = profile?.email || authUser?.email || "";

  const handleLogout = async () => {
    try {
      await authLogout();
      showToast("Anda telah keluar dari akun.", "info");
      setProfileOpen(false);
    } catch (err) {
      console.error("Logout error:", err);
      showToast("Gagal keluar akun.", "error");
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      {/* Sticky Top Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-surface-container-lowest/90 backdrop-blur-xl border-b border-surface-container shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
        <div className="h-20 max-w-[1200px] mx-auto px-4 md:px-6 flex items-center justify-between gap-4">
          {/* Logo & Main Nav */}
          <div className="flex items-center gap-6 lg:gap-8">
            <Link to="/" className="flex items-center gap-2.5 group">
              <img
                src="/assets/images/img_01.png"
                alt="KantinKita Logo"
                className="h-9 w-auto object-contain transition-transform group-hover:scale-105"
              />
              <span className="font-headline-sm text-xl lg:text-2xl text-primary font-bold tracking-tight">
                KantinKita
              </span>
            </Link>

            <nav className="hidden sm:flex items-center gap-1.5">
              <Link
                to="/"
                className={`px-4 py-2 font-label-lg text-sm rounded-xl transition-all duration-200 ${
                  isActive('/') && location.pathname === '/'
                    ? 'bg-primary-container text-on-primary font-semibold shadow-sm'
                    : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
                }`}
              >
                Beranda
              </Link>
              <Link
                to="/menu"
                className={`px-4 py-2 font-label-lg text-sm rounded-xl transition-all duration-200 ${
                  isActive('/menu')
                    ? 'bg-primary-container text-on-primary font-semibold shadow-sm'
                    : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
                }`}
              >
                Menu
              </Link>
              <Link
                to="/orders"
                className={`px-4 py-2 font-label-lg text-sm rounded-xl transition-all duration-200 ${
                  isActive('/orders')
                    ? 'bg-primary-container text-on-primary font-semibold shadow-sm'
                    : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
                }`}
              >
                Pesanan
              </Link>
            </nav>
          </div>

          {/* Right Info, Cart & User */}
          <div className="flex items-center gap-3 md:gap-4">
            {/* Campus canteen location info */}
            <div className="hidden xl:flex items-center gap-2 px-3.5 py-1.5 bg-surface-container-low rounded-full border border-surface-container">
              <MapPin className="w-4 h-4 text-secondary flex-shrink-0" />
              <span className="text-xs font-semibold text-on-surface">Kantin Gedung C, Lantai 1</span>
              <span className="text-xs text-on-surface-variant">(Buka 08.00 - 16.30)</span>
            </div>

            {/* Cart Icon */}
            <Link
              to="/cart"
              className="relative p-2.5 rounded-xl hover:bg-surface-container-high transition-colors text-on-surface-variant hover:text-on-surface flex items-center justify-center"
              title="Keranjang Belanja"
            >
              <ShoppingCart className="w-6 h-6" />
              {cartCount > 0 && (
                <span className="absolute top-1 right-1 flex items-center justify-center min-w-[20px] h-5 px-1 rounded-full bg-secondary-container text-on-secondary-container text-xs font-bold animate-pulse">
                  {cartCount}
                </span>
              )}
            </Link>

            {/* User Profile Dropdown */}
            {isLoggedIn ? (
              <div className="relative">
                <button
                  onClick={() => setProfileOpen(!profileOpen)}
                  className="flex items-center gap-2.5 pl-1.5 pr-2 py-1 rounded-xl hover:bg-surface-container transition-colors"
                >
                  <img
                    src="/assets/images/img_02.png"
                    alt={displayName}
                    className="w-8 h-8 rounded-full object-cover border border-outline-variant/30"
                  />
                  <div className="hidden md:flex flex-col text-left">
                    <span className="text-sm font-semibold text-on-surface leading-tight">
                      {displayShortName}
                    </span>
                    <span className="text-[11px] text-primary font-bold">
                      {roleBadge}
                    </span>
                  </div>
                  <ChevronDown className="w-4 h-4 text-on-surface-variant" />
                </button>

                {profileOpen && (
                  <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-surface-container-lowest shadow-xl border border-outline-variant/20 py-2 z-50 animate-fadeIn">
                    <div className="px-4 py-2 border-b border-surface-container">
                      <p className="text-sm font-semibold text-on-surface">{displayName}</p>
                      <p className="text-xs text-on-surface-variant truncate">{displayEmail}</p>
                    </div>

                    <Link
                      to="/orders"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-on-surface hover:bg-surface-container transition-colors"
                    >
                      <UtensilsCrossed className="w-4 h-4 text-secondary" />
                      <span>Riwayat Pesanan Saya</span>
                    </Link>

                    <Link
                      to="/seller/dashboard"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-primary font-medium hover:bg-primary-fixed/20 transition-colors"
                    >
                      <Store className="w-4 h-4 text-primary" />
                      <span>Masuk Portal Penjual</span>
                    </Link>

                    <div className="border-t border-surface-container my-1"></div>

                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-error hover:bg-error-container/20 transition-colors"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Keluar Akun</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-4 py-2 text-sm font-medium text-primary hover:bg-surface-container rounded-xl transition-colors"
                >
                  Masuk
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 text-sm font-semibold bg-primary-container text-on-primary rounded-xl hover:bg-primary transition-colors shadow-sm"
                >
                  Daftar
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Mobile Navigation bar */}
        <div className="sm:hidden flex items-center justify-around py-2 border-t border-surface-container bg-surface-container-lowest/95">
          <Link
            to="/"
            className={`flex flex-col items-center py-1 text-xs font-medium ${
              isActive('/') && location.pathname === '/' ? 'text-primary font-bold' : 'text-on-surface-variant'
            }`}
          >
            Beranda
          </Link>
          <Link
            to="/menu"
            className={`flex flex-col items-center py-1 text-xs font-medium ${
              isActive('/menu') ? 'text-primary font-bold' : 'text-on-surface-variant'
            }`}
          >
            Menu
          </Link>
          <Link
            to="/orders"
            className={`flex flex-col items-center py-1 text-xs font-medium ${
              isActive('/orders') ? 'text-primary font-bold' : 'text-on-surface-variant'
            }`}
          >
            Pesanan
          </Link>
          <Link
            to="/cart"
            className={`flex flex-col items-center py-1 text-xs font-medium ${
              isActive('/cart') ? 'text-primary font-bold' : 'text-on-surface-variant'
            }`}
          >
            Keranjang ({cartCount})
          </Link>
        </div>
      </header>

      {/* Main Content Body */}
      <main className="flex-1 pt-24 sm:pt-20">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="mt-auto bg-surface-container-low border-t border-surface-container py-12">
        <div className="max-w-[1200px] mx-auto px-4 md:px-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            {/* Col 1 */}
            <div className="md:col-span-2 flex flex-col gap-3">
              <div className="flex items-center gap-2.5">
                <img src="/assets/images/img_01.png" alt="KantinKita Logo" className="h-8 w-auto object-contain" />
                <span className="font-headline-sm text-xl text-primary font-bold">KantinKita</span>
              </div>
              <p className="text-sm text-on-surface-variant max-w-sm leading-relaxed">
                Platform pre-order makanan kantin kampus cerdas. Pesan makanan favoritmu lebih awal, ambil langsung di counter pickup tanpa antre panjang!
              </p>
              <div className="flex items-center gap-2 text-xs text-primary font-semibold mt-2">
                <Store className="w-4 h-4 text-secondary" />
                <span>Mendukung UMKM & Kantin Kampus Digital</span>
              </div>
            </div>

            {/* Col 2 */}
            <div className="flex flex-col gap-2.5">
              <h4 className="font-title-md text-sm font-semibold text-on-surface uppercase tracking-wider">Navigasi</h4>
              <Link to="/" className="text-sm text-on-surface-variant hover:text-primary transition-colors">Beranda</Link>
              <Link to="/menu" className="text-sm text-on-surface-variant hover:text-primary transition-colors">Katalog Menu</Link>
              <Link to="/orders" className="text-sm text-on-surface-variant hover:text-primary transition-colors">Riwayat Pesanan</Link>
              <Link to="/cart" className="text-sm text-on-surface-variant hover:text-primary transition-colors">Keranjang Belanja</Link>
            </div>

            {/* Col 3 */}
            <div className="flex flex-col gap-2.5">
              <h4 className="font-title-md text-sm font-semibold text-on-surface uppercase tracking-wider">Loket & Jadwal</h4>
              <div className="text-sm text-on-surface-variant flex flex-col gap-1">
                <span className="font-medium text-on-surface">Kantin Gedung C, Lantai 1</span>
                <span>Senin - Jumat: 08:00 - 16:30 WIB</span>
                <span>Sabtu: 08:00 - 13:00 WIB</span>
              </div>
              <div className="pt-2">
                <Link
                  to="/seller/dashboard"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-container-high text-primary hover:bg-primary-container hover:text-on-primary text-xs font-semibold transition-colors"
                >
                  <LayoutDashboard className="w-3.5 h-3.5" />
                  <span>Portal Penjual Kantin</span>
                </Link>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-surface-container flex flex-col sm:flex-row items-center justify-between text-xs text-on-surface-variant gap-4">
            <p>© 2026 KantinKita - Project Food Preorder Digital Entrepreneurship.</p>
            <div className="flex items-center gap-4">
              <span>Keamanan QRIS Terintegrasi</span>
              <span>•</span>
              <span>Pickup Bebas Antre</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default CustomerLayout;
