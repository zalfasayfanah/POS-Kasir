'use client';

import React, { useState, useEffect } from 'react';
import type { Transaksi } from '@/types/database';
import { formatRupiah } from '@/lib/utils';
import { cekStatusPesananSelfServiceAction } from '@/app/actions/self-service';
import { createClient } from '@/lib/supabase/client';
import { playOrderSuccessSound } from '@/lib/audio';
import { 
  CheckCircle2, 
  Clock, 
  Sparkles, 
  Coffee, 
  Receipt,
  X,
  AlertTriangle,
  Banknote,
  Store,
  ChefHat
} from 'lucide-react';
import { toast } from 'sonner';

interface CustomerCashWaitingModalProps {
  transaksiId: string;
  nomorStruk: string;
  nomorMeja: string;
  namaPelanggan: string;
  total: number;
  items?: Array<{
    produk_id: string;
    nama: string;
    jumlah: number;
    harga_satuan: number;
    subtotal: number;
  }>;
  onFinish: () => void;
  onClose: () => void;
}

export default function CustomerCashWaitingModal({
  transaksiId,
  nomorStruk,
  nomorMeja,
  namaPelanggan,
  total,
  items = [],
  onFinish,
  onClose,
}: CustomerCashWaitingModalProps) {
  const [status, setStatus] = useState<'menunggu_bayar' | 'lunas' | 'batal'>('menunggu_bayar');
  const [paidTrx, setPaidTrx] = useState<Transaksi | null>(null);

  // 1. Supabase Realtime Listener untuk transaksi ini
  useEffect(() => {
    if (status === 'lunas' || status === 'batal') return;

    const supabase = createClient();
    const channel = supabase
      .channel(`order-cash-${transaksiId}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'transaksi',
          filter: `id=eq.${transaksiId}`,
        },
        (payload: any) => {
          const row = payload.new;
          if (row) {
            if (row.status === 'lunas') {
              setStatus('lunas');
              setPaidTrx(row as Transaksi);
              try {
                playOrderSuccessSound();
              } catch {}
              toast.success('Pembayaran Tunai Diterima Kasir!', {
                description: `Pesanan Meja ${nomorMeja} resmi disahkan & sedang disiapkan.`,
                duration: 5000,
              });
            } else if (row.status === 'batal' || row.status === 'void') {
              setStatus('batal');
              toast.error('Pesanan telah dibatalkan oleh kasir.');
            }
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [transaksiId, status, nomorMeja]);

  // 2. Backup Polling Status Pembayaran setiap 2.5 detik
  useEffect(() => {
    if (status === 'lunas' || status === 'batal') return;

    const interval = setInterval(async () => {
      try {
        const res = await cekStatusPesananSelfServiceAction(transaksiId);
        if (res.success && res.transaksi) {
          if (res.status === 'lunas') {
            clearInterval(interval);
            setStatus('lunas');
            setPaidTrx(res.transaksi);
            toast.success('Pembayaran Tunai Terkonfirmasi!', {
              description: `Pesanan Meja ${nomorMeja} sedang disiapkan.`,
              duration: 5000,
            });
          } else if (res.status === 'batal' || res.status === 'void') {
            clearInterval(interval);
            setStatus('batal');
          }
        }
      } catch {
        // Abaikan kegagalan jaringan polling
      }
    }, 2500);

    return () => clearInterval(interval);
  }, [transaksiId, status, nomorMeja]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl shadow-2xl border border-stone-200 max-w-sm w-full overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header Modal */}
        <div
          className={`p-4 text-white flex items-center justify-between shrink-0 transition-colors duration-300 ${
            status === 'lunas'
              ? 'bg-gradient-to-r from-emerald-800 to-emerald-950'
              : status === 'batal'
              ? 'bg-gradient-to-r from-stone-800 to-stone-900'
              : 'bg-gradient-to-r from-amber-700 to-amber-900'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <div
              className={`p-2 rounded-2xl shadow-sm text-white ${
                status === 'lunas' ? 'bg-emerald-600' : 'bg-amber-600'
              }`}
            >
              {status === 'lunas' ? (
                <Sparkles className="w-5 h-5 text-emerald-200" />
              ) : (
                <Receipt className="w-5 h-5" />
              )}
            </div>
            <div>
              <h3 className="font-extrabold text-sm sm:text-base leading-tight">
                {status === 'lunas'
                  ? 'Pesanan Sah & Disiapkan'
                  : status === 'batal'
                  ? 'Pesanan Dibatalkan'
                  : 'Tanda Pesanan Meja'}
              </h3>
              <p className="text-[11px] text-amber-100/80">
                {status === 'lunas' ? 'Sudah Lunas di Kasir' : 'Bayar Tunai di Kasir'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={status === 'lunas' ? onFinish : onClose}
            className="p-1.5 rounded-xl hover:bg-white/10 text-white/80 hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 overflow-y-auto flex-1 space-y-4">
          {status === 'lunas' ? (
            /* ========================================================
               TAMPILAN 1: SUDAH LUNAS (PEMBAYARAN DITERIMA KASIR)
            ======================================================== */
            <div className="text-center space-y-4 animate-in zoom-in-95 duration-300">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto shadow-inner">
                <CheckCircle2 className="w-10 h-10 animate-bounce" />
              </div>

              <div className="space-y-1">
                <span className="inline-block px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-black uppercase tracking-wider">
                  Pembayaran Tunai Sah · Lunas
                </span>
                <h4 className="font-extrabold text-lg text-stone-900">
                  Pesanan Sedang Disiapkan!
                </h4>
                <p className="text-xs text-stone-600 leading-relaxed max-w-xs mx-auto">
                  Terima kasih, <strong>{namaPelanggan}</strong>! Uang tunai telah diterima kasir. Barista & dapur cafe sedang meracik pesanan Anda.
                </p>
              </div>

              {/* Box Instruksi Duduk di Meja */}
              <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-200/90 text-left space-y-2">
                <div className="flex items-center gap-2 text-emerald-900 font-bold text-xs">
                  <ChefHat className="w-4 h-4 text-emerald-700" />
                  <span>Silakan Kembali Duduk</span>
                </div>
                <p className="text-[11.5px] text-emerald-800 leading-relaxed">
                  Pesanan akan langsung diantar oleh kru kami ke <strong>Meja {nomorMeja}</strong>. Selamat menikmati hidangan Lumbung Kopi & Roti!
                </p>
              </div>

              {/* Rincian Singkat Struk */}
              <div className="p-3 bg-stone-50 rounded-2xl border border-stone-200 text-left text-xs space-y-1.5 font-mono">
                <div className="flex justify-between text-stone-500 text-[11px]">
                  <span>No. Struk:</span>
                  <span className="font-bold text-stone-800">{nomorStruk}</span>
                </div>
                <div className="flex justify-between text-stone-500 text-[11px]">
                  <span>Nomor Meja:</span>
                  <span className="font-bold text-stone-800">Meja {nomorMeja}</span>
                </div>
                <div className="flex justify-between text-stone-700 font-bold pt-1 border-t border-stone-200 text-xs">
                  <span>Total Pembayaran:</span>
                  <span className="text-emerald-700">{formatRupiah(total)} (LUNAS)</span>
                </div>
              </div>

              <button
                type="button"
                onClick={onFinish}
                className="w-full py-3 rounded-2xl bg-emerald-700 hover:bg-emerald-600 active:scale-95 text-white font-bold text-xs shadow-md transition"
              >
                Selesai & Tutup Tanda Pesanan
              </button>
            </div>
          ) : status === 'batal' ? (
            /* ========================================================
               TAMPILAN 2: PESANAN BATAL
            ======================================================== */
            <div className="text-center space-y-3 py-4">
              <div className="w-14 h-14 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto">
                <X className="w-8 h-8" />
              </div>
              <h4 className="font-bold text-stone-900 text-base">Pesanan Dibatalkan</h4>
              <p className="text-xs text-stone-500">
                Pesanan meja ini telah dibatalkan oleh kasir atau sistem.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="w-full py-2.5 rounded-xl bg-stone-200 hover:bg-stone-300 text-stone-800 text-xs font-bold transition"
              >
                Kembali ke Menu
              </button>
            </div>
          ) : (
            /* ========================================================
               TAMPILAN 3: MENUNGGU PEMBAYARAN TUNAI DI KASIR
            ======================================================== */
            <div className="space-y-4">
              {/* Alert Status Belum Sah */}
              <div className="p-3.5 rounded-2xl bg-amber-500/10 border-2 border-dashed border-amber-500/40 space-y-1.5">
                <div className="flex items-center gap-2">
                  <span className="relative flex h-3 w-3">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-amber-500"></span>
                  </span>
                  <span className="text-xs font-black uppercase text-amber-900 tracking-wider">
                    Status: Belum Sah (Perlu Bayar)
                  </span>
                </div>
                <p className="text-[11px] text-amber-950 leading-relaxed">
                  Layanan QRIS Mayar online sedang gangguan/offline. Pesanan Anda <strong>belum dapat diproses dapur</strong> sebelum Anda melakukan pembayaran secara tunai di kasir.
                </p>
              </div>

              {/* Kartu Tanda Meja & Struk */}
              <div className="bg-stone-50 rounded-2xl p-4 border border-stone-200 text-center space-y-2">
                <div className="flex items-center justify-between border-b border-stone-200/80 pb-2">
                  <span className="text-[11px] font-bold text-stone-500 uppercase">Nomor Meja</span>
                  <span className="text-[11px] font-mono text-stone-400 font-bold">{nomorStruk}</span>
                </div>
                <div className="py-1">
                  <span className="text-3xl font-black font-mono text-stone-900 tracking-tight block">
                    MEJA {nomorMeja}
                  </span>
                  <span className="text-xs font-bold text-amber-800 mt-0.5 block">
                    Atas Nama: {namaPelanggan}
                  </span>
                </div>

                <div className="pt-2 border-t border-stone-200/80 flex items-center justify-between">
                  <span className="text-xs text-stone-500 font-medium">Total yang Harus Dibayar:</span>
                  <span className="text-lg font-black font-mono text-stone-900">
                    {formatRupiah(total)}
                  </span>
                </div>
              </div>

              {/* Rincian Menu Pesanan */}
              {items.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-[10.5px] font-bold uppercase tracking-wider text-stone-500">
                    Rincian Pesanan ({items.reduce((s, i) => s + i.jumlah, 0)} Item)
                  </p>
                  <div className="p-3 bg-white rounded-2xl border border-stone-200 text-xs space-y-1.5 max-h-36 overflow-y-auto">
                    {items.map((it, idx) => (
                      <div key={idx} className="flex justify-between text-stone-700 text-[11px]">
                        <span>
                          <strong>{it.jumlah}x</strong> {it.nama}
                        </span>
                        <span className="font-mono font-bold text-stone-900">
                          {formatRupiah(it.subtotal)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Petunjuk Arah ke Kasir */}
              <div className="flex items-start gap-3 p-3 bg-stone-100 rounded-2xl border border-stone-200 text-stone-700">
                <div className="p-2 bg-amber-600 text-white rounded-xl shrink-0 mt-0.5">
                  <Banknote className="w-4 h-4" />
                </div>
                <div className="space-y-0.5 text-xs">
                  <p className="font-extrabold text-stone-900">Petunjuk Pembayaran Kasir</p>
                  <p className="text-[11px] text-stone-600 leading-snug">
                    Tunjukkan nomor <strong>Meja {nomorMeja}</strong> ke kasir dan serahkan uang tunai <strong>{formatRupiah(total)}</strong>.
                  </p>
                </div>
              </div>

              {/* Live Polling Status Indicator */}
              <div className="text-center pt-1">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-stone-100 border border-stone-200 text-[11px] text-stone-500 font-medium">
                  <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                  <span>Menunggu kasir menyelesaikan transaksi...</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
