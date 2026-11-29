import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  Check, 
  X, 
  Clock, 
  Tag, 
  Eye, 
  AlertTriangle 
} from 'lucide-react';

const MenuManagementPage = () => {
  const { menus, toggleMenuAvailability, deleteMenu } = useApp();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);

  const categories = ['Semua', 'Nasi & Lauk', 'Mie & Pasta', 'Camilan', 'Minuman'];

  const filteredMenus = menus.filter(item => {
    if (selectedCategory !== 'Semua' && item.category !== selectedCategory) return false;
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      return item.name.toLowerCase().includes(q) || item.description?.toLowerCase().includes(q);
    }
    return true;
  });

  const handleDelete = (id) => {
    deleteMenu(id);
    setDeleteConfirmId(null);
  };

  return (
    <div className="flex flex-col gap-6 pb-20">
      {/* Header with Title and Add Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-secondary">
            Katalog Toko
          </span>
          <h1 className="text-2xl font-bold text-primary font-headline-md mt-0.5">
            Kelola Menu Kantin
          </h1>
          <p className="text-xs text-on-surface-variant">
            Atur daftar hidangan, harga, ketersediaan porsi, dan waktu persiapan makanan.
          </p>
        </div>

        <Link
          to="/seller/menu/add"
          className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-primary-container text-on-primary font-bold text-xs shadow-md hover:bg-primary transition-all shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Menu Baru</span>
        </Link>
      </div>

      {/* Filter & Search Bar */}
      <div className="p-4 rounded-2xl bg-surface-container-lowest border border-surface-container shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Search */}
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-on-surface-variant" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Cari nama menu..."
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-surface-container-low border border-outline-variant/30 text-on-surface focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>

        {/* Categories */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                selectedCategory === cat
                  ? 'bg-primary-container text-on-primary shadow-sm'
                  : 'bg-surface-container text-on-surface-variant hover:text-on-surface'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Menus List / Table */}
      <div className="rounded-2xl bg-surface-container-lowest border border-surface-container shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-surface-container text-on-surface-variant font-bold border-b border-surface-container">
              <tr>
                <th className="p-4">Foto & Nama Menu</th>
                <th className="p-4">Kategori</th>
                <th className="p-4">Harga</th>
                <th className="p-4">Waktu Masak</th>
                <th className="p-4 text-center">Status Stok</th>
                <th className="p-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-container">
              {filteredMenus.map((item) => (
                <tr key={item.id} className="hover:bg-surface-container-low/60 transition-colors">
                  {/* Photo & Name */}
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-12 h-12 rounded-xl object-cover border border-surface-container shrink-0"
                      />
                      <div className="flex flex-col min-w-0">
                        <span className="font-bold text-sm text-on-surface truncate">{item.name}</span>
                        <span className="text-[11px] text-on-surface-variant line-clamp-1">{item.description}</span>
                      </div>
                    </div>
                  </td>

                  {/* Category */}
                  <td className="p-4">
                    <span className="px-2.5 py-1 rounded-md bg-surface-container text-on-surface-variant font-medium">
                      {item.category}
                    </span>
                  </td>

                  {/* Price */}
                  <td className="p-4 font-bold text-secondary text-sm">
                    Rp {item.price.toLocaleString('id-ID')}
                  </td>

                  {/* Prep Time */}
                  <td className="p-4 text-on-surface-variant">
                    <div className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{item.prepTime || "10 mnt"}</span>
                    </div>
                  </td>

                  {/* Availability Toggle */}
                  <td className="p-4 text-center">
                    <button
                      onClick={() => toggleMenuAvailability(item.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold transition-colors ${
                        item.available
                          ? 'bg-primary-fixed text-on-primary-fixed hover:bg-primary-fixed/80'
                          : 'bg-error-container text-error hover:bg-error-container/80'
                      }`}
                    >
                      <span className={`w-2 h-2 rounded-full ${item.available ? 'bg-primary' : 'bg-error'}`}></span>
                      <span>{item.available ? 'Tersedia' : 'Habis'}</span>
                    </button>
                  </td>

                  {/* Actions */}
                  <td className="p-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <Link
                        to={`/seller/menu/${item.id}/edit`}
                        className="p-2 rounded-lg text-primary hover:bg-primary-fixed/30 transition-colors"
                        title="Edit Menu"
                      >
                        <Edit className="w-4 h-4" />
                      </Link>

                      <button
                        onClick={() => setDeleteConfirmId(item.id)}
                        className="p-2 rounded-lg text-error hover:bg-error-container/30 transition-colors"
                        title="Hapus Menu"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-inverse-surface/40 backdrop-blur-sm" onClick={() => setDeleteConfirmId(null)}></div>
          <div className="relative w-full max-w-sm rounded-3xl bg-surface-container-lowest p-6 shadow-xl border border-surface-container flex flex-col items-center text-center gap-3 z-10">
            <div className="w-12 h-12 rounded-full bg-error-container text-error flex items-center justify-center mb-1">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-on-surface">Hapus Menu Ini?</h3>
            <p className="text-xs text-on-surface-variant">
              Menu yang dihapus tidak akan lagi muncul di katalog pemesanan mahasiswa.
            </p>
            <div className="flex items-center gap-3 w-full mt-2">
              <button
                onClick={() => setDeleteConfirmId(null)}
                className="flex-1 py-2.5 rounded-xl bg-surface-container text-on-surface text-xs font-semibold hover:bg-surface-container-high"
              >
                Batal
              </button>
              <button
                onClick={() => handleDelete(deleteConfirmId)}
                className="flex-1 py-2.5 rounded-xl bg-error text-on-error text-xs font-bold hover:bg-error/90"
              >
                Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MenuManagementPage;
