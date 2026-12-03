import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/authContext';
import { useApp } from '../../context/AppContext';
import { BRAND_CONFIG } from '../../config/brand';
import { 
  User, 
  Mail, 
  Phone, 
  Lock, 
  ArrowRight, 
  AlertCircle, 
  CheckCircle2, 
  Eye, 
  EyeOff,
  Loader2
} from 'lucide-react';

const RegisterPage = () => {
  const navigate = useNavigate();
  const { register: authRegister, session } = useAuth();
  const { showToast } = useApp();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [agreed, setAgreed] = useState(true);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successInfo, setSuccessInfo] = useState('');

  // If already logged in, redirect
  React.useEffect(() => {
    if (session) {
      navigate('/');
    }
  }, [session, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessInfo('');

    if (password.length < 6) {
      setErrorMessage("Kata sandi minimal harus 6 karakter.");
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage("Konfirmasi kata sandi tidak cocok.");
      return;
    }

    if (!agreed) {
      setErrorMessage("Silakan setujui syarat & ketentuan layanan terlebih dahulu.");
      return;
    }

    setLoading(true);

    try {
      const { data, error } = await authRegister({
        nama: name,
        email,
        noHp: phone,
        password
      });

      if (error) {
        let msg = error.message;
        if (msg.includes('User already registered')) {
          msg = 'Email ini sudah terdaftar. Silakan gunakan email lain atau langsung masuk.';
        } else if (msg.includes('Password should be at least')) {
          msg = 'Kata sandi minimal harus 6 karakter.';
        }
        setErrorMessage(msg);
        showToast(msg, 'error');
        setLoading(false);
        return;
      }

      showToast("Pendaftaran berhasil!", "success");

      // Check if email confirmation is required
      if (data?.user && !data?.session) {
        setSuccessInfo("Akun berhasil dibuat! Silakan periksa inbox email Anda untuk verifikasi atau silakan masuk.");
        setTimeout(() => {
          navigate('/login');
        }, 3000);
      } else {
        showToast("Selamat datang di KantinKita!", "success");
        navigate('/');
      }
    } catch (err) {
      console.error('Error saat registrasi:', err);
      const msg = err.message || 'Terjadi kesalahan saat mendaftar. Coba lagi.';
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
          <Link to="/" className="flex items-center gap-2.5 mb-2.5">
            <img src={BRAND_CONFIG.logo} alt={BRAND_CONFIG.name} className="h-16 w-auto" />
            <div className="text-left">
              <span className="text-xl font-bold text-luxury-black block leading-none">{BRAND_CONFIG.name}</span>
              <span className="text-[10px] uppercase tracking-[0.16em] text-luxury-gold font-semibold">Restaurant</span>
            </div>
          </Link>
          <h1 className="text-xl sm:text-2xl font-bold text-luxury-black tracking-tight">
            Daftar Akun Baru
          </h1>
          <p className="text-xs text-luxury-gray-dark max-w-xs">
            Buat akun untuk menikmati pemesanan makanan restoran secara digital dan terjadwal.
          </p>
        </div>

        {/* Error Alert Box */}
        {errorMessage && (
          <div className="p-3.5 rounded-btn bg-error-container text-on-error-container text-xs flex items-center gap-2.5 border border-error/25">
            <AlertCircle className="w-4 h-4 text-error shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Success Alert Box */}
        {successInfo && (
          <div className="p-3.5 rounded-btn bg-success-container text-on-success-container text-xs flex items-center gap-2.5 border border-success/25">
            <CheckCircle2 className="w-4 h-4 text-success shrink-0" />
            <span>{successInfo}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-3.5 text-xs">
          <div className="flex flex-col gap-1">
            <label className="font-semibold text-luxury-black">Nama Lengkap</label>
            <div className="relative">
              <User className="w-4 h-4 text-luxury-gray absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Nama lengkap Anda"
                required
                className="w-full pl-9 pr-3 py-2.5 rounded-input bg-luxury-gray-light border border-outline-variant text-luxury-black focus:outline-none focus:border-luxury-gold focus:ring-1 focus:ring-luxury-gold"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <label className="font-semibold text-luxury-black">Email Aktif</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-luxury-gray absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@email.com"
                required
                className="w-full pl-9 pr-3 py-2.5 rounded-input bg-luxury-gray-light border border-outline-variant text-luxury-black focus:outline-none focus:border-luxury-gold focus:ring-1 focus:ring-luxury-gold"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <label className="font-semibold text-luxury-black">No. WhatsApp / HP</label>
            <div className="relative">
              <Phone className="w-4 h-4 text-luxury-gray absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="081234567890"
                required
                className="w-full pl-9 pr-3 py-2.5 rounded-input bg-luxury-gray-light border border-outline-variant text-luxury-black focus:outline-none focus:border-luxury-gold focus:ring-1 focus:ring-luxury-gold"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="flex flex-col gap-1">
              <label className="font-semibold text-luxury-black">Kata Sandi (min. 6)</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-luxury-gray absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  minLength={6}
                  className="w-full pl-9 pr-8 py-2.5 rounded-input bg-luxury-gray-light border border-outline-variant text-luxury-black focus:outline-none focus:border-luxury-gold focus:ring-1 focus:ring-luxury-gold"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-luxury-gray hover:text-luxury-black"
                >
                  {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <label className="font-semibold text-luxury-black">Konfirmasi Sandi</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-luxury-gray absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  minLength={6}
                  className="w-full pl-9 pr-3 py-2.5 rounded-input bg-luxury-gray-light border border-outline-variant text-luxury-black focus:outline-none focus:border-luxury-gold focus:ring-1 focus:ring-luxury-gold"
                />
              </div>
            </div>
          </div>

          <label className="flex items-center gap-2 cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              className="w-4 h-4 rounded-sm accent-luxury-black"
            />
            <span className="text-[11px] text-luxury-gray-dark">
              Saya menyetujui syarat layanan & kebijakan privasi {BRAND_CONFIG.name}
            </span>
          </label>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-btn bg-luxury-gold text-luxury-black font-bold text-sm hover:bg-luxury-gold-hover transition-all active:scale-95 flex items-center justify-center gap-2 mt-2 disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Mendaftarkan Akun...</span>
              </>
            ) : (
              <>
                <span>Daftar Akun Baru</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Footer Link */}
        <div className="text-center text-xs text-luxury-gray-dark border-t border-outline-variant/60 pt-4">
          Sudah punya akun?{' '}
          <Link to="/login" className="text-luxury-black font-bold hover:text-luxury-gold transition-colors">
            Masuk di sini
          </Link>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
