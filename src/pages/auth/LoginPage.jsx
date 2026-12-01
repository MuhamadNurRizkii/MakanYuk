import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/authContext';
import { useApp } from '../../context/AppContext';
import { supabase } from '../../lib/supabaseClient';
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
    <div className="min-h-[calc(100vh-5rem)] flex items-center justify-center p-4 py-12">
      <div className="w-full max-w-md rounded-3xl bg-surface-container-lowest border border-surface-container p-6 sm:p-8 shadow-xl flex flex-col gap-6">
        {/* Header Branding */}
        <div className="flex flex-col items-center text-center gap-2">
          <Link to="/" className="flex items-center gap-2 mb-2">
            <img src="/assets/images/img_01.png" alt="KantinKita" className="h-9 w-auto" />
            <span className="font-headline-sm text-2xl font-bold text-primary">KantinKita</span>
          </Link>
          <h1 className="text-xl sm:text-2xl font-bold text-on-surface font-headline-md">
            Selamat Datang Kembali!
          </h1>
          <p className="text-xs text-on-surface-variant max-w-xs">
            Masuk untuk pre-order makanan favoritmu dan nikmati pickup bebas antre di kantin kampus.
          </p>
        </div>

        {/* Error Alert Box */}
        {errorMessage && (
          <div className="p-3.5 rounded-xl bg-error-container text-on-error-container text-xs flex items-center gap-2.5 border border-error/20">
            <AlertCircle className="w-4 h-4 text-error shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4 text-xs">
          <div className="flex flex-col gap-1.5">
            <label className="font-semibold text-on-surface">Email Terdaftar</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@email.com"
                required
                className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant/30 text-on-surface text-xs focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="font-semibold text-on-surface">Kata Sandi</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="w-full pl-9 pr-10 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant/30 text-on-surface text-xs focus:outline-none focus:ring-2 focus:ring-primary"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-on-surface"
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
                className="w-4 h-4 rounded text-primary focus:ring-primary"
              />
              <span className="text-on-surface-variant text-[11px]">Ingat saya di perangkat ini</span>
            </label>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-primary-container text-on-primary font-bold text-sm shadow-md hover:bg-primary transition-all active:scale-95 flex items-center justify-center gap-2 disabled:opacity-50"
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
        <div className="text-center text-xs text-on-surface-variant">
          Belum punya akun KantinKita?{' '}
          <Link to="/register" className="text-primary font-bold hover:underline">
            Daftar Sekarang
          </Link>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
