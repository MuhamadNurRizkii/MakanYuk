import React, { useState } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/authContext';
import { 
  LayoutDashboard, 
  Utensils, 
  ShoppingBag, 
  PlusCircle, 
  FolderTree, 
  ArrowLeft, 
  Store, 
  Bell, 
  Power, 
  Menu as MenuIcon, 
  X,
  CheckCircle,
  ExternalLink,
  LogOut
} from 'lucide-react';

const SellerLayout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { sellerProfile, orders, showToast } = useApp();
  const { session, user: authUser, profile, logout: authLogout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  // Local UI state for store open/close toggle (will be replaced by Supabase status later)
  const [isStoreOpen, setIsStoreOpen] = useState(sellerProfile?.isOpen ?? true);

  const handleSellerLogout = async () => {
    try {
      await authLogout();
      showToast("Berhasil keluar dari akun penjual.", "info");
      navigate('/login');
    } catch (err) {
      console.error("Logout error:", err);
    }
  };

  const sellerDisplayName = profile?.nama || authUser?.user_metadata?.nama || sellerProfile.storeName;

  const toggleStoreStatus = () => {
    setIsStoreOpen(prev => {
      const nextStatus = !prev;
      showToast(nextStatus ? "Toko sekarang BUKA & menerima pesanan!" : "Toko sekarang TUTUP sementara.");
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

  return (
    <div className="min-h-screen flex bg-surface-container-low text-on-surface">
      {/* Sidebar Desktop */}
      <aside className="hidden lg:flex flex-col w-64 bg-surface-container-lowest border-r border-surface-container shrink-0 sticky top-0 h-screen p-5 justify-between shadow-sm z-30">
        <div className="flex flex-col gap-6">
          {/* Logo & Mitra Badge */}
          <div className="flex items-center gap-3">
            <img src="/assets/images/img_01.png" alt="KantinKita" className="h-8 w-auto object-contain" />
            <div>
              <span className="font-headline-sm text-lg font-bold text-primary tracking-tight">KantinKita</span>
              <div className="inline-block ml-1.5 px-2 py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed text-[10px] font-bold uppercase tracking-wider">
                Mitra
              </div>
            </div>
          </div>

          {/* Seller Store Info Card */}
          <div className="p-3.5 rounded-2xl bg-surface-container-low border border-surface-container flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary-container text-on-primary flex items-center justify-center font-bold text-base shadow-sm">
              <Store className="w-5 h-5" />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-sm font-bold text-on-surface truncate">{sellerProfile.storeName}</span>
              <span className="text-xs text-on-surface-variant truncate">{sellerProfile.location}</span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="flex flex-col gap-1.5">
            <Link
              to="/seller/dashboard"
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-label-lg text-sm transition-all ${
                isActive('/seller/dashboard')
                  ? 'bg-primary-container text-on-primary font-semibold shadow-sm'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>Dashboard</span>
            </Link>

            <Link
              to="/seller/menu"
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-label-lg text-sm transition-all ${
                isActive('/seller/menu') && location.pathname !== '/seller/menu/add'
                  ? 'bg-primary-container text-on-primary font-semibold shadow-sm'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              <Utensils className="w-4 h-4" />
              <span>Kelola Menu</span>
            </Link>

            <Link
              to="/seller/categories"
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-label-lg text-sm transition-all ${
                isActive('/seller/categories')
                  ? 'bg-primary-container text-on-primary font-semibold shadow-sm'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              <FolderTree className="w-4 h-4" />
              <span>Kelola Kategori</span>
            </Link>

            <Link
              to="/seller/orders"
              className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl font-label-lg text-sm transition-all ${
                isActive('/seller/orders')
                  ? 'bg-primary-container text-on-primary font-semibold shadow-sm'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              <div className="flex items-center gap-3">
                <ShoppingBag className="w-4 h-4" />
                <span>Kelola Pesanan</span>
              </div>
              {activeOrdersCount > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-secondary-container text-on-secondary-container text-xs font-bold">
                  {activeOrdersCount}
                </span>
              )}
            </Link>

            <Link
              to="/seller/menu/add"
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-label-lg text-sm transition-all ${
                location.pathname === '/seller/menu/add'
                  ? 'bg-primary-container text-on-primary font-semibold shadow-sm'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              <PlusCircle className="w-4 h-4" />
              <span>Tambah Menu</span>
            </Link>
          </nav>
        </div>

        {/* Bottom Store Status & Exit */}
        <div className="flex flex-col gap-3 pt-4 border-t border-surface-container">
          {/* Status Toggle */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-surface-container">
            <div className="flex items-center gap-2">
              <span className={`w-2.5 h-2.5 rounded-full ${isStoreOpen ? 'bg-primary animate-pulse' : 'bg-outline'}`}></span>
              <span className="text-xs font-semibold text-on-surface">
                {isStoreOpen ? 'Toko Buka' : 'Toko Tutup'}
              </span>
            </div>
            <button
              onClick={toggleStoreStatus}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors ${
                isStoreOpen
                  ? 'bg-error-container text-error hover:bg-error hover:text-on-error'
                  : 'bg-primary-container text-on-primary hover:bg-primary'
              }`}
            >
              {isStoreOpen ? 'Tutup' : 'Buka'}
            </button>
          </div>

          <Link
            to="/"
            className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-on-surface-variant hover:text-primary transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Ke Halaman Customer</span>
          </Link>

          {session && (
            <button
              onClick={handleSellerLogout}
              className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-error hover:bg-error-container/20 rounded-xl transition-colors text-left"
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
        <header className="sticky top-0 z-20 bg-surface-container-lowest/90 backdrop-blur-md border-b border-surface-container px-4 md:px-8 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-xl text-on-surface-variant hover:bg-surface-container"
            >
              <MenuIcon className="w-6 h-6" />
            </button>
            <div className="flex flex-col">
              <span className="text-xs text-on-surface-variant font-medium">Dashboard Kantin</span>
              <h1 className="text-lg md:text-xl font-bold text-primary font-headline-sm">
                {location.pathname.includes('/menu/add') ? 'Tambah Menu Baru' :
                 location.pathname.includes('/menu/') && location.pathname.includes('/edit') ? 'Edit Menu Kantin' :
                 location.pathname.includes('/categories') ? 'Kelola Kategori Menu' :
                 location.pathname.includes('/menu') ? 'Kelola Menu Makanan' :
                 location.pathname.includes('/orders/') ? 'Detail Pesanan' :
                 location.pathname.includes('/orders') ? 'Kelola Pesanan Masuk' :
                 'Dashboard Penjual'}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3 md:gap-4">
            {/* Quick status pill */}
            <div className="hidden sm:flex items-center gap-2 px-3 py-1 rounded-full bg-surface-container text-xs font-medium text-on-surface">
              <span className={`w-2 h-2 rounded-full ${isStoreOpen ? 'bg-primary' : 'bg-outline'}`}></span>
              <span>{isStoreOpen ? 'Menerima Pesanan' : 'Istirahat / Tutup'}</span>
            </div>

            {/* Notification Bell with Realtime Badge */}
            <Link
              to="/seller/orders"
              title="Notifikasi Pesanan Masuk"
              className="relative p-2 rounded-xl bg-surface-container hover:bg-surface-container-high transition-colors text-on-surface"
            >
              <Bell className="w-5 h-5 text-on-surface-variant" />
              {activeOrdersCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 min-w-4 px-1 items-center justify-center rounded-full bg-secondary text-on-secondary text-[10px] font-bold shadow">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-secondary opacity-50"></span>
                  <span className="relative">{activeOrdersCount}</span>
                </span>
              )}
            </Link>

            <Link
              to="/"
              target="_blank"
              className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-outline-variant/40 text-xs font-semibold text-primary hover:bg-primary-container/10 transition-colors"
            >
              <span>Lihat Toko Web</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>

            <img
              src={sellerProfile.avatar || "/assets/images/img_02.png"}
              alt="Seller Avatar"
              className="w-9 h-9 rounded-full object-cover border border-outline-variant/30"
            />
          </div>
        </header>

        {/* Mobile Sidebar Modal */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div className="fixed inset-0 bg-inverse-surface/40 backdrop-blur-sm" onClick={() => setMobileMenuOpen(false)}></div>
            <div className="relative w-72 max-w-[80vw] bg-surface-container-lowest h-full p-5 flex flex-col justify-between shadow-2xl z-10 animate-slideRight">
              <div className="flex flex-col gap-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <img src="/assets/images/img_01.png" alt="KantinKita" className="h-7 w-auto" />
                    <span className="font-bold text-primary">KantinKita</span>
                  </div>
                  <button onClick={() => setMobileMenuOpen(false)} className="p-1 rounded-lg text-on-surface-variant">
                    <X className="w-6 h-6" />
                  </button>
                </div>

                <nav className="flex flex-col gap-1.5">
                  <Link
                    to="/seller/dashboard"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium hover:bg-surface-container"
                  >
                    <LayoutDashboard className="w-4 h-4" />
                    <span>Dashboard</span>
                  </Link>
                  <Link
                    to="/seller/menu"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium hover:bg-surface-container"
                  >
                    <Utensils className="w-4 h-4" />
                    <span>Kelola Menu</span>
                  </Link>
                  <Link
                    to="/seller/categories"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium hover:bg-surface-container"
                  >
                    <FolderTree className="w-4 h-4" />
                    <span>Kelola Kategori</span>
                  </Link>
                  <Link
                    to="/seller/orders"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium hover:bg-surface-container"
                  >
                    <div className="flex items-center gap-3">
                      <ShoppingBag className="w-4 h-4" />
                      <span>Kelola Pesanan</span>
                    </div>
                    {activeOrdersCount > 0 && (
                      <span className="px-2 py-0.5 rounded-full bg-secondary-container text-on-secondary-container text-xs font-bold">
                        {activeOrdersCount}
                      </span>
                    )}
                  </Link>
                  <Link
                    to="/seller/menu/add"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium hover:bg-surface-container"
                  >
                    <PlusCircle className="w-4 h-4" />
                    <span>Tambah Menu</span>
                  </Link>
                </nav>
              </div>

              <div className="pt-4 border-t border-surface-container">
                <Link
                  to="/"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2 text-xs font-semibold text-primary"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Kembali ke Website Customer</span>
                </Link>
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
