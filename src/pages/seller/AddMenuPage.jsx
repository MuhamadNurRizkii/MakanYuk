import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { STATIC_CATEGORIES } from '../../data/mockData';
import { 
  ArrowLeft, 
  Image as ImageIcon
} from 'lucide-react';

const AddMenuPage = () => {
  const navigate = useNavigate();
  const { addMenu, showToast } = useApp();

  const [name, setName] = useState('');
  const [category, setCategory] = useState(STATIC_CATEGORIES[0] || 'Nasi & Lauk');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('30');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('/assets/images/img_04.png');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || !price) {
      showToast("Mohon isi nama menu dan harga", "error");
      return;
    }

    addMenu({
      nama_menu: name.trim(),
      category,
      harga: Number(price),
      stok: Number(stock) || 0,
      deskripsi: description.trim(),
      foto: imageUrl.trim() || '/assets/images/img_04.png',
      tersedia: Number(stock) > 0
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
            Tambah Menu Makanan Baru
          </h1>
          <p className="text-xs text-on-surface-variant">
            Isi formulir lengkap untuk mempublikasikan menu hidangan ke platform KantinKita.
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
              <span className="text-[11px] text-on-surface-variant">
                Bisa menggunakan path lokal asset atau link URL gambar online.
              </span>
            </div>
          </div>
        </div>

        {/* Basic Information */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2 flex flex-col gap-1.5">
            <label className="font-bold text-on-surface">Nama Menu</label>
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
              placeholder="15000"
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
            className="px-6 py-2.5 rounded-xl bg-primary-container text-on-primary font-bold shadow-md hover:bg-primary transition-all active:scale-95"
          >
            Simpan & Publikasikan
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddMenuPage;
