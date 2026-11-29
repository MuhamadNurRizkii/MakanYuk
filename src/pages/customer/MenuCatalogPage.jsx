import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { 
  Search, 
  Filter, 
  Plus, 
  Clock, 
  Star, 
  Flame, 
  Tag, 
  Sparkles, 
  ShoppingCart, 
  ArrowRight,
  SlidersHorizontal,
  X
} from 'lucide-react';

const MenuCatalogPage = () => {
  const { menus, addToCart, cartCount, cartSubtotal } = useApp();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Semua Menu');
  const [activeFilterTag, setActiveFilterTag] = useState('Semua');
  const [sortBy, setSortBy] = useState('rekomendasi');

  const categories = [
    { id: 'Semua Menu', label: 'Semua Menu' },
    { id: 'Nasi & Lauk', label: 'Nasi & Lauk' },
    { id: 'Mie & Pasta', label: 'Mie & Pasta' },
    { id: 'Camilan', label: 'Camilan & Gorengan' },
    { id: 'Minuman', label: 'Minuman Dingin' },
    { id: 'Paket Hemat', label: 'Paket Hemat' }
  ];

  const filterTags = [
    { id: 'Semua', label: 'Semua' },
    { id: 'Terlaris', label: 'Terlaris 🔥' },
    { id: 'Pedas', label: 'Pedas 🌶️' },
    { id: 'Hemat', label: 'Di Bawah 10rb 🏷️' }
  ];

  const filteredMenus = useMemo(() => {
    return menus.filter(item => {
      // Category filter
      if (selectedCategory === 'Paket Hemat') {
        if (item.price > 12000) return false;
      } else if (selectedCategory !== 'Semua Menu' && item.category !== selectedCategory) {
        return false;
      }

      // Filter tags
      if (activeFilterTag === 'Terlaris' && !item.badge?.toLowerCase().includes('favorit') && !item.badge?.toLowerCase().includes('laris') && !item.badge?.toLowerCase().includes('seller')) {
        return false;
      }
      if (activeFilterTag === 'Pedas' && !item.name.toLowerCase().includes('pedas') && !item.name.toLowerCase().includes('geprek') && !item.name.toLowerCase().includes('sambal')) {
        return false;
      }
      if (activeFilterTag === 'Hemat' && item.price > 10000) {
        return false;
      }

      // Search term
      if (searchTerm.trim()) {
        const query = searchTerm.toLowerCase();
        const matchName = item.name.toLowerCase().includes(query);
        const matchDesc = item.description.toLowerCase().includes(query);
        const matchCategory = item.category.toLowerCase().includes(query);
        if (!matchName && !matchDesc && !matchCategory) return false;
      }

      return true;
    }).sort((a, b) => {
      if (sortBy === 'harga-terendah') return a.price - b.price;
      if (sortBy === 'harga-tertinggi') return b.price - a.price;
      if (sortBy === 'rating') return (b.rating || 0) - (a.rating || 0);
      return 0; // rekomendasi
    });
  }, [menus, selectedCategory, activeFilterTag, searchTerm, sortBy]);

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
              placeholder="Cari nasi ayam geprek, mie nyemek, es teh..."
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
                <option value="rating">Rating Tertinggi</option>
              </select>
              <SlidersHorizontal className="w-4 h-4 text-on-surface-variant absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none mb-4">
        {categories.map((cat) => (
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
      </div>

      {/* Filter Tags */}
      <div className="flex items-center gap-2 overflow-x-auto pb-4 scrollbar-none mb-6">
        {filterTags.map((tag) => (
          <button
            key={tag.id}
            onClick={() => setActiveFilterTag(tag.id)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium flex-shrink-0 transition-colors ${
              activeFilterTag === tag.id
                ? 'bg-secondary text-on-secondary font-semibold'
                : 'bg-surface-container text-on-surface-variant hover:bg-surface-container-high'
            }`}
          >
            {tag.label}
          </button>
        ))}
        <span className="text-xs text-on-surface-variant ml-auto hidden sm:inline-block">
          Ditemukan <strong className="text-on-surface">{filteredMenus.length}</strong> menu
        </span>
      </div>

      {/* Food Cards Grid */}
      {filteredMenus.length === 0 ? (
        <div className="p-12 text-center rounded-2xl bg-surface-container-lowest border border-surface-container">
          <p className="text-base font-semibold text-on-surface">Menu tidak ditemukan</p>
          <p className="text-sm text-on-surface-variant mt-1">
            Coba kata kunci lain atau bersihkan filter pencarian.
          </p>
          <button
            onClick={() => {
              setSearchTerm('');
              setSelectedCategory('Semua Menu');
              setActiveFilterTag('Semua');
            }}
            className="mt-4 px-4 py-2 text-xs font-bold text-primary bg-primary-fixed rounded-xl hover:bg-primary-fixed/80"
          >
            Reset Filter
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {filteredMenus.map((item) => (
            <div
              key={item.id}
              className="flex flex-col rounded-2xl bg-surface-container-lowest overflow-hidden shadow-sm border border-surface-container hover:shadow-md transition-all duration-300 transform hover:-translate-y-1 group"
            >
              <div className="relative w-full aspect-[4/3] overflow-hidden bg-surface-container">
                <Link to={`/menu/${item.id}`}>
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </Link>

                {item.badge && (
                  <div className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-secondary-container text-on-secondary-container text-[11px] font-bold shadow-sm">
                    {item.badge}
                  </div>
                )}

                <div className="absolute bottom-3 right-3 px-2 py-0.5 rounded bg-inverse-surface/80 backdrop-blur-sm text-inverse-on-surface text-[11px] flex items-center gap-1 font-medium">
                  <Clock className="w-3 h-3" />
                  <span>{item.prepTime}</span>
                </div>
              </div>

              <div className="p-4 flex flex-col flex-1 justify-between gap-3">
                <div>
                  <div className="flex items-center justify-between text-[11px] text-on-surface-variant mb-1">
                    <span>{item.category}</span>
                    <span className="flex items-center gap-1 text-secondary font-semibold">
                      <Star className="w-3 h-3 fill-secondary" />
                      {item.rating || 4.8}
                    </span>
                  </div>

                  <Link to={`/menu/${item.id}`}>
                    <h3 className="text-sm font-bold text-on-surface line-clamp-1 hover:text-primary transition-colors">
                      {item.name}
                    </h3>
                  </Link>
                  <p className="text-xs text-on-surface-variant line-clamp-2 mt-1 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-surface-container">
                  <div className="flex flex-col">
                    <span className="text-[10px] text-on-surface-variant">Harga</span>
                    <span className="text-base font-bold text-secondary">
                      Rp {item.price.toLocaleString('id-ID')}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <Link
                      to={`/menu/${item.id}`}
                      className="px-2.5 py-1.5 rounded-xl text-xs font-semibold text-primary hover:bg-surface-container transition-colors"
                    >
                      Detail
                    </Link>
                    <button
                      onClick={() => addToCart(item, 1)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 bg-primary-container text-on-primary text-xs font-semibold rounded-xl hover:bg-primary transition-colors shadow-sm active:scale-95"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Pesan</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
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
