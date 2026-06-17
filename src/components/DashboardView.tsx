import { 
  GraduationCap, 
  Briefcase, 
  Users, 
  Wallet, 
  ArrowUpRight, 
  ArrowDownLeft, 
  Scale, 
  History, 
  PlusCircle 
} from 'lucide-react';
import { Teacher, Employee, Student, SavingsTransaction, FinancialTransaction } from '../types';
import { formatRupiah, formatDate } from '../utils/formatter';

interface DashboardViewProps {
  teachers: Teacher[];
  employees: Employee[];
  students: Student[];
  savingsTransactions: SavingsTransaction[];
  financialTransactions: FinancialTransaction[];
  onNavigate: (view: string) => void;
}

export default function DashboardView({
  teachers,
  employees,
  students,
  savingsTransactions,
  financialTransactions,
  onNavigate
}: DashboardViewProps) {
  
  // Calculate Savings balance
  const totalSavings = savingsTransactions.reduce((acc, tx) => {
    if (tx.type === 'SETOR') return acc + tx.amount;
    if (tx.type === 'TARIK') return acc - tx.amount;
    return acc;
  }, 0);

  // Financial summary
  const totalPemasukan = financialTransactions
    .filter(tx => tx.type === 'PEMASUKAN')
    .reduce((acc, tx) => acc + tx.amount, 0);

  const totalPengeluaran = financialTransactions
    .filter(tx => tx.type === 'PENGELUARAN')
    .reduce((acc, tx) => acc + tx.amount, 0);

  const netFinance = totalPemasukan - totalPengeluaran;

  // Get last 4 savings transactions
  const recentSavings = [...savingsTransactions]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 4);

  // Get last 4 finance transactions
  const recentFinance = [...financialTransactions]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 4);

  // Custom visual calculation for progress bar / trend graphics
  const maxFinanceItem = Math.max(totalPemasukan, totalPengeluaran, 1);
  const revPercentage = (totalPemasukan / maxFinanceItem) * 100;
  const expPercentage = (totalPengeluaran / maxFinanceItem) * 100;

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header and Greeting */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Dashboard Ringkasan Sekolah</h1>
          <p className="text-sm text-slate-500">Pantau seluruh data guru, kepegawaian, tabungan siswa, dan kas sekolah secara real-time.</p>
        </div>
        <div className="text-xs text-slate-400 font-mono bg-slate-50 border border-slate-200 px-3.5 py-2 rounded-lg self-start md:self-auto">
          Tanggal Sistem: 21 Mei 2026
        </div>
      </div>

      {/* Main Stats Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Total Guru Card */}
        <div id="card-stats-guru" className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow flex items-center gap-4">
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-lg shrink-0">
            <GraduationCap className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Total Guru</p>
            <h3 className="text-2xl font-extrabold text-slate-900 mt-0.5">{teachers.length} <span className="text-xs font-medium text-slate-500">Orang</span></h3>
            <button onClick={() => onNavigate('master-guru')} className="text-xs text-indigo-600 hover:underline mt-1 font-medium flex items-center gap-0.5">Kelola &rarr;</button>
          </div>
        </div>

        {/* Total Karyawan Card */}
        <div id="card-stats-karyawan" className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow flex items-center gap-4">
          <div className="p-3 bg-sky-50 text-sky-600 rounded-lg shrink-0">
            <Briefcase className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Karyawan</p>
            <h3 className="text-2xl font-extrabold text-slate-900 mt-0.5">{employees.length} <span className="text-xs font-medium text-slate-500">Orang</span></h3>
            <button onClick={() => onNavigate('master-karyawan')} className="text-xs text-sky-600 hover:underline mt-1 font-medium flex items-center gap-0.5">Kelola &rarr;</button>
          </div>
        </div>

        {/* Total Murid Card */}
        <div id="card-stats-murid" className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow flex items-center gap-4">
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-lg shrink-0">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Total Murid</p>
            <h3 className="text-2xl font-extrabold text-slate-900 mt-0.5">{students.length} <span className="text-xs font-medium text-slate-500">Siswa</span></h3>
            <button onClick={() => onNavigate('master-murid')} className="text-xs text-emerald-600 hover:underline mt-1 font-medium flex items-center gap-0.5">Kelola &rarr;</button>
          </div>
        </div>

        {/* Total Saldo Tabungan */}
        <div id="card-stats-tabungan" className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow flex items-center gap-4">
          <div className="p-3 bg-amber-50 text-amber-600 rounded-lg shrink-0">
            <Wallet className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Saldo Tabungan</p>
            <h3 className="text-xl font-bold text-slate-900 mt-0.5 truncate">{formatRupiah(totalSavings)}</h3>
            <button onClick={() => onNavigate('tabungan')} className="text-xs text-amber-600 hover:underline mt-1 font-medium flex items-center gap-0.5">Transaksi &rarr;</button>
          </div>
        </div>
      </div>

      {/* Financial Overview & Cash Flow Indicator */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Financial Recaps */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 shadow-sm p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Arus Kas Sekolah</h2>
                <p className="text-xs text-slate-500">Ringkasan perbandingan total pemasukan dan pengeluaran.</p>
              </div>
              <button 
                onClick={() => onNavigate('keuangan')}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-semibold rounded-lg transition-colors border border-emerald-200"
              >
                <PlusCircle className="w-4 h-4" /> Catat Kas
              </button>
            </div>

            {/* Financial Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
              <div className="p-4 rounded-xl bg-emerald-50/50 border border-emerald-100 flex flex-col justify-between">
                <span className="text-xs font-semibold text-emerald-700 flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-500"></span> Pemasukan
                </span>
                <span className="text-lg font-bold text-slate-900 mt-2 block truncate">{formatRupiah(totalPemasukan)}</span>
              </div>

              <div className="p-4 rounded-xl bg-rose-50/50 border border-rose-100 flex flex-col justify-between">
                <span className="text-xs font-semibold text-rose-700 flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-rose-500"></span> Pengeluaran
                </span>
                <span className="text-lg font-bold text-slate-900 mt-2 block truncate">{formatRupiah(totalPengeluaran)}</span>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col justify-between">
                <span className="text-xs font-semibold text-slate-600 flex items-center gap-1">
                  <Scale className="w-4 h-4 text-slate-500" /> Saldo Kasir
                </span>
                <span className={`text-lg font-bold mt-2 block truncate ${netFinance >= 0 ? 'text-emerald-700' : 'text-rose-600'}`}>
                  {formatRupiah(netFinance)}
                </span>
              </div>
            </div>

            {/* Graphical Chart representation (Responsive SVG) */}
            <div className="space-y-4">
              <div className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-2">Simulasi Rasio Neraca (%)</div>
              <div className="space-y-3">
                {/* Revenue indicator block */}
                <div>
                  <div className="flex justify-between text-xs text-slate-600 mb-1">
                    <span>Total Pemasukan</span>
                    <span className="font-semibold">{formatRupiah(totalPemasukan)}</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-3.5">
                    <div 
                      className="bg-emerald-500 h-3.5 rounded-full transition-all duration-500" 
                      style={{ width: `${revPercentage}%` }}
                    ></div>
                  </div>
                </div>

                {/* Expense indicator block */}
                <div>
                  <div className="flex justify-between text-xs text-slate-600 mb-1">
                    <span>Total Pengeluaran</span>
                    <span className="font-semibold">{formatRupiah(totalPengeluaran)}</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-3.5">
                    <div 
                      className="bg-rose-500 h-3.5 rounded-full transition-all duration-500" 
                      style={{ width: `${expPercentage}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
            <span>Kas dihitung sejak transaksi pertama tercatat</span>
            <span className="text-emerald-600 font-semibold cursor-pointer hover:underline" onClick={() => onNavigate('laporan-keuangan')}>Lihat Buku Laporan Bulanan &rarr;</span>
          </div>
        </div>

        {/* Quick Nav Card / Statistics Summary */}
        <div className="bg-slate-900 rounded-xl text-white p-6 shadow-md flex flex-col justify-between border border-slate-800">
          <div>
            <h2 className="text-lg font-bold">Ringkasan Laporan Cepat</h2>
            <p className="text-xs text-slate-400 mt-1">Lakukan ekspor data laporan tabungan murid atau keuangan untuk keperluan arsip.</p>
            
            <div className="space-y-4 mt-6">
              <button 
                onClick={() => onNavigate('laporan-tabungan')}
                className="w-full flex items-center justify-between p-3.5 bg-slate-800 hover:bg-slate-700 transition-colors rounded-lg border border-slate-700/60 group text-left"
              >
                <div>
                  <h4 className="text-xs font-bold text-slate-200">Laporan Tabungan Murid</h4>
                  <p className="text-[10px] text-slate-400 mt-0.5">Rekapitulasi total saldo & simpanan per kelas</p>
                </div>
                <ArrowUpRight className="w-4 h-4 text-slate-500 group-hover:text-emerald-400 transition-colors" />
              </button>

              <button 
                onClick={() => onNavigate('laporan-keuangan')}
                className="w-full flex items-center justify-between p-3.5 bg-slate-800 hover:bg-slate-700 transition-colors rounded-lg border border-slate-700/60 group text-left"
              >
                <div>
                  <h4 className="text-xs font-bold text-slate-200">Laporan Kas Keuangan</h4>
                  <p className="text-[10px] text-slate-400 mt-0.5">Arus kas bulanan (Pemasukan vs Pengeluaran)</p>
                </div>
                <ArrowUpRight className="w-4 h-4 text-slate-500 group-hover:text-emerald-400 transition-colors" />
              </button>
            </div>
          </div>

          <div className="mt-8 border-t border-slate-800 pt-4 text-center">
            <span className="text-[10px] text-zinc-500 uppercase tracking-widest">Sistem Informasi Manajemen v2.0 (Lokal)</span>
          </div>
        </div>
      </div>

      {/* Recents Logs Rows: Savings vs Finance */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Savings Activities */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <History className="w-5 h-5 text-indigo-500" />
            <h2 className="text-base font-bold text-slate-900">Riwayat Tabungan Terakhir</h2>
          </div>
          
          <div className="divide-y divide-slate-100">
            {recentSavings.length === 0 ? (
              <div className="py-6 text-center text-xs text-slate-400">Belum ada transaksi tabungan tercatat.</div>
            ) : (
              recentSavings.map((tx) => (
                <div key={tx.id} className="py-3 flex items-center justify-between text-xs">
                  <div>
                    <h4 className="font-bold text-slate-900">{tx.studentName}</h4>
                    <p className="text-[10px] text-slate-500 mt-0.5 truncate max-w-[200px] sm:max-w-xs">{tx.description || 'Tidak ada keterangan'}</p>
                    <span className="text-[9px] text-slate-400 font-mono block mt-1">{formatDate(tx.date)}</span>
                  </div>
                  <div className="text-right">
                    <span className={`inline-block px-2 py-0.5 rounded-full font-semibold text-[10px] uppercase font-mono ${
                      tx.type === 'SETOR' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                    }`}>
                      {tx.type === 'SETOR' ? '+' : '-'} {formatRupiah(tx.amount)}
                    </span>
                    <span className="block text-[9px] text-slate-400 mt-1 uppercase font-semibold">{tx.type}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Finance Transactions */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <History className="w-5 h-5 text-sky-500" />
            <h2 className="text-base font-bold text-slate-900">Riwayat Buku Kas Sekolah</h2>
          </div>

          <div className="divide-y divide-slate-100">
            {recentFinance.length === 0 ? (
              <div className="py-6 text-center text-xs text-slate-400">Belum ada transaksi keuangan sekolah.</div>
            ) : (
              recentFinance.map((tx) => (
                <div key={tx.id} className="py-3 flex items-center justify-between text-xs">
                  <div>
                    <h4 className="font-bold text-slate-900 truncate max-w-[200px] sm:max-w-xs">{tx.description}</h4>
                    <span className="text-[9px] text-slate-400 font-mono block mt-1">{formatDate(tx.date)}</span>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center gap-1 justify-end">
                      {tx.type === 'PEMASUKAN' ? (
                        <ArrowUpRight className="w-3.5 h-3.5 text-emerald-500" />
                      ) : (
                        <ArrowDownLeft className="w-3.5 h-3.5 text-rose-500" />
                      )}
                      <span className={`font-semibold ${
                        tx.type === 'PEMASUKAN' ? 'text-emerald-700' : 'text-rose-700'
                      }`}>
                        {formatRupiah(tx.amount)}
                      </span>
                    </div>
                    <span className="text-[9px] text-slate-400 mt-1 block font-mono">{tx.type}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
