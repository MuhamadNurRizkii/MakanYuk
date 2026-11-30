import React from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { 
  ArrowLeft, 
  CheckCircle2, 
  Clock, 
  Phone, 
  User, 
  Printer, 
  ShoppingBag
} from 'lucide-react';

const OrderDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { orders, updateOrderStatus } = useApp();

  const order = orders.find(o => (o.id === id || o.kode_order === id));

  if (!order) {
    return (
      <div className="max-w-[800px] mx-auto flex flex-col items-center gap-4 py-16 text-center">
        <ShoppingBag className="w-12 h-12 text-on-surface-variant opacity-50" />
        <h2 className="text-xl font-bold text-on-surface">Pesanan Tidak Ditemukan</h2>
        <p className="text-xs text-on-surface-variant">Pesanan dengan ID #{id} tidak ditemukan dalam database.</p>
        <Link
          to="/seller/orders"
          className="mt-2 px-5 py-2.5 rounded-xl bg-primary text-on-primary text-xs font-bold"
        >
          Kembali ke Daftar Pesanan
        </Link>
      </div>
    );
  }

  const orderId = order.id || order.kode_order;
  const status = order.status || order.status_pesanan;

  const steps = [
    { num: 1, label: "Pesanan Masuk", desc: order.orderTime || new Date(order.tanggal_pesan || Date.now()).toLocaleTimeString('id-ID') },
    { num: 2, label: "Sedang Dimasak", desc: "Dapur menyiapkan" },
    { num: 3, label: "Siap Diambil", desc: "Menunggu di counter" },
    { num: 4, label: "Selesai", desc: "Makanan diserahkan" }
  ];

  const currentStep = status === 'Selesai' ? 4 : status === 'Siap Diambil' ? 3 : 2;

  const handleAdvanceStatus = () => {
    if (currentStep === 2) {
      updateOrderStatus(orderId, 'Siap Diambil');
    } else if (currentStep === 3) {
      updateOrderStatus(orderId, 'Selesai');
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="max-w-[900px] mx-auto flex flex-col gap-6 pb-20">
      {/* Back and Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            to="/seller/orders"
            className="p-2 rounded-xl bg-surface-container hover:bg-surface-container-high transition-colors text-on-surface"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold text-primary font-headline-md">
                Tiket Pesanan #{orderId}
              </h1>
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                status === 'Siap Diambil' ? 'bg-secondary-fixed text-on-secondary-fixed' :
                status === 'Sedang Dimasak' ? 'bg-primary-fixed text-on-primary-fixed' :
                'bg-surface-container text-on-surface-variant'
              }`}>
                {status}
              </span>
            </div>
            <p className="text-xs text-on-surface-variant mt-0.5">
              Dipesan pada {order.orderTime || new Date(order.tanggal_pesan || Date.now()).toLocaleDateString('id-ID')} • {order.counter || "Loket Kantin Utama • Lt. 1"}
            </p>
          </div>
        </div>

        <button
          onClick={handlePrint}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-outline-variant/30 text-xs font-bold text-on-surface hover:bg-surface-container transition-colors shrink-0"
        >
          <Printer className="w-4 h-4 text-primary" />
          <span>Cetak Tiket Dapur</span>
        </button>
      </div>

      {/* Status Timeline */}
      <div className="p-6 rounded-3xl bg-surface-container-lowest border border-surface-container shadow-sm flex flex-col gap-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-on-surface">
          Status Alur Pesanan
        </h3>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 relative">
          {steps.map((st) => {
            const isCompleted = currentStep >= st.num;
            const isCurrent = currentStep === st.num;

            return (
              <div key={st.num} className="flex flex-col gap-1.5 relative">
                <div className="flex items-center gap-2">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                    isCurrent
                      ? 'bg-secondary-container text-on-secondary-container ring-4 ring-secondary-fixed'
                      : isCompleted
                      ? 'bg-primary-container text-on-primary'
                      : 'bg-surface-container text-on-surface-variant'
                  }`}>
                    {isCompleted ? <CheckCircle2 className="w-4 h-4" /> : st.num}
                  </div>
                  <span className={`text-xs font-bold ${isCompleted ? 'text-on-surface' : 'text-on-surface-variant'}`}>
                    {st.label}
                  </span>
                </div>
                <span className="text-[11px] text-on-surface-variant pl-10">
                  {st.desc}
                </span>
              </div>
            );
          })}
        </div>

        {/* Quick action button to update status */}
        {currentStep < 4 && (
          <div className="pt-4 border-t border-surface-container flex justify-end">
            <button
              onClick={handleAdvanceStatus}
              className="px-5 py-2.5 rounded-xl bg-primary-container text-on-primary font-bold text-xs shadow-md hover:bg-primary transition-all active:scale-95"
            >
              {currentStep === 2 ? 'Tandai Makanan Selesai Dimasak & Siap Ambil' : 'Konfirmasi Makanan Telah Diserahkan (Selesai)'}
            </button>
          </div>
        )}
      </div>

      {/* Customer & Location Details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
        {/* Customer Information Card */}
        <div className="p-5 rounded-3xl bg-surface-container-lowest border border-surface-container shadow-sm flex flex-col gap-3">
          <div className="flex items-center gap-2 text-primary font-bold">
            <User className="w-4 h-4" />
            <span className="text-sm">Data Pemesan</span>
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex justify-between">
              <span className="text-on-surface-variant">Nama Pemesan:</span>
              <span className="font-bold text-on-surface">{order.customerName}</span>
            </div>
            {order.customerPhone && (
              <div className="flex justify-between items-center">
                <span className="text-on-surface-variant">Nomor WhatsApp:</span>
                <a
                  href={`https://wa.me/${order.customerPhone?.replace(/[^0-9]/g, '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold text-primary hover:underline flex items-center gap-1"
                >
                  <Phone className="w-3 h-3" />
                  <span>{order.customerPhone}</span>
                </a>
              </div>
            )}
            {order.notes && (
              <div className="p-2.5 rounded-xl bg-secondary-fixed/30 text-secondary text-[11px] font-medium mt-1">
                Catatan: "{order.notes}"
              </div>
            )}
          </div>
        </div>

        {/* Pickup & Payment Card */}
        <div className="p-5 rounded-3xl bg-surface-container-lowest border border-surface-container shadow-sm flex flex-col gap-3">
          <div className="flex items-center gap-2 text-secondary font-bold">
            <Clock className="w-4 h-4" />
            <span className="text-sm">Jadwal Pengambilan & Bayar</span>
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex justify-between">
              <span className="text-on-surface-variant">Waktu Pickup:</span>
              <span className="font-bold text-secondary text-sm">{order.pickupTime || order.waktu_pengambilan}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-on-surface-variant">Loket Counter:</span>
              <span className="font-semibold text-on-surface">{order.counter || "Loket Kantin Utama • Lt. 1"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-on-surface-variant">Metode Pembayaran:</span>
              <span className="font-bold text-primary">{order.paymentMethod || order.metode_pembayaran}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-on-surface-variant">Status Pembayaran:</span>
              <span className="px-2 py-0.5 rounded bg-primary-fixed text-on-primary-fixed font-bold text-[10px]">
                {order.paymentStatus || order.status_pembayaran || 'Lunas'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Items Breakdown Table */}
      <div className="p-6 rounded-3xl bg-surface-container-lowest border border-surface-container shadow-sm flex flex-col gap-4 text-xs">
        <h3 className="text-sm font-bold text-on-surface">
          Rincian Menu yang Dipesan
        </h3>

        <div className="divide-y divide-surface-container">
          {(order.items || []).map((item, idx) => (
            <div key={idx} className="py-3 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <img
                  src={item.image || item.foto || "/assets/images/img_04.png"}
                  alt={item.name || item.nama_menu}
                  className="w-12 h-12 rounded-xl object-cover border border-surface-container shrink-0"
                />
                <div className="flex flex-col">
                  <span className="font-bold text-sm text-on-surface">{item.name || item.nama_menu}</span>
                  {item.notes && (
                    <span className="text-on-surface-variant text-[11px] mt-0.5">Catatan: {item.notes}</span>
                  )}
                  <span className="text-on-surface-variant text-[11px]">
                    Rp {Number(item.price || item.harga || 0).toLocaleString('id-ID')} x {item.quantity} porsi
                  </span>
                </div>
              </div>

              <span className="font-bold text-sm text-on-surface shrink-0">
                Rp {((item.price || item.harga || 0) * item.quantity).toLocaleString('id-ID')}
              </span>
            </div>
          ))}
        </div>

        {/* Pricing Summary */}
        <div className="pt-4 border-t border-surface-container flex flex-col gap-1.5 text-xs text-on-surface-variant max-w-xs ml-auto w-full">
          <div className="flex justify-between text-sm font-bold text-on-surface pt-1">
            <span>Total Bayar:</span>
            <span className="text-base text-secondary font-extrabold">
              Rp {Number(order.total || order.total_bayar || 0).toLocaleString('id-ID')}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetailPage;
