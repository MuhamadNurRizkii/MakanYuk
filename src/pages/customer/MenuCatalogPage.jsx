import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { getMenuImageUrl } from '../../services/menuService';
import { 
  Search, 
  Plus, 
  ShoppingCart, 
  ArrowRight,
  SlidersHorizontal,
  X,
  UtensilsCrossed,
  AlertCircle,
  RefreshCw,
  Loader2
} from 'lucide-react';

const MenuCatalogPage = () => {
  const { menus, menusLoading, menusError, fetchMenus, categories, addToCart, cartCount, cartSubtotal } = useApp();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState('rekomendasi');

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
      // Category filter
      if (selectedCategory !== 'all' && selectedCategory !== 'Semua Menu') {
        const itemCatId = item.id_kategori || item.categories?.id_kategori;
        const itemCatName = item.category || item.categories?.nama_kategori;
        if (String(itemCatId) !== String(selectedCategory) && itemCatName !== selectedCategory) {
          return false;
        }
      }

      // Search term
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
      return 0; // rekomendasi
    });
  }, [menus, selectedCategory, searchTerm, sortBy]);

  return (
    <div className="max-w-[1200px] mx-auto px-4 md:px-6 py-6 pb-24">
      {/* Page Header & Search */}
      <div className="flex flex-col gap-4 mb-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-secondary">
            Katalog Lengkap
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-primary font-headline-md mt-0.5">
            Katalog Menu KantinKita
          </h1>
          <p className="text-sm text-on-surface-variant">
            Pilih makanan, minuman, dan camilan favorit mahasiswa kampus dengan harga terjangkau.
          </p>
        </div>

        {/* Search Bar & Sorter */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 pt-2">
          <div className="md:col-span-8 relative">
            <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Cari nasi ayam geprek, mie, es teh..."
              className="w-full pl-12 pr-10 py-3 rounded-2xl bg-surface-container-lowest border border-outline-variant/30 text-on-surface text-sm focus:outline-none focus:ring-2 focus:ring-primary shadow-sm"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-on-surface"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="md:col-span-4 flex items-center gap-2">
            <div className="w-full relative">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full px-4 py-3 rounded-2xl bg-surface-container-lowest border border-outline-variant/30 text-on-surface text-sm focus:outline-none focus:ring-2 focus:ring-primary shadow-sm appearance-none cursor-pointer"
              >
                <option value="rekomendasi">Urutkan: Rekomendasi</option>
                <option value="harga-terendah">Harga: Termurah</option>
                <option value="harga-tertinggi">Harga: Termahal</option>
              </select>
              <SlidersHorizontal className="w-4 h-4 text-on-surface-variant absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-4 scrollbar-none mb-4">
        {categoryTabs.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.id)}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold flex-shrink-0 transition-all ${
              selectedCategory === cat.id
                ? 'bg-primary-container text-on-primary shadow-sm'
                : 'bg-surface-container-lowest text-on-surface-variant hover:text-on-surface border border-surface-container'
            }`}
          >
            {cat.label}
          </button>
        ))}
        <span className="text-xs text-on-surface-variant ml-auto hidden sm:inline-block">
          Ditemukan <strong className="text-on-surface">{filteredMenus.length}</strong> menu
        </span>
      </div>

      {/* Loading State */}
      {menusLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <div key={i} className="flex flex-col rounded-2xl bg-surface-container-lowest overflow-hidden shadow-sm border border-surface-container animate-pulse">
              <div className="w-full aspect-[4/3] bg-surface-container"></div>
              <div className="p-4 flex flex-col gap-2">
                <div className="h-3 w-16 bg-surface-container rounded"></div>
                <div className="h-4 w-3/4 bg-surface-container rounded"></div>
                <div className="h-3 w-full bg-surface-container rounded"></div>
                <div className="h-8 w-full bg-surface-container rounded mt-2"></div>
              </div>
            </div>
          ))}
        </div>
      ) : menusError ? (
        /* Error State */
        <div className="p-12 text-center rounded-2xl bg-error-container/20 border border-error-container text-on-surface">
          <AlertCircle className="w-12 h-12 text-error mx-auto mb-3" />
          <h3 className="text-base font-bold text-error">Gagal Memuat Menu</h3>
          <p className="text-sm text-on-surface-variant mt-1">{menusError}</p>
          <button
            onClick={fetchMenus}
            className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-on-primary text-xs font-bold hover:bg-primary/90 transition-colors shadow-sm"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Coba Muat Ulang</span>
          </button>
        </div>
      ) : filteredMenus.length === 0 ? (
        /* Food Empty State */
        <div className="p-12 text-center rounded-2xl bg-surface-container-lowest border border-surface-container">
          <UtensilsCrossed className="w-10 h-10 text-on-surface-variant mx-auto mb-2 opacity-50" />
          <p className="text-base font-semibold text-on-surface">Menu tidak ditemukan</p>
          <p className="text-sm text-on-surface-variant mt-1">
            {menus.length === 0 
              ? "Belum ada menu yang didaftarkan pada sistem KantinKita."
              : "Coba kata kunci lain atau bersihkan filter pencarian."}
          </p>
          {(searchTerm || selectedCategory !== 'all') && (
            <button
              onClick={() => {
                setSearchTerm('');
                setSelectedCategory('all');
              }}
              className="mt-4 px-4 py-2 text-xs font-bold text-primary bg-primary-fixed rounded-xl hover:bg-primary-fixed/80"
            >
              Reset Filter
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {filteredMenus.map((item) => {
            const categoryName = item.category || item.categories?.nama_kategori || "Menu Kantin";
            const imgUrl = getMenuImageUrl(item.foto) || item.image || "/assets/images/img_04.png";
            const isOutOfStock = (item.stok !== undefined && item.stok <= 0) || item.tersedia === false;

            return (
              <div
                key={item.id || item.id_menu}
                className="flex flex-col rounded-2xl bg-surface-container-lowest overflow-hidden shadow-sm border border-surface-container hover:shadow-md transition-all duration-300 transform hover:-translate-y-1 group"
              >
                <div className="relative w-full aspect-[4/3] overflow-hidden bg-surface-container">
                  <Link to={`/menu/${item.id || item.id_menu}`}>
                    <img
                      src={imgUrl}
                      alt={item.nama_menu || item.name}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </Link>

                  <div className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-secondary-container text-on-secondary-container text-[11px] font-bold shadow-sm">
                    {categoryName}
                  </div>

                  {isOutOfStock && (
                    <div className="absolute inset-0 bg-inverse-surface/60 backdrop-blur-[2px] flex items-center justify-center">
                      <span className="px-3 py-1 rounded-full bg-error text-on-error text-xs font-extrabold uppercase tracking-wider">
                        Habis
                      </span>
                    </div>
                  )}
                </div>

                <div className="p-4 flex flex-col flex-1 justify-between gap-3">
                  <div>
                    <div className="text-[11px] text-on-surface-variant mb-1">
                      <span>{categoryName}</span>
                    </div>

                    <Link to={`/menu/${item.id || item.id_menu}`}>
                      <h3 className="text-sm font-bold text-on-surface line-clamp-1 hover:text-primary transition-colors">
                        {item.nama_menu || item.name}
                      </h3>
                    </Link>
                    <p className="text-xs text-on-surface-variant line-clamp-2 mt-1 leading-relaxed">
                      {item.deskripsi || item.description}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-surface-container">
                    <div className="flex flex-col">
                      <span className="text-[10px] text-on-surface-variant">Harga</span>
                      <span className="text-base font-bold text-secondary">
                        Rp {Number(item.harga || item.price || 0).toLocaleString('id-ID')}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <Link
                        to={`/menu/${item.id || item.id_menu}`}
                        className="px-2.5 py-1.5 rounded-xl text-xs font-semibold text-primary hover:bg-surface-container transition-colors"
                      >
                        Detail
                      </Link>
                      <button
                        onClick={() => addToCart(item, 1)}
                        disabled={isOutOfStock}
                        className={`inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-xl transition-colors shadow-sm active:scale-95 ${
                          isOutOfStock
                            ? 'bg-surface-container text-on-surface-variant cursor-not-allowed opacity-60'
                            : 'bg-primary-container text-on-primary hover:bg-primary'
                        }`}
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>{isOutOfStock ? 'Habis' : 'Pesan'}</span>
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
            className="flex items-center justify-between px-5 py-3.5 rounded-2xl bg-primary-container text-on-primary shadow-2xl hover:bg-primary transition-all duration-200 border border-primary-fixed/30"
          >
            <div className="flex items-center gap-3">
              <div className="relative">
                <ShoppingCart className="w-6 h-6" />
                <span className="absolute -top-1.5 -right-2 w-5 h-5 rounded-full bg-secondary-container text-on-secondary-container text-xs font-bold flex items-center justify-center">
                  {cartCount}
                </span>
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-medium text-on-primary-container">Total Pesanan ({cartCount} item)</span>
                <span className="text-base font-bold">
                  Rp {cartSubtotal.toLocaleString('id-ID')}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1 text-sm font-bold">
              <span>Buka Keranjang</span>
              <ArrowRight className="w-4 h-4" />
            </div>
          </Link>
        </div>
      )}
    </div>
  );
};

export default MenuCatalogPage;
