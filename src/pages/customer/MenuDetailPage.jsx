import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { getMenuById, getMenuImageUrl } from '../../services/menuService';
import { 
  ArrowLeft, 
  Store, 
  Plus, 
  Minus, 
  ShoppingCart, 
  ChevronRight,
  UtensilsCrossed,
  Loader2,
  RefreshCw,
  AlertCircle
} from 'lucide-react';

const MenuDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { menus, addToCart } = useApp();

  const [menu, setMenu] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState("");

  const loadMenu = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // Coba ambil dari Supabase
      const data = await getMenuById(Number(id));
      if (data) {
        setMenu(data);
      } else {
        throw new Error("Menu tidak ditemukan di database.");
      }
    } catch (err) {
      console.warn("Gagal getMenuById langsung:", err);
      // Fallback ke cache menus AppContext jika query gagal
      const cached = menus.find(m => (m.id || m.id_menu) === Number(id));
      if (cached) {
        setMenu(cached);
      } else {
        setError(err.message || "Menu tidak ditemukan.");
      }
    } finally {
      setLoading(false);
    }
  }, [id, menus]);

  useEffect(() => {
    loadMenu();
  }, [loadMenu]);

  if (loading) {
    return (
      <div className="max-w-[800px] mx-auto px-4 py-24 text-center flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-10 h-10 text-primary animate-spin" />
        <p className="text-sm font-semibold text-on-surface-variant">Memuat detail hidangan dari Supabase...</p>
      </div>
    );
  }

  if (error || !menu) {
    return (
      <div className="max-w-[800px] mx-auto px-4 py-16 text-center">
        <UtensilsCrossed className="w-12 h-12 text-on-surface-variant mx-auto mb-3 opacity-60" />
        <h1 className="text-2xl font-bold text-on-surface font-headline-md">Menu Tidak Ditemukan</h1>
        <p className="text-sm text-on-surface-variant max-w-md mx-auto mt-2 leading-relaxed">
          {error || "Menu yang Anda cari mungkin telah dihapus atau belum tersedia di database."}
        </p>
        <div className="flex items-center justify-center gap-3 mt-6">
          <button
            onClick={loadMenu}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-outline-variant/30 text-xs font-bold hover:bg-surface-container transition-colors"
          >
            <RefreshCw className="w-4 h-4 text-primary" />
            <span>Coba Lagi</span>
          </button>
          <Link
            to="/menu"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary-container text-on-primary font-bold text-xs shadow-md hover:bg-primary transition-colors"
          >
            <span>Kembali ke Katalog Menu</span>
          </Link>
        </div>
      </div>
    );
  }

  const categoryName = menu.categories?.nama_kategori || menu.category || "Menu Kantin";
  const imgUrl = getMenuImageUrl(menu.foto) || menu.image || "/assets/images/img_04.png";
  const price = Number(menu.harga || menu.price || 0);
  const stock = Number(menu.stok ?? menu.stock ?? 0);
  const isAvailable = Boolean(menu.tersedia ?? menu.available ?? true) && stock > 0;
  const totalPrice = price * quantity;

  const handleAddToCart = () => {
    if (!isAvailable) return;
    addToCart(menu, quantity, notes);
  };

  const relatedMenus = menus.filter(m => (m.id || m.id_menu) !== Number(id)).slice(0, 4);

  return (
    <div className="max-w-[1200px] mx-auto px-4 md:px-6 py-6 pb-20">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs text-on-surface-variant mb-6">
        <Link to="/" className="hover:text-primary transition-colors">Beranda</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link to="/menu" className="hover:text-primary transition-colors">Katalog Menu</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-on-surface font-semibold truncate">{menu.nama_menu || menu.name}</span>
      </nav>

      {/* Main Detail Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
        {/* Left: Image */}
        <div className="lg:col-span-6 flex flex-col gap-4">
          <div className="relative w-full aspect-[4/3] rounded-3xl overflow-hidden bg-surface-container shadow-sm border border-surface-container">
            <img
              src={imgUrl}
              alt={menu.nama_menu || menu.name}
              className="w-full h-full object-cover transition-all duration-300"
            />
            <div className="absolute top-4 left-4 px-3 py-1 rounded-lg bg-secondary-container text-on-secondary-container text-xs font-bold shadow-sm">
              {categoryName}
            </div>
            {!isAvailable && (
              <div className="absolute inset-0 bg-inverse-surface/60 backdrop-blur-[2px] flex items-center justify-center">
                <span className="px-4 py-2 rounded-full bg-error text-on-error text-sm font-extrabold uppercase tracking-wider">
                  Stok Habis
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Right: Info & Ordering */}
        <div className="lg:col-span-6 flex flex-col gap-5">
          {/* Seller Bar */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-surface-container text-xs font-semibold text-primary">
              <Store className="w-3.5 h-3.5 text-secondary" />
              <span>KantinKita • Loket Kantin Utama Lt. 1</span>
            </div>

            <div className="text-xs font-semibold text-on-surface-variant">
              Stok: <strong className={isAvailable ? "text-on-surface" : "text-error"}>{stock} porsi</strong>
            </div>
          </div>

          {/* Title & Price */}
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-on-surface font-headline-md">
              {menu.nama_menu || menu.name}
            </h1>
            <div className="flex items-center gap-3 mt-2">
              <span className="text-2xl sm:text-3xl font-extrabold text-secondary">
                Rp {price.toLocaleString('id-ID')}
              </span>
            </div>
          </div>

          {/* Description */}
          <p className="text-sm text-on-surface-variant leading-relaxed">
            {menu.deskripsi || menu.description || "Tidak ada deskripsi untuk menu ini."}
          </p>

          <hr className="border-surface-container" />

          {/* Catatan untuk dapur */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-on-surface uppercase tracking-wider">
              Catatan Pesanan (Opsional)
            </label>
            <input
              type="text"
              value={notes}
              disabled={!isAvailable}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Contoh: Sambal dipisah, jangan pakai bawang goreng..."
              className="px-4 py-2.5 rounded-xl bg-surface-container-lowest border border-outline-variant/30 text-xs text-on-surface focus:outline-none focus:ring-2 focus:ring-primary shadow-sm disabled:opacity-60"
            />
          </div>

          <hr className="border-surface-container" />

          {/* Action Row: Quantity & Add to Cart Button */}
          <div className="flex flex-col sm:flex-row items-center gap-4 pt-1">
            {/* Quantity Stepper */}
            <div className="flex items-center justify-between w-full sm:w-auto gap-4 px-4 py-2.5 rounded-2xl bg-surface-container border border-surface-container-high">
              <button
                type="button"
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="w-8 h-8 rounded-xl bg-surface-container-lowest text-on-surface hover:bg-surface-container-high flex items-center justify-center font-bold disabled:opacity-40"
                disabled={quantity <= 1 || !isAvailable}
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="font-bold text-base w-8 text-center">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity(Math.min(stock > 0 ? stock : 99, quantity + 1))}
                className="w-8 h-8 rounded-xl bg-surface-container-lowest text-on-surface hover:bg-surface-container-high flex items-center justify-center font-bold disabled:opacity-40"
                disabled={!isAvailable || (stock > 0 && quantity >= stock)}
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            {/* Submit Button */}
            <button
              onClick={handleAddToCart}
              disabled={!isAvailable}
              className={`flex-1 w-full flex items-center justify-between px-6 py-3.5 rounded-2xl font-bold transition-all shadow-md active:scale-95 ${
                isAvailable
                  ? 'bg-primary-container text-on-primary hover:bg-primary'
                  : 'bg-surface-container text-on-surface-variant cursor-not-allowed opacity-60'
              }`}
            >
              <div className="flex items-center gap-2">
                <ShoppingCart className="w-5 h-5" />
                <span>{isAvailable ? "Tambah ke Keranjang" : "Stok Tidak Tersedia"}</span>
              </div>
              <span>Rp {totalPrice.toLocaleString('id-ID')}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Menu Terkait */}
      {relatedMenus.length > 0 && (
        <div className="mt-16 pt-10 border-t border-surface-container">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-bold text-primary font-headline-sm">
                Menu Lainnya
              </h2>
              <p className="text-xs text-on-surface-variant">
                Pilihan hidangan lainnya yang tersedia di kantin
              </p>
            </div>
            <Link to="/menu" className="text-xs font-semibold text-primary hover:underline">
              Lihat Semua →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {relatedMenus.map((item) => {
              const relImg = getMenuImageUrl(item.foto) || item.image || "/assets/images/img_04.png";
              return (
                <div
                  key={item.id || item.id_menu}
                  className="flex flex-col rounded-2xl bg-surface-container-lowest overflow-hidden shadow-sm border border-surface-container hover:shadow-md transition-all group"
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-surface-container">
                    <Link to={`/menu/${item.id || item.id_menu}`}>
                      <img
                        src={relImg}
                        alt={item.nama_menu || item.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                    </Link>
                  </div>
                  <div className="p-3.5 flex flex-col justify-between flex-1 gap-2">
                    <Link to={`/menu/${item.id || item.id_menu}`}>
                      <h3 className="text-xs font-bold text-on-surface line-clamp-1 hover:text-primary">
                        {item.nama_menu || item.name}
                      </h3>
                    </Link>
                    <div className="flex items-center justify-between pt-1">
                      <span className="text-sm font-bold text-secondary">
                        Rp {Number(item.harga || item.price || 0).toLocaleString('id-ID')}
                      </span>
                      <button
                        onClick={() => addToCart(item, 1)}
                        className="p-1.5 rounded-lg bg-primary-container text-on-primary hover:bg-primary transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default MenuDetailPage;
