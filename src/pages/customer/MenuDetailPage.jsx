import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { getMenuById, getMenuImageUrl } from '../../services/menuService';
import { getMenuReviews } from '../../services/reviewService';
import StarRating from '../../components/StarRating';
import { BRAND_CONFIG } from '../../config/brand';
import { 
  Store, 
  Plus, 
  Minus, 
  ShoppingCart, 
  ChevronRight,
  UtensilsCrossed,
  Loader2,
  RefreshCw,
  MessageSquareText,
  User
} from 'lucide-react';

const MenuDetailPage = () => {
  const { id } = useParams();
  const { menus, addToCart } = useApp();

  const [menu, setMenu] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState("");

  // Rating & Ulasan (fitur baru, tidak mengubah state/alur lama)
  const [reviews, setReviews] = useState([]);
  const [averageRating, setAverageRating] = useState(0);
  const [totalReviews, setTotalReviews] = useState(0);
  const [reviewsLoading, setReviewsLoading] = useState(true);

  const loadMenu = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getMenuById(Number(id));
      if (data) {
        setMenu(data);
      } else {
        throw new Error("Menu tidak ditemukan di database.");
      }
    } catch (err) {
      console.warn("Gagal getMenuById langsung:", err);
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

  // Load rating & ulasan untuk menu ini (fitur baru, independen dari loadMenu)
  useEffect(() => {
    let active = true;

    const loadReviews = async () => {
      setReviewsLoading(true);
      try {
        const { reviews: data, averageRating: avg, totalReviews: total } =
          await getMenuReviews(Number(id));
        if (!active) return;
        setReviews(data);
        setAverageRating(avg);
        setTotalReviews(total);
      } catch (err) {
        console.warn("Gagal memuat ulasan:", err);
        if (!active) return;
        setReviews([]);
        setAverageRating(0);
        setTotalReviews(0);
      } finally {
        if (active) setReviewsLoading(false);
      }
    };

    loadReviews();

    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-[800px] mx-auto px-4 py-24 text-center flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-9 h-9 text-luxury-gold animate-spin" />
        <p className="text-sm font-medium text-luxury-gray-dark">Memuat detail hidangan...</p>
      </div>
    );
  }

  if (error || !menu) {
    return (
      <div className="max-w-[800px] mx-auto px-4 py-16 text-center">
        <UtensilsCrossed className="w-12 h-12 text-luxury-gray mx-auto mb-3" />
        <h1 className="text-2xl font-bold text-luxury-black">Menu Tidak Ditemukan</h1>
        <p className="text-sm text-luxury-gray-dark max-w-md mx-auto mt-2 leading-relaxed">
          {error || "Menu yang Anda cari mungkin telah dihapus atau belum tersedia."}
        </p>
        <div className="flex items-center justify-center gap-3 mt-6">
          <button
            onClick={loadMenu}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-btn border border-outline-variant bg-white text-luxury-black text-xs font-semibold hover:bg-luxury-gray-light transition-colors"
          >
            <RefreshCw className="w-4 h-4 text-luxury-gold" />
            <span>Coba Lagi</span>
          </button>
          <Link
            to="/menu"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-btn bg-luxury-gold text-luxury-black font-semibold text-xs hover:bg-luxury-gold-hover transition-colors"
          >
            <span>Kembali ke Katalog Menu</span>
          </Link>
        </div>
      </div>
    );
  }

  const categoryName = menu.categories?.nama_kategori || menu.category || "Menu Restoran";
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
    <div className="max-w-[1200px] mx-auto px-4 md:px-6 py-8 pb-24">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs text-luxury-gray-dark mb-8">
        <Link to="/" className="hover:text-luxury-black transition-colors">Beranda</Link>
        <ChevronRight className="w-3.5 h-3.5 text-luxury-gray" />
        <Link to="/menu" className="hover:text-luxury-black transition-colors">Katalog Menu</Link>
        <ChevronRight className="w-3.5 h-3.5 text-luxury-gray" />
        <span className="text-luxury-black font-semibold truncate">{menu.nama_menu || menu.name}</span>
      </nav>

      {/* Main Detail Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 bg-white p-5 sm:p-8 rounded-card border border-outline-variant shadow-card">
        {/* Left: Image */}
        <div className="lg:col-span-6">
          <div className="relative w-full aspect-[4/3] rounded-card overflow-hidden bg-surface-container border border-outline-variant">
            <img
              src={imgUrl}
              alt={menu.nama_menu || menu.name}
              className="w-full h-full object-cover"
            />
            <div className="absolute top-4 left-4 px-3 py-1 rounded-badge bg-luxury-black/85 backdrop-blur-sm text-luxury-gold text-[11px] font-semibold uppercase tracking-wider">
              {categoryName}
            </div>
            {!isAvailable && (
              <div className="absolute inset-0 bg-luxury-black/65 backdrop-blur-[1px] flex items-center justify-center">
                <span className="px-4 py-2 rounded-badge bg-error text-white text-xs font-bold uppercase tracking-wider">
                  Stok Habis
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Right: Info & Ordering */}
        <div className="lg:col-span-6 flex flex-col justify-between gap-6">
          <div className="flex flex-col gap-4">
            {/* Restaurant Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-badge bg-luxury-gray-light border border-outline-variant text-xs font-medium text-luxury-black">
                <Store className="w-3.5 h-3.5 text-luxury-gold" />
                <span>{BRAND_CONFIG.name} • {BRAND_CONFIG.location}</span>
              </div>

              <div className="text-xs font-medium text-luxury-gray-dark">
                Ketersediaan: <strong className={isAvailable ? "text-luxury-black" : "text-error"}>{isAvailable ? `${stock} porsi tersedia` : "Habis"}</strong>
              </div>
            </div>

            {/* Title & Price */}
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-luxury-black tracking-tight">
                {menu.nama_menu || menu.name}
              </h1>

              {!reviewsLoading && totalReviews > 0 && (
                <div className="flex items-center gap-1.5 mt-1.5">
                  <StarRating rating={averageRating} size={14} />
                  <span className="text-xs font-bold text-luxury-black">{averageRating}</span>
                  <span className="text-xs text-luxury-gray-dark">({totalReviews} ulasan)</span>
                </div>
              )}

              <div className="mt-2">
                <span className="text-2xl sm:text-3xl font-bold text-luxury-gold">
                  Rp {price.toLocaleString('id-ID')}
                </span>
              </div>
            </div>

            {/* Description */}
            <p className="text-sm text-luxury-gray-dark leading-relaxed border-t border-outline-variant/60 pt-4">
              {menu.deskripsi || menu.description || "Hidangan spesial yang disiapkan segar oleh tim dapur kami."}
            </p>

            {/* Catatan untuk dapur */}
            <div className="flex flex-col gap-1.5 pt-2">
              <label className="text-xs font-semibold text-luxury-black uppercase tracking-wider">
                Catatan Khusus Dapur (Opsional)
              </label>
              <input
                type="text"
                value={notes}
                disabled={!isAvailable}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Contoh: Sambal dipisah, tingkat kepedasan sedang..."
                className="px-4 py-2.5 rounded-input bg-luxury-gray-light border border-outline-variant text-sm text-luxury-black placeholder:text-luxury-gray focus:outline-none focus:border-luxury-gold focus:ring-1 focus:ring-luxury-gold disabled:opacity-60"
              />
            </div>
          </div>

          {/* Action Row: Quantity & Add to Cart Button */}
          <div className="flex flex-col sm:flex-row items-center gap-4 pt-4 border-t border-outline-variant/60">
            {/* Quantity Stepper */}
            <div className="flex items-center justify-between w-full sm:w-auto gap-4 px-3 py-2 rounded-btn bg-luxury-gray-light border border-outline-variant">
              <button
                type="button"
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="w-8 h-8 rounded-btn bg-white border border-outline-variant text-luxury-black hover:border-luxury-gold flex items-center justify-center font-bold disabled:opacity-40"
                disabled={quantity <= 1 || !isAvailable}
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="font-bold text-sm w-8 text-center text-luxury-black">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity(Math.min(stock > 0 ? stock : 99, quantity + 1))}
                className="w-8 h-8 rounded-btn bg-white border border-outline-variant text-luxury-black hover:border-luxury-gold flex items-center justify-center font-bold disabled:opacity-40"
                disabled={!isAvailable || (stock > 0 && quantity >= stock)}
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            {/* Submit Button */}
            <button
              onClick={handleAddToCart}
              disabled={!isAvailable}
              className={`flex-1 w-full flex items-center justify-between px-6 py-3.5 rounded-btn font-semibold text-sm transition-colors active:scale-95 ${
                isAvailable
                  ? 'bg-luxury-gold text-luxury-black hover:bg-luxury-gold-hover'
                  : 'bg-surface-container text-luxury-gray cursor-not-allowed'
              }`}
            >
              <div className="flex items-center gap-2">
                <ShoppingCart className="w-4 h-4" />
                <span>{isAvailable ? "Tambah ke Keranjang" : "Stok Tidak Tersedia"}</span>
              </div>
              <span className="font-bold">Rp {totalPrice.toLocaleString('id-ID')}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Ulasan Pelanggan (fitur baru) */}
      <div className="mt-16 pt-10 border-t border-outline-variant">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-bold text-luxury-black flex items-center gap-2">
              <MessageSquareText className="w-5 h-5 text-luxury-gold" />
              Ulasan Pelanggan
            </h2>
            {totalReviews > 0 ? (
              <div className="flex items-center gap-2 mt-1.5">
                <StarRating rating={averageRating} size={16} />
                <span className="text-sm font-bold text-luxury-black">{averageRating} / 5</span>
                <span className="text-xs text-luxury-gray-dark">dari {totalReviews} ulasan</span>
              </div>
            ) : (
              <p className="text-xs text-luxury-gray-dark mt-0.5">
                Belum ada ulasan untuk menu ini.
              </p>
            )}
          </div>
        </div>

        {reviewsLoading ? (
          <div className="flex items-center gap-2 text-xs text-luxury-gray-dark">
            <Loader2 className="w-4 h-4 animate-spin" />
            Memuat ulasan...
          </div>
        ) : reviews.length > 0 ? (
          <div className="flex flex-col gap-4 max-w-2xl">
            {reviews.map((r) => (
              <div
                key={r.id_review}
                className="p-4 rounded-card bg-white border border-outline-variant shadow-card"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-luxury-gray-light flex items-center justify-center">
                      <User className="w-4 h-4 text-luxury-gray-dark" />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-sm font-bold text-luxury-black">
                        {r.users?.nama || "Pelanggan"}
                      </span>
                      <span className="text-[11px] text-luxury-gray-dark">
                        {new Date(r.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </span>
                    </div>
                  </div>
                  <StarRating rating={r.rating} size={14} />
                </div>
                {r.komentar && (
                  <p className="text-sm text-luxury-gray-dark mt-3 leading-relaxed">
                    {r.komentar}
                  </p>
                )}
              </div>
            ))}
          </div>
        ) : null}
      </div>

      {/* Menu Terkait */}
      {relatedMenus.length > 0 && (
        <div className="mt-16 pt-10 border-t border-outline-variant">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-bold text-luxury-black">
                Hidangan Lainnya
              </h2>
              <p className="text-xs text-luxury-gray-dark mt-0.5">
                Pilihan sajian lain yang tersedia di {BRAND_CONFIG.name}
              </p>
            </div>
            <Link to="/menu" className="text-xs font-semibold text-luxury-black hover:text-luxury-gold transition-colors">
              Lihat Semua →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {relatedMenus.map((item) => {
              const relImg = getMenuImageUrl(item.foto) || item.image || "/assets/images/img_04.png";
              return (
                <div
                  key={item.id || item.id_menu}
                  className="flex flex-col rounded-card bg-white overflow-hidden shadow-card border border-outline-variant hover:border-luxury-gold/60 transition-all group"
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-surface-container">
                    <Link to={`/menu/${item.id || item.id_menu}`}>
                      <img
                        src={relImg}
                        alt={item.nama_menu || item.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </Link>
                  </div>
                  <div className="p-4 flex flex-col justify-between flex-1 gap-2">
                    <Link to={`/menu/${item.id || item.id_menu}`}>
                      <h3 className="text-sm font-bold text-luxury-black line-clamp-1 hover:text-luxury-gold transition-colors">
                        {item.nama_menu || item.name}
                      </h3>
                    </Link>
                    <div className="flex items-center justify-between pt-2 border-t border-outline-variant/60">
                      <span className="text-sm font-bold text-luxury-gold">
                        Rp {Number(item.harga || item.price || 0).toLocaleString('id-ID')}
                      </span>
                      <button
                        onClick={() => addToCart(item, 1)}
                        className="p-2 rounded-btn bg-luxury-black text-white hover:bg-luxury-gold hover:text-luxury-black transition-colors"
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
