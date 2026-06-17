import { useState, useMemo, useEffect, FormEvent } from 'react';
import { 
  DollarSign, 
  TrendingUp, 
  TrendingDown, 
  Scale, 
  Trash2, 
  Plus, 
  Search, 
  AlertTriangle,
  CheckCircle2,
  Calendar,
  Filter
} from 'lucide-react';
import { FinancialTransaction } from '../types';
import { formatRupiah, formatDate } from '../utils/formatter';

interface FinanceViewProps {
  financialTransactions: FinancialTransaction[];
  onAddTransaction: (transaction: Omit<FinancialTransaction, 'id'>) => void;
  onDeleteTransaction: (id: string) => void;
  user: { email: string; employeeId: string } | null;
  isUserLoggedIn: boolean;
  onOpenLogin?: () => void;
}

export default function FinanceView({
  financialTransactions,
  onAddTransaction,
  onDeleteTransaction,
  user,
  isUserLoggedIn,
  onOpenLogin
}: FinanceViewProps) {
  // Form states with Auto-Save draft support
  const [type, setType] = useState<'PEMASUKAN' | 'PENGELUARAN'>(() => (localStorage.getItem('draft_finance_type') as 'PEMASUKAN' | 'PENGELUARAN') || 'PEMASUKAN');
  const [date, setDate] = useState(() => localStorage.getItem('draft_finance_date') || '2026-05-21');
  const [amount, setAmount] = useState(() => localStorage.getItem('draft_finance_amount') || '');
  const [description, setDescription] = useState(() => localStorage.getItem('draft_finance_description') || '');
  
  // Real-time synchronization of form inputs to localStorage
  useEffect(() => {
    localStorage.setItem('draft_finance_type', type);
    localStorage.setItem('draft_finance_date', date);
    localStorage.setItem('draft_finance_amount', amount);
    localStorage.setItem('draft_finance_description', description);
  }, [type, date, amount, description]);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'ALL' | 'PEMASUKAN' | 'PENGELUARAN'>('ALL');

  const [formError, setFormError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Calculations
  const calculatedMetrics = useMemo(() => {
    let totalPemasukan = 0;
    let totalPengeluaran = 0;

    financialTransactions.forEach(tx => {
      if (tx.type === 'PEMASUKAN') {
        totalPemasukan += tx.amount;
      } else {
        totalPengeluaran += tx.amount;
      }
    });

    return {
      totalPemasukan,
      totalPengeluaran,
      saldo: totalPemasukan - totalPengeluaran
    };
  }, [financialTransactions]);

  // Form submission
  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setFormError('');
    setSuccessMsg('');

    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      setFormError('Nominal transaksi harus berupa angka valid di atas Rp 0!');
      return;
    }

    if (!description.trim()) {
      setFormError('Harap berikan keterangan ringkas mengenai transaksi ini!');
      return;
    }

    onAddTransaction({
      date,
      type,
      amount: parsedAmount,
      description: description.trim()
    });

    // Clear Draft values on success
    localStorage.removeItem('draft_finance_type');
    localStorage.removeItem('draft_finance_date');
    localStorage.removeItem('draft_finance_amount');
    localStorage.removeItem('draft_finance_description');

    setAmount('');
    setDescription('');
    setSuccessMsg(`Transaksi ${type === 'PEMASUKAN' ? 'Pemasukan' : 'Pengeluaran'} sebesar ${formatRupiah(parsedAmount)} berhasil dibukukan!`);

    setTimeout(() => {
      setSuccessMsg('');
    }, 4500);
  };

  // Filtering transactions
  const filteredTransactions = useMemo(() => {
    return financialTransactions
      .filter(tx => {
        const matchesQuery = tx.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                             tx.amount.toString().includes(searchQuery) ||
                             tx.date.includes(searchQuery);
        
        const matchesType = filterType === 'ALL' || tx.type === filterType;

        return matchesQuery && matchesType;
      })
      .sort((a, b) => b.date.localeCompare(a.date)); // Sort descending by date
  }, [financialTransactions, searchQuery, filterType]);

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Title */}
      <div>
        <h1 className="text-xl font-bold text-slate-900 font-sans">Pencatatan Keuangan Sekolah</h1>
        <p className="text-xs text-slate-500">Membukukan seluruh arus kas masuk (pemasukan) dan kas keluar (pengeluaran) untuk mengontrol neraca saldo sekolah.</p>
      </div>

      {/* Numerical Cards for Financial Status */}
      <div className={`grid grid-cols-1 ${isUserLoggedIn ? 'md:grid-cols-3' : 'md:grid-cols-2'} gap-5`}>
        {/* Pemasukan Card */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Total Pemasukan</span>
            <h3 className="text-2xl font-black text-emerald-700 tracking-tight">{formatRupiah(calculatedMetrics.totalPemasukan)}</h3>
          </div>
          <div className="p-3 bg-emerald-50 rounded-xl text-emerald-600">
            <TrendingUp className="w-6 h-6" />
          </div>
        </div>

        {/* Pengeluaran Card */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Total Pengeluaran</span>
            <h3 className="text-2xl font-black text-rose-700 tracking-tight">{formatRupiah(calculatedMetrics.totalPengeluaran)}</h3>
          </div>
          <div className="p-3 bg-rose-50 rounded-xl text-rose-600">
            <TrendingDown className="w-6 h-6" />
          </div>
        </div>

        {/* Balance Card - Hidden in Guest Mode */}
        {isUserLoggedIn && (
          <div className={`p-5 rounded-xl border shadow-sm flex items-center justify-between ${
            calculatedMetrics.saldo >= 0 ? 'bg-slate-900 text-white border-slate-800' : 'bg-rose-900 text-white border-rose-800'
          }`}>
            <div className="space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Saldo Akhir Kas Sekolah</span>
              <h3 className={`text-2xl font-black tracking-tight ${
                calculatedMetrics.saldo >= 0 ? 'text-emerald-400' : 'text-rose-400'
              }`}>
                {formatRupiah(calculatedMetrics.saldo)}
              </h3>
            </div>
            <div className="p-3 bg-white/10 rounded-xl">
              <Scale className="w-6 h-6" />
            </div>
          </div>
        )}
      </div>

      {/* Form and ledger split section */}
      {isUserLoggedIn ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Side: Adding Entry Form */}
          <div className="lg:col-span-4 bg-white rounded-xl border border-slate-200 shadow-sm p-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                <Plus className="w-5 h-5 text-emerald-600" /> Pencatatan Buku Kas
              </h2>
              <span className="text-[9px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full flex items-center gap-1" title="Semua ketikan formulir Anda disimpan otomatis sebagai draft">
                <span className="w-1 h-1 rounded-full bg-emerald-500 animate-ping"></span>
                Auto Save
              </span>
            </div>

            {formError && (
              <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-lg text-xs font-semibold mb-4 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            {successMsg && (
              <div className="p-3 bg-emerald-50 border border-emerald-100 text-emerald-700 rounded-lg text-xs font-semibold mb-4 flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0 text-emerald-600" />
                <span>{successMsg}</span>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Type selector (Styled cards) */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Jenis Arus Kas <span className="text-rose-500">*</span></label>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    id="btn-finance-type-pemasukan"
                    onClick={() => setType('PEMASUKAN')}
                    className={`py-2.5 px-3 rounded-lg border text-center font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      type === 'PEMASUKAN'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-500'
                        : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <TrendingUp className="w-4 h-4 text-emerald-500" />
                    <span>Pemasukan</span>
                  </button>

                  <button
                    type="button"
                    id="btn-finance-type-pengeluaran"
                    onClick={() => setType('PENGELUARAN')}
                    className={`py-2.5 px-3 rounded-lg border text-center font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      type === 'PENGELUARAN'
                        ? 'bg-rose-50 text-rose-700 border-rose-500'
                        : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <TrendingDown className="w-4 h-4 text-rose-500" />
                    <span>Pengeluaran</span>
                  </button>
                </div>
              </div>

              {/* Date Picker */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Tanggal Pembukuan <span className="text-rose-500">*</span></label>
                <div className="relative">
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs font-semibold focus:outline-none focus:border-emerald-500 text-slate-800 bg-slate-55"
                    id="input-finance-date"
                  />
                </div>
              </div>

              {/* Amount Nominal */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Jumlah Nominal (Rupiah) <span className="text-rose-500">*</span></label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">Rp</span>
                  <input
                    type="number"
                    min="1"
                    required
                    placeholder="Contoh: 1500000"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full pl-10 pr-3 py-2 border border-slate-200 rounded-lg text-xs font-semibold focus:outline-none focus:border-emerald-500 bg-slate-50/50 text-slate-850"
                    id="input-finance-amount"
                  />
                </div>
              </div>

              {/* Keterangan */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Keterangan Transaksi <span className="text-rose-500">*</span></label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Penerimaan SPP, Pembelian Tinta dll"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs font-medium focus:outline-none focus:border-emerald-500 bg-slate-50/50 text-slate-800"
                  id="input-finance-description"
                />
              </div>

              {/* Submit button */}
              <button
                type="submit"
                className={`w-full py-2.5 text-center text-white text-xs font-bold rounded-lg transition-colors shadow-sm cursor-pointer ${
                  type === 'PEMASUKAN' ? 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-700/10' : 'bg-rose-600 hover:bg-rose-700 shadow-rose-700/10'
                }`}
              >
                Simpan Transaksi Kas
              </button>
            </form>
          </div>

          {/* Right Side: Ledger history lists and filters */}
          <div className="lg:col-span-8 bg-white rounded-xl border border-slate-200 shadow-sm p-5 flex flex-col justify-between min-h-[460px]">
            <div>
              {/* Header controls */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5 pb-3 border-b border-slate-100">
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                  <Filter className="w-4 h-4 text-slate-500" /> Buku Kas Utama Sekolah
                </h2>
                
                {/* Type toggle filters */}
                <div className="flex items-center gap-1.5 bg-slate-100 p-1.5 rounded-lg text-[10px] font-bold">
                  <button
                    onClick={() => setFilterType('ALL')}
                    className={`px-2 py-1 rounded-md transition-all cursor-pointer ${
                      filterType === 'ALL' ? 'bg-white text-slate-800 shadow-xs' : 'text-slate-500 hover:text-slate-700'
                    }`}
                  >
                    Semua
                  </button>
                  <button
                    onClick={() => setFilterType('PEMASUKAN')}
                    className={`px-2 py-1 rounded-md transition-all cursor-pointer ${
                      filterType === 'PEMASUKAN' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-500 hover:text-slate-700'
                    }`}
                  >
                    Pemasukan
                  </button>
                  <button
                    onClick={() => setFilterType('PENGELUARAN')}
                    className={`px-2 py-1 rounded-md transition-all cursor-pointer ${
                      filterType === 'PENGELUARAN' ? 'bg-rose-600 text-white shadow-xs' : 'text-slate-500 hover:text-slate-700'
                    }`}
                  >
                    Pengeluaran
                  </button>
                </div>
              </div>

              {/* Table search bar */}
              <div className="relative mb-4">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Cari transaksi berdasarkan deskripsi atau nominal..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-1.5 border border-slate-200 rounded-lg text-xs font-medium focus:outline-none focus:ring-1 focus:ring-emerald-500 bg-slate-50/50 text-slate-700"
                />
              </div>

              {/* Ledger table */}
              <div className="overflow-x-auto rounded-lg border border-slate-100 max-h-[300px] overflow-y-auto custom-scrollbar">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 text-slate-500 font-bold border-b border-slate-100 uppercase tracking-widest text-[9px]">
                      <th className="px-4 py-3">Tanggal</th>
                      <th className="px-4 py-3">Keterangan</th>
                      <th className="px-4 py-3 text-right">Nominal</th>
                      <th className="px-4 py-3 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700 font-medium">
                    {filteredTransactions.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="py-12 text-center text-slate-400 text-xs">Tidak ada riwayat pembukuan yang sesuai filter.</td>
                      </tr>
                    ) : (
                      filteredTransactions.map(tx => (
                        <tr key={tx.id} className="hover:bg-slate-50/50 transition-colors">
                          <td className="px-4 py-3 font-mono text-slate-500 whitespace-nowrap">{formatDate(tx.date)}</td>
                          <td className="px-4 py-3 font-semibold text-slate-800 max-w-xs truncate">{tx.description}</td>
                          <td className="px-4 py-3 text-right whitespace-nowrap font-bold">
                            <span className={`inline-flex items-center gap-1.5 ${
                              tx.type === 'PEMASUKAN' ? 'text-emerald-700' : 'text-rose-700'
                            }`}>
                              {tx.type === 'PEMASUKAN' ? '+' : '-'} {formatRupiah(tx.amount)}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <button
                              onClick={() => onDeleteTransaction(tx.id)}
                              className="p-1 hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded transition-colors cursor-pointer"
                              title="Hapus Pembukuan"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Footer warning state */}
            <div className="mt-4 pt-4 border-t border-slate-100 text-[10px] text-slate-400 flex items-center justify-between">
              <span>Menampilkan total {filteredTransactions.length} baris rekaman kas.</span>
              <span className="text-slate-500 font-semibold uppercase tracking-wider bg-slate-100 px-2 py-0.5 rounded-full">Saldo ter-hitung otomatis</span>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-md p-8 text-center max-w-lg mx-auto space-y-5 my-6 animate-fade-in">
          <div className="w-14 h-14 bg-amber-50 text-amber-500 rounded-full flex items-center justify-center mx-auto border border-amber-100 ring-8 ring-amber-50/30">
            <DollarSign className="w-6 h-6 text-amber-600" />
          </div>
          <div className="space-y-1.5 max-w-md mx-auto">
            <h3 className="text-sm font-bold text-slate-900 tracking-tight flex items-center justify-center gap-1.5">
              <span>🔒</span> Detail Pembukuan Kas Dilindungi
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Formulir pencatatan kas utama dan riwayat rincian sirkulasi pengeluaran/pemasukan sekolah terkunci dalam **Mode Tamu (Read-Only)** demi keamanan data finansial internal sekolah.
            </p>
          </div>
          <div className="p-3 bg-slate-50 rounded-lg border border-slate-100 flex items-start gap-3.5 text-left text-[11px] text-slate-600 leading-normal max-w-sm mx-auto">
            <span className="text-amber-500 font-bold">💡 Info:</span>
            <span>Anda tetap dapat melihat akumulasi total ringkasan pemasukan dan pengeluaran global di kartu saldo atas secara real-time.</span>
          </div>
          <div className="pt-2">
            {onOpenLogin ? (
              <button
                onClick={onOpenLogin}
                className="px-4.5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg transition-all shadow-md shadow-emerald-700/15 cursor-pointer inline-flex items-center gap-1.5"
                id="btn-finance-login-cta"
              >
                <span>🔑</span> Masuk (Login) untuk Membuka
              </button>
            ) : (
              <p className="text-[10px] text-slate-400">Masuk melalui menu login di sidebar untuk mengakses seluruh detail.</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
