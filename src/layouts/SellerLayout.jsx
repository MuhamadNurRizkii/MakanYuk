import React, { useState, useEffect } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/authContext';
import { BRAND_CONFIG } from '../config/brand';
import { 
  LayoutDashboard, 
  Utensils, 
  ShoppingBag, 
  PlusCircle, 
  FolderTree, 
  ArrowLeft, 
  Store, 
  Bell, 
  Menu as MenuIcon, 
  X,
  ExternalLink,
  LogOut,
  User
} from 'lucide-react';

const getInitials = (name) => {
  if (!name || typeof name !== 'string') return 'P';
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'P';
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
};

const SellerLayout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { sellerProfile, orders, showToast } = useApp();
  const { session, profile, logout: authLogout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isStoreOpen, setIsStoreOpen] = useState(sellerProfile?.isOpen ?? true);
  const [avatarError, setAvatarError] = useState(false);

  useEffect(() => {
    setAvatarError(false);
  }, [profile?.avatar_url]);

  const sellerName = profile?.nama || sellerProfile.storeName;

  const handleSellerLogout = async () => {
    try {
      await authLogout();
      showToast("Berhasil keluar dari akun pengelola restoran.", "info");
      navigate('/login');
    } catch (err) {
      console.error("Logout error:", err);
    }
  };

  const toggleStoreStatus = () => {
    setIsStoreOpen(prev => {
      const nextStatus = !prev;
      showToast(nextStatus ? "Restoran sekarang BUKA & menerima pesanan!" : "Restoran sekarang TUTUP sementara.");
      return nextStatus;
    });
  };

  const isActive = (path) => {
    if (path === '/seller/dashboard' && location.pathname === '/seller/dashboard') return true;
    if (path !== '/seller/dashboard' && location.pathname.startsWith(path)) return true;
    return false;
  };

  const activeOrdersCount = orders.filter(o => {
    const s = String(o.status || o.status_pesanan || '').toLowerCase();
    return s !== 'selesai' && s !== 'dibatalkan';
  }).length;

  const navLinkClass = (active) =>
    `flex items-center justify-between px-3.5 py-2.5 rounded-btn text-sm transition-all ${
      active
        ? 'bg-luxury-gold text-luxury-black font-semibold'
        : 'text-white/75 hover:text-white hover:bg-white/5 font-medium'
    }`;

  return (
    <div className="min-h-screen flex bg-luxury-gray-light text-luxury-black">
      {/* Dark Luxury Sidebar Desktop */}
      <aside className="hidden lg:flex flex-col w-64 bg-luxury-black text-white border-r border-white/10 shrink-0 sticky top-0 h-screen p-5 justify-between z-30">
        <div className="flex flex-col gap-6">
          {/* Logo & Role Badge */}
          <div className="flex items-center gap-1.5">
            <img src={BRAND_CONFIG.logo} alt={BRAND_CONFIG.name} className="h-16 w-auto object-contain" />
            <div className="flex flex-col min-w-0">
              <span className="text-base font-bold text-white tracking-tight truncate leading-none">
                {BRAND_CONFIG.name}
              </span>
              <span className="text-[10px] uppercase tracking-[0.14em] text-luxury-gold font-semibold mt-1">
                {BRAND_CONFIG.roleLabels.seller}
              </span>
            </div>
          </div>

          {/* Restaurant Info Card */}
          <div className="p-3.5 rounded-card bg-white/5 border border-white/10 flex items-center gap-3">
            <div className="w-9 h-9 rounded-btn bg-luxury-gold text-luxury-black flex items-center justify-center shrink-0">
              <Store className="w-4 h-4" />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-xs font-bold text-white truncate">{sellerProfile.storeName}</span>
              <span className="text-[11px] text-luxury-gray truncate">{sellerProfile.location}</span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="flex flex-col gap-1">
            <Link to="/seller/dashboard" className={navLinkClass(isActive('/seller/dashboard'))}>
              <div className="flex items-center gap-3">
                <LayoutDashboard className="w-4 h-4" />
                <span>Dashboard</span>
              </div>
            </Link>

            <Link
              to="/seller/menu"
              className={navLinkClass(isActive('/seller/menu') && location.pathname !== '/seller/menu/add')}
            >
              <div className="flex items-center gap-3">
                <Utensils className="w-4 h-4" />
                <span>Kelola Menu</span>
              </div>
            </Link>

            <Link to="/seller/categories" className={navLinkClass(isActive('/seller/categories'))}>
              <div className="flex items-center gap-3">
                <FolderTree className="w-4 h-4" />
                <span>Kelola Kategori</span>
              </div>
            </Link>

            <Link to="/seller/orders" className={navLinkClass(isActive('/seller/orders'))}>
              <div className="flex items-center gap-3">
                <ShoppingBag className="w-4 h-4" />
                <span>Kelola Pesanan</span>
              </div>
              {activeOrdersCount > 0 && (
                <span
                  className={`px-2 py-0.5 rounded-badge text-[11px] font-bold ${
                    isActive('/seller/orders')
                      ? 'bg-luxury-black text-luxury-gold'
                      : 'bg-luxury-gold text-luxury-black'
                  }`}
                >
                  {activeOrdersCount}
                </span>
              )}
            </Link>

            <Link to="/seller/menu/add" className={navLinkClass(location.pathname === '/seller/menu/add')}>
              <div className="flex items-center gap-3">
                <PlusCircle className="w-4 h-4" />
                <span>Tambah Menu</span>
              </div>
            </Link>

            <Link to="/seller/profile" className={navLinkClass(isActive('/seller/profile'))}>
              <div className="flex items-center gap-3">
                <User className="w-4 h-4" />
                <span>Profile</span>
              </div>
            </Link>
          </nav>
        </div>

        {/* Bottom Store Status & Exit */}
        <div className="flex flex-col gap-2.5 pt-4 border-t border-white/10">
          {/* Status Toggle */}
          <div className="flex items-center justify-between p-3 rounded-btn bg-white/5 border border-white/10">
            <div className="flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full ${isStoreOpen ? 'bg-luxury-gold animate-pulse' : 'bg-luxury-gray'}`}></span>
              <span className="text-xs font-medium text-white">
                {isStoreOpen ? 'Restoran Buka' : 'Restoran Tutup'}
              </span>
            </div>
            <button
              onClick={toggleStoreStatus}
              className={`px-2.5 py-1 rounded-badge text-[11px] font-semibold transition-colors ${
                isStoreOpen
                  ? 'bg-error/20 text-red-300 hover:bg-error hover:text-white'
                  : 'bg-luxury-gold text-luxury-black hover:bg-luxury-gold-hover'
              }`}
            >
              {isStoreOpen ? 'Tutup' : 'Buka'}
            </button>
          </div>

          <Link
            to="/"
            className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-white/70 hover:text-luxury-gold transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Ke Website Pelanggan</span>
          </Link>

          {session && (
            <button
              onClick={handleSellerLogout}
              className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-red-400 hover:bg-error/20 rounded-btn transition-colors text-left"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Keluar Akun</span>
            </button>
          )}
        </div>
      </aside>

      {/* Main Container */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="sticky top-0 z-20 bg-white border-b border-outline-variant px-4 md:px-8 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-btn text-luxury-black hover:bg-luxury-gray-light border border-outline-variant"
            >
              <MenuIcon className="w-5 h-5" />
            </button>
            <div className="flex flex-col">
              <span className="text-[11px] text-luxury-gold font-semibold uppercase tracking-wider">
                Portal Pengelola Restoran
              </span>
              <h1 className="text-lg md:text-xl font-bold text-luxury-black tracking-tight">
                {location.pathname.includes('/menu/add') ? 'Tambah Menu Baru' :
                 location.pathname.includes('/menu/') && location.pathname.includes('/edit') ? 'Edit Menu Restoran' :
                 location.pathname.includes('/categories') ? 'Kelola Kategori Menu' :
                 location.pathname.includes('/menu') ? 'Kelola Menu Hidangan' :
                 location.pathname.includes('/orders/') ? 'Detail Pesanan' :
                 location.pathname.includes('/orders') ? 'Kelola Pesanan Masuk' :
                 location.pathname.includes('/profile') ? 'Profile Pengelola' :
                 'Dashboard Restoran'}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3 md:gap-4">
            {/* Quick status */}
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-badge bg-luxury-gray-light border border-outline-variant text-xs font-medium text-luxury-black">
              <span className={`w-2 h-2 rounded-full ${isStoreOpen ? 'bg-luxury-gold' : 'bg-luxury-gray'}`}></span>
              <span>{isStoreOpen ? 'Menerima Pesanan' : 'Restoran Tutup'}</span>
            </div>

            {/* Notification Bell with Realtime Badge */}
            <Link
              to="/seller/orders"
              title="Notifikasi Pesanan Masuk"
              className="relative p-2 rounded-btn bg-luxury-gray-light border border-outline-variant hover:border-luxury-gold transition-colors text-luxury-black"
            >
              <Bell className="w-5 h-5" />
              {activeOrdersCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 flex h-5 min-w-5 px-1 items-center justify-center rounded-badge bg-luxury-gold text-luxury-black text-[10px] font-bold">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-badge bg-luxury-gold opacity-50"></span>
                  <span className="relative">{activeOrdersCount}</span>
                </span>
              )}
            </Link>

            <Link
              to="/"
              target="_blank"
              className="hidden md:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-btn border border-outline-variant bg-white text-xs font-semibold text-luxury-black hover:border-luxury-gold transition-colors"
            >
              <span>Lihat Website Restoran</span>
              <ExternalLink className="w-3.5 h-3.5 text-luxury-gold" />
            </Link>

            <Link
              to="/seller/profile"
              title="Profile Pengelola"
              className="flex items-center gap-2 rounded-btn hover:opacity-90 transition-opacity"
            >
              {profile?.avatar_url && !avatarError ? (
                <img
                  src={profile.avatar_url}
                  alt={sellerName}
                  onError={() => setAvatarError(true)}
                  className="w-9 h-9 rounded-full object-cover border border-luxury-gold"
                />
              ) : (
                <div className="w-9 h-9 rounded-full bg-luxury-black text-luxury-gold border border-luxury-gold flex items-center justify-center text-xs font-bold">
                  {getInitials(sellerName)}
                </div>
              )}
            </Link>
          </div>
        </header>

        {/* Mobile Sidebar Drawer */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div className="fixed inset-0 bg-luxury-black/60 backdrop-blur-sm" onClick={() => setMobileMenuOpen(false)}></div>
            <div className="relative w-72 max-w-[80vw] bg-luxury-black text-white h-full p-5 flex flex-col justify-between shadow-elevated z-10 border-r border-white/10">
              <div className="flex flex-col gap-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <img src={BRAND_CONFIG.logo} alt={BRAND_CONFIG.name} className="h-12 w-auto" />
                    <span className="font-bold text-white">{BRAND_CONFIG.name}</span>
                  </div>
                  <button onClick={() => setMobileMenuOpen(false)} className="p-1.5 rounded-btn text-white/70 hover:text-white">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <nav className="flex flex-col gap-1">
                  <Link
                    to="/seller/dashboard"
                    onClick={() => setMobileMenuOpen(false)}
                    className={navLinkClass(isActive('/seller/dashboard'))}
                  >
                    <div className="flex items-center gap-3">
                      <LayoutDashboard className="w-4 h-4" />
                      <span>Dashboard</span>
                    </div>
                  </Link>
                  <Link
                    to="/seller/menu"
                    onClick={() => setMobileMenuOpen(false)}
                    className={navLinkClass(isActive('/seller/menu') && location.pathname !== '/seller/menu/add')}
                  >
                    <div className="flex items-center gap-3">
                      <Utensils className="w-4 h-4" />
                      <span>Kelola Menu</span>
                    </div>
                  </Link>
                  <Link
                    to="/seller/categories"
                    onClick={() => setMobileMenuOpen(false)}
                    className={navLinkClass(isActive('/seller/categories'))}
                  >
                    <div className="flex items-center gap-3">
                      <FolderTree className="w-4 h-4" />
                      <span>Kelola Kategori</span>
                    </div>
                  </Link>
                  <Link
                    to="/seller/orders"
                    onClick={() => setMobileMenuOpen(false)}
                    className={navLinkClass(isActive('/seller/orders'))}
                  >
                    <div className="flex items-center gap-3">
                      <ShoppingBag className="w-4 h-4" />
                      <span>Kelola Pesanan</span>
                    </div>
                    {activeOrdersCount > 0 && (
                      <span className="px-2 py-0.5 rounded-badge bg-luxury-gold text-luxury-black text-xs font-bold">
                        {activeOrdersCount}
                      </span>
                    )}
                  </Link>
                  <Link
                    to="/seller/menu/add"
                    onClick={() => setMobileMenuOpen(false)}
                    className={navLinkClass(location.pathname === '/seller/menu/add')}
                  >
                    <div className="flex items-center gap-3">
                      <PlusCircle className="w-4 h-4" />
                      <span>Tambah Menu</span>
                    </div>
                  </Link>
                  <Link
                    to="/seller/profile"
                    onClick={() => setMobileMenuOpen(false)}
                    className={navLinkClass(isActive('/seller/profile'))}
                  >
                    <div className="flex items-center gap-3">
                      <User className="w-4 h-4" />
                      <span>Profile</span>
                    </div>
                  </Link>
                </nav>
              </div>

              <div className="pt-4 border-t border-white/10 flex flex-col gap-2">
                <Link
                  to="/"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-luxury-gold"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Kembali ke Website Pelanggan</span>
                </Link>
                {session && (
                  <button
                    onClick={() => {
                      setMobileMenuOpen(false);
                      handleSellerLogout();
                    }}
                    className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-red-400 hover:bg-error/20 rounded-btn text-left"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Keluar Akun</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Main Content Area */}
        <main className="flex-1 p-4 md:p-8 max-w-[1300px] w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default SellerLayout;
