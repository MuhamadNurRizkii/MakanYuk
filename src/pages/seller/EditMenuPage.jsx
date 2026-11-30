import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { 
  getMenuById, 
  updateMenu as updateMenuService, 
  getMenuImageUrl 
} from '../../services/menuService';
import { getCategories } from '../../services/categoryService';
import { 
  ArrowLeft, 
  Save, 
  Upload, 
  X, 
  Loader2, 
  UtensilsCrossed, 
  AlertCircle 
} from 'lucide-react';

const EditMenuPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast, fetchMenus, menus } = useApp();

  const [categories, setCategories] = useState([]);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [loadingMenu, setLoadingMenu] = useState(true);
  const [menuNotFound, setMenuNotFound] = useState(false);

  const [name, setName] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('30');
  const [description, setDescription] = useState('');
  const [available, setAvailable] = useState(true);

  // State gambar
  const [existingFotoPath, setExistingFotoPath] = useState(null);
  const [fotoFile, setFotoFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Helper resolusi foto yang ada
  const resolveExistingImage = (foto) => {
    if (!foto) return "/assets/images/img_04.png";
    if (foto.startsWith("http://") || foto.startsWith("https://") || foto.startsWith("/assets/")) {
      return foto;
    }
    const publicUrl = getMenuImageUrl(foto);
    return publicUrl || "/assets/images/img_04.png";
  };

  // Fetch Kategori dan Detail Menu secara bersamaan
  useEffect(() => {
    const initData = async () => {
      try {
        setLoadingCategories(true);
        setLoadingMenu(true);

        const [catsRes, menuRes] = await Promise.allSettled([
          getCategories(),
          getMenuById(Number(id))
        ]);

        if (catsRes.status === 'fulfilled') {
          setCategories(catsRes.value);
        }

        if (menuRes.status === 'fulfilled' && menuRes.value) {
          const m = menuRes.value;
          setName(m.nama_menu || '');
          setCategoryId(m.id_kategori || '');
          setPrice(m.harga ?? '');
          setStock(m.stok ?? 0);
          setDescription(m.deskripsi || '');
          setAvailable(m.tersedia ?? true);
          setExistingFotoPath(m.foto);
        } else {
          // Coba fallback ke memory cache AppContext jika ada
          const found = menus?.find(item => (item.id_menu || item.id) === Number(id));
          if (found) {
            setName(found.nama_menu || found.name || '');
            setCategoryId(found.id_kategori || '');
            setPrice(found.harga ?? found.price ?? '');
            setStock(found.stok ?? found.stock ?? 0);
            setDescription(found.deskripsi ?? found.description ?? '');
            setAvailable(found.tersedia ?? found.available ?? true);
            setExistingFotoPath(found.foto || found.image);
          } else {
            setMenuNotFound(true);
          }
        }
      } catch (err) {
        console.error("Gagal memuat data menu:", err);
        setMenuNotFound(true);
      } finally {
        setLoadingCategories(false);
        setLoadingMenu(false);
      }
    };

    initData();
  }, [id]);

  // Handle pemilihan foto baru
  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowed = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowed.includes(file.type)) {
      showToast("Format foto harus JPG, PNG, atau WebP.", "error");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      showToast("Ukuran foto maksimal 5 MB.", "error");
      return;
    }

    setFotoFile(file);
    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);
  };

  const handleCancelNewPhoto = () => {
    setFotoFile(null);
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (!name.trim() || !price || !categoryId) {
      setErrorMessage("Mohon lengkapi nama menu, kategori, dan harga.");
      showToast("Mohon lengkapi nama menu, kategori, dan harga.", "error");
      return;
    }

    setIsSubmitting(true);
    try {
      await updateMenuService(Number(id), {
        id_kategori: Number(categoryId),
        nama_menu: name.trim(),
        deskripsi: description.trim(),
        harga: Number(price),
        stok: Number(stock) || 0,
        tersedia: available,
        fotoFile: fotoFile // Jika ada foto baru yang dipilih
      });

      if (fetchMenus) {
        await fetchMenus();
      }

      showToast(`Menu "${name.trim()}" berhasil diperbarui!`, "success");
      navigate('/seller/menu');
    } catch (err) {
      console.error("Gagal memperbarui menu:", err);
      const msg = err.message || "Gagal memperbarui menu.";
      setErrorMessage(msg);
      showToast(msg, "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loadingMenu) {
    return (
      <div className="max-w-[800px] mx-auto flex flex-col items-center gap-4 py-16 text-center">
        <Loader2 className="w-10 h-10 text-primary animate-spin" />
        <p className="text-xs text-on-surface-variant">Memuat data menu...</p>
      </div>
    );
  }

  if (menuNotFound) {
    return (
      <div className="max-w-[800px] mx-auto flex flex-col items-center gap-4 py-16 text-center">
        <UtensilsCrossed className="w-12 h-12 text-on-surface-variant opacity-50" />
        <h2 className="text-xl font-bold text-on-surface">Menu Tidak Ditemukan</h2>
        <p className="text-xs text-on-surface-variant">Menu dengan ID #{id} tidak ada dalam daftar katalog.</p>
        <Link
          to="/seller/menu"
          className="mt-2 px-5 py-2.5 rounded-xl bg-primary text-on-primary text-xs font-bold"
        >
          Kembali ke Daftar Menu
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-[800px] mx-auto flex flex-col gap-6 pb-20">
      {/* Top Navigation & Title */}
      <div className="flex items-center gap-3">
        <Link
          to="/seller/menu"
          className="p-2 rounded-xl bg-surface-container hover:bg-surface-container-high transition-colors text-on-surface"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-primary font-headline-md">
            Edit Menu Hidangan
          </h1>
          <p className="text-xs text-on-surface-variant">
            Perbarui rincian harga, foto, kategori, dan ketersediaan menu #{id}
          </p>
        </div>
      </div>

      {errorMessage && (
        <div className="p-4 rounded-2xl bg-error-container text-on-error-container text-xs flex items-center gap-3 border border-error/20">
          <AlertCircle className="w-5 h-5 text-error shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Main Form */}
      <form onSubmit={handleSubmit} className="p-6 sm:p-8 rounded-3xl bg-surface-container-lowest border border-surface-container shadow-sm flex flex-col gap-6 text-xs">
        {/* Photo Input */}
        <div className="flex flex-col gap-2">
          <label className="font-bold text-on-surface uppercase tracking-wider">
            Foto Menu Hidangan
          </label>
          <div className="flex flex-col sm:flex-row items-center gap-4 p-4 rounded-2xl bg-surface-container-low border border-surface-container">
            <div className="relative w-28 h-28 rounded-2xl overflow-hidden border border-surface-container shadow-sm bg-surface-container shrink-0 flex items-center justify-center">
              <img
                src={previewUrl || resolveExistingImage(existingFotoPath)}
                alt="Preview Menu"
                className="w-full h-full object-cover"
                onError={(e) => { e.target.src = '/assets/images/img_04.png'; }}
              />
              {previewUrl && (
                <button
                  type="button"
                  onClick={handleCancelNewPhoto}
                  className="absolute top-1.5 right-1.5 p-1 rounded-full bg-inverse-surface/70 text-white hover:bg-error transition-colors"
                  title="Batalkan Foto Baru"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="flex flex-col gap-2 flex-1 w-full">
              <span className="font-semibold text-on-surface">
                {previewUrl ? 'Foto baru dipilih (belum tersimpan)' : 'Foto hidangan saat ini:'}
              </span>
              <input
                type="file"
                id="editMenuFotoInput"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileChange}
                className="hidden"
              />
              <label
                htmlFor="editMenuFotoInput"
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-surface-container-lowest border border-outline-variant/40 hover:bg-surface-container text-primary font-bold text-xs cursor-pointer shadow-sm w-fit transition-all"
              >
                <Upload className="w-4 h-4" />
                <span>{previewUrl ? 'Ganti Berkas Lain' : 'Unggah Foto Baru'}</span>
              </label>
              <span className="text-[11px] text-on-surface-variant leading-relaxed">
                Pilih file jika ingin mengganti foto. Format JPG, PNG, atau WebP (maksimal 5 MB).
              </span>
            </div>
          </div>
        </div>

        {/* Form Fields */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2 flex flex-col gap-1.5">
            <label className="font-bold text-on-surface">Nama Menu <span className="text-error">*</span></label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="p-3 rounded-xl bg-surface-container-low border border-outline-variant/30 text-on-surface text-xs focus:outline-none focus:ring-2 focus:ring-primary font-medium"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="font-bold text-on-surface">Kategori Menu <span className="text-error">*</span></label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              required
              disabled={loadingCategories}
              className="p-3 rounded-xl bg-surface-container-low border border-outline-variant/30 text-on-surface text-xs focus:outline-none focus:ring-2 focus:ring-primary font-medium disabled:opacity-50"
            >
              {loadingCategories ? (
                <option value="">Memuat kategori...</option>
              ) : categories.length === 0 ? (
                <option value="">Belum ada kategori</option>
              ) : (
                categories.map((cat) => (
                  <option key={cat.id_kategori} value={cat.id_kategori}>
                    {cat.nama_kategori}
                  </option>
                ))
              )}
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="font-bold text-on-surface">Harga Jual (Rp) <span className="text-error">*</span></label>
            <input
              type="number"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              required
              min="0"
              step="500"
              className="p-3 rounded-xl bg-surface-container-low border border-outline-variant/30 text-on-surface text-xs focus:outline-none focus:ring-2 focus:ring-primary font-medium"
            />
          </div>

          <div className="sm:col-span-2 flex flex-col gap-1.5">
            <label className="font-bold text-on-surface">Kapasitas Porsi / Stok</label>
            <input
              type="number"
              value={stock}
              onChange={(e) => setStock(e.target.value)}
              min="0"
              className="p-3 rounded-xl bg-surface-container-low border border-outline-variant/30 text-on-surface text-xs focus:outline-none focus:ring-2 focus:ring-primary font-medium"
            />
          </div>

          <div className="sm:col-span-2 flex flex-col gap-1.5">
            <label className="font-bold text-on-surface">Status Ketersediaan</label>
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="availability"
                  checked={available === true}
                  onChange={() => setAvailable(true)}
                  className="text-primary focus:ring-primary"
                />
                <span className="font-semibold text-primary">Tersedia (Bisa Dipesan)</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="availability"
                  checked={available === false}
                  onChange={() => setAvailable(false)}
                  className="text-error focus:ring-error"
                />
                <span className="font-semibold text-error">Habis Sementara</span>
              </label>
            </div>
          </div>

          <div className="sm:col-span-2 flex flex-col gap-1.5">
            <label className="font-bold text-on-surface">Deskripsi Hidangan</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="p-3 rounded-xl bg-surface-container-low border border-outline-variant/30 text-on-surface text-xs focus:outline-none focus:ring-2 focus:ring-primary font-medium"
            />
          </div>
        </div>

        {/* Buttons */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-surface-container">
          <Link
            to="/seller/menu"
            className="px-5 py-2.5 rounded-xl bg-surface-container text-on-surface hover:bg-surface-container-high font-semibold transition-colors"
          >
            Batal
          </Link>
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-6 py-2.5 rounded-xl bg-primary-container text-on-primary font-bold shadow-md hover:bg-primary transition-all active:scale-95 flex items-center gap-2 disabled:opacity-50"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Menyimpan Perubahan...</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>Simpan Perubahan</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default EditMenuPage;
