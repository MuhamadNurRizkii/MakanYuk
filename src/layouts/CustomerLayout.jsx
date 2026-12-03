import React, { useState, useEffect } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/authContext';
import { BRAND_CONFIG } from '../config/brand';
import NotificationBell from '../components/notification/NotificationBell';
import MusicPlayer from '../components/music/MusicPlayer';
import { ShoppingCart, MapPin, ChevronDown, UtensilsCrossed, User, LogOut, LayoutDashboard, Store } from 'lucide-react';

const getInitials = (name) => {
  if (!name || typeof name !== 'string') return 'U';
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
};

const CustomerLayout = () => {
  const location = useLocation();
  const { cartCount, showToast } = useApp();
  const { session, user: authUser, profile, isSeller, logout: authLogout } = useAuth();
  const [profileOpen, setProfileOpen] = useState(false);
  const [avatarError, setAvatarError] = useState(false);

  useEffect(() => {
    setAvatarError(false);
  }, [profile?.avatar_url]);

  const isActive = (path) => {
    if (path === '/' && location.pathname === '/') return true;
    if (path !== '/' && location.pathname.startsWith(path)) return true;
    return false;
  };

  const isLoggedIn = !!session?.user;
  const displayName = profile?.nama || authUser?.user_metadata?.nama || authUser?.email?.split('@')[0] || BRAND_CONFIG.roleLabels.customer;
  const displayShortName = displayName.split(' ')[0];
  const roleBadge = isSeller ? BRAND_CONFIG.roleLabels.seller : BRAND_CONFIG.roleLabels.customer;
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
    <div className="min-h-screen flex flex-col bg-luxury-gray-light text-luxury-black">
      {/* Sticky Dark Luxury Navbar */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-luxury-black/95 backdrop-blur-md border-b border-white/10 shadow-sm">
        <div className="h-20 max-w-[1200px] mx-auto px-4 md:px-6 flex items-center justify-between gap-4">
          {/* Logo & Main Nav */}
          <div className="flex items-center gap-8 lg:gap-10">
            <Link to="/" className="flex items-center gap-3 group">
              <img
                src={BRAND_CONFIG.logo}
                alt={`${BRAND_CONFIG.name} Logo`}
                className="h-16 w-auto object-contain transition-transform group-hover:scale-105"
              />
              <div className="flex flex-col">
                <span className="text-lg lg:text-xl text-white font-bold tracking-tight leading-none">
                  {BRAND_CONFIG.name}
                </span>
                <span className="text-[10px] uppercase tracking-[0.18em] text-luxury-gold font-semibold mt-0.5">
                  Restaurant
                </span>
              </div>
            </Link>

            <nav className="hidden sm:flex items-center gap-1">
              <Link
                to="/"
                className={`px-4 py-2 text-sm rounded-btn transition-all duration-200 ${
                  isActive('/') && location.pathname === '/'
                    ? 'text-luxury-gold font-semibold bg-white/5 border border-luxury-gold/30'
                    : 'text-white/75 hover:text-white hover:bg-white/5'
                }`}
              >
                Beranda
              </Link>
              <Link
                to="/menu"
                className={`px-4 py-2 text-sm rounded-btn transition-all duration-200 ${
                  isActive('/menu')
                    ? 'text-luxury-gold font-semibold bg-white/5 border border-luxury-gold/30'
                    : 'text-white/75 hover:text-white hover:bg-white/5'
                }`}
              >
                Menu
              </Link>
              <Link
                to="/orders"
                className={`px-4 py-2 text-sm rounded-btn transition-all duration-200 ${
                  isActive('/orders')
                    ? 'text-luxury-gold font-semibold bg-white/5 border border-luxury-gold/30'
                    : 'text-white/75 hover:text-white hover:bg-white/5'
                }`}
              >
                Pesanan
              </Link>
            </nav>
          </div>

          {/* Right Info, Cart & User */}
          <div className="flex items-center gap-1.5 md:gap-1.5 lg:gap-2">
            {/* Restaurant location info */}
            <div className="hidden xl:flex items-center gap-2 px-3.5 py-1.5 bg-white/5 rounded-btn border border-white/10">
              <MapPin className="w-3.5 h-3.5 text-luxury-gold flex-shrink-0" />
              <span className="text-xs font-medium text-white">{BRAND_CONFIG.location}</span>
              <span className="text-xs text-luxury-gray">({BRAND_CONFIG.openHours})</span>
            </div>

            {/* Notification Bell (Hanya untuk Pelanggan Login) */}
            <NotificationBell />

            {/* Cart Icon */}
            <Link
              to="/cart"
              className="relative p-2.5 rounded-btn hover:bg-white/10 transition-colors text-white/85 hover:text-luxury-gold flex items-center justify-center border border-transparent hover:border-white/10"
              title="Keranjang Belanja"
            >
              <ShoppingCart className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-badge bg-luxury-gold text-luxury-black text-[11px] font-bold">
                  {cartCount}
                </span>
              )}
            </Link>

            {/* User Profile Dropdown */}
            {isLoggedIn ? (
              <div className="relative">
                <button
                  onClick={() => setProfileOpen(!profileOpen)}
                  className="flex items-center gap-2.5 pl-1.5 pr-2.5 py-1.5 rounded-btn hover:bg-white/10 border border-white/10 transition-colors"
                >
                  {profile?.avatar_url && !avatarError ? (
                    <img
                      src={profile.avatar_url}
                      alt={displayName}
                      onError={() => setAvatarError(true)}
                      className="w-7 h-7 rounded-full object-cover border border-luxury-gold/60"
                    />
                  ) : (
                    <div className="w-7 h-7 rounded-full bg-luxury-gold text-luxury-black flex items-center justify-center text-[11px] font-bold">
                      {getInitials(displayName)}
                    </div>
                  )}
                  <div className="hidden md:flex flex-col text-left">
                    <span className="text-xs font-semibold text-white leading-tight">
                      {displayShortName}
                    </span>
                    <span className="text-[10px] text-luxury-gold font-semibold">
                      {roleBadge}
                    </span>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-luxury-gray" />
                </button>

                {profileOpen && (
                  <div className="absolute right-0 mt-2 w-60 rounded-card bg-white shadow-elevated border border-outline-variant py-1.5 z-50">
                    <div className="px-4 py-2.5 border-b border-outline-variant/60">
                      <p className="text-sm font-semibold text-luxury-black truncate">{displayName}</p>
                      <p className="text-xs text-luxury-gray-dark truncate">{displayEmail}</p>
                    </div>

                    <Link
                      to={isSeller ? "/seller/profile" : "/customer/profile"}
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-luxury-black hover:bg-luxury-gray-light transition-colors"
                    >
                      <User className="w-4 h-4 text-luxury-gold" />
                      <span>Profile</span>
                    </Link>

                    <Link
                      to="/orders"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-luxury-black hover:bg-luxury-gray-light transition-colors"
                    >
                      <UtensilsCrossed className="w-4 h-4 text-luxury-gold" />
                      <span>Riwayat Pesanan Saya</span>
                    </Link>

                    {isSeller && (
                      <Link
                        to="/seller/dashboard"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-luxury-black font-semibold hover:bg-secondary-fixed/50 transition-colors"
                      >
                        <Store className="w-4 h-4 text-luxury-gold" />
                        <span>Portal Pengelola Restoran</span>
                      </Link>
                    )}

                    <div className="border-t border-outline-variant/60 my-1"></div>

                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-error hover:bg-error-container/40 transition-colors"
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
                  className="px-3.5 py-2 text-xs sm:text-sm font-medium text-white hover:text-luxury-gold border border-white/15 hover:border-luxury-gold/50 rounded-btn transition-colors"
                >
                  Masuk
                </Link>
                <Link
                  to="/register"
                  className="px-3.5 py-2 text-xs sm:text-sm font-semibold bg-luxury-gold text-luxury-black rounded-btn hover:bg-luxury-gold-hover transition-colors"
                >
                  Daftar
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Mobile Navigation bar */}
        <div className="sm:hidden flex items-center justify-around py-2 border-t border-white/10 bg-luxury-black">
          <Link
            to="/"
            className={`flex flex-col items-center py-1 text-xs font-medium ${
              isActive('/') && location.pathname === '/' ? 'text-luxury-gold font-semibold' : 'text-white/70'
            }`}
          >
            Beranda
          </Link>
          <Link
            to="/menu"
            className={`flex flex-col items-center py-1 text-xs font-medium ${
              isActive('/menu') ? 'text-luxury-gold font-semibold' : 'text-white/70'
            }`}
          >
            Menu
          </Link>
          <Link
            to="/orders"
            className={`flex flex-col items-center py-1 text-xs font-medium ${
              isActive('/orders') ? 'text-luxury-gold font-semibold' : 'text-white/70'
            }`}
          >
            Pesanan
          </Link>
          <Link
            to="/cart"
            className={`flex flex-col items-center py-1 text-xs font-medium ${
              isActive('/cart') ? 'text-luxury-gold font-semibold' : 'text-white/70'
            }`}
          >
            Keranjang ({cartCount})
          </Link>
        </div>
      </header>

      {/* Main Content Body */}
      <main className="flex-1 pt-28 sm:pt-20">
        <Outlet />
      </main>

      {/* Luxury Dark Footer */}
      <footer className="mt-auto bg-luxury-black text-white/80 border-t border-white/10 py-14">
        <div className="max-w-[1200px] mx-auto px-4 md:px-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-10">
            {/* Col 1 */}
            <div className="md:col-span-2 flex flex-col gap-3">
              <div className="flex items-center gap-3">
                <img src={BRAND_CONFIG.logo} alt={`${BRAND_CONFIG.name} Logo`} className="h-16 w-auto object-contain" />
                <div>
                  <span className="text-lg text-white font-bold tracking-tight block leading-none">{BRAND_CONFIG.name}</span>
                  <span className="text-[10px] uppercase tracking-[0.18em] text-luxury-gold font-semibold">
                    {BRAND_CONFIG.subtitle}
                  </span>
                </div>
              </div>
              <p className="text-sm text-luxury-gray max-w-md leading-relaxed mt-1">
                {BRAND_CONFIG.tagline}
              </p>
              <div className="flex items-center gap-2 text-xs text-luxury-gold font-medium mt-2">
                <Store className="w-4 h-4" />
                <span>Pemesanan Digital • Kualitas Restoran Modern</span>
              </div>
            </div>

            {/* Col 2 */}
            <div className="flex flex-col gap-2.5">
              <h4 className="text-xs font-bold text-luxury-gold uppercase tracking-[0.15em] mb-1">Navigasi</h4>
              <Link to="/" className="text-sm text-white/75 hover:text-luxury-gold transition-colors">Beranda</Link>
              <Link to="/menu" className="text-sm text-white/75 hover:text-luxury-gold transition-colors">Katalog Menu</Link>
              <Link to="/orders" className="text-sm text-white/75 hover:text-luxury-gold transition-colors">Riwayat Pesanan</Link>
              <Link to="/cart" className="text-sm text-white/75 hover:text-luxury-gold transition-colors">Keranjang Belanja</Link>
            </div>

            {/* Col 3 */}
            <div className="flex flex-col gap-2.5">
              <h4 className="text-xs font-bold text-luxury-gold uppercase tracking-[0.15em] mb-1">Lokasi & Jam Layanan</h4>
              <div className="text-sm text-white/75 flex flex-col gap-1">
                <span className="font-medium text-white">{BRAND_CONFIG.location}</span>
                <span className="text-luxury-gray">Setiap Hari: {BRAND_CONFIG.openHours}</span>
              </div>
              {isSeller && (
                <div className="pt-2">
                  <Link
                    to="/seller/dashboard"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-btn bg-white/5 border border-luxury-gold/40 text-luxury-gold hover:bg-luxury-gold hover:text-luxury-black text-xs font-semibold transition-colors"
                  >
                    <LayoutDashboard className="w-3.5 h-3.5" />
                    <span>Portal Pengelola Restoran</span>
                  </Link>
                </div>
              )}
            </div>
          </div>

          <div className="pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between text-xs text-luxury-gray gap-4">
            <p>© {new Date().getFullYear()} {BRAND_CONFIG.name}. Seluruh hak cipta dilindungi.</p>
            <div className="flex items-center gap-4">
              <span>Pembayaran QRIS & Tunai</span>
              <span>•</span>
              <span>Pre-Order Terjadwal</span>
            </div>
          </div>
        </div>
      </footer>
      {/* Musik latar khusus pelanggan */}
      <MusicPlayer />
    </div>
  );
};

export default CustomerLayout;

export default CustomerLayout;
