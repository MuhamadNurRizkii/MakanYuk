import React, { useState, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { getMenuImageUrl } from '../../services/menuService';
import { BRAND_CONFIG } from '../../config/brand';
import { supabase } from '../../lib/supabaseClient';
import { 
  Search, 
  Plus, 
  ShoppingCart, 
  ArrowRight,
  SlidersHorizontal,
  X,
  UtensilsCrossed,
  AlertCircle,
  RefreshCw
} from 'lucide-react';

// Komponen rating dibuat di file ini agar tidak perlu menambah file lain.
const MenuRatingBadge = ({ summary }) => {
  if (!summary || summary.total === 0) {
    return (
      <div className="mt-2 flex items-center gap-1.5 text-[11px] text-luxury-gray">
        <span className="text-base leading-none text-luxury-gold">☆</span>
        <span>Belum ada rating</span>
      </div>
    );
  }

  const roundedRating = Math.round(Number(summary.average) || 0);

  return (
    <div className="mt-2 flex items-center gap-1.5" aria-label={`Rating ${summary.average} dari 5, ${summary.total} ulasan`}>
      <span className="text-[13px] leading-none tracking-[1px] text-luxury-gold">
        {'★'.repeat(roundedRating)}{'☆'.repeat(5 - roundedRating)}
      </span>
      <span className="text-[11px] font-bold text-luxury-black">
        {Number(summary.average).toFixed(1)}
      </span>
      <span className="text-[10px] text-luxury-gray-dark">
        ({summary.total} ulasan)
      </span>
    </div>
  );
};

const MenuCatalogPage = () => {
  const { menus, menusLoading, menusError, fetchMenus, categories, addToCart, cartCount, cartSubtotal } = useApp();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState('rekomendasi');
  const [ratingSummaries, setRatingSummaries] = useState({});

  useEffect(() => {
    let active = true;

    const loadRatingSummaries = async () => {
      try {
        const { data, error } = await supabase
          .from('reviews')
          .select('id_menu, rating');

        if (error) throw error;

        const summaries = {};
        (data || []).forEach((review) => {
          const menuId = String(review.id_menu);
          if (!summaries[menuId]) {
            summaries[menuId] = { total: 0, sum: 0, average: 0 };
          }
          summaries[menuId].total += 1;
          summaries[menuId].sum += Number(review.rating || 0);
        });

        Object.keys(summaries).forEach((menuId) => {
          const item = summaries[menuId];
          item.average = Math.round((item.sum / item.total) * 10) / 10;
        });

        if (active) setRatingSummaries(summaries);
      } catch (error) {
        console.error('Gagal memuat rating menu:', error);
      }
    };

    loadRatingSummaries();
    return () => { active = false; };
  }, []);

  const categoryTabs = useMemo(() => {
    const list = [{ id: 'all', label: 'Semua Menu' }];
    if (Array.isArray(categories)) {
      categories.forEach(c => {
        list.push({ id: String(c.id_kategori), label: c.nama_kategori });
      });
    }
    return list;
  }, [categories]);

  const filteredMenus = useMemo(() => {
    return menus.filter(item => {
      if (selectedCategory !== 'all' && selectedCategory !== 'Semua Menu') {
        const itemCatId = item.id_kategori || item.categories?.id_kategori;
        const itemCatName = item.category || item.categories?.nama_kategori;
        if (String(itemCatId) !== String(selectedCategory) && itemCatName !== selectedCategory) {
          return false;
        }
      }

      if (searchTerm.trim()) {
        const query = searchTerm.toLowerCase();
        const name = (item.nama_menu || item.name || '').toLowerCase();
        const desc = (item.deskripsi || item.description || '').toLowerCase();
        const category = (item.category || item.categories?.nama_kategori || '').toLowerCase();
        if (!name.includes(query) && !desc.includes(query) && !category.includes(query)) return false;
      }

      return true;
    }).sort((a, b) => {
      const priceA = Number(a.harga || a.price || 0);
      const priceB = Number(b.harga || b.price || 0);
      if (sortBy === 'harga-terendah') return priceA - priceB;
      if (sortBy === 'harga-tertinggi') return priceB - priceA;
      return 0;
    });
  }, [menus, selectedCategory, searchTerm, sortBy]);

  return (
    <div className="max-w-[1200px] mx-auto px-4 md:px-6 py-8 pb-28">
      {/* Page Header & Search */}
      <div className="flex flex-col gap-5 mb-8">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-luxury-gold">
            Katalog Lengkap
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-luxury-black tracking-tight mt-1">
            Daftar Menu {BRAND_CONFIG.name}
          </h1>
          <p className="text-sm text-luxury-gray-dark mt-1">
            Pilih hidangan pembuka, sajian utama, dan minuman berkualitas restoran kami.
          </p>
        </div>

        {/* Search Bar & Sorter */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-8 relative">
            <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-luxury-gray" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Cari nama hidangan, kategori, atau deskripsi..."
              className="w-full pl-11 pr-10 py-3 rounded-input bg-white border border-outline-variant text-luxury-black text-sm placeholder:text-luxury-gray focus:outline-none focus:border-luxury-gold focus:ring-1 focus:ring-luxury-gold shadow-card"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-luxury-gray hover:text-luxury-black"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="md:col-span-4">
            <div className="w-full relative">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full px-4 py-3 rounded-input bg-white border border-outline-variant text-luxury-black text-sm focus:outline-none focus:border-luxury-gold focus:ring-1 focus:ring-luxury-gold shadow-card appearance-none cursor-pointer"
              >
                <option value="rekomendasi">Urutkan: Rekomendasi</option>
                <option value="harga-terendah">Harga: Terendah</option>
                <option value="harga-tertinggi">Harga: Tertinggi</option>
              </select>
              <SlidersHorizontal className="w-4 h-4 text-luxury-gray absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-4 scrollbar-none mb-6 border-b border-outline-variant/60">
        {categoryTabs.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.id)}
            className={`px-4 py-2 rounded-btn text-xs font-semibold flex-shrink-0 transition-all ${
              selectedCategory === cat.id
                ? 'bg-luxury-black text-luxury-gold border border-luxury-black'
                : 'bg-white text-luxury-gray-dark hover:text-luxury-black border border-outline-variant'
            }`}
          >
            {cat.label}
          </button>
        ))}
        <span className="text-xs text-luxury-gray-dark ml-auto hidden sm:inline-block shrink-0 pl-4">
          Menampilkan <strong className="text-luxury-black">{filteredMenus.length}</strong> hidangan
        </span>
      </div>

      {/* Loading State */}
      {menusLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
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
        <div className="p-12 text-center rounded-card bg-white border border-error/30 shadow-card">
          <AlertCircle className="w-12 h-12 text-error mx-auto mb-3" />
          <h3 className="text-base font-bold text-error">Gagal Memuat Menu</h3>
          <p className="text-sm text-luxury-gray-dark mt-1">{menusError}</p>
          <button
            onClick={fetchMenus}
            className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-btn bg-luxury-black text-white text-xs font-semibold hover:bg-primary-hover transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Coba Muat Ulang</span>
          </button>
        </div>
      ) : filteredMenus.length === 0 ? (
        /* Food Empty State */
        <div className="p-12 text-center rounded-card bg-white border border-outline-variant shadow-card">
          <UtensilsCrossed className="w-10 h-10 text-luxury-gray mx-auto mb-3" />
          <p className="text-base font-bold text-luxury-black">Menu tidak ditemukan</p>
          <p className="text-sm text-luxury-gray-dark mt-1">
            {menus.length === 0 
              ? `Belum ada menu yang didaftarkan pada sistem ${BRAND_CONFIG.name}.`
              : "Coba kata kunci lain atau bersihkan filter pencarian."}
          </p>
          {(searchTerm || selectedCategory !== 'all') && (
            <button
              onClick={() => {
                setSearchTerm('');
                setSelectedCategory('all');
              }}
              className="mt-5 px-4 py-2 text-xs font-semibold text-luxury-black bg-luxury-gold rounded-btn hover:bg-luxury-gold-hover transition-colors"
            >
              Reset Filter
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {filteredMenus.map((item) => {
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
                    <MenuRatingBadge summary={ratingSummaries[String(item.id_menu || item.id)]} />
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-outline-variant/60">
                    <div className="flex flex-col">
                      <span className="text-[10px] text-luxury-gray uppercase tracking-wider">Harga</span>
                      <span className="text-base font-bold text-luxury-gold">
                        Rp {Number(item.harga || item.price || 0).toLocaleString('id-ID')}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <Link
                        to={`/menu/${item.id || item.id_menu}`}
                        className="px-2.5 py-2 rounded-btn text-xs font-medium text-luxury-gray-dark hover:text-luxury-black hover:bg-luxury-gray-light transition-colors"
                      >
                        Detail
                      </Link>
                      <button
                        onClick={() => addToCart(item, 1)}
                        disabled={isOutOfStock}
                        className={`inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold rounded-btn transition-colors active:scale-95 ${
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
              </div>
            );
          })}
        </div>
      )}

      {/* Floating Bottom Cart Bar if cart has items */}
      {cartCount > 0 && (
        <div className="fixed bottom-4 left-4 right-4 max-w-[640px] mx-auto z-40">
          <Link
            to="/cart"
            className="flex items-center justify-between px-5 py-3.5 rounded-card bg-luxury-black text-white shadow-elevated hover:bg-primary-hover transition-all duration-200 border border-luxury-gold/40"
          >
            <div className="flex items-center gap-3.5">
              <div className="relative">
                <ShoppingCart className="w-5 h-5 text-luxury-gold" />
                <span className="absolute -top-2 -right-2 min-w-[18px] h-[18px] px-1 rounded-badge bg-luxury-gold text-luxury-black text-[11px] font-bold flex items-center justify-center">
                  {cartCount}
                </span>
              </div>
              <div className="flex flex-col">
                <span className="text-[11px] font-medium text-luxury-gray">Total Pesanan ({cartCount} item)</span>
                <span className="text-sm font-bold text-white">
                  Rp {cartSubtotal.toLocaleString('id-ID')}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1.5 text-xs font-bold text-luxury-gold">
              <span>Lihat Keranjang</span>
              <ArrowRight className="w-4 h-4" />
            </div>
          </Link>
        </div>
      )}
    </div>
  );
};

export default MenuCatalogPage;
