import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/authContext';
import { useApp } from '../../context/AppContext';
import { supabase } from '../../lib/supabaseClient';
import { BRAND_CONFIG } from '../../config/brand';
import { 
  Mail, 
  Lock, 
  Eye, 
  EyeOff, 
  ArrowRight, 
  AlertCircle,
  Loader2
} from 'lucide-react';

const LoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login: authLogin, session, isSeller, loading: authLoading, profileLoading } = useAuth();
  const { showToast } = useApp();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // If already logged in and profile loaded, redirect based on database role
  React.useEffect(() => {
    if (!authLoading && !profileLoading && session) {
      const from = typeof location.state?.from === 'string'
        ? location.state.from
        : location.state?.from?.pathname;
      if (from) {
        navigate(from, { replace: true });
      } else if (isSeller) {
        navigate('/seller/dashboard', { replace: true });
      } else {
        navigate('/', { replace: true });
      }
    }
  }, [session, isSeller, authLoading, profileLoading, navigate, location.state]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (!email.trim() || !password) {
      setErrorMessage('Silakan masukkan email dan kata sandi.');
      return;
    }

    setLoading(true);

    try {
      const { data, error } = await authLogin({ email: email.trim(), password });

      if (error) {
        let msg = error.message;
        if (msg.includes('Invalid login credentials')) {
          msg = 'Email atau kata sandi yang Anda masukkan salah.';
        } else if (msg.includes('Email not confirmed')) {
          msg = 'Email Anda belum dikonfirmasi. Silakan periksa inbox email Anda.';
        }
        setErrorMessage(msg);
        showToast(msg, 'error');
        setLoading(false);
        return;
      }

      // Fetch user role directly from public.users table (never infer role from email)
      let userRole = null;
      if (data?.user?.id) {
        const { data: userProfile } = await supabase
          .from('users')
          .select('role')
          .eq('id_user', data.user.id)
          .maybeSingle();
        userRole = userProfile?.role || null;
      }

      showToast('Berhasil masuk ke akun!', 'success');

      const isUserSeller = userRole === 'penjual' || userRole === 'seller';
      const from = typeof location.state?.from === 'string'
        ? location.state.from
        : location.state?.from?.pathname;

      if (from) {
        navigate(from, { replace: true });
      } else if (isUserSeller) {
        navigate('/seller/dashboard', { replace: true });
      } else {
        navigate('/', { replace: true });
      }
    } catch (err) {
      console.error('Error saat login:', err);
      const msg = err.message || 'Terjadi kesalahan saat masuk. Coba lagi.';
      setErrorMessage(msg);
      showToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-5rem)] flex items-center justify-center p-4 py-12 bg-luxury-gray-light">
      <div className="w-full max-w-md rounded-card bg-white border border-outline-variant p-6 sm:p-8 shadow-elevated flex flex-col gap-6">
        {/* Header Branding */}
        <div className="flex flex-col items-center text-center gap-2">
          <Link to="/" className="flex items-center gap-2.5 mb-2">
            <img src={BRAND_CONFIG.logo} alt={BRAND_CONFIG.name} className="h-9 w-auto" />
            <div className="text-left">
              <span className="text-xl font-bold text-luxury-black block leading-none">{BRAND_CONFIG.name}</span>
              <span className="text-[10px] uppercase tracking-[0.16em] text-luxury-gold font-semibold">Restaurant</span>
            </div>
          </Link>
          <h1 className="text-xl sm:text-2xl font-bold text-luxury-black tracking-tight">
            Selamat Datang Kembali
          </h1>
          <p className="text-xs text-luxury-gray-dark max-w-xs">
            Masuk untuk memesan hidangan pilihan Anda dan nikmati pengambilan tepat waktu.
          </p>
        </div>

        {/* Error Alert Box */}
        {errorMessage && (
          <div className="p-3.5 rounded-btn bg-error-container text-on-error-container text-xs flex items-center gap-2.5 border border-error/25">
            <AlertCircle className="w-4 h-4 text-error shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4 text-xs">
          <div className="flex flex-col gap-1.5">
            <label className="font-semibold text-luxury-black">Email Terdaftar</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-luxury-gray absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@email.com"
                required
                className="w-full pl-9 pr-3 py-2.5 rounded-input bg-luxury-gray-light border border-outline-variant text-luxury-black text-xs focus:outline-none focus:border-luxury-gold focus:ring-1 focus:ring-luxury-gold"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="font-semibold text-luxury-black">Kata Sandi</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-luxury-gray absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="w-full pl-9 pr-10 py-2.5 rounded-input bg-luxury-gray-light border border-outline-variant text-luxury-black text-xs focus:outline-none focus:border-luxury-gold focus:ring-1 focus:ring-luxury-gold"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-luxury-gray hover:text-luxury-black"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between py-1">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-4 h-4 rounded-sm accent-luxury-black"
              />
              <span className="text-luxury-gray-dark text-[11px]">Ingat saya di perangkat ini</span>
            </label>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-btn bg-luxury-gold text-luxury-black font-bold text-sm hover:bg-luxury-gold-hover transition-all active:scale-95 flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Memproses Masuk...</span>
              </>
            ) : (
              <>
                <span>Masuk ke Akun</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Footer Link */}
        <div className="text-center text-xs text-luxury-gray-dark border-t border-outline-variant/60 pt-4">
          Belum punya akun {BRAND_CONFIG.name}?{' '}
          <Link to="/register" className="text-luxury-black font-bold hover:text-luxury-gold transition-colors">
            Daftar Sekarang
          </Link>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
