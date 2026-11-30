import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { 
  ArrowRight, 
  Info, 
  Plus, 
  Clock, 
  Store, 
  CheckCircle2, 
  ShoppingBag, 
  QrCode, 
  Flame, 
  UtensilsCrossed,
  Zap,
  Tag,
  AlertCircle
} from 'lucide-react';

const HomePage = () => {
  const { menus, addToCart } = useApp();
  const [selectedCategory, setSelectedCategory] = useState("Semua Menu");

  // Popular items from current menus
  const popularMenus = menus.slice(0, 4);

  // Budget items under 12k from current menus
  const budgetMenus = menus.filter(m => (m.harga || m.price) <= 12000).slice(0, 4);

  const categories = [
    { id: "Semua Menu", label: "Semua Menu" },
    { id: "Nasi & Lauk", label: "Nasi & Lauk" },
    { id: "Mie & Pasta", label: "Mie & Pasta" },
    { id: "Camilan", label: "Camilan & Gorengan" },
    { id: "Minuman", label: "Minuman" }
  ];

  const featuredItem = menus.length > 0 ? menus[0] : null;

  return (
    <div className="flex flex-col w-full pb-16">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-8 pb-14 bg-gradient-to-b from-surface-container-low via-surface to-surface">
        {/* Ambient Accents */}
        <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-secondary/10 blur-3xl pointer-events-none"></div>
        <div className="absolute top-1/2 -left-20 w-80 h-80 rounded-full bg-primary/10 blur-3xl pointer-events-none"></div>

        <div className="max-w-[1200px] mx-auto px-4 md:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left Content */}
            <div className="lg:col-span-7 flex flex-col gap-6">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-surface-container-high w-fit shadow-sm border border-surface-container">
                <span className="w-2.5 h-2.5 rounded-full bg-secondary animate-pulse"></span>
                <span className="text-xs uppercase tracking-wider text-secondary font-bold font-label-sm">
                  Layanan Pre-Order Kantin Kampus
                </span>
              </div>

              <div className="flex flex-col gap-3">
                <h1 className="font-headline-lg text-4xl sm:text-5xl lg:text-[44px] text-primary font-extrabold tracking-tight leading-[1.15]">
                  Makan Enak, <br />
                  <span className="text-secondary underline decoration-secondary-container decoration-wavy decoration-2">
                    Tetap Hemat!
                  </span>
                </h1>
                <p className="font-body-lg text-base sm:text-lg text-on-surface-variant max-w-xl leading-relaxed mt-1">
                  Pesan makanan favoritmu sebelum jam istirahat kuliah tiba. Ambil langsung di counter pickup kantin tanpa antre panjang!
                </p>
              </div>

              {/* CTAs */}
              <div className="flex flex-wrap items-center gap-4 pt-1">
                <Link
                  to="/menu"
                  className="inline-flex items-center gap-2 px-6 py-3.5 bg-primary-container text-on-primary font-label-lg font-semibold rounded-xl shadow-md hover:bg-primary transition-all duration-200 transform hover:-translate-y-0.5"
                >
                  <span>Lihat Menu Sekarang</span>
                  <ArrowRight className="w-5 h-5" />
                </Link>

                <a
                  href="#langkah-order"
                  className="inline-flex items-center gap-2 px-6 py-3.5 bg-surface-container-lowest text-primary font-label-lg font-semibold rounded-xl shadow-sm border border-outline-variant/30 hover:bg-surface-container transition-colors"
                >
                  <Info className="w-4 h-4 text-secondary" />
                  <span>Cara Pre-Order</span>
                </a>
              </div>

              {/* Value Prop Badges */}
              <div className="grid grid-cols-2 sm:grid-cols-2 gap-3 pt-2">
                <div className="flex items-center gap-2.5 px-4 py-3 rounded-xl bg-surface-container-lowest shadow-sm border border-surface-container">
                  <span className="text-lg">⚡</span>
                  <span className="text-xs sm:text-sm font-semibold text-on-surface">Pesan Cepat via Web</span>
                </div>
                <div className="flex items-center gap-2.5 px-4 py-3 rounded-xl bg-surface-container-lowest shadow-sm border border-surface-container">
                  <span className="text-lg">🏷️</span>
                  <span className="text-xs sm:text-sm font-semibold text-on-surface">Mulai Rp 10.000</span>
                </div>
                <div className="flex items-center gap-2.5 px-4 py-3 rounded-xl bg-surface-container-lowest shadow-sm border border-surface-container">
                  <span className="text-lg">🛍️</span>
                  <span className="text-xs sm:text-sm font-semibold text-on-surface">Ambil Tanpa Antre</span>
                </div>
                <div className="flex items-center gap-2.5 px-4 py-3 rounded-xl bg-surface-container-lowest shadow-sm border border-surface-container">
                  <span className="text-lg">💳</span>
                  <span className="text-xs sm:text-sm font-semibold text-on-surface">Bayar QRIS & Tunai</span>
                </div>
              </div>
            </div>

            {/* Right Visual Showcase */}
            <div className="lg:col-span-5 relative mt-6 lg:mt-0">
              <div className="relative w-full aspect-square max-w-[460px] mx-auto">
                {/* Backdrop glow layer */}
                <div className="absolute inset-4 rounded-3xl bg-secondary-fixed opacity-40 transform rotate-3 scale-105"></div>

                {/* Main Hero Image Card */}
                <div className="relative w-full h-full rounded-2xl overflow-hidden shadow-xl bg-surface-container-lowest border border-surface-container">
                  <img
                    className="w-full h-full object-cover"
                    src="/assets/images/img_03.png"
                    alt="KantinKita Food Preorder"
                  />
                  {/* Dark gradient overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-inverse-surface/80 via-transparent to-transparent"></div>

                  {/* Top Floating Counter Badge */}
                  <div className="absolute top-4 left-4 flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-surface-container-lowest/95 backdrop-blur-md shadow-md border border-outline-variant/30">
                    <Store className="w-4 h-4 text-secondary" />
                    <span className="text-xs font-bold text-primary">Loket Kantin Utama • Lt. 1</span>
                  </div>

                  {/* Bottom Floating Info Overlay */}
                  <div className="absolute bottom-4 left-4 right-4 p-4 rounded-xl bg-surface-container-lowest/95 backdrop-blur-md shadow-lg border border-outline-variant/20 flex items-center justify-between gap-3">
                    <div className="flex flex-col min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded bg-secondary-fixed text-on-secondary-fixed text-[11px] font-bold uppercase">
                          Pre-Order
                        </span>
                        <span className="text-xs text-on-surface-variant font-medium">Pickup Kantin</span>
                      </div>
                      <h2 className="text-sm font-bold text-on-surface truncate mt-1">
                        {featuredItem ? (featuredItem.nama_menu || featuredItem.name) : "Katalog Makanan Kantin"}
                      </h2>
                      <span className="text-base font-bold text-secondary">
                        {featuredItem ? `Rp ${(featuredItem.harga || featuredItem.price).toLocaleString('id-ID')}` : "Pesan sekarang"}
                      </span>
                    </div>

                    {featuredItem ? (
                      <button
                        onClick={() => addToCart(featuredItem, 1)}
                        className="flex-shrink-0 w-10 h-10 rounded-xl bg-primary-container text-on-primary hover:bg-primary transition-all flex items-center justify-center shadow-md active:scale-95"
                        title="Tambah ke Keranjang"
                      >
                        <Plus className="w-5 h-5" />
                      </button>
                    ) : (
                      <Link
                        to="/menu"
                        className="flex-shrink-0 w-10 h-10 rounded-xl bg-primary-container text-on-primary hover:bg-primary transition-all flex items-center justify-center shadow-md active:scale-95"
                        title="Lihat Menu"
                      >
                        <ArrowRight className="w-5 h-5" />
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Steps / Cara Pre-Order */}
      <section className="py-14 bg-surface-container-low" id="langkah-order">
        <div className="max-w-[1200px] mx-auto px-4 md:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-8">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-secondary">
                Alur Pemesanan
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-primary mt-1 font-headline-md">
                3 Langkah Mudah Makan Tanpa Antre
              </h2>
            </div>
            <span className="text-sm text-on-surface-variant">
              Langsung ambil di loket kantin kampus saat bel berbunyi
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Step 1 */}
            <div className="relative p-6 rounded-2xl bg-surface-container-lowest shadow-sm border border-surface-container flex flex-col justify-between overflow-hidden group hover:shadow-md transition-shadow">
              <div className="absolute -right-4 -bottom-4 font-display-lg text-[100px] text-surface-container-highest/40 font-extrabold select-none pointer-events-none leading-none">
                01
              </div>
              <div className="flex flex-col gap-3 relative z-10">
                <div className="w-12 h-12 rounded-xl bg-secondary-fixed flex items-center justify-center text-on-secondary-fixed">
                  <UtensilsCrossed className="w-6 h-6 text-secondary" />
                </div>
                <h3 className="text-lg font-bold text-on-surface">1. Pilih Menu & Waktu Ambil</h3>
                <p className="text-sm text-on-surface-variant leading-relaxed">
                  Tentukan hidangan favoritmu dan atur estimasi pickup sesuai jeda waktu perkuliahan atau tugas kelompok.
                </p>
              </div>
              <div className="mt-6 pt-3 flex items-center gap-2 text-primary text-xs font-semibold">
                <Clock className="w-4 h-4" />
                <span>Atur jam jeda kuliah</span>
              </div>
            </div>

            {/* Step 2 */}
            <div className="relative p-6 rounded-2xl bg-surface-container-lowest shadow-sm border border-surface-container flex flex-col justify-between overflow-hidden group hover:shadow-md transition-shadow">
              <div className="absolute -right-4 -bottom-4 font-display-lg text-[100px] text-surface-container-highest/40 font-extrabold select-none pointer-events-none leading-none">
                02
              </div>
              <div className="flex flex-col gap-3 relative z-10">
                <div className="w-12 h-12 rounded-xl bg-primary-fixed flex items-center justify-center text-on-primary-fixed">
                  <QrCode className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-lg font-bold text-on-surface">2. Konfirmasi & Bayar</h3>
                <p className="text-sm text-on-surface-variant leading-relaxed">
                  Selesaikan pesanan secara instan dengan scan QRIS kampus atau pilih opsi bayar tunai di kasir saat ambil.
                </p>
              </div>
              <div className="mt-6 pt-3 flex items-center gap-2 text-primary text-xs font-semibold">
                <CheckCircle2 className="w-4 h-4" />
                <span>QRIS semua e-wallet & Cash</span>
              </div>
            </div>

            {/* Step 3 */}
            <div className="relative p-6 rounded-2xl bg-surface-container-lowest shadow-sm border border-surface-container flex flex-col justify-between overflow-hidden group hover:shadow-md transition-shadow">
              <div className="absolute -right-4 -bottom-4 font-display-lg text-[100px] text-surface-container-highest/40 font-extrabold select-none pointer-events-none leading-none">
                03
              </div>
              <div className="flex flex-col gap-3 relative z-10">
                <div className="w-12 h-12 rounded-xl bg-tertiary-fixed flex items-center justify-center text-on-tertiary-fixed">
                  <ShoppingBag className="w-6 h-6 text-tertiary" />
                </div>
                <h3 className="text-lg font-bold text-on-surface">3. Tunjukkan Kode & Ambil</h3>
                <p className="text-sm text-on-surface-variant leading-relaxed">
                  Saat notifikasi pesanan siap, datangi loket pickup KantinKita dan tunjukkan nomor tiket pesananmu.
                </p>
              </div>
              <div className="mt-6 pt-3 flex items-center gap-2 text-secondary text-xs font-bold">
                <Zap className="w-4 h-4" />
                <span>Ambil & langsung makan!</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Filter Pills */}
      <section className="py-8 bg-surface">
        <div className="max-w-[1200px] mx-auto px-4 md:px-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-on-surface">Kategori Menu</h2>
            <Link to="/menu" className="text-xs font-semibold text-primary hover:underline flex items-center gap-1">
              Lihat Semua <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="flex items-center gap-3 overflow-x-auto pb-2 scrollbar-none">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-4 py-2.5 rounded-full text-xs font-semibold flex-shrink-0 transition-all ${
                  selectedCategory === cat.id
                    ? 'bg-primary-container text-on-primary shadow-sm'
                    : 'bg-surface-container-lowest text-on-surface-variant hover:text-on-surface shadow-sm border border-surface-container'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Section 1: Menu Pilihan Hari Ini */}
      <section className="py-10 bg-surface" id="menu-populer">
        <div className="max-w-[1200px] mx-auto px-4 md:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-8">
            <div>
              <div className="flex items-center gap-1.5 text-secondary text-xs font-bold uppercase tracking-wider">
                <Flame className="w-4 h-4 text-secondary fill-secondary" />
                <span>Paling Dicari Mahasiswa</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-primary tracking-tight mt-1">
                Menu Pilihan Hari Ini
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-on-surface-variant">
              Estimasi persiapan tepat waktu, siap di loket pengambilan
            </p>
          </div>

          {/* Food Grid or Empty State */}
          {popularMenus.length === 0 ? (
            <div className="p-8 text-center rounded-2xl bg-surface-container-lowest border border-surface-container">
              <ShoppingBag className="w-10 h-10 text-on-surface-variant mx-auto mb-2 opacity-60" />
              <p className="text-sm font-semibold text-on-surface">Belum ada menu yang ditampilkan</p>
              <p className="text-xs text-on-surface-variant mt-1">
                Data hidangan akan tampil setelah pengelola kantin menambahkan menu baru.
              </p>
              <Link
                to="/menu"
                className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-on-primary text-xs font-bold"
              >
                <span>Buka Halaman Menu</span>
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {popularMenus.map((item) => (
                <div
                  key={item.id || item.id_menu}
                  className="flex flex-col rounded-2xl bg-surface-container-lowest overflow-hidden shadow-sm border border-surface-container hover:shadow-md transition-all duration-300 transform hover:-translate-y-1 group"
                >
                  <div className="relative w-full aspect-[4/3] overflow-hidden bg-surface-container">
                    <Link to={`/menu/${item.id || item.id_menu}`}>
                      <img
                        src={item.foto || item.image || "/assets/images/img_04.png"}
                        alt={item.nama_menu || item.name}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    </Link>
                    {item.category && (
                      <div className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-secondary-container text-on-secondary-container text-[11px] font-bold shadow-sm">
                        {item.category}
                      </div>
                    )}
                  </div>

                  <div className="p-4 flex flex-col flex-1 justify-between gap-3">
                    <div>
                      <span className="text-[11px] font-medium text-on-surface-variant">{item.category}</span>
                      <Link to={`/menu/${item.id || item.id_menu}`}>
                        <h3 className="text-sm font-bold text-on-surface line-clamp-1 mt-0.5 hover:text-primary transition-colors">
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
                          Rp {(item.harga || item.price).toLocaleString('id-ID')}
                        </span>
                      </div>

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
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Section 2: Menu Terjangkau */}
      {budgetMenus.length > 0 && (
        <section className="py-12 bg-surface-container-low">
          <div className="max-w-[1200px] mx-auto px-4 md:px-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-8">
              <div>
                <div className="flex items-center gap-1.5 text-secondary text-xs font-bold uppercase tracking-wider">
                  <Tag className="w-4 h-4 text-secondary" />
                  <span>Harga Bersahabat Mahasiswa</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-bold text-primary tracking-tight mt-1">
                  Pilihan Menu Terjangkau
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-on-surface-variant">
                Menu kenyang harga bersahabat di bawah Rp 12.000
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {budgetMenus.map((item) => (
                <div
                  key={item.id || item.id_menu}
                  className="flex flex-col rounded-2xl bg-surface-container-lowest overflow-hidden shadow-sm border border-surface-container hover:shadow-md transition-all duration-300 transform hover:-translate-y-1 group"
                >
                  <div className="relative w-full aspect-[4/3] overflow-hidden bg-surface-container">
                    <Link to={`/menu/${item.id || item.id_menu}`}>
                      <img
                        src={item.foto || item.image || "/assets/images/img_04.png"}
                        alt={item.nama_menu || item.name}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    </Link>
                  </div>

                  <div className="p-4 flex flex-col flex-1 justify-between gap-3">
                    <div>
                      <span className="text-[11px] font-medium text-on-surface-variant">{item.category}</span>
                      <Link to={`/menu/${item.id || item.id_menu}`}>
                        <h3 className="text-sm font-bold text-on-surface line-clamp-1 mt-0.5 hover:text-primary transition-colors">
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
                          Rp {(item.harga || item.price).toLocaleString('id-ID')}
                        </span>
                      </div>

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
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

export default HomePage;
