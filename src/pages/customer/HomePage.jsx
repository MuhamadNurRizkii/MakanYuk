import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { getMenuImageUrl } from '../../services/menuService';
import { BRAND_CONFIG } from '../../config/brand';
import { 
  ArrowRight, 
  Plus, 
  Clock, 
  Store, 
  CheckCircle2, 
  ShoppingBag, 
  QrCode, 
  UtensilsCrossed,
  AlertCircle,
  RefreshCw,
  Sparkles
} from 'lucide-react';

const HomePage = () => {
  const { menus, menusLoading, menusError, fetchMenus, categories, addToCart } = useApp();
  const [selectedCategory, setSelectedCategory] = useState("all");

  const categoryPills = useMemo(() => {
    const list = [{ id: "all", label: "Semua Menu" }];
    if (Array.isArray(categories)) {
      categories.forEach(c => {
        list.push({ id: String(c.id_kategori), label: c.nama_kategori });
      });
    }
    return list;
  }, [categories]);

  // Filter menu berdasarkan kategori aktif
  const filteredMenus = useMemo(() => {
    if (selectedCategory === "all") return menus;
    return menus.filter(m => {
      const catId = m.id_kategori || m.categories?.id_kategori;
      const catName = m.category || m.categories?.nama_kategori;
      return String(catId) === String(selectedCategory) || catName === selectedCategory;
    });
  }, [menus, selectedCategory]);

  // Menu unggulan berdasarkan filter
  const popularMenus = useMemo(() => {
    return filteredMenus.slice(0, 8);
  }, [filteredMenus]);

  // Rekomendasi hidangan pilihan
  const recommendedMenus = useMemo(() => {
    return menus.filter(m => (m.tersedia ?? true) && (m.stok ?? 1) > 0).slice(0, 4);
  }, [menus]);

  const featuredItem = menus.length > 0 ? (menus.find(m => (m.tersedia ?? true) && (m.stok ?? 1) > 0) || menus[0]) : null;

  return (
    <div className="flex flex-col w-full pb-20 bg-luxury-gray-light">
      {/* Dark Luxury Hero Section */}
      <section className="relative bg-luxury-black text-white pt-12 pb-16 md:pt-16 md:pb-24 border-b border-white/10">
        <div className="max-w-[1200px] mx-auto px-4 md:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Content */}
            <div className="lg:col-span-6 flex flex-col gap-6">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-badge bg-white/5 border border-luxury-gold/30 w-fit">
                <span className="w-2 h-2 rounded-full bg-luxury-gold"></span>
                <span className="text-[11px] uppercase tracking-[0.16em] text-luxury-gold font-semibold">
                  Pre-Order Restoran Modern
                </span>
              </div>

              <div className="flex flex-col gap-4">
                <h1 className="text-4xl sm:text-5xl lg:text-[48px] text-white font-bold tracking-tight leading-[1.12]">
                  Cita Rasa Istimewa, <br />
                  <span className="text-luxury-gold">
                    Disajikan Tepat Waktu.
                  </span>
                </h1>
                <p className="text-base text-luxury-gray max-w-lg leading-relaxed">
                  {BRAND_CONFIG.tagline} Pesan hidangan pilihan Anda lebih awal dan ambil sesuai jadwal tanpa menunggu lama.
                </p>
              </div>

              {/* CTAs */}
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  to="/menu"
                  className="inline-flex items-center gap-2.5 px-6 py-3.5 bg-luxury-gold text-luxury-black font-semibold text-sm rounded-btn hover:bg-luxury-gold-hover transition-colors"
                >
                  <span>Jelajahi Menu</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <a
                  href="#langkah-order"
                  className="inline-flex items-center gap-2 px-6 py-3.5 bg-transparent text-white font-medium text-sm rounded-btn border border-white/20 hover:border-luxury-gold hover:text-luxury-gold transition-colors"
                >
                  <span>Cara Pemesanan</span>
                </a>
              </div>

              {/* Minimalist Key Metrics / Highlights */}
              <div className="grid grid-cols-3 gap-4 pt-6 mt-2 border-t border-white/10">
                <div>
                  <span className="text-xs text-luxury-gray block">Pemesanan</span>
                  <span className="text-sm font-semibold text-white mt-0.5 block">Pre-Order Terjadwal</span>
                </div>
                <div>
                  <span className="text-xs text-luxury-gray block">Pembayaran</span>
                  <span className="text-sm font-semibold text-white mt-0.5 block">QRIS & Tunai</span>
                </div>
                <div>
                  <span className="text-xs text-luxury-gray block">Jam Layanan</span>
                  <span className="text-sm font-semibold text-luxury-gold mt-0.5 block">{BRAND_CONFIG.openHours}</span>
                </div>
              </div>
            </div>

            {/* Right Visual Showcase */}
            <div className="lg:col-span-6">
              <div className="relative w-full aspect-[4/3] lg:aspect-[5/4] rounded-card overflow-hidden border border-white/15 bg-white/5 shadow-elevated">
                <img
                  className="w-full h-full object-cover"
                  src={featuredItem ? (getMenuImageUrl(featuredItem.foto) || "/assets/images/img_03.png") : "/assets/images/img_03.png"}
                  alt={featuredItem ? (featuredItem.nama_menu || featuredItem.name) : `${BRAND_CONFIG.name} Signature Dish`}
                  onError={(e) => { e.target.src = "/assets/images/img_03.png"; }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-luxury-black/90 via-luxury-black/20 to-transparent"></div>

                {/* Top Badge */}
                <div className="absolute top-4 left-4 flex items-center gap-2 px-3 py-1.5 rounded-badge bg-luxury-black/85 backdrop-blur-sm border border-white/15">
                  <Store className="w-3.5 h-3.5 text-luxury-gold" />
                  <span className="text-xs font-medium text-white">{BRAND_CONFIG.location}</span>
                </div>

                {/* Bottom Featured Dish Card */}
                <div className="absolute bottom-4 left-4 right-4 p-4 rounded-card bg-luxury-black/90 backdrop-blur-md border border-white/15 flex items-center justify-between gap-4">
                  <div className="flex flex-col min-w-0">
                    <span className="text-[10px] uppercase tracking-[0.15em] text-luxury-gold font-semibold">
                      Hidangan Unggulan
                    </span>
                    <h2 className="text-base font-bold text-white truncate mt-0.5">
                      {featuredItem ? (featuredItem.nama_menu || featuredItem.name) : "Katalog Menu Restoran"}
                    </h2>
                    <span className="text-sm font-bold text-luxury-gold mt-0.5">
                      {featuredItem ? `Rp ${Number(featuredItem.harga || featuredItem.price || 0).toLocaleString('id-ID')}` : "Lihat semua hidangan"}
                    </span>
                  </div>

                  {featuredItem ? (
                    <button
                      onClick={() => addToCart(featuredItem, 1)}
                      className="flex-shrink-0 inline-flex items-center gap-1.5 px-4 py-2.5 rounded-btn bg-luxury-gold text-luxury-black hover:bg-luxury-gold-hover transition-colors text-xs font-bold active:scale-95"
                      title="Tambah ke Keranjang"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Pesan</span>
                    </button>
                  ) : (
                    <Link
                      to="/menu"
                      className="flex-shrink-0 inline-flex items-center gap-1.5 px-4 py-2.5 rounded-btn bg-luxury-gold text-luxury-black hover:bg-luxury-gold-hover transition-colors text-xs font-bold"
                    >
                      <span>Menu</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Steps / Cara Pemesanan */}
      <section className="py-16 bg-white border-b border-outline-variant" id="langkah-order">
        <div className="max-w-[1200px] mx-auto px-4 md:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-10">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-luxury-gold">
                Alur Pemesanan
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-luxury-black mt-1 tracking-tight">
                Pengalaman Pesan Tanpa Antre
              </h2>
            </div>
            <span className="text-sm text-luxury-gray-dark">
              Tiga langkah sederhana untuk menikmati hidangan hangat tepat waktu
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Step 1 */}
            <div className="p-6 rounded-card bg-luxury-gray-light border border-outline-variant flex flex-col justify-between gap-5">
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-btn bg-luxury-black text-luxury-gold flex items-center justify-center">
                    <UtensilsCrossed className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-bold text-luxury-gray tracking-widest">01</span>
                </div>
                <h3 className="text-base font-bold text-luxury-black">Pilih Menu & Waktu Ambil</h3>
                <p className="text-sm text-luxury-gray-dark leading-relaxed">
                  Pilih hidangan favorit dari katalog restoran kami dan tentukan waktu pengambilan sesuai jadwal Anda.
                </p>
              </div>
              <div className="pt-3 border-t border-outline-variant flex items-center gap-2 text-luxury-black text-xs font-semibold">
                <Clock className="w-3.5 h-3.5 text-luxury-gold" />
                <span>Jadwal fleksibel</span>
              </div>
            </div>

            {/* Step 2 */}
            <div className="p-6 rounded-card bg-luxury-gray-light border border-outline-variant flex flex-col justify-between gap-5">
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-btn bg-luxury-black text-luxury-gold flex items-center justify-center">
                    <QrCode className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-bold text-luxury-gray tracking-widest">02</span>
                </div>
                <h3 className="text-base font-bold text-luxury-black">Konfirmasi & Pembayaran</h3>
                <p className="text-sm text-luxury-gray-dark leading-relaxed">
                  Selesaikan pembayaran secara praktis melalui QRIS atau pilih pembayaran tunai langsung di kasir restoran.
                </p>
              </div>
              <div className="pt-3 border-t border-outline-variant flex items-center gap-2 text-luxury-black text-xs font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5 text-luxury-gold" />
                <span>QRIS & Tunai terverifikasi</span>
              </div>
            </div>

            {/* Step 3 */}
            <div className="p-6 rounded-card bg-luxury-gray-light border border-outline-variant flex flex-col justify-between gap-5">
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-btn bg-luxury-black text-luxury-gold flex items-center justify-center">
                    <ShoppingBag className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-bold text-luxury-gray tracking-widest">03</span>
                </div>
                <h3 className="text-base font-bold text-luxury-black">Tunjukkan Kode Pesanan</h3>
                <p className="text-sm text-luxury-gray-dark leading-relaxed">
                  Pantau status pesanan secara real-time dan tunjukkan kode pengambilan saat hidangan Anda siap disajikan.
                </p>
              </div>
              <div className="pt-3 border-t border-outline-variant flex items-center gap-2 text-luxury-black text-xs font-semibold">
                <Sparkles className="w-3.5 h-3.5 text-luxury-gold" />
                <span>Sajian hangat & siap ambil</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories & Featured Menu Section */}
      <section className="py-14 bg-luxury-gray-light" id="menu-populer">
        <div className="max-w-[1200px] mx-auto px-4 md:px-6">
          {/* Header & Filter */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-luxury-gold">
                Kurasi Kuliner
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-luxury-black tracking-tight mt-1">
                Menu Unggulan Restoran
              </h2>
            </div>

            <Link
              to="/menu"
              className="text-xs font-semibold text-luxury-black hover:text-luxury-gold transition-colors inline-flex items-center gap-1.5 w-fit"
            >
              <span>Lihat Seluruh Katalog</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Sharp Category Filter Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-3 scrollbar-none mb-8">
            {categoryPills.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-4 py-2 rounded-btn text-xs font-semibold flex-shrink-0 transition-all ${
                  selectedCategory === cat.id
                    ? 'bg-luxury-black text-luxury-gold border border-luxury-black shadow-sm'
                    : 'bg-white text-luxury-gray-dark hover:text-luxury-black border border-outline-variant'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Loading State */}
          {menusLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="flex flex-col rounded-card bg-white overflow-hidden shadow-card border border-outline-variant animate-pulse">
                  <div className="w-full aspect-[4/3] bg-surface-container-high"></div>
                  <div className="p-4 flex flex-col gap-2.5">
                    <div className="h-3 w-16 bg-surface-container-high rounded-sm"></div>
                    <div className="h-4 w-3/4 bg-surface-container-high rounded-sm"></div>
                    <div className="h-3 w-full bg-surface-container-high rounded-sm"></div>
                    <div className="h-8 w-full bg-surface-container-high rounded-sm mt-2"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : menusError ? (
            /* Error State */
            <div className="p-8 text-center rounded-card bg-white border border-error/30 shadow-card">
              <AlertCircle className="w-10 h-10 text-error mx-auto mb-2" />
              <p className="text-sm font-bold text-error">{menusError}</p>
              <p className="text-xs text-luxury-gray-dark mt-1">
                Gagal memuat hidangan langsung dari database Supabase.
              </p>
              <button
                onClick={fetchMenus}
                className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-btn bg-luxury-black text-white text-xs font-semibold hover:bg-primary-hover transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Coba Muat Ulang</span>
              </button>
            </div>
          ) : popularMenus.length === 0 ? (
            /* Empty State */
            <div className="p-10 text-center rounded-card bg-white border border-outline-variant shadow-card">
              <ShoppingBag className="w-10 h-10 text-luxury-gray mx-auto mb-2" />
              <p className="text-sm font-semibold text-luxury-black">Belum ada menu pada kategori ini</p>
              <p className="text-xs text-luxury-gray-dark mt-1">
                Silakan pilih kategori lain atau buka katalog menu lengkap kami.
              </p>
              <Link
                to="/menu"
                className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-btn bg-luxury-gold text-luxury-black text-xs font-bold"
              >
                <span>Buka Katalog Menu</span>
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {popularMenus.map((item) => {
                const categoryName = item.category || item.categories?.nama_kategori || "Menu Restoran";
                const imgUrl = getMenuImageUrl(item.foto) || item.image || "/assets/images/img_04.png";
                const isOutOfStock = (item.stok !== undefined && item.stok <= 0) || item.tersedia === false;

                return (
                  <div
                    key={item.id || item.id_menu}
                    className="flex flex-col rounded-card bg-white overflow-hidden shadow-card border border-outline-variant hover:border-luxury-gold/60 transition-all duration-200 group"
                  >
                    <div className="relative w-full aspect-[4/3] overflow-hidden bg-surface-container">
                      <Link to={`/menu/${item.id || item.id_menu}`}>
                        <img
                          src={imgUrl}
                          alt={item.nama_menu || item.name}
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      </Link>
                      <div className="absolute top-3 left-3 px-2.5 py-1 rounded-badge bg-luxury-black/85 backdrop-blur-sm text-luxury-gold text-[10px] font-semibold uppercase tracking-wider">
                        {categoryName}
                      </div>
                      {isOutOfStock && (
                        <div className="absolute inset-0 bg-luxury-black/65 backdrop-blur-[1px] flex items-center justify-center">
                          <span className="px-3 py-1 rounded-badge bg-error text-white text-xs font-bold uppercase tracking-wider">
                            Habis
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="p-4 flex flex-col flex-1 justify-between gap-3">
                      <div>
                        <Link to={`/menu/${item.id || item.id_menu}`}>
                          <h3 className="text-sm font-bold text-luxury-black line-clamp-1 hover:text-luxury-gold transition-colors">
                            {item.nama_menu || item.name}
                          </h3>
                        </Link>
                        <p className="text-xs text-luxury-gray-dark line-clamp-2 mt-1 leading-relaxed">
                          {item.deskripsi || item.description}
                        </p>
                      </div>

                      <div className="flex items-center justify-between pt-3 border-t border-outline-variant/60">
                        <div className="flex flex-col">
                          <span className="text-[10px] text-luxury-gray uppercase tracking-wider">Harga</span>
                          <span className="text-base font-bold text-luxury-gold">
                            Rp {Number(item.harga || item.price || 0).toLocaleString('id-ID')}
                          </span>
                        </div>

                        <button
                          onClick={() => addToCart(item, 1)}
                          disabled={isOutOfStock}
                          className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-btn transition-colors active:scale-95 ${
                            isOutOfStock
                              ? 'bg-surface-container text-luxury-gray cursor-not-allowed'
                              : 'bg-luxury-gold text-luxury-black hover:bg-luxury-gold-hover'
                          }`}
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>{isOutOfStock ? 'Habis' : 'Tambah'}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Section 2: Rekomendasi Menu */}
      {!menusLoading && recommendedMenus.length > 0 && (
        <section className="py-14 bg-white border-t border-outline-variant">
          <div className="max-w-[1200px] mx-auto px-4 md:px-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-8">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-luxury-gold">
                  Pilihan Chef
                </span>
                <h2 className="text-2xl sm:text-3xl font-bold text-luxury-black tracking-tight mt-1">
                  Rekomendasi Hidangan
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-luxury-gray-dark">
                Sajian tersedia hari ini yang siap disiapkan untuk Anda
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {recommendedMenus.map((item) => {
                const categoryName = item.category || item.categories?.nama_kategori || "Menu Restoran";
                const imgUrl = getMenuImageUrl(item.foto) || item.image || "/assets/images/img_04.png";

                return (
                  <div
                    key={item.id || item.id_menu}
                    className="flex flex-col rounded-card bg-luxury-gray-light overflow-hidden shadow-card border border-outline-variant hover:border-luxury-gold/60 transition-all duration-200 group"
                  >
                    <div className="relative w-full aspect-[4/3] overflow-hidden bg-surface-container">
                      <Link to={`/menu/${item.id || item.id_menu}`}>
                        <img
                          src={imgUrl}
                          alt={item.nama_menu || item.name}
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      </Link>
                      <div className="absolute top-3 left-3 px-2.5 py-1 rounded-badge bg-luxury-black/85 text-luxury-gold text-[10px] font-semibold uppercase tracking-wider">
                        {categoryName}
                      </div>
                    </div>

                    <div className="p-4 flex flex-col flex-1 justify-between gap-3 bg-white">
                      <div>
                        <Link to={`/menu/${item.id || item.id_menu}`}>
                          <h3 className="text-sm font-bold text-luxury-black line-clamp-1 hover:text-luxury-gold transition-colors">
                            {item.nama_menu || item.name}
                          </h3>
                        </Link>
                        <p className="text-xs text-luxury-gray-dark line-clamp-2 mt-1 leading-relaxed">
                          {item.deskripsi || item.description}
                        </p>
                      </div>

                      <div className="flex items-center justify-between pt-3 border-t border-outline-variant/60">
                        <div className="flex flex-col">
                          <span className="text-[10px] text-luxury-gray uppercase tracking-wider">Harga</span>
                          <span className="text-base font-bold text-luxury-gold">
                            Rp {Number(item.harga || item.price || 0).toLocaleString('id-ID')}
                          </span>
                        </div>

                        <button
                          onClick={() => addToCart(item, 1)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-btn bg-luxury-black text-white hover:bg-luxury-gold hover:text-luxury-black transition-colors active:scale-95"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Tambah</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

export default HomePage;
