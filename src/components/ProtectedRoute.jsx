import React from 'react';
import { Navigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/authContext';
import { Loader2, ShieldAlert, ArrowLeft } from 'lucide-react';

/**
 * Route guard berbasis session Supabase Auth & role dari tabel public.users.
 * Catatan: Route guard ini adalah lapisan UX frontend dan bukan pengganti RLS di Supabase.
 */
const ProtectedRoute = ({ children, allowedRoles = null }) => {
  const location = useLocation();
  const { session, role, loading, profileLoading } = useAuth();

  // Tunggu sampai session dan profil role dari database selesai dimuat
  if (loading || (session && profileLoading)) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-surface text-on-surface gap-3 p-4">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
        <p className="text-xs font-medium text-on-surface-variant">
          Memverifikasi akses akun...
        </p>
      </div>
    );
  }

  // Belum login -> arahkan ke halaman login sambil menyimpan rute tujuan
  if (!session) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Jika rute membatasi role tertentu dan role pengguna tidak sesuai
  if (Array.isArray(allowedRoles) && allowedRoles.length > 0 && !allowedRoles.includes(role)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface p-4">
        <div className="w-full max-w-md rounded-card bg-white border border-outline-variant p-8 text-center shadow-elevated flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-btn bg-error-container text-error flex items-center justify-center">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div className="flex flex-col gap-1">
            <h1 className="text-lg font-bold text-luxury-black">
              Akses Ditolak
            </h1>
            <p className="text-xs text-luxury-gray-dark leading-relaxed">
              Halaman ini hanya dapat diakses oleh Pengelola Restoran. Akun Anda saat ini tidak memiliki izin untuk membuka portal pengelola.
            </p>
          </div>
          <Link
            to="/"
            className="mt-2 inline-flex items-center gap-2 px-5 py-2.5 rounded-btn bg-luxury-black text-white text-xs font-semibold hover:bg-primary-hover transition-colors"
          >
            <ArrowLeft className="w-4 h-4 text-luxury-gold" />
            <span>Kembali ke Beranda</span>
          </Link>
        </div>
      </div>
    );
  }

  return children;
};

export default ProtectedRoute;
