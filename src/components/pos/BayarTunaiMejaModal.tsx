'use client';

import React, { useState, useTransition } from 'react';
import type { Transaksi } from '@/types/database';
import { formatRupiah } from '@/lib/utils';
import { 
  konfirmasiBayarTunaiMejaAction, 
  batalkanPesananMejaAction 
} from '@/app/actions/self-service';
import { playOrderSuccessSound } from '@/lib/audio';
import { 
  X, 
  Banknote, 
  Check, 
  Coffee, 
  AlertTriangle, 
  Clock, 
  User, 
  Receipt,
  Trash2,
  Sparkles
} from 'lucide-react';
import { toast } from 'sonner';

interface BayarTunaiMejaModalProps {
  order: Transaksi;
  activeShiftId: string;
  onClose: () => void;
  onSuccess: (updatedTrx: Transaksi) => void;
}

export default function BayarTunaiMejaModal({
  order,
  activeShiftId,
  onClose,
  onSuccess,
}: BayarTunaiMejaModalProps) {
  const [uangDiterima, setUangDiterima] = useState<number>(order.total);
  const [isPending, startTransition] = useTransition();
  const [isCancelling, startCancelTransition] = useTransition();

  const total = order.total;
  const kembalian = Math.max(0, uangDiterima - total);
  const isKurang = uangDiterima < total;

  // Tombol Cepat Nominal Uang
  const quickAmounts = [
    { label: 'Uang Pas', value: total },
    { label: 'Rp 50.000', value: 50000 },
    { label: 'Rp 100.000', value: 100000 },
  ].filter((q, idx, arr) => {
    // Hilangkan duplikasi jika total kebetulan 50k atau 100k
    return arr.findIndex((x) => x.value === q.value) === idx && q.value >= total;
  });

  // Handle Konfirmasi Pembayaran Tunai
  const handleConfirmPayment = () => {
    if (isKurang) {
      toast.error('Uang tunai yang diterima kurang dari total tagihan.');
      return;
    }

    startTransition(async () => {
      try {
        const res = await konfirmasiBayarTunaiMejaAction({
          transaksiId: order.id,
          shiftId: activeShiftId,
          uangDiterima,
        });

        if (!res.success || !res.transaksi) {
          toast.error(res.error || 'Gagal memproses pembayaran tunai.');
          return;
        }

        toast.success(res.message || 'Pembayaran berhasil dikonfirmasi lunas!');
        try {
          playOrderSuccessSound();
        } catch {}
        onSuccess(res.transaksi);
      } catch (err: any) {
        toast.error(`Terjadi kendala: ${err?.message || err}`);
      }
    });
  };

  // Handle Batalkan Pesanan Meja
  const handleCancelOrder = () => {
    if (!window.confirm(`Batalkan pesanan Meja ${order.nomor_meja || '-'} (${order.nama_pelanggan || 'Pelanggan'})? Stok produk akan dikembalikan otomatis.`)) {
      return;
    }

    startCancelTransition(async () => {
      try {
        const res = await batalkanPesananMejaAction({
          transaksiId: order.id,
          alasan: 'Pelanggan membatalkan pembayaran tunai di kasir',
        });

        if (!res.success) {
          toast.error(res.error || 'Gagal membatalkan pesanan.');
          return;
        }

        toast.info('Pesanan meja telah dibatalkan dan stok produk dikembalikan.');
        onClose();
      } catch (err: any) {
        toast.error(`Gagal membatalkan: ${err?.message || err}`);
      }
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl shadow-2xl border border-stone-200 max-w-lg w-full overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header Modal */}
        <div className="p-4 sm:p-5 bg-stone-900 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-2xl bg-amber-600 text-white shadow-sm">
              <Banknote className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-extrabold text-base leading-tight">
                  Proses Bayar Tunai Meja
                </h3>
                <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-mono font-bold uppercase tracking-wider border border-amber-500/30">
                  Meja {order.nomor_meja || '-'}
                </span>
              </div>
              <p className="text-xs text-stone-300">
                Pemesan: <strong className="text-white">{order.nama_pelanggan || 'Pelanggan'}</strong> · Struk: {order.nomor_struk}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl hover:bg-white/10 text-stone-400 hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 overflow-y-auto flex-1 space-y-4">
          {/* Banner Status Menunggu Pembayaran */}
          <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200/80 flex items-start gap-2.5 text-xs text-amber-950">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              Pesanan ini masuk dari pelanggan di <strong>Meja {order.nomor_meja || '-'}</strong>. Karena QRIS Mayar sedang offline, pelanggan membayar tunai di meja kasir. Setelah pembayaran disahkan, status di HP pelanggan otomatis terupdate jadi <strong>Lunas</strong>.
            </p>
          </div>

          {/* Rincian Menu Pesanan */}
          <div className="space-y-1.5">
            <p className="text-[11px] font-bold text-stone-500 uppercase tracking-wider">
              Daftar Menu Pesanan
            </p>
            <div className="bg-stone-50 rounded-2xl p-3 border border-stone-200/80 max-h-40 overflow-y-auto space-y-2 text-xs">
              {order.items && order.items.length > 0 ? (
                order.items.map((it, idx) => (
                  <div key={idx} className="flex justify-between items-center text-stone-800">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-black text-amber-900 bg-amber-100 px-1.5 py-0.5 rounded text-[11px]">
                        {it.jumlah}x
                      </span>
                      <span className="font-semibold">{it.nama_produk}</span>
                    </div>
                    <span className="font-mono font-bold text-stone-900">
                      {formatRupiah(it.subtotal)}
                    </span>
                  </div>
                ))
              ) : (
                <p className="text-stone-400 text-center py-2">Tidak ada rincian item.</p>
              )}
            </div>
          </div>

          {/* Ringkasan Total Tagihan */}
          <div className="p-4 bg-gradient-to-r from-stone-900 to-stone-950 text-white rounded-2xl flex items-center justify-between shadow-xs">
            <div>
              <span className="text-[10px] text-stone-400 font-bold uppercase tracking-wider block">
                Total Tagihan Tunai
              </span>
              <span className="text-2xl font-black font-mono tracking-tight text-amber-400">
                {formatRupiah(total)}
              </span>
            </div>
            <span className="px-2.5 py-1 rounded-xl bg-amber-500/20 text-amber-300 font-mono text-xs font-bold border border-amber-500/30">
              Wajib Bayar Kasir
            </span>
          </div>

          {/* Form Pembayaran Tunai Kasir */}
          <div className="space-y-3 pt-1">
            <label className="block text-xs font-bold text-stone-700">
              Nominal Uang Tunai Diterima (Rp)
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold font-mono text-stone-400">
                Rp
              </span>
              <input
                type="number"
                min={0}
                step={500}
                value={uangDiterima || ''}
                onChange={(e) => setUangDiterima(parseInt(e.target.value) || 0)}
                placeholder="Masukkan uang yang diterima..."
                className="w-full pl-11 pr-4 py-2.5 rounded-2xl border border-stone-300 bg-white font-mono font-black text-lg text-stone-900 focus:outline-none focus:border-amber-600 focus:ring-2 focus:ring-amber-500/20 transition"
              />
            </div>

            {/* Quick Amount Buttons */}
            <div className="flex flex-wrap gap-2">
              {quickAmounts.map((q) => (
                <button
                  key={q.value}
                  type="button"
                  onClick={() => setUangDiterima(q.value)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold font-mono transition border ${
                    uangDiterima === q.value
                      ? 'bg-amber-800 text-white border-amber-900 shadow-xs'
                      : 'bg-stone-100 hover:bg-stone-200 text-stone-700 border-stone-200'
                  }`}
                >
                  {q.label}
                </button>
              ))}
            </div>

            {/* Kalkulasi Kembalian / Kurang */}
            <div
              className={`p-3.5 rounded-2xl border flex items-center justify-between text-xs transition ${
                isKurang
                  ? 'bg-red-50 border-red-200 text-red-900'
                  : 'bg-emerald-50 border-emerald-200 text-emerald-900'
              }`}
            >
              <span className="font-bold">
                {isKurang ? '⚠️ Uang Masih Kurang:' : '✓ Kembalian Pelanggan:'}
              </span>
              <span className="font-mono font-black text-base">
                {formatRupiah(isKurang ? total - uangDiterima : kembalian)}
              </span>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-stone-50 border-t border-stone-200 flex items-center justify-between gap-3 shrink-0">
          <button
            type="button"
            onClick={handleCancelOrder}
            disabled={isPending || isCancelling}
            className="px-3.5 py-2.5 rounded-xl border border-red-200 text-red-700 hover:bg-red-50 text-xs font-bold flex items-center gap-1.5 transition disabled:opacity-50"
          >
            <Trash2 className="w-4 h-4 text-red-600" />
            <span>Batalkan Pesanan</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isPending || isCancelling}
              className="px-4 py-2.5 rounded-xl text-stone-600 hover:bg-stone-200 text-xs font-bold transition disabled:opacity-50"
            >
              Tutup
            </button>
            <button
              type="button"
              onClick={handleConfirmPayment}
              disabled={isPending || isCancelling || isKurang}
              className="px-5 py-2.5 rounded-xl bg-amber-700 hover:bg-amber-600 active:scale-95 text-white text-xs font-bold flex items-center gap-2 shadow-md transition disabled:opacity-50 disabled:pointer-events-none"
            >
              {isPending ? (
                <span>Menyimpan...</span>
              ) : (
                <>
                  <Check className="w-4 h-4" />
                  <span>Selesaikan & Sahkan (Lunas)</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
