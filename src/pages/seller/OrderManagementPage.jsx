import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { 
  getSellerOrders, 
  updateOrderStatus as serviceUpdateOrderStatus, 
  updatePaymentStatus as serviceUpdatePaymentStatus,
  ORDER_STATUS, 
  PAYMENT_STATUS,
  formatOrderStatus,
  formatPaymentStatus
} from '../../services/orderService';
import { getMenuImageUrl } from '../../services/menuService';
import { 
  ShoppingBag, 
  Search, 
  Clock, 
  CheckCircle2, 
  Phone, 
  User, 
  ChevronRight,
  RefreshCw,
  Flame,
  Check,
  CreditCard
} from 'lucide-react';

const OrderManagementPage = () => {
  const { orders, fetchOrdersFromDatabase, showToast } = useApp();

  const [activeTab, setActiveTab] = useState('Semua');
  const [searchTerm, setSearchTerm] = useState('');
  const [actionLoadingId, setActionLoadingId] = useState(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const tabs = [
    { id: 'Semua', label: 'Semua Pesanan' },
    { id: ORDER_STATUS.MENUNGGU, label: 'Menunggu' },
    { id: ORDER_STATUS.DIPROSES, label: 'Perlu Dimasak' },
    { id: ORDER_STATUS.SIAP_DIAMBIL, label: 'Siap Diambil' },
    { id: ORDER_STATUS.SELESAI, label: 'Selesai' }
  ];

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      if (fetchOrdersFromDatabase) {
        await fetchOrdersFromDatabase();
      }
      showToast("Daftar pesanan berhasil diperbarui", "info");
    } catch (err) {
      console.error("Gagal refresh pesanan:", err);
      showToast("Gagal memperbarui pesanan", "error");
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleUpdateStatus = async (orderId, newStatus) => {
    setActionLoadingId(`status-${orderId}`);
    try {
      await serviceUpdateOrderStatus(orderId, newStatus);
      showToast(`Status pesanan berhasil diubah ke ${formatOrderStatus(newStatus)}`, "success");
      if (fetchOrdersFromDatabase) {
        await fetchOrdersFromDatabase();
      }
    } catch (err) {
      console.error("Gagal mengubah status pesanan:", err);
      showToast(err.message || "Gagal mengubah status pesanan", "error");
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleUpdatePayment = async (orderId, newPaymentStatus) => {
    setActionLoadingId(`pay-${orderId}`);
    try {
      await serviceUpdatePaymentStatus(orderId, newPaymentStatus);
      showToast("Status pembayaran diperbarui ke Lunas", "success");
      if (fetchOrdersFromDatabase) {
        await fetchOrdersFromDatabase();
      }
    } catch (err) {
      console.error("Gagal mengubah status pembayaran:", err);
      showToast(err.message || "Gagal mengubah status pembayaran", "error");
    } finally {
      setActionLoadingId(null);
    }
  };

  const normalizeStatus = (status) => {
    if (!status) return ORDER_STATUS.MENUNGGU;
    const s = String(status).toLowerCase();
    if (s === 'menunggu') return ORDER_STATUS.MENUNGGU;
    if (s === 'diproses' || s === 'sedang dimasak') return ORDER_STATUS.DIPROSES;
    if (s === 'siap_diambil' || s === 'siap diambil') return ORDER_STATUS.SIAP_DIAMBIL;
    if (s === 'selesai') return ORDER_STATUS.SELESAI;
    return s;
  };

  const filteredOrders = orders.filter(order => {
    const rawStatus = order.status_pesanan || order.status;
    const status = normalizeStatus(rawStatus);

    // Tab filter
    if (activeTab !== 'Semua' && status !== activeTab) {
      return false;
    }

    // Search filter
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      const matchId = (order.kode_order || String(order.id_order || order.id || '')).toLowerCase().includes(q);
      const matchName = (order.users?.nama || order.customerName || '').toLowerCase().includes(q);
      const matchPhone = (order.users?.no_hp || order.customerPhone || '').toLowerCase().includes(q);
      if (!matchId && !matchName && !matchPhone) return false;
    }

    return true;
  });

  return (
    <div className="flex flex-col gap-6 pb-20">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-secondary">
            Dapur & Pickup Kantin
          </span>
          <h1 className="text-2xl font-bold text-primary font-headline-md mt-0.5">
            Kelola Pesanan Masuk
          </h1>
          <p className="text-xs text-on-surface-variant">
            Pantau dan perbarui status hidangan saat dimasak dan siap diambil di counter kantin kampus.
          </p>
        </div>

        <button
          onClick={handleRefresh}
          disabled={isRefreshing}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-outline-variant/30 text-xs font-bold text-on-surface hover:bg-surface-container transition-colors shrink-0 self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-primary ${isRefreshing ? 'animate-spin' : ''}`} />
          <span>Segarkan Data</span>
        </button>
      </div>

      {/* Tabs & Search Bar */}
      <div className="p-4 rounded-2xl bg-surface-container-lowest border border-surface-container shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Search */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-on-surface-variant" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Cari nomor tiket #KTK... atau nama pemesan"
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-surface-container-low border border-outline-variant/30 text-on-surface focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>

        {/* Tab Filters */}
        <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                activeTab === tab.id
                  ? 'bg-primary-container text-on-primary shadow-sm'
                  : 'bg-surface-container text-on-surface-variant hover:text-on-surface'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Order Cards List */}
      {filteredOrders.length === 0 ? (
        <div className="p-12 text-center rounded-3xl bg-surface-container-lowest border border-surface-container shadow-sm">
          <ShoppingBag className="w-12 h-12 text-on-surface-variant mx-auto mb-3 opacity-60" />
          <h3 className="text-base font-bold text-on-surface">Tidak ada pesanan pada filter ini</h3>
          <p className="text-xs text-on-surface-variant mt-1">
            Pesanan baru dari mahasiswa akan muncul secara otomatis di sini secara real-time.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filteredOrders.map((order) => {
            const rawId = order.id_order || order.id || order.kode_order;
            const displayCode = order.kode_order || `#${order.id_order || order.id}`;
            const targetDetailId = order.id_order || order.kode_order || order.id;
            
            const rawStatus = order.status_pesanan || order.status;
            const currentStatus = normalizeStatus(rawStatus);

            const isPending = currentStatus === ORDER_STATUS.MENUNGGU;
            const isCooking = currentStatus === ORDER_STATUS.DIPROSES;
            const isReady = currentStatus === ORDER_STATUS.SIAP_DIAMBIL;
            const isDone = currentStatus === ORDER_STATUS.SELESAI;

            const customerName = order.users?.nama || order.customerName || "Pelanggan";
            const customerPhone = order.users?.no_hp || order.customerPhone || "";
            const pickupDisplay = order.pickupTime || (order.waktu_pengambilan ? new Date(order.waktu_pengambilan).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) : "Segera");
            const orderTimeDisplay = order.orderTime || (order.tanggal_pesan ? new Date(order.tanggal_pesan).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) : "");
            
            const isPaid = (order.status_pembayaran === PAYMENT_STATUS.DIBAYAR) || (order.paymentStatus === 'Lunas') || (order.status_pembayaran === 'dibayar');
            const paymentMethodLabel = order.metode_pembayaran === 'qris' ? 'QRIS' : order.metode_pembayaran === 'tunai' ? 'Tunai di Kasir' : (order.paymentMethod || 'Tunai di Kasir');
            const totalAmount = Number(order.total_bayar || order.total || 0);

            const items = (order.order_details || order.items || []).map(d => ({
              id: d.id_menu || d.id,
              name: d.nama_menu_snapshot || d.name || d.nama_menu || "Menu Kantin",
              price: Number(d.harga_satuan || d.price || d.harga || 0),
              quantity: Number(d.jumlah || d.quantity || 1),
              image: d.menus?.foto ? getMenuImageUrl(d.menus.foto) : (d.image || d.foto || "/assets/images/img_04.png"),
              notes: d.catatan || d.notes || ""
            }));

            const isActionLoading = actionLoadingId === `status-${rawId}` || actionLoadingId === `pay-${rawId}`;

            return (
              <div
                key={rawId}
                className="p-5 rounded-3xl bg-surface-container-lowest border border-surface-container shadow-sm flex flex-col gap-4 hover:shadow-md transition-shadow"
              >
                {/* Header Row */}
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-surface-container">
                  <div className="flex items-center gap-3">
                    <Link
                      to={`/seller/orders/${targetDetailId}`}
                      className="text-base font-extrabold text-primary hover:underline tracking-tight"
                    >
                      {displayCode}
                    </Link>
                    {orderTimeDisplay && (
                      <span className="text-xs text-on-surface-variant">
                        • {orderTimeDisplay}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-xs font-semibold text-secondary flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5" />
                      <span>Pickup: {pickupDisplay}</span>
                    </span>

                    <span
                      className={`px-3 py-1 rounded-full text-xs font-bold ${
                        isReady
                          ? 'bg-secondary-fixed text-on-secondary-fixed animate-pulse'
                          : isCooking
                          ? 'bg-primary-fixed text-on-primary-fixed'
                          : isPending
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-surface-container text-on-surface-variant'
                      }`}
                    >
                      {formatOrderStatus(currentStatus)}
                    </span>
                  </div>
                </div>

                {/* Customer Info & Items */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 text-xs">
                  {/* Customer Brief */}
                  <div className="md:col-span-4 flex flex-col gap-1.5 p-3.5 rounded-2xl bg-surface-container-low border border-surface-container">
                    <div className="flex items-center gap-1.5 font-bold text-on-surface">
                      <User className="w-3.5 h-3.5 text-primary" />
                      <span>{customerName}</span>
                    </div>
                    {customerPhone && (
                      <a
                        href={`https://wa.me/${customerPhone.replace(/[^0-9]/g, '')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-primary font-semibold hover:underline mt-1"
                      >
                        <Phone className="w-3 h-3" />
                        <span>{customerPhone} (Chat WA)</span>
                      </a>
                    )}
                    <div className="flex items-center justify-between text-[11px] text-on-surface-variant font-medium pt-1">
                      <span>
                        Bayar: <strong className="text-on-surface">{paymentMethodLabel}</strong>
                      </span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        isPaid ? 'bg-primary-container text-on-primary' : 'bg-amber-100 text-amber-800'
                      }`}>
                        {isPaid ? 'Lunas' : 'Belum Bayar'}
                      </span>
                    </div>

                    {!isPaid && (
                      <button
                        onClick={() => handleUpdatePayment(rawId, PAYMENT_STATUS.DIBAYAR)}
                        disabled={isActionLoading}
                        className="mt-1 w-full py-1.5 px-2 rounded-lg bg-surface-container hover:bg-surface-container-high text-primary font-bold text-[11px] flex items-center justify-center gap-1 transition-colors"
                      >
                        <CreditCard className="w-3 h-3" />
                        <span>Tandai Sudah Dibayar</span>
                      </button>
                    )}
                  </div>

                  {/* Items Detailed List */}
                  <div className="md:col-span-8 flex flex-col gap-2">
                    <div className="flex flex-col gap-1.5">
                      {items.map((it, idx) => (
                        <div key={idx} className="flex items-center justify-between p-2 rounded-xl bg-surface-container-low">
                          <div className="flex items-center gap-2.5">
                            <img src={it.image} alt={it.name} className="w-9 h-9 rounded-lg object-cover" />
                            <div className="flex flex-col">
                              <span className="font-bold text-on-surface">{it.quantity}x {it.name}</span>
                              {it.notes && (
                                <span className="text-[10px] text-on-surface-variant">Catatan: {it.notes}</span>
                              )}
                            </div>
                          </div>
                          <span className="font-bold text-on-surface">
                            Rp {(it.price * it.quantity).toLocaleString('id-ID')}
                          </span>
                        </div>
                      ))}
                    </div>

                    {order.catatan && (
                      <div className="p-2 rounded-xl bg-secondary-fixed/30 text-secondary text-[11px] font-medium">
                        Catatan Pesanan: "{order.catatan}"
                      </div>
                    )}
                  </div>
                </div>

                {/* Bottom Actions Row */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-surface-container text-xs">
                  <div className="flex items-center gap-2">
                    <span className="text-on-surface-variant">Total Pesanan:</span>
                    <span className="text-base font-extrabold text-secondary">
                      Rp {totalAmount.toLocaleString('id-ID')}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {/* Status updater buttons using orderService */}
                    {isPending && (
                      <button
                        onClick={() => handleUpdateStatus(rawId, ORDER_STATUS.DIPROSES)}
                        disabled={isActionLoading}
                        className="px-4 py-2 rounded-xl bg-primary text-on-primary font-bold hover:bg-primary-container transition-colors flex items-center gap-1.5 shadow-sm"
                      >
                        <Flame className="w-3.5 h-3.5" />
                        <span>Terima & Mulai Masak</span>
                      </button>
                    )}

                    {isCooking && (
                      <button
                        onClick={() => handleUpdateStatus(rawId, ORDER_STATUS.SIAP_DIAMBIL)}
                        disabled={isActionLoading}
                        className="px-4 py-2 rounded-xl bg-secondary-container text-on-secondary-container font-bold hover:bg-secondary hover:text-on-secondary transition-colors"
                      >
                        Tandai Siap Diambil
                      </button>
                    )}

                    {isReady && (
                      <button
                        onClick={() => handleUpdateStatus(rawId, ORDER_STATUS.SELESAI)}
                        disabled={isActionLoading}
                        className="px-4 py-2 rounded-xl bg-primary-container text-on-primary font-bold hover:bg-primary transition-colors flex items-center gap-1.5"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Pesanan Diserahkan / Selesai</span>
                      </button>
                    )}

                    {isDone && (
                      <span className="px-3 py-1.5 rounded-xl bg-surface-container text-primary font-bold flex items-center gap-1">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Telah Selesai</span>
                      </span>
                    )}

                    <Link
                      to={`/seller/orders/${targetDetailId}`}
                      className="px-3.5 py-2 rounded-xl bg-surface-container text-on-surface hover:bg-surface-container-high font-semibold transition-colors flex items-center gap-1"
                    >
                      <span>Lihat Rincian</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default OrderManagementPage;
