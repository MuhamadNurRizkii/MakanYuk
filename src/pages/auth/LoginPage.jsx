import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { 
  Mail, 
  Lock, 
  Eye, 
  EyeOff, 
  ArrowRight, 
  Store, 
  GraduationCap,
  ShieldCheck,
  CheckCircle2
} from 'lucide-react';

const LoginPage = () => {
  const navigate = useNavigate();
  const { login } = useApp();

  const [identifier, setIdentifier] = useState('dimas.prasetyo@mhs.ac.id');
  const [password, setPassword] = useState('password123');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  const handleSubmit = (e) => {
    e.preventDefault();
    const role = login(identifier, password);
    if (role === 'seller') {
      navigate('/seller/dashboard');
    } else {
      navigate('/');
    }
  };

  const handleQuickDemo = (role) => {
    if (role === 'seller') {
      setIdentifier('penjual@kantinkita.com');
      setPassword('seller123');
    } else {
      setIdentifier('dimas.prasetyo@mhs.ac.id');
      setPassword('mhs123');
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

        {/* Quick Demo Selector */}
        <div className="p-3 rounded-2xl bg-surface-container-low border border-surface-container flex items-center justify-between text-xs">
          <span className="text-on-surface-variant font-medium">Pilihan Demo Akun:</span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => handleQuickDemo('student')}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors ${
                !identifier.includes('penjual') ? 'bg-primary-container text-on-primary' : 'bg-surface-container text-on-surface'
              }`}
            >
              Mahasiswa
            </button>
            <button
              type="button"
              onClick={() => handleQuickDemo('seller')}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors ${
                identifier.includes('penjual') ? 'bg-secondary text-on-secondary' : 'bg-surface-container text-on-surface'
              }`}
            >
              Mitra Kantin
            </button>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4 text-xs">
          <div className="flex flex-col gap-1.5">
            <label className="font-semibold text-on-surface">Email Kampus / No. WhatsApp</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="nama@mhs.ac.id atau 0812xxxx"
                required
                className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant/30 text-on-surface text-xs focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <label className="font-semibold text-on-surface">Password</label>
              <a href="#" className="text-primary hover:underline font-semibold text-[11px]">
                Lupa Password?
              </a>
            </div>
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
            className="w-full py-3 rounded-xl bg-primary-container text-on-primary font-bold text-sm shadow-md hover:bg-primary transition-all active:scale-95 flex items-center justify-center gap-2"
          >
            <span>Masuk ke Akun</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* SSO Button */}
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <div className="flex-1 h-px bg-surface-container"></div>
            <span className="text-[11px] text-on-surface-variant">atau</span>
            <div className="flex-1 h-px bg-surface-container"></div>
          </div>

          <button
            type="button"
            onClick={() => handleQuickDemo('student')}
            className="w-full py-2.5 rounded-xl border border-outline-variant/30 text-xs font-semibold text-on-surface hover:bg-surface-container transition-colors flex items-center justify-center gap-2"
          >
            <GraduationCap className="w-4 h-4 text-primary" />
            <span>Masuk dengan SSO Kampus</span>
          </button>
        </div>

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
