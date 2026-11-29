import React from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { 
  ShoppingBag, 
  DollarSign, 
  Clock, 
  AlertTriangle, 
  TrendingUp, 
  CheckCircle2, 
  Plus, 
  ArrowRight, 
  ChevronRight,
  Store,
  Flame,
  Utensils
} from 'lucide-react';

const SellerDashboardPage = () => {
  const { sellerProfile, orders, menus, updateOrderStatus } = useApp();

  const activeOrders = orders.filter(o => o.status !== 'Selesai');
  const readyOrders = orders.filter(o => o.status === 'Siap Diambil');
  const cookingOrders = orders.filter(o => o.status === 'Sedang Dimasak');

  const totalRevenue = orders.reduce((sum, o) => sum + (o.total || 0), 0);

  // Top menus
  const topMenus = menus.slice(0, 4);

  return (
    <div className="flex flex-col gap-8 pb-16">
      {/* Welcome Banner */}
      <div className="p-6 md:p-8 rounded-3xl bg-gradient-to-r from-primary-container via-primary to-primary text-on-primary shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex flex-col gap-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface-container-lowest/15 backdrop-blur-md w-fit text-xs font-semibold">
            <span className="w-2 h-2 rounded-full bg-secondary-container animate-pulse"></span>
            <span>{sellerProfile.isOpen ? 'Toko Buka • Menerima Pesanan Pre-Order' : 'Toko Tutup Sementara'}</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-bold font-headline-md tracking-tight">
            Selamat Datang, {sellerProfile.storeName}!
          </h1>
          <p className="text-sm text-on-primary-container max-w-xl">
            Semua pesanan pre-order masuk dari mahasiswa akan muncul secara langsung di dashboard ini.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <Link
            to="/seller/orders"
            className="px-4 py-2.5 rounded-xl bg-surface-container-lowest text-primary font-bold text-xs shadow-sm hover:bg-surface-container transition-colors flex items-center gap-1.5"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Lihat Semua Pesanan</span>
          </Link>
          <Link
            to="/seller/menu/add"
            className="px-4 py-2.5 rounded-xl bg-secondary-container text-on-secondary-container font-bold text-xs shadow-sm hover:bg-secondary hover:text-on-secondary transition-colors flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Menu</span>
          </Link>
        </div>
      </div>

      {/* 4 Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Card 1 */}
        <div className="p-5 rounded-2xl bg-surface-container-lowest border border-surface-container shadow-sm flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-on-surface-variant">Total Pesanan</span>
            <div className="w-8 h-8 rounded-lg bg-primary-fixed/30 text-primary flex items-center justify-center">
              <ShoppingBag className="w-4 h-4" />
            </div>
          </div>
          <div>
            <span className="text-2xl font-bold text-on-surface">{orders.length} Pesanan</span>
            <div className="flex items-center gap-1 text-[11px] text-primary font-semibold mt-1">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>+18% dari kemarin</span>
            </div>
          </div>
        </div>

        {/* Card 2 */}
        <div className="p-5 rounded-2xl bg-surface-container-lowest border border-surface-container shadow-sm flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-on-surface-variant">Pendapatan Bersih</span>
            <div className="w-8 h-8 rounded-lg bg-secondary-fixed/40 text-secondary flex items-center justify-center">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div>
            <span className="text-2xl font-bold text-secondary">
              Rp {totalRevenue.toLocaleString('id-ID')}
            </span>
            <span className="text-[11px] text-on-surface-variant block mt-1">
              QRIS Kampus & Tunai Kasir
            </span>
          </div>
        </div>

        {/* Card 3 */}
        <div className="p-5 rounded-2xl bg-surface-container-lowest border border-surface-container shadow-sm flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-on-surface-variant">Siap Diambil</span>
            <div className="w-8 h-8 rounded-lg bg-tertiary-fixed/40 text-tertiary flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div>
            <span className="text-2xl font-bold text-on-surface">{readyOrders.length} Pesanan</span>
            <span className="text-[11px] text-primary font-semibold block mt-1">
              Menunggu di counter pickup
            </span>
          </div>
        </div>

        {/* Card 4 */}
        <div className="p-5 rounded-2xl bg-surface-container-lowest border border-surface-container shadow-sm flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-on-surface-variant">Total Menu Aktif</span>
            <div className="w-8 h-8 rounded-lg bg-surface-container-high text-on-surface flex items-center justify-center">
              <Utensils className="w-4 h-4" />
            </div>
          </div>
          <div>
            <span className="text-2xl font-bold text-on-surface">{menus.length} Item</span>
            <span className="text-[11px] text-on-surface-variant block mt-1">
              {menus.filter(m => m.available).length} Tersedia • {menus.filter(m => !m.available).length} Habis
            </span>
          </div>
        </div>
      </div>

      {/* Main Grid: Live Orders + Top Selling Menus */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Recent Orders (8 cols) */}
        <div className="lg:col-span-8 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-on-surface font-headline-sm">
                Pesanan Masuk Terbaru
              </h2>
              <p className="text-xs text-on-surface-variant">
                Klik tombol aksi untuk memperbarui status pesanan dapur secara real-time
              </p>
            </div>
            <Link
              to="/seller/orders"
              className="text-xs font-bold text-primary hover:underline flex items-center gap-1"
            >
              Semua Pesanan <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="flex flex-col gap-3">
            {orders.slice(0, 4).map((order) => {
              const isCooking = order.status === "Sedang Dimasak";
              const isReady = order.status === "Siap Diambil";
              const isDone = order.status === "Selesai";

              return (
                <div
                  key={order.id}
                  className="p-5 rounded-2xl bg-surface-container-lowest border border-surface-container shadow-sm flex flex-col gap-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <Link to={`/seller/orders/${order.id}`} className="font-bold text-sm text-primary hover:underline">
                        #{order.id}
                      </Link>
                      <span className="text-xs font-semibold text-on-surface">
                        • {order.customerName}
                      </span>
                      <span className="text-[11px] text-on-surface-variant">
                        ({order.customerPhone})
                      </span>
                    </div>

                    {/* Status Pill */}
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                        isReady
                          ? 'bg-secondary-fixed text-on-secondary-fixed'
                          : isCooking
                          ? 'bg-primary-fixed text-on-primary-fixed'
                          : 'bg-surface-container text-on-surface-variant'
                      }`}
                    >
                      {order.status}
                    </span>
                  </div>

                  {/* Items Brief */}
                  <div className="text-xs text-on-surface-variant flex flex-col gap-1 bg-surface-container-low p-2.5 rounded-xl">
                    {order.items.map((it, idx) => (
                      <div key={idx} className="flex justify-between">
                        <span className="text-on-surface font-medium">
                          {it.quantity}x {it.name}
                        </span>
                        <span>Rp {(it.price * it.quantity).toLocaleString('id-ID')}</span>
                      </div>
                    ))}
                    {order.notes && (
                      <p className="text-[11px] text-secondary font-medium pt-1 border-t border-surface-container">
                        Catatan: "{order.notes}"
                      </p>
                    )}
                  </div>

                  {/* Actions Row */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <div className="text-xs text-on-surface-variant flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-primary" />
                      <span>Jam Ambil: <strong className="text-on-surface">{order.pickupTime}</strong></span>
                    </div>

                    <div className="flex items-center gap-2">
                      {isCooking && (
                        <button
                          onClick={() => updateOrderStatus(order.id, 'Siap Diambil', 3)}
                          className="px-3 py-1.5 rounded-xl bg-secondary-container text-on-secondary-container font-bold text-xs hover:bg-secondary hover:text-on-secondary transition-colors"
                        >
                          Tandai Siap Ambil
                        </button>
                      )}

                      {isReady && (
                        <button
                          onClick={() => updateOrderStatus(order.id, 'Selesai', 4)}
                          className="px-3 py-1.5 rounded-xl bg-primary-container text-on-primary font-bold text-xs hover:bg-primary transition-colors flex items-center gap-1"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Serahkan Makanan</span>
                        </button>
                      )}

                      <Link
                        to={`/seller/orders/${order.id}`}
                        className="px-3 py-1.5 rounded-xl bg-surface-container text-on-surface hover:bg-surface-container-high font-semibold text-xs transition-colors"
                      >
                        Detail
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Top Selling Menus & Store Shortcuts (4 cols) */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          {/* Top Menus */}
          <div className="p-5 rounded-3xl bg-surface-container-lowest border border-surface-container shadow-sm flex flex-col gap-4">
            <div className="flex items-center gap-2">
              <Flame className="w-4 h-4 text-secondary fill-secondary" />
              <h3 className="text-sm font-bold text-on-surface">Menu Terlaris Hari Ini</h3>
            </div>

            <div className="flex flex-col gap-3">
              {topMenus.map((item, idx) => (
                <div key={item.id} className="flex items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-5 text-center font-bold text-on-surface-variant">
                      #{idx + 1}
                    </span>
                    <img src={item.image} alt={item.name} className="w-10 h-10 rounded-xl object-cover" />
                    <div className="flex flex-col min-w-0">
                      <span className="font-bold text-on-surface truncate">{item.name}</span>
                      <span className="text-[10px] text-on-surface-variant">Rp {item.price.toLocaleString('id-ID')}</span>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded-md bg-surface-container text-on-surface font-bold text-[11px] shrink-0">
                    {30 - idx * 4} porsi
                  </span>
                </div>
              ))}
            </div>

            <Link
              to="/seller/menu"
              className="w-full py-2.5 rounded-xl bg-surface-container text-center text-xs font-bold text-primary hover:bg-surface-container-high transition-colors"
            >
              Kelola Semua Menu
            </Link>
          </div>

          {/* Quick Tip Box */}
          <div className="p-5 rounded-3xl bg-surface-container border border-surface-container-high flex flex-col gap-2 text-xs">
            <div className="flex items-center gap-2 text-primary font-bold">
              <Store className="w-4 h-4" />
              <span>Tips Kantin Efisien</span>
            </div>
            <p className="text-on-surface-variant leading-relaxed">
              Mulai siapkan makanan 10-15 menit sebelum waktu pickup mahasiswa agar makanan tetap hangat saat diserahkan.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SellerDashboardPage;
