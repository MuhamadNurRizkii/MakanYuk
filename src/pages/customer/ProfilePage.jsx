import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/authContext';
import { useApp } from '../../context/AppContext';
import {
  getUserProfile,
  updateUserProfile,
  uploadProfilePhoto,
  removeProfilePhoto,
} from '../../services/profileService';
import { BRAND_CONFIG } from '../../config/brand';
import {
  User,
  Mail,
  Phone,
  Shield,
  Camera,
  Trash2,
  Save,
  X,
  Check,
  Loader2,
  AlertCircle,
  RefreshCw,
  ChevronRight,
} from 'lucide-react';

const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2 MB
const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

const getInitials = (name) => {
  if (!name || typeof name !== 'string') return 'U';
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
};

const formatRoleLabel = (role) => {
  if (role === 'penjual' || role === 'seller') return BRAND_CONFIG.roleLabels.seller;
  return BRAND_CONFIG.roleLabels.customer;
};

const ProfilePage = () => {
  const location = useLocation();
  const { user, updateProfileData } = useAuth();
  const { showToast } = useApp();

  const isSellerRoute = location.pathname.startsWith('/seller');
  const fileInputRef = useRef(null);

  const [profile, setProfile] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isRemoving, setIsRemoving] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [avatarLoadError, setAvatarLoadError] = useState(false);
  const [error, setError] = useState(null);

  const [formData, setFormData] = useState({
    nama: '',
    no_hp: '',
  });
  const [formErrors, setFormErrors] = useState({
    nama: '',
    no_hp: '',
  });

  // Bersihkan preview object URL saat berubah atau unmount
  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const loadProfile = useCallback(async () => {
    if (!user?.id) {
      setProfile(null);
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      setError(null);
      setAvatarLoadError(false);

      const data = await getUserProfile();
      setProfile(data);
      setFormData({
        nama: data?.nama || '',
        no_hp: data?.no_hp || '',
      });
      updateProfileData(data);
    } catch (err) {
      console.error('Gagal memuat profil:', err);
      setError(err.message || 'Gagal mengambil data profil dari database.');
    } finally {
      setIsLoading(false);
    }
  }, [user?.id, updateProfileData]);

  useEffect(() => {
    // Reset preview & form saat akun berubah
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }
    setSelectedFile(null);
    loadProfile();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  // Handler memilih file foto
  const handleFileSelect = (e) => {
    const file = e.target.files?.[0];
    // Reset input value agar file yang sama bisa dipilih ulang jika dibatalkan
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    if (!file) return;

    if (!ALLOWED_MIME_TYPES.includes(file.type)) {
      showToast('Format foto harus JPG, PNG, atau WEBP.', 'error');
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      showToast('Ukuran foto maksimal 2 MB.', 'error');
      return;
    }

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }

    const objectUrl = URL.createObjectURL(file);
    setSelectedFile(file);
    setPreviewUrl(objectUrl);
    setAvatarLoadError(false);
  };

  const handleCancelPhotoPreview = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setPreviewUrl(null);
    setSelectedFile(null);
    setAvatarLoadError(false);
  };

  const handleSavePhoto = async () => {
    if (!selectedFile || isUploading) return;

    setIsUploading(true);
    try {
      const result = await uploadProfilePhoto(selectedFile);
      if (result?.profile) {
        setProfile(result.profile);
        updateProfileData(result.profile);
        setAvatarLoadError(false);
      }

      handleCancelPhotoPreview();
      showToast('Foto profil berhasil diperbarui.', 'success');

      if (result?.cleanupWarning) {
        showToast(result.cleanupWarning, 'info');
      }
    } catch (err) {
      console.error('Gagal mengunggah foto profil:', err);
      showToast(err.message || 'Gagal mengunggah foto profil.', 'error');
    } finally {
      setIsUploading(false);
    }
  };

  const handleRemovePhoto = async () => {
    if (!profile?.foto_profil || isRemoving || isUploading) return;

    setIsRemoving(true);
    try {
      const result = await removeProfilePhoto();
      if (result?.profile) {
        setProfile(result.profile);
        updateProfileData(result.profile);
        setAvatarLoadError(false);
      }
      showToast('Foto profil berhasil dihapus.', 'info');

      if (result?.cleanupWarning) {
        showToast(result.cleanupWarning, 'info');
      }
    } catch (err) {
      console.error('Gagal menghapus foto profil:', err);
      showToast(err.message || 'Gagal menghapus foto profil.', 'error');
    } finally {
      setIsRemoving(false);
    }
  };

  const validateForm = () => {
    const errors = { nama: '', no_hp: '' };
    const trimmedName = formData.nama.trim();
    const cleanedPhone = formData.no_hp.trim().replace(/[\s-]/g, '');

    if (!trimmedName) {
      errors.nama = 'Nama lengkap wajib diisi.';
    } else if (trimmedName.length < 2) {
      errors.nama = 'Nama lengkap minimal 2 karakter.';
    }

    if (cleanedPhone) {
      const idPhoneRegex = /^(\+62|62|0)8[1-9][0-9]{7,11}$/;
      if (!idPhoneRegex.test(cleanedPhone)) {
        errors.no_hp = 'Gunakan format nomor HP Indonesia yang valid (contoh: 081234567890).';
      }
    }

    setFormErrors(errors);
    return !errors.nama && !errors.no_hp;
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (isSaving) return;
    if (!validateForm()) return;

    setIsSaving(true);
    try {
      const updated = await updateUserProfile({
        nama: formData.nama.trim(),
        no_hp: formData.no_hp.trim(),
      });

      setProfile(updated);
      setFormData({
        nama: updated?.nama || '',
        no_hp: updated?.no_hp || '',
      });
      updateProfileData(updated);
      showToast('Informasi profil berhasil disimpan.', 'success');
    } catch (err) {
      console.error('Gagal memperbarui profil:', err);
      showToast(err.message || 'Gagal memperbarui informasi profil.', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleResetForm = () => {
    if (!profile) return;
    setFormData({
      nama: profile.nama || '',
      no_hp: profile.no_hp || '',
    });
    setFormErrors({ nama: '', no_hp: '' });
  };

  const hasFormChanges =
    profile &&
    (formData.nama.trim() !== (profile.nama || '').trim() ||
      formData.no_hp.trim() !== (profile.no_hp || '').trim());

  const displayedAvatarUrl = previewUrl || (!avatarLoadError ? profile?.avatar_url : null);
  const initials = getInitials(profile?.nama || formData.nama || profile?.email);

  if (isLoading) {
    return (
      <div className="max-w-[960px] mx-auto px-4 md:px-6 py-24 text-center flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 text-luxury-gold animate-spin" />
        <p className="text-sm font-medium text-luxury-gray-dark">Memuat informasi profil Anda...</p>
      </div>
    );
  }

  if (error && !profile) {
    return (
      <div className="max-w-[700px] mx-auto px-4 py-16 text-center">
        <div className="p-8 rounded-card bg-white border border-outline-variant shadow-card flex flex-col items-center gap-3">
          <div className="w-12 h-12 rounded-btn bg-error-container text-error flex items-center justify-center">
            <AlertCircle className="w-6 h-6" />
          </div>
          <h1 className="text-lg font-bold text-luxury-black">Gagal Memuat Profil</h1>
          <p className="text-xs text-luxury-gray-dark max-w-md">{error}</p>
          <button
            type="button"
            onClick={loadProfile}
            className="mt-2 inline-flex items-center gap-2 px-5 py-2.5 rounded-btn bg-luxury-black text-white text-xs font-semibold hover:bg-primary-hover transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5 text-luxury-gold" />
            <span>Coba Lagi</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`${isSellerRoute ? 'max-w-[1000px]' : 'max-w-[1000px] mx-auto px-4 md:px-6 py-8'} pb-20`}>
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs text-luxury-gray-dark mb-6">
        <Link
          to={isSellerRoute ? '/seller/dashboard' : '/'}
          className="hover:text-luxury-black transition-colors"
        >
          {isSellerRoute ? 'Portal Pengelola' : 'Beranda'}
        </Link>
        <ChevronRight className="w-3.5 h-3.5 text-luxury-gray" />
        <span className="text-luxury-black font-semibold">Profile</span>
      </nav>

      {/* 1. Page Header */}
      <div className="mb-8">
        <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-luxury-gold">
          Pengaturan Akun
        </span>
        <h1 className="text-2xl sm:text-3xl font-bold text-luxury-black tracking-tight mt-0.5">
          Profile
        </h1>
        <p className="text-sm text-luxury-gray-dark mt-1">
          Kelola informasi dan akun Anda.
        </p>
      </div>

      {/* 2. Profile Card Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* 3. Profile Photo Section & Account Summary */}
        <div className="lg:col-span-5 rounded-card bg-white border border-outline-variant shadow-card overflow-hidden">
          <div className="bg-luxury-black px-6 py-5 border-b border-white/10">
            <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-luxury-gold">
              Identitas Akun
            </span>
          </div>

          <div className="p-6 flex flex-col items-center text-center gap-4">
            {/* Avatar Circle */}
            <div className="relative">
              {displayedAvatarUrl ? (
                <img
                  src={displayedAvatarUrl}
                  alt={profile?.nama || 'Foto Profil'}
                  onError={() => setAvatarLoadError(true)}
                  className="w-28 h-28 rounded-full object-cover border-2 border-luxury-gold shadow-card"
                />
              ) : (
                <div className="w-28 h-28 rounded-full bg-luxury-black text-luxury-gold border-2 border-luxury-gold flex items-center justify-center text-3xl font-bold tracking-wider select-none shadow-card">
                  {initials}
                </div>
              )}

              {previewUrl && (
                <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-badge bg-luxury-gold text-luxury-black text-[10px] font-bold whitespace-nowrap shadow-sm">
                  Preview
                </span>
              )}
            </div>

            {/* Identity Details */}
            <div className="flex flex-col items-center gap-1 w-full">
              <h2 className="text-lg font-bold text-luxury-black truncate max-w-full">
                {profile?.nama || 'Pengguna'}
              </h2>
              <p className="text-xs text-luxury-gray-dark truncate max-w-full">
                {profile?.email || '-'}
              </p>
              <span className="mt-1.5 px-2.5 py-1 rounded-badge bg-luxury-black text-luxury-gold text-[11px] font-semibold uppercase tracking-wider">
                {formatRoleLabel(profile?.role)}
              </span>
            </div>

            {/* Hidden File Input */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileSelect}
              className="hidden"
            />

            {/* Upload / Preview Action Buttons */}
            <div className="w-full pt-3 border-t border-outline-variant/60 flex flex-col gap-2.5">
              {previewUrl ? (
                <div className="flex items-center gap-2.5 w-full">
                  <button
                    type="button"
                    onClick={handleCancelPhotoPreview}
                    disabled={isUploading}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-btn bg-luxury-gray-light border border-outline-variant text-luxury-black text-xs font-semibold hover:border-luxury-black transition-colors disabled:opacity-50"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>Batal</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleSavePhoto}
                    disabled={isUploading}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-btn bg-luxury-gold text-luxury-black text-xs font-bold hover:bg-luxury-gold-hover transition-colors disabled:opacity-50"
                  >
                    {isUploading ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>Mengunggah...</span>
                      </>
                    ) : (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Simpan Foto</span>
                      </>
                    )}
                  </button>
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row gap-2.5 w-full">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isUploading || isRemoving}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-btn bg-luxury-black text-white text-xs font-semibold hover:bg-primary-hover transition-colors disabled:opacity-50"
                  >
                    <Camera className="w-3.5 h-3.5 text-luxury-gold" />
                    <span>Ganti Foto</span>
                  </button>

                  {profile?.foto_profil && (
                    <button
                      type="button"
                      onClick={handleRemovePhoto}
                      disabled={isRemoving || isUploading}
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-btn bg-white border border-outline-variant text-error text-xs font-semibold hover:bg-error-container/30 hover:border-error/40 transition-colors disabled:opacity-50"
                    >
                      {isRemoving ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Trash2 className="w-3.5 h-3.5" />
                      )}
                      <span>Hapus Foto</span>
                    </button>
                  )}
                </div>
              )}

              <p className="text-[11px] text-luxury-gray leading-relaxed">
                Format JPG, PNG, atau WEBP. Ukuran maksimal 2 MB.
              </p>
            </div>
          </div>
        </div>

        {/* 4 & 5. Personal Information Form & Account Information */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          <form
            onSubmit={handleSaveProfile}
            className="rounded-card bg-white border border-outline-variant shadow-card p-6 flex flex-col gap-5"
          >
            <div className="border-b border-outline-variant/60 pb-3">
              <h2 className="text-base font-bold text-luxury-black">Informasi Pribadi</h2>
              <p className="text-xs text-luxury-gray-dark mt-0.5">
                Perbarui nama tampilan dan nomor telepon aktif Anda.
              </p>
            </div>

            <div className="flex flex-col gap-4 text-xs">
              {/* Nama Lengkap (Editable) */}
              <div className="flex flex-col gap-1.5">
                <label htmlFor="profile_nama" className="font-semibold text-luxury-black">
                  Nama Lengkap <span className="text-error">*</span>
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-luxury-gray absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="profile_nama"
                    type="text"
                    value={formData.nama}
                    onChange={(e) => {
                      setFormData((prev) => ({ ...prev, nama: e.target.value }));
                      if (formErrors.nama) setFormErrors((prev) => ({ ...prev, nama: '' }));
                    }}
                    placeholder="Masukkan nama lengkap Anda"
                    className={`w-full pl-10 pr-3.5 py-2.5 rounded-input bg-luxury-gray-light border text-luxury-black text-xs focus:outline-none focus:ring-1 ${
                      formErrors.nama
                        ? 'border-error focus:border-error focus:ring-error'
                        : 'border-outline-variant focus:border-luxury-gold focus:ring-luxury-gold'
                    }`}
                  />
                </div>
                {formErrors.nama && (
                  <span className="text-[11px] text-error font-medium">{formErrors.nama}</span>
                )}
              </div>

              {/* Nomor Telepon (Editable) */}
              <div className="flex flex-col gap-1.5">
                <label htmlFor="profile_no_hp" className="font-semibold text-luxury-black">
                  Nomor Telepon / WhatsApp
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-luxury-gray absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="profile_no_hp"
                    type="tel"
                    value={formData.no_hp}
                    onChange={(e) => {
                      setFormData((prev) => ({ ...prev, no_hp: e.target.value }));
                      if (formErrors.no_hp) setFormErrors((prev) => ({ ...prev, no_hp: '' }));
                    }}
                    placeholder="Contoh: 081234567890"
                    className={`w-full pl-10 pr-3.5 py-2.5 rounded-input bg-luxury-gray-light border text-luxury-black text-xs focus:outline-none focus:ring-1 ${
                      formErrors.no_hp
                        ? 'border-error focus:border-error focus:ring-error'
                        : 'border-outline-variant focus:border-luxury-gold focus:ring-luxury-gold'
                    }`}
                  />
                </div>
                {formErrors.no_hp && (
                  <span className="text-[11px] text-error font-medium">{formErrors.no_hp}</span>
                )}
              </div>

              {/* Account Information (Read-only) */}
              <div className="pt-3 border-t border-outline-variant/60 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="font-semibold text-luxury-gray-dark">Email Akun</label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-luxury-gray absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      value={profile?.email || ''}
                      readOnly
                      disabled
                      className="w-full pl-10 pr-3.5 py-2.5 rounded-input bg-surface-container-high border border-outline-variant text-luxury-gray-dark text-xs cursor-not-allowed"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="font-semibold text-luxury-gray-dark">Role Pengguna</label>
                  <div className="relative">
                    <Shield className="w-4 h-4 text-luxury-gold absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={formatRoleLabel(profile?.role)}
                      readOnly
                      disabled
                      className="w-full pl-10 pr-3.5 py-2.5 rounded-input bg-surface-container-high border border-outline-variant text-luxury-black font-semibold text-xs cursor-not-allowed"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* 6. Action Buttons */}
            <div className="flex items-center justify-end gap-3 pt-4 border-t border-outline-variant/60">
              <button
                type="button"
                onClick={handleResetForm}
                disabled={isSaving || !hasFormChanges}
                className="px-4 py-2.5 rounded-btn bg-white border border-outline-variant text-luxury-black text-xs font-semibold hover:border-luxury-black transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={isSaving || !hasFormChanges}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-btn bg-luxury-gold text-luxury-black text-xs font-bold hover:bg-luxury-gold-hover transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Menyimpan...</span>
                  </>
                ) : (
                  <>
                    <Save className="w-3.5 h-3.5" />
                    <span>Simpan Perubahan</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
