import React from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { ORDER_STATUS, formatOrderStatus } from '../../services/orderService';
import { SERVICE_TYPES, formatServiceType } from '../../services/checkoutService';
import { getMenuImageUrl } from '../../services/menuService';
import { 
  ShoppingBag, 
  DollarSign, 
  Clock, 
  CheckCircle2, 
  Plus, 
  ChevronRight,
  Store,
  Flame,
  Utensils
} from 'lucide-react';

const SellerDashboardPage = () => {
  const { sellerProfile, orders, menus, updateOrderStatus } = useApp();

  const activeOrders = orders.filter(o => {
    const s = String(o.status || o.status_pesanan || '').toLowerCase();
    return s !== 'selesai';
  });
  const readyOrders = orders.filter(o => {
    const s = String(o.status || o.status_pesanan || '').toLowerCase();
    return s === 'siap_diambil' || s === 'siap diambil';
  });

  const paidOrders = orders.filter(o => {
    const p = String(o.status_pembayaran || o.paymentStatus || '').toLowerCase();
    return p === 'dibayar' || p === 'lunas';
  });
  const totalRevenue = paidOrders.reduce((sum, o) => sum + (Number(o.total || o.total_bayar || 0)), 0);

  const topMenus = menus.slice(0, 4);

  return (
    <div className="flex flex-col gap-8 pb-16">
      {/* Dark Luxury Welcome Banner */}
      <div className="p-6 md:p-8 rounded-card bg-luxury-black text-white border border-white/10 shadow-elevated flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex flex-col gap-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-badge bg-white/10 border border-luxury-gold/30 w-fit text-xs font-semibold text-luxury-gold">
            <span className="w-2 h-2 rounded-full bg-luxury-gold animate-pulse"></span>
            <span>{sellerProfile.isOpen ? 'Restoran Buka • Menerima Pre-Order' : 'Restoran Tutup Sementara'}</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-white mt-1">
            Selamat Datang, Pengelola {sellerProfile.storeName}
          </h1>
          <p className="text-sm text-luxury-gray max-w-xl">
            Pantau pesanan masuk pelanggan, kelola ketersediaan hidangan, dan perbarui status dapur secara real-time.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <Link
            to="/seller/orders"
            className="px-4 py-2.5 rounded-btn bg-white/10 border border-white/20 text-white font-semibold text-xs hover:border-luxury-gold hover:text-luxury-gold transition-colors flex items-center gap-1.5"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Lihat Semua Pesanan</span>
          </Link>
          <Link
            to="/seller/menu/add"
            className="px-4 py-2.5 rounded-btn bg-luxury-gold text-luxury-black font-bold text-xs hover:bg-luxury-gold-hover transition-colors flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Menu</span>
          </Link>
        </div>
      </div>

      {/* 4 Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Card 1 */}
        <div className="p-5 rounded-card bg-white border border-outline-variant shadow-card flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-luxury-gray-dark uppercase tracking-wider">Total Pesanan</span>
            <div className="w-8 h-8 rounded-btn bg-luxury-black text-luxury-gold flex items-center justify-center">
              <ShoppingBag className="w-4 h-4" />
            </div>
          </div>
          <div>
            <span className="text-2xl font-bold text-luxury-black">{orders.length} Pesanan</span>
            <span className="text-[11px] text-luxury-gray-dark block mt-1">
              {activeOrders.length} aktif diproses
            </span>
          </div>
        </div>

        {/* Card 2 */}
        <div className="p-5 rounded-card bg-white border border-outline-variant shadow-card flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-luxury-gray-dark uppercase tracking-wider">Total Pendapatan</span>
            <div className="w-8 h-8 rounded-btn bg-luxury-gold text-luxury-black flex items-center justify-center">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div>
            <span className="text-2xl font-bold text-luxury-gold">
              Rp {totalRevenue.toLocaleString('id-ID')}
            </span>
            <span className="text-[11px] text-luxury-gray-dark block mt-1">
              Dari {paidOrders.length} pesanan lunas
            </span>
          </div>
        </div>

        {/* Card 3 */}
        <div className="p-5 rounded-card bg-white border border-outline-variant shadow-card flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-luxury-gray-dark uppercase tracking-wider">Siap Diambil</span>
            <div className="w-8 h-8 rounded-btn bg-luxury-gray-light border border-outline-variant text-luxury-black flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div>
            <span className="text-2xl font-bold text-luxury-black">{readyOrders.length} Pesanan</span>
            <span className="text-[11px] text-luxury-gray-dark font-medium block mt-1">
              Menunggu di meja pengambilan
            </span>
          </div>
        </div>

        {/* Card 4 */}
        <div className="p-5 rounded-card bg-white border border-outline-variant shadow-card flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-luxury-gray-dark uppercase tracking-wider">Total Menu</span>
            <div className="w-8 h-8 rounded-btn bg-luxury-gray-light border border-outline-variant text-luxury-black flex items-center justify-center">
              <Utensils className="w-4 h-4" />
            </div>
          </div>
          <div>
            <span className="text-2xl font-bold text-luxury-black">{menus.length} Item</span>
            <span className="text-[11px] text-luxury-gray-dark block mt-1">
              {menus.filter(m => (m.tersedia ?? m.available ?? true)).length} Tersedia • {menus.filter(m => !(m.tersedia ?? m.available ?? true)).length} Habis
            </span>
          </div>
        </div>
      </div>

      {/* Main Grid: Live Orders + Active Menus */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Recent Orders (8 cols) */}
        <div className="lg:col-span-8 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-luxury-black">
                Pesanan Masuk Terbaru
              </h2>
              <p className="text-xs text-luxury-gray-dark">
                Perbarui status pesanan dapur secara real-time
              </p>
            </div>
            <Link
              to="/seller/orders"
              className="text-xs font-semibold text-luxury-black hover:text-luxury-gold flex items-center gap-1 transition-colors"
            >
              Semua Pesanan <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="flex flex-col gap-3">
            {orders.length === 0 ? (
              <div className="p-10 text-center rounded-card bg-white border border-outline-variant shadow-card">
                <ShoppingBag className="w-8 h-8 text-luxury-gray mx-auto mb-2" />
                <p className="text-sm font-semibold text-luxury-black">Belum ada pesanan masuk</p>
                <p className="text-xs text-luxury-gray-dark mt-1">
                  Pesanan yang dibuat oleh pelanggan akan muncul di sini secara otomatis.
                </p>
              </div>
            ) : (
              orders.slice(0, 4).map((order) => {
                const s = String(order.status || order.status_pesanan || '').toLowerCase();
                const isPending = s === 'menunggu';
                const isCooking = s === 'diproses' || s === 'sedang dimasak';
                const isReady = s === 'siap_diambil' || s === 'siap diambil';
                const targetId = order.id_order || order.kode_order || order.id;
                const isDineIn = order.jenis_layanan === SERVICE_TYPES.DINE_IN;
                const serviceType = isDineIn ? SERVICE_TYPES.DINE_IN : SERVICE_TYPES.TAKEAWAY;
                const timeLabel = isDineIn ? 'Estimasi Kedatangan' : 'Waktu Pengambilan';

                return (
                  <div
                    key={order.id || order.kode_order || order.id_order}
                    className="p-5 rounded-card bg-white border border-outline-variant shadow-card flex flex-col gap-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <Link to={`/seller/orders/${targetId}`} className="font-bold text-sm text-luxury-black hover:text-luxury-gold transition-colors">
                          #{order.kode_order || order.id_order || order.id}
                        </Link>
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-badge text-[10px] font-bold ${
                            isDineIn
                              ? 'bg-secondary-fixed text-luxury-black border border-luxury-gold/60'
                              : 'bg-luxury-gray-light text-luxury-gray-dark border border-outline-variant'
                          }`}
                        >
                          {isDineIn ? <Utensils className="w-2.5 h-2.5 text-luxury-gold" /> : <ShoppingBag className="w-2.5 h-2.5" />}
                          <span>{formatServiceType(serviceType)}</span>
                        </span>
                        <span className="text-xs font-semibold text-luxury-black">
                          • {order.customerName || order.users?.nama || "Pelanggan"}
                        </span>
                        {(order.customerPhone || order.users?.no_hp) && (
                          <span className="text-[11px] text-luxury-gray-dark">
                            ({order.customerPhone || order.users?.no_hp})
                          </span>
                        )}
                      </div>

                      {/* Status Badge */}
                      <span
                        className={`px-2.5 py-0.5 rounded-badge text-[11px] font-bold ${
                          isReady
                            ? 'bg-luxury-gold text-luxury-black'
                            : isCooking
                            ? 'bg-luxury-black text-luxury-gold'
                            : isPending
                            ? 'bg-warning-container text-on-warning-container'
                            : 'bg-success-container text-on-success-container'
                        }`}
                      >
                        {formatOrderStatus(order.status_pesanan || order.status)}
                      </span>
                    </div>

                    {/* Items Brief */}
                    <div className="text-xs text-luxury-gray-dark flex flex-col gap-1 bg-luxury-gray-light border border-outline-variant/60 p-3 rounded-btn">
                      {(order.items || order.order_details || []).map((it, idx) => (
                        <div key={idx} className="flex justify-between">
                          <span className="text-luxury-black font-medium">
                            {it.quantity || it.jumlah}x {it.name || it.nama_menu || it.nama_menu_snapshot}
                          </span>
                          <span className="font-semibold text-luxury-black">
                            Rp {(((it.price || it.harga || it.harga_satuan) || 0) * (it.quantity || it.jumlah || 1)).toLocaleString('id-ID')}
                          </span>
                        </div>
                      ))}
                      {(order.notes || order.catatan) && (
                        <p className="text-[11px] text-luxury-gray-dark font-medium pt-1.5 mt-1 border-t border-outline-variant">
                          Catatan: "{order.notes || order.catatan}"
                        </p>
                      )}
                    </div>

                    {/* Actions Row */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <div className="text-xs text-luxury-gray-dark flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-luxury-gold" />
                        <span>{timeLabel}: <strong className="text-luxury-black">{order.pickupTime || order.waktu_pengambilan}</strong></span>
                      </div>

                      <div className="flex items-center gap-2">
                        {isPending && (
                          <button
                            onClick={() => updateOrderStatus(targetId, ORDER_STATUS.DIPROSES)}
                            className="px-3 py-1.5 rounded-btn bg-luxury-black text-white font-semibold text-xs hover:bg-primary-hover transition-colors flex items-center gap-1.5"
                          >
                            <Flame className="w-3.5 h-3.5 text-luxury-gold" />
                            <span>Mulai Masak</span>
                          </button>
                        )}

                        {isCooking && (
                          <button
                            onClick={() => updateOrderStatus(targetId, ORDER_STATUS.SIAP_DIAMBIL)}
                            className="px-3 py-1.5 rounded-btn bg-luxury-gold text-luxury-black font-bold text-xs hover:bg-luxury-gold-hover transition-colors"
                          >
                            Tandai Siap Ambil
                          </button>
                        )}

                        {isReady && (
                          <button
                            onClick={() => updateOrderStatus(targetId, ORDER_STATUS.SELESAI)}
                            className="px-3 py-1.5 rounded-btn bg-luxury-black text-luxury-gold font-bold text-xs hover:bg-primary-hover transition-colors flex items-center gap-1.5"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Pesanan Selesai</span>
                          </button>
                        )}

                        <Link
                          to={`/seller/orders/${targetId}`}
                          className="px-3 py-1.5 rounded-btn bg-luxury-gray-light border border-outline-variant text-luxury-black hover:border-luxury-gold font-semibold text-xs transition-colors"
                        >
                          Detail
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Column: Top Menus & Store Shortcuts (4 cols) */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          {/* Menus List Card */}
          <div className="p-5 rounded-card bg-white border border-outline-variant shadow-card flex flex-col gap-4">
            <div className="flex items-center gap-2 border-b border-outline-variant/60 pb-3">
              <Utensils className="w-4 h-4 text-luxury-gold" />
              <h3 className="text-sm font-bold text-luxury-black">Menu Aktif Restoran</h3>
            </div>

            {topMenus.length === 0 ? (
              <p className="text-xs text-luxury-gray-dark text-center py-4">Belum ada menu yang didaftarkan.</p>
            ) : (
              <div className="flex flex-col gap-3">
                {topMenus.map((item, idx) => (
                  <div key={item.id || item.id_menu} className="flex items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-5 text-center font-bold text-luxury-gray">
                        #{idx + 1}
                      </span>
                      <img 
                        src={getMenuImageUrl(item.foto) || item.image || "/assets/images/img_04.png"} 
                        alt={item.nama_menu || item.name} 
                        className="w-10 h-10 rounded-btn object-cover border border-outline-variant shrink-0" 
                      />
                      <div className="flex flex-col min-w-0">
                        <span className="font-bold text-luxury-black truncate">{item.nama_menu || item.name}</span>
                        <span className="text-[11px] font-semibold text-luxury-gold">
                          Rp {Number(item.harga || item.price || 0).toLocaleString('id-ID')}
                        </span>
                      </div>
                    </div>
                    <span className={`px-2 py-0.5 rounded-badge text-[10px] font-bold shrink-0 ${
                      (item.tersedia ?? item.available ?? true) ? 'bg-success-container text-on-success-container' : 'bg-error-container text-error'
                    }`}>
                      {(item.tersedia ?? item.available ?? true) ? 'Tersedia' : 'Habis'}
                    </span>
                  </div>
                ))}
              </div>
            )}

            <Link
              to="/seller/menu"
              className="w-full py-2.5 rounded-btn bg-luxury-gray-light border border-outline-variant text-center text-xs font-semibold text-luxury-black hover:border-luxury-gold transition-colors"
            >
              Kelola Semua Menu
            </Link>
          </div>

          {/* Quick Tip Box */}
          <div className="p-5 rounded-card bg-luxury-black text-white border border-white/10 flex flex-col gap-2 text-xs">
            <div className="flex items-center gap-2 text-luxury-gold font-bold">
              <Store className="w-4 h-4" />
              <span>Standar Layanan Restoran</span>
            </div>
            <p className="text-luxury-gray leading-relaxed">
              Mulai siapkan hidangan 10–15 menit sebelum waktu pengambilan pelanggan agar kualitas dan kehangatan sajian tetap terjaga.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SellerDashboardPage;
