import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { STATIC_CATEGORIES } from '../../data/mockData';
import { 
  ArrowLeft, 
  Save, 
  Image as ImageIcon,
  UtensilsCrossed
} from 'lucide-react';

const EditMenuPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { menus, updateMenu, showToast } = useApp();

  const menu = menus.find(m => (m.id || m.id_menu) === Number(id));

  const [name, setName] = useState('');
  const [category, setCategory] = useState(STATIC_CATEGORIES[0]);
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('30');
  const [description, setDescription] = useState('');
  const [available, setAvailable] = useState(true);
  const [imageUrl, setImageUrl] = useState('/assets/images/img_04.png');

  useEffect(() => {
    if (menu) {
      setName(menu.nama_menu || menu.name || '');
      setCategory(menu.category || STATIC_CATEGORIES[0]);
      setPrice(menu.harga || menu.price || '');
      setStock(menu.stok ?? menu.stock ?? 30);
      setDescription(menu.deskripsi || menu.description || '');
      setAvailable(menu.tersedia ?? menu.available ?? true);
      setImageUrl(menu.foto || menu.image || '/assets/images/img_04.png');
    }
  }, [menu]);

  if (!menu) {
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

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || !price) {
      showToast("Mohon isi nama menu dan harga", "error");
      return;
    }

    updateMenu(id, {
      nama_menu: name.trim(),
      category,
      harga: Number(price),
      stok: Number(stock) || 0,
      deskripsi: description.trim(),
      tersedia: available,
      foto: imageUrl.trim() || '/assets/images/img_04.png'
    });

    navigate('/seller/menu');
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
            Edit Menu Hidangan
          </h1>
          <p className="text-xs text-on-surface-variant">
            Perbarui rincian harga, foto, dan ketersediaan menu #{id}
          </p>
        </div>
      </div>

      {/* Main Form */}
      <form onSubmit={handleSubmit} className="p-6 sm:p-8 rounded-3xl bg-surface-container-lowest border border-surface-container shadow-sm flex flex-col gap-6 text-xs">
        {/* Photo Input */}
        <div className="flex flex-col gap-2">
          <label className="font-bold text-on-surface uppercase tracking-wider">
            Foto Menu Hidangan
          </label>
          <div className="flex flex-col sm:flex-row items-center gap-4 p-4 rounded-2xl bg-surface-container-low border border-surface-container">
            <img
              src={imageUrl || '/assets/images/img_04.png'}
              alt="Preview"
              className="w-24 h-24 rounded-2xl object-cover border border-surface-container shadow-sm shrink-0"
              onError={(e) => { e.target.src = '/assets/images/img_04.png'; }}
            />
            <div className="flex flex-col gap-1.5 flex-1 w-full">
              <span className="font-semibold text-on-surface">URL atau Path Foto Hidangan:</span>
              <div className="relative">
                <ImageIcon className="w-4 h-4 text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="/assets/images/img_04.png atau https://..."
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-surface-container-lowest border border-outline-variant/30 text-on-surface text-xs focus:outline-none focus:ring-2 focus:ring-primary font-medium"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Form Fields */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2 flex flex-col gap-1.5">
            <label className="font-bold text-on-surface">Nama Menu</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="p-3 rounded-xl bg-surface-container-low border border-outline-variant/30 text-on-surface text-xs focus:outline-none focus:ring-2 focus:ring-primary font-medium"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="font-bold text-on-surface">Kategori Menu</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="p-3 rounded-xl bg-surface-container-low border border-outline-variant/30 text-on-surface text-xs focus:outline-none focus:ring-2 focus:ring-primary font-medium"
            >
              {STATIC_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="font-bold text-on-surface">Harga Jual (Rp)</label>
            <input
              type="number"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              required
              min="500"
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
            className="px-6 py-2.5 rounded-xl bg-primary-container text-on-primary font-bold shadow-md hover:bg-primary transition-all active:scale-95 flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            <span>Simpan Perubahan</span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default EditMenuPage;
