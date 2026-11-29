import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { 
  ArrowLeft, 
  Save, 
  Check, 
  Clock, 
  DollarSign, 
  Tag, 
  Utensils 
} from 'lucide-react';

const EditMenuPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { menus, updateMenu, showToast } = useApp();

  const menu = menus.find(m => m.id === Number(id)) || menus[0];

  const [name, setName] = useState(menu.name);
  const [category, setCategory] = useState(menu.category);
  const [price, setPrice] = useState(menu.price);
  const [prepTime, setPrepTime] = useState(menu.prepTime || '10-15 mnt');
  const [stock, setStock] = useState(menu.stock || 30);
  const [description, setDescription] = useState(menu.description || '');
  const [available, setAvailable] = useState(menu.available ?? true);
  const [selectedImage, setSelectedImage] = useState(menu.image);

  useEffect(() => {
    if (menu) {
      setName(menu.name);
      setCategory(menu.category);
      setPrice(menu.price);
      setPrepTime(menu.prepTime || '10-15 mnt');
      setStock(menu.stock || 30);
      setDescription(menu.description || '');
      setAvailable(menu.available ?? true);
      setSelectedImage(menu.image);
    }
  }, [menu]);

  const sampleImages = [
    { src: '/assets/images/img_04.png', label: 'Ayam Geprek' },
    { src: '/assets/images/img_05.png', label: 'Nasi Goreng' },
    { src: '/assets/images/img_06.png', label: 'Ayam Bakar' },
    { src: '/assets/images/img_07.png', label: 'Mie Nyemek' },
    { src: '/assets/images/img_10.png', label: 'Es Teh' },
    { src: '/assets/images/img_57.png', label: 'Ayam Geprek Krispi' }
  ];

  const handleSubmit = (e) => {
    e.preventDefault();
    updateMenu(menu.id, {
      name,
      category,
      price: Number(price),
      prepTime,
      stock: Number(stock),
      description,
      available,
      image: selectedImage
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
            Perbarui rincian harga, foto, dan ketersediaan menu #{menu.id}
          </p>
        </div>
      </div>

      {/* Main Form */}
      <form onSubmit={handleSubmit} className="p-6 sm:p-8 rounded-3xl bg-surface-container-lowest border border-surface-container shadow-sm flex flex-col gap-6 text-xs">
        {/* Photo Selector */}
        <div className="flex flex-col gap-2">
          <label className="font-bold text-on-surface uppercase tracking-wider">
            Foto Menu Hidangan
          </label>
          <div className="flex flex-col sm:flex-row items-center gap-4 p-4 rounded-2xl bg-surface-container-low border border-surface-container">
            <img
              src={selectedImage || menu.image}
              alt="Preview"
              className="w-28 h-24 rounded-2xl object-cover border border-surface-container shadow-sm"
            />
            <div className="flex flex-col gap-1.5 flex-1">
              <span className="font-semibold text-on-surface">Pilih Foto Alternatif:</span>
              <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
                {sampleImages.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedImage(img.src)}
                    className={`w-14 h-12 rounded-xl overflow-hidden border-2 shrink-0 transition-all ${
                      selectedImage === img.src ? 'border-primary ring-2 ring-primary/20 scale-105' : 'border-transparent opacity-60 hover:opacity-100'
                    }`}
                  >
                    <img src={img.src} alt={img.label} className="w-full h-full object-cover" />
                  </button>
                ))}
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
              <option value="Nasi & Lauk">Nasi & Lauk</option>
              <option value="Mie & Pasta">Mie & Pasta</option>
              <option value="Camilan">Camilan & Gorengan</option>
              <option value="Minuman">Minuman Dingin & Kopi</option>
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="font-bold text-on-surface">Harga Jual (Rp)</label>
            <input
              type="number"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              required
              min="1000"
              step="500"
              className="p-3 rounded-xl bg-surface-container-low border border-outline-variant/30 text-on-surface text-xs focus:outline-none focus:ring-2 focus:ring-primary font-medium"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="font-bold text-on-surface">Estimasi Waktu Masak</label>
            <input
              type="text"
              value={prepTime}
              onChange={(e) => setPrepTime(e.target.value)}
              className="p-3 rounded-xl bg-surface-container-low border border-outline-variant/30 text-on-surface text-xs focus:outline-none focus:ring-2 focus:ring-primary font-medium"
            />
          </div>

          <div className="flex flex-col gap-1.5">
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
