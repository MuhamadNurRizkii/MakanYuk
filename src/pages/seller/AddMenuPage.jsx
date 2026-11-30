import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { createMenu } from '../../services/menuService';
import { getCategories } from '../../services/categoryService';
import { 
  ArrowLeft, 
  Upload, 
  X, 
  Loader2, 
  AlertCircle 
} from 'lucide-react';

const AddMenuPage = () => {
  const navigate = useNavigate();
  const { showToast, fetchMenus } = useApp();

  const [categories, setCategories] = useState([]);
  const [loadingCategories, setLoadingCategories] = useState(true);

  const [name, setName] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('30');
  const [description, setDescription] = useState('');
  
  // State untuk file foto dan preview
  const [fotoFile, setFotoFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Fetch daftar kategori dari Supabase
  useEffect(() => {
    const fetchCats = async () => {
      try {
        setLoadingCategories(true);
        const data = await getCategories();
        setCategories(data);
        if (data.length > 0) {
          setCategoryId(data[0].id_kategori);
        }
      } catch (err) {
        console.error("Gagal memuat kategori:", err);
        // Fallback localStorage jika offline
        try {
          const saved = localStorage.getItem('kantinkita_categories');
          if (saved) {
            const parsed = JSON.parse(saved);
            setCategories(parsed);
            if (parsed.length > 0) setCategoryId(parsed[0].id_kategori);
          }
        } catch (e) {
          console.error(e);
        }
      } finally {
        setLoadingCategories(false);
      }
    };

    fetchCats();
  }, []);

  // Handle pemilihan file foto
  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validasi tipe file
    const allowed = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowed.includes(file.type)) {
      showToast("Format foto harus JPG, PNG, atau WebP.", "error");
      return;
    }

    // Validasi ukuran (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      showToast("Ukuran foto maksimal 5 MB.", "error");
      return;
    }

    setFotoFile(file);
    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);
  };

  const handleRemovePhoto = () => {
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
      await createMenu({
        id_kategori: Number(categoryId),
        nama_menu: name.trim(),
        deskripsi: description.trim(),
        harga: Number(price),
        stok: Number(stock) || 0,
        tersedia: Number(stock) > 0,
        fotoFile: fotoFile
      });

      if (fetchMenus) {
        await fetchMenus();
      }

      showToast(`Menu "${name.trim()}" berhasil ditambahkan!`, "success");
      navigate('/seller/menu');
    } catch (err) {
      console.error("Gagal menambahkan menu:", err);
      const msg = err.message || "Gagal menyimpan menu baru.";
      setErrorMessage(msg);
      showToast(msg, "error");
    } finally {
      setIsSubmitting(false);
    }
  };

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
            Tambah Menu Makanan Baru
          </h1>
          <p className="text-xs text-on-surface-variant">
            Isi formulir lengkap untuk mempublikasikan menu hidangan ke platform KantinKita.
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
        {/* Photo Input (Upload File) */}
        <div className="flex flex-col gap-2">
          <label className="font-bold text-on-surface uppercase tracking-wider">
            Foto Menu Hidangan
          </label>
          <div className="flex flex-col sm:flex-row items-center gap-4 p-4 rounded-2xl bg-surface-container-low border border-surface-container">
            <div className="relative w-28 h-28 rounded-2xl overflow-hidden border border-surface-container shadow-sm bg-surface-container shrink-0 flex items-center justify-center">
              {previewUrl ? (
                <>
                  <img
                    src={previewUrl}
                    alt="Preview Menu"
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={handleRemovePhoto}
                    className="absolute top-1.5 right-1.5 p-1 rounded-full bg-inverse-surface/70 text-white hover:bg-error transition-colors"
                    title="Hapus Foto"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </>
              ) : (
                <div className="flex flex-col items-center justify-center text-on-surface-variant opacity-60">
                  <Upload className="w-8 h-8 mb-1" />
                  <span className="text-[10px] font-semibold">Pilih Foto</span>
                </div>
              )}
            </div>

            <div className="flex flex-col gap-2 flex-1 w-full">
              <span className="font-semibold text-on-surface">Unggah Gambar Menu:</span>
              <input
                type="file"
                id="menuFotoInput"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileChange}
                className="hidden"
              />
              <label
                htmlFor="menuFotoInput"
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-surface-container-lowest border border-outline-variant/40 hover:bg-surface-container text-primary font-bold text-xs cursor-pointer shadow-sm w-fit transition-all"
              >
                <Upload className="w-4 h-4" />
                <span>{fotoFile ? 'Ganti Berkas Foto' : 'Pilih File dari Perangkat'}</span>
              </label>
              <span className="text-[11px] text-on-surface-variant leading-relaxed">
                Format yang didukung: JPG, PNG, atau WebP. Maksimal ukuran file 5 MB.
              </span>
            </div>
          </div>
        </div>

        {/* Basic Information */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2 flex flex-col gap-1.5">
            <label className="font-bold text-on-surface">Nama Menu <span className="text-error">*</span></label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: Ayam Geprek Sambal Matah"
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
              placeholder="15000"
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
              placeholder="30"
              min="0"
              className="p-3 rounded-xl bg-surface-container-low border border-outline-variant/30 text-on-surface text-xs focus:outline-none focus:ring-2 focus:ring-primary font-medium"
            />
          </div>

          <div className="sm:col-span-2 flex flex-col gap-1.5">
            <label className="font-bold text-on-surface">Deskripsi Hidangan</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Jelaskan cita rasa makanan, bumbu khas, atau lauk pendamping..."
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
            className="px-6 py-2.5 rounded-xl bg-primary-container text-on-primary font-bold shadow-md hover:bg-primary transition-all active:scale-95 disabled:opacity-50 flex items-center gap-2"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Menyimpan Menu...</span>
              </>
            ) : (
              <span>Simpan & Publikasikan</span>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddMenuPage;
