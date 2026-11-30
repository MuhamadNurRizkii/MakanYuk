import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { 
  getCategories, 
  createCategory, 
  updateCategory, 
  deleteCategory 
} from '../../services/categoryService';
import { 
  ChevronRight, 
  Store, 
  FolderTree, 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  FolderOpen, 
  RotateCcw, 
  AlertCircle, 
  X, 
  Loader2, 
  CheckCircle2, 
  Database 
} from 'lucide-react';

const CategoryManagementPage = () => {
  const { sellerProfile, showToast } = useApp();

  // State
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  // Modals state
  const [modalType, setModalType] = useState(null); // 'add' | 'edit' | 'delete' | null
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [categoryNameInput, setCategoryNameInput] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Fetch categories on mount
  const fetchCategoryList = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getCategories();
      setCategories(data);
    } catch (err) {
      console.error("Gagal memuat kategori:", err);
      // Fallback ke localStorage jika Supabase offline / error
      try {
        const saved = localStorage.getItem('kantinkita_categories');
        if (saved) {
          setCategories(JSON.parse(saved));
        } else {
          // Inisialisasi awal jika kosong
          const initial = [
            { id_kategori: 1, nama_kategori: 'Nasi & Lauk' },
            { id_kategori: 2, nama_kategori: 'Mie & Pasta' },
            { id_kategori: 3, nama_kategori: 'Camilan' },
            { id_kategori: 4, nama_kategori: 'Minuman' }
          ];
          setCategories(initial);
          localStorage.setItem('kantinkita_categories', JSON.stringify(initial));
        }
      } catch (localErr) {
        setError(err.message || 'Gagal mengambil data kategori.');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategoryList();
  }, []);

  // Filtered categories by search
  const filteredCategories = useMemo(() => {
    if (!searchTerm.trim()) return categories;
    const q = searchTerm.toLowerCase().trim();
    return categories.filter(cat => 
      (cat.nama_kategori || '').toLowerCase().includes(q)
    );
  }, [categories, searchTerm]);

  // Open Modal Helpers
  const handleOpenAdd = () => {
    setCategoryNameInput('');
    setModalType('add');
  };

  const handleOpenEdit = (category) => {
    setSelectedCategory(category);
    setCategoryNameInput(category.nama_kategori || '');
    setModalType('edit');
  };

  const handleOpenDelete = (category) => {
    setSelectedCategory(category);
    setModalType('delete');
  };

  const handleCloseModal = () => {
    setModalType(null);
    setSelectedCategory(null);
    setCategoryNameInput('');
  };

  // Submit Add
  const handleSubmitAdd = async (e) => {
    e.preventDefault();
    const nama = categoryNameInput.trim();
    if (!nama) {
      showToast("Nama kategori wajib diisi.", "error");
      return;
    }

    setSubmitting(true);
    try {
      try {
        const newCat = await createCategory(nama);
        setCategories(prev => [...prev, newCat].sort((a, b) => a.nama_kategori.localeCompare(b.nama_kategori)));
      } catch (sbErr) {
        // Fallback local state & localStorage jika gagal
        console.warn("Menggunakan local fallback:", sbErr);
        const newId = categories.length ? Math.max(...categories.map(c => c.id_kategori || 0)) + 1 : 1;
        const localCat = { id_kategori: newId, nama_kategori: nama };
        const updated = [...categories, localCat].sort((a, b) => a.nama_kategori.localeCompare(b.nama_kategori));
        setCategories(updated);
        localStorage.setItem('kantinkita_categories', JSON.stringify(updated));
      }

      showToast(`Kategori "${nama}" berhasil ditambahkan!`, "success");
      handleCloseModal();
    } catch (err) {
      showToast(err.message || "Gagal menambahkan kategori.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  // Submit Edit
  const handleSubmitEdit = async (e) => {
    e.preventDefault();
    const nama = categoryNameInput.trim();
    if (!nama) {
      showToast("Nama kategori wajib diisi.", "error");
      return;
    }

    setSubmitting(true);
    try {
      const id = selectedCategory.id_kategori;
      try {
        const updated = await updateCategory(id, nama);
        setCategories(prev => prev.map(c => c.id_kategori === id ? { ...c, nama_kategori: nama } : c).sort((a, b) => a.nama_kategori.localeCompare(b.nama_kategori)));
      } catch (sbErr) {
        console.warn("Menggunakan local fallback:", sbErr);
        const updated = categories.map(c => c.id_kategori === id ? { ...c, nama_kategori: nama } : c).sort((a, b) => a.nama_kategori.localeCompare(b.nama_kategori));
        setCategories(updated);
        localStorage.setItem('kantinkita_categories', JSON.stringify(updated));
      }

      showToast(`Kategori berhasil diubah menjadi "${nama}"!`, "success");
      handleCloseModal();
    } catch (err) {
      showToast(err.message || "Gagal memperbarui kategori.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  // Submit Delete
  const handleConfirmDelete = async () => {
    if (!selectedCategory) return;
    setSubmitting(true);
    const id = selectedCategory.id_kategori;
    const nama = selectedCategory.nama_kategori;

    try {
      try {
        await deleteCategory(id);
      } catch (sbErr) {
        console.warn("Menggunakan local fallback:", sbErr);
      }
      const updated = categories.filter(c => c.id_kategori !== id);
      setCategories(updated);
      localStorage.setItem('kantinkita_categories', JSON.stringify(updated));

      showToast(`Kategori "${nama}" berhasil dihapus.`, "info");
      handleCloseModal();
    } catch (err) {
      showToast(err.message || "Gagal menghapus kategori.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col w-full pb-16">
      {/* Page Header & Metadata Badge Section */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
        <div>
          {/* Breadcrumb */}
          <nav className="flex items-center gap-1.5 text-on-surface-variant text-xs mb-1">
            <Link to="/seller/dashboard" className="hover:text-primary transition-colors">Portal Penjual</Link>
            <ChevronRight className="w-3.5 h-3.5 text-outline" />
            <span className="text-primary font-semibold">Kelola Kategori</span>
          </nav>
          {/* Title & Description */}
          <h1 className="text-2xl font-bold text-primary font-headline-md tracking-tight">
            Kelola Kategori Kantin
          </h1>
          <p className="text-xs text-on-surface-variant mt-0.5">
            Atur kategori untuk mengelompokkan menu makanan dan minuman di loket KantinKita.
          </p>
        </div>

        {/* Metadata Badges */}
        <div className="flex items-center gap-3 flex-wrap">
          <div className="bg-surface-container-lowest px-4 py-2.5 rounded-2xl shadow-sm border border-surface-container flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-primary-fixed flex items-center justify-center text-on-primary-fixed">
              <Store className="w-5 h-5 text-primary" />
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] text-on-surface-variant uppercase font-bold tracking-wider">Loket Aktif</span>
              <span className="text-xs text-on-surface font-bold">{sellerProfile.storeName || "KantinKita"} • Lt. 1</span>
            </div>
          </div>

          <div className="bg-surface-container-lowest px-4 py-2.5 rounded-2xl shadow-sm border border-surface-container flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-secondary-fixed flex items-center justify-center text-on-secondary-fixed">
              <FolderTree className="w-5 h-5 text-secondary" />
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] text-on-surface-variant uppercase font-bold tracking-wider">Total Terdaftar</span>
              <span className="text-xs text-secondary font-bold">{categories.length} Kategori</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Card Container */}
      <div className="bg-surface-container-lowest rounded-3xl border border-surface-container shadow-sm overflow-hidden flex flex-col">
        {/* Card Header Area */}
        <div className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-surface-container">
          <div>
            <h2 className="text-base font-bold text-on-surface font-headline-sm">Daftar Kategori</h2>
            <p className="text-xs text-on-surface-variant mt-0.5">
              Kelola kategori hidangan untuk mempermudah mahasiswa menemukan menu di aplikasi KantinKita.
            </p>
          </div>
          <button 
            type="button"
            onClick={handleOpenAdd}
            className="inline-flex items-center justify-center gap-2 bg-primary-container hover:bg-primary text-on-primary px-5 py-2.5 rounded-2xl text-xs font-bold shadow-md transition-all active:scale-95 shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Kategori</span>
          </button>
        </div>

        {/* Filter & Control Bar */}
        <div className="p-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3 bg-surface-container-low/50 border-b border-surface-container">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-on-surface-variant" />
            <input 
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Cari nama kategori..."
              className="w-full pl-9 pr-8 py-2 rounded-xl bg-surface-container-lowest border border-outline-variant/30 text-xs text-on-surface focus:outline-none focus:ring-2 focus:ring-primary shadow-sm"
            />
            {searchTerm && (
              <button 
                type="button" 
                onClick={() => setSearchTerm('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-on-surface"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="w-full sm:w-auto flex items-center justify-end">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-fixed/40 text-primary text-[11px] font-bold">
              <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
              <span>{filteredCategories.length} Kategori Aktif</span>
            </span>
          </div>
        </div>

        {/* CONTENT STATES */}
        {loading ? (
          /* Loading State (Shimmer Skeleton) */
          <div className="w-full overflow-x-auto p-4">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-surface-container text-on-surface-variant font-bold uppercase tracking-wider">
                  <th className="py-3 px-4 w-16 text-center">No</th>
                  <th className="py-3 px-4">Nama Kategori</th>
                  <th className="py-3 px-4 w-36 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-container animate-pulse">
                {[1, 2, 3, 4].map(idx => (
                  <tr key={idx} className="bg-surface-container-lowest">
                    <td className="py-4 px-4 text-center">
                      <div className="h-4 w-5 bg-surface-container rounded mx-auto"></div>
                    </td>
                    <td className="py-4 px-4">
                      <div className="h-4 w-44 bg-surface-container rounded"></div>
                    </td>
                    <td className="py-4 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <div className="h-6 w-12 bg-surface-container rounded-lg"></div>
                        <div className="h-6 w-12 bg-surface-container rounded-lg"></div>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : error ? (
          /* Error State */
          <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
            <div className="w-16 h-16 rounded-2xl bg-error-container text-error flex items-center justify-center mb-3">
              <AlertCircle className="w-8 h-8" />
            </div>
            <h3 className="text-base font-bold text-on-surface">Gagal memuat kategori</h3>
            <p className="text-xs text-on-surface-variant max-w-sm mt-1 mb-5">
              {error}
            </p>
            <button 
              type="button" 
              onClick={fetchCategoryList}
              className="inline-flex items-center gap-1.5 bg-primary-container text-on-primary px-5 py-2.5 rounded-xl text-xs font-bold hover:bg-primary transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Coba Lagi</span>
            </button>
          </div>
        ) : categories.length === 0 ? (
          /* Empty State (No Categories Yet) */
          <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
            <div className="w-16 h-16 rounded-2xl bg-surface-container flex items-center justify-center text-on-surface-variant mb-3 opacity-60">
              <FolderOpen className="w-8 h-8" />
            </div>
            <h3 className="text-base font-bold text-on-surface">Belum ada kategori</h3>
            <p className="text-xs text-on-surface-variant max-w-sm mt-1 mb-5">
              Mulai dengan menambahkan kategori pertama untuk menu KantinKita agar pesanan tertata rapi.
            </p>
            <button 
              type="button"
              onClick={handleOpenAdd}
              className="inline-flex items-center gap-2 bg-primary-container hover:bg-primary text-on-primary px-5 py-2.5 rounded-2xl text-xs font-bold shadow-md transition-all active:scale-95"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Kategori Pertama</span>
            </button>
          </div>
        ) : filteredCategories.length === 0 ? (
          /* Search Empty State */
          <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
            <div className="w-16 h-16 rounded-2xl bg-surface-container flex items-center justify-center text-secondary mb-3">
              <Search className="w-8 h-8" />
            </div>
            <h3 className="text-base font-bold text-on-surface">Kategori tidak ditemukan</h3>
            <p className="text-xs text-on-surface-variant max-w-sm mt-1 mb-5">
              Tidak ada kategori yang cocok dengan kata kunci "{searchTerm}". Silakan periksa kembali kata kunci Anda.
            </p>
            <button 
              type="button"
              onClick={() => setSearchTerm('')}
              className="inline-flex items-center gap-1.5 bg-surface-container text-on-surface hover:bg-surface-container-high px-4 py-2 rounded-xl text-xs font-semibold transition-all"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Pencarian</span>
            </button>
          </div>
        ) : (
          /* Normal State: Table View */
          <div className="w-full overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-surface-container text-on-surface-variant font-bold border-b border-surface-container">
                  <th className="py-3.5 px-6 w-16 text-center">No</th>
                  <th className="py-3.5 px-6">Nama Kategori</th>
                  <th className="py-3.5 px-6 w-44 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-container">
                {filteredCategories.map((item, idx) => (
                  <tr key={item.id_kategori || idx} className="hover:bg-surface-container-low/70 transition-colors group">
                    <td className="py-4 px-6 text-center font-bold text-on-surface-variant">
                      {idx + 1}
                    </td>
                    <td className="py-4 px-6">
                      <span className="font-bold text-sm text-on-surface group-hover:text-primary transition-colors">
                        {item.nama_kategori}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-right">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        <button 
                          type="button"
                          onClick={() => handleOpenEdit(item)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-primary hover:bg-primary-fixed/40 font-semibold transition-colors"
                          title="Edit Kategori"
                        >
                          <Edit className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>
                        <button 
                          type="button"
                          onClick={() => handleOpenDelete(item)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-error hover:bg-error-container font-semibold transition-colors"
                          title="Hapus Kategori"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Hapus</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Table Info Footer */}
            <div className="px-6 py-4 bg-surface-container-lowest border-t border-surface-container flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-on-surface-variant">
              <span>
                Menampilkan <strong className="text-on-surface font-semibold">{filteredCategories.length}</strong> dari <strong className="text-on-surface font-semibold">{categories.length}</strong> total kategori
              </span>
              <div className="inline-flex items-center gap-1 text-[11px] text-on-surface-variant font-medium">
                <CheckCircle2 className="w-3.5 h-3.5 text-primary" />
                <span>Kategori aktif untuk menu mahasiswa</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Information Guidance Banner */}
      <div className="mt-6 bg-surface-container-lowest border border-surface-container rounded-2xl p-4 flex items-start gap-3.5 shadow-sm">
        <div className="w-8 h-8 rounded-xl bg-primary-fixed flex items-center justify-center text-primary shrink-0 mt-0.5">
          <Database className="w-4 h-4" />
        </div>
        <div className="flex flex-col text-xs">
          <h4 className="font-bold text-on-surface">Skema Database Terpantau Sederhana & Cepat</h4>
          <p className="text-on-surface-variant mt-0.5 leading-relaxed">
            Entitas tabel kategori tersinkronisasi murni dengan atribut <code className="bg-surface-container px-1 py-0.5 rounded text-primary font-bold">id_kategori</code> dan <code className="bg-surface-container px-1 py-0.5 rounded text-primary font-bold">nama_kategori</code>. Bebas beban metadata non-primer untuk respon pemesanan loket tercepat.
          </p>
        </div>
      </div>

      {/* MODAL 1: Tambah Kategori */}
      {modalType === 'add' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-inverse-surface/50 backdrop-blur-sm" onClick={handleCloseModal}></div>
          <div className="relative w-full max-w-md bg-surface-container-lowest rounded-3xl shadow-2xl p-6 border border-surface-container flex flex-col gap-4 z-10 animate-scaleUp">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-primary-fixed flex items-center justify-center text-primary">
                  <Plus className="w-4 h-4" />
                </div>
                <h3 className="text-base font-bold text-on-surface font-headline-sm">Tambah Kategori</h3>
              </div>
              <button 
                type="button" 
                onClick={handleCloseModal}
                className="p-1 rounded-lg text-on-surface-variant hover:bg-surface-container transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-on-surface-variant">
              Tambahkan nama kategori baru untuk mengelompokkan makanan atau minuman di loket Anda.
            </p>

            <form onSubmit={handleSubmitAdd} className="flex flex-col gap-4 text-xs mt-1">
              <div className="flex flex-col gap-1.5">
                <label className="font-bold text-on-surface" htmlFor="add_nama_kategori">
                  Nama Kategori <span className="text-error">*</span>
                </label>
                <input 
                  id="add_nama_kategori"
                  type="text"
                  value={categoryNameInput}
                  onChange={(e) => setCategoryNameInput(e.target.value)}
                  placeholder="Masukkan nama kategori (contoh: Aneka Nasi Goreng)"
                  required
                  autoFocus
                  className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant/30 text-on-surface text-xs focus:outline-none focus:ring-2 focus:ring-primary shadow-sm"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-surface-container">
                <button 
                  type="button"
                  onClick={handleCloseModal}
                  disabled={submitting}
                  className="px-4 py-2.5 rounded-xl bg-surface-container hover:bg-surface-container-high text-on-surface font-semibold transition-all"
                >
                  Batal
                </button>
                <button 
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2.5 rounded-xl bg-primary-container hover:bg-primary text-on-primary font-bold shadow-md transition-all active:scale-95 disabled:opacity-50 flex items-center gap-1.5"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Menyimpan...</span>
                    </>
                  ) : (
                    <span>Simpan Kategori</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: Edit Kategori */}
      {modalType === 'edit' && selectedCategory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-inverse-surface/50 backdrop-blur-sm" onClick={handleCloseModal}></div>
          <div className="relative w-full max-w-md bg-surface-container-lowest rounded-3xl shadow-2xl p-6 border border-surface-container flex flex-col gap-4 z-10 animate-scaleUp">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-primary-fixed flex items-center justify-center text-primary">
                  <Edit className="w-4 h-4" />
                </div>
                <h3 className="text-base font-bold text-on-surface font-headline-sm">Edit Kategori</h3>
              </div>
              <button 
                type="button" 
                onClick={handleCloseModal}
                className="p-1 rounded-lg text-on-surface-variant hover:bg-surface-container transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-on-surface-variant">
              Perbarui nama kategori yang dipilih. Perubahan langsung terhubung ke menu terdaftar.
            </p>

            <form onSubmit={handleSubmitEdit} className="flex flex-col gap-4 text-xs mt-1">
              <div className="flex flex-col gap-1.5">
                <label className="font-bold text-on-surface" htmlFor="edit_nama_kategori">
                  Nama Kategori <span className="text-error">*</span>
                </label>
                <input 
                  id="edit_nama_kategori"
                  type="text"
                  value={categoryNameInput}
                  onChange={(e) => setCategoryNameInput(e.target.value)}
                  placeholder="Masukkan nama kategori"
                  required
                  autoFocus
                  className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant/30 text-on-surface text-xs focus:outline-none focus:ring-2 focus:ring-primary shadow-sm"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-surface-container">
                <button 
                  type="button"
                  onClick={handleCloseModal}
                  disabled={submitting}
                  className="px-4 py-2.5 rounded-xl bg-surface-container hover:bg-surface-container-high text-on-surface font-semibold transition-all"
                >
                  Batal
                </button>
                <button 
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2.5 rounded-xl bg-primary-container hover:bg-primary text-on-primary font-bold shadow-md transition-all active:scale-95 disabled:opacity-50 flex items-center gap-1.5"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Menyimpan...</span>
                    </>
                  ) : (
                    <span>Simpan Perubahan</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: Konfirmasi Hapus Kategori */}
      {modalType === 'delete' && selectedCategory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-inverse-surface/50 backdrop-blur-sm" onClick={handleCloseModal}></div>
          <div className="relative w-full max-w-sm bg-surface-container-lowest rounded-3xl shadow-2xl p-6 border border-surface-container flex flex-col items-center text-center gap-4 z-10 animate-scaleUp">
            <div className="w-14 h-14 rounded-full bg-error-container text-error flex items-center justify-center">
              <AlertCircle className="w-7 h-7" />
            </div>

            <div>
              <h3 className="text-base font-bold text-on-surface font-headline-sm">Hapus Kategori?</h3>
              <p className="text-xs text-on-surface-variant mt-1.5 leading-relaxed">
                Apakah kamu yakin ingin menghapus kategori <span className="font-bold text-on-surface underline decoration-error/50">"{selectedCategory.nama_kategori}"</span>? Kategori yang dihapus tidak dapat dipulihkan.
              </p>
            </div>

            <div className="flex items-center justify-center gap-3 w-full mt-1">
              <button 
                type="button"
                onClick={handleCloseModal}
                disabled={submitting}
                className="flex-1 py-2.5 rounded-xl bg-surface-container hover:bg-surface-container-high text-on-surface text-xs font-semibold transition-all"
              >
                Batal
              </button>
              <button 
                type="button"
                onClick={handleConfirmDelete}
                disabled={submitting}
                className="flex-1 py-2.5 rounded-xl bg-error hover:bg-error/90 text-on-error text-xs font-bold shadow-sm transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-1"
              >
                {submitting ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <span>Ya, Hapus</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CategoryManagementPage;
