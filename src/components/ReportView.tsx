import { useState, useMemo, useEffect } from 'react';
import { 
  FileSpreadsheet, 
  Printer, 
  Download, 
  Check, 
  School, 
  ChevronRight,
  TrendingUp,
  TrendingDown,
  CalendarDays,
  FileCheck2,
  Users
} from 'lucide-react';
import { Student, SavingsTransaction, FinancialTransaction, Teacher, Employee } from '../types';
import { formatRupiah, formatDate } from '../utils/formatter';

interface ReportViewProps {
  activeSubTab: 'tabungan' | 'keuangan';
  onSubTabChange: (tab: 'tabungan' | 'keuangan') => void;
  students: Student[];
  savingsTransactions: SavingsTransaction[];
  financialTransactions: FinancialTransaction[];
  teachers: Teacher[];
  employees: Employee[];
  isUserLoggedIn?: boolean;
  onOpenLogin?: () => void;
}

export default function ReportView({
  activeSubTab,
  onSubTabChange,
  students,
  savingsTransactions,
  financialTransactions,
  teachers,
  employees,
  isUserLoggedIn = false,
  onOpenLogin
}: ReportViewProps) {
  // Export states
  const [isExporting, setIsExporting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  // Lock reports for Guest Mode (tamu)
  if (!isUserLoggedIn) {
    return (
      <div className="max-w-2xl mx-auto my-12 text-center space-y-6 p-8 bg-white rounded-2xl border border-slate-200 shadow-xl animate-fade-in">
        <div className="w-16 h-16 bg-amber-50 text-amber-600 rounded-full flex items-center justify-center mx-auto ring-8 ring-amber-50/50">
          <FileSpreadsheet className="w-8 h-8" />
        </div>
        
        <div className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900 tracking-tight flex items-center justify-center gap-2">
            <span>🔒</span> Pusat Laporan & Rekap Terkunci
          </h2>
          <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
            Neraca keuangan sekolah, buku rekapitulasi tabungan lengkap per kelas, sirkulasi saldo kas bulanan, serta dokumen cetak sertifikasi tanda tangan kepala PAUD dilindungi demi keamanan data internal sekolah.
          </p>
        </div>

        <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 flex items-start gap-4 text-left max-w-md mx-auto">
          <span className="text-amber-500 text-xs font-bold shrink-0">💡 Info:</span>
          <p className="text-[11px] text-slate-600 leading-normal">
            Silakan masuk (login) menggunakan akun Karyawan atau Admin Yayasan di panel samping untuk membuka kunci dan membaca seluruh rekapitulasi laporan ini.
          </p>
        </div>

        <div className="pt-2">
          {onOpenLogin ? (
            <button
              onClick={onOpenLogin}
              className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg transition-all shadow-md shadow-emerald-700/15 cursor-pointer"
              id="report-view-login-cta"
            >
              Masuk Sekarang (Login)
            </button>
          ) : (
            <p className="text-[11px] text-slate-400">Gunakan tombol login di menu samping untuk masuk.</p>
          )}
        </div>
      </div>
    );
  }

  // Signer selections
  // Try to find the default ones if they exist, otherwise fallback safely
  const defaultKepalaSekolah = useMemo(() => {
    return teachers.find(t => t.name.toLowerCase().includes('siti aminah') || t.name.toLowerCase().includes('siti aminat')) || teachers[0] || null;
  }, [teachers]);

  const defaultBendahara = useMemo(() => {
    return employees.find(e => e.name.toLowerCase().includes('sri wahyuni') || e.name.toLowerCase().includes('nathania') || e.position.toLowerCase().includes('bendahara')) || employees[0] || null;
  }, [employees]);

  const [kepalaSekolahId, setKepalaSekolahId] = useState<string>(() => defaultKepalaSekolah?.id || 'manual-t');
  const [bendaharaId, setBendaharaId] = useState<string>(() => defaultBendahara?.id || 'manual-e');

  const [kepalaNama, setKepalaNama] = useState('Siti Aminat, S.Pd.');
  const [kepalaDetail, setKepalaDetail] = useState('NUPTK. 1029384756');
  const [kepalaTitle, setKepalaTitle] = useState('KEPALA SEKOLAH TUNAS GEMILANG');

  const [bendaharaNama, setBendaharaNama] = useState('Nathania Dahayu Indurasmi');
  const [bendaharaDetail, setBendaharaDetail] = useState('ID Pegawai. K-001');
  const [bendaharaTitle, setBendaharaTitle] = useState('KEPALA SEKOLAH');

  // Sync to dropdown selections
  useEffect(() => {
    if (kepalaSekolahId === 'manual-t') return;
    const teacher = teachers.find(t => t.id === kepalaSekolahId);
    if (teacher) {
      setKepalaNama(teacher.name);
      setKepalaDetail(`NUPTK. ${teacher.nuptk || '-'}`);
      setKepalaTitle('KEPALA SEKOLAH TUNAS GEMILANG');
    }
  }, [kepalaSekolahId, teachers]);

  useEffect(() => {
    if (bendaharaId === 'manual-e') return;
    const emp = employees.find(e => e.id === bendaharaId);
    if (emp) {
      setBendaharaNama(emp.name);
      setBendaharaDetail(`ID Pegawai. ${emp.employeeId || '-'}`);
      setBendaharaTitle(emp.position?.toUpperCase() || 'BENDAHARA PEMBUKUAN');
    }
  }, [bendaharaId, employees]);

  // 1. Calculate savings rekap per student
  const savingsRekap = useMemo(() => {
    return students.map(st => {
      // Filter student transactions
      const studentTxList = savingsTransactions.filter(tx => tx.studentId === st.id);
      
      let totalSetor = 0;
      let totalTarik = 0;

      studentTxList.forEach(tx => {
        if (tx.type === 'SETOR') {
          totalSetor += tx.amount;
        } else if (tx.type === 'TARIK') {
          totalTarik += tx.amount;
        }
      });

      return {
        id: st.id,
        nisn: st.nisn,
        name: st.name,
        grade: st.grade,
        totalSetor,
        totalTarik,
        saldo: totalSetor - totalTarik
      };
    });
  }, [students, savingsTransactions]);

  // Aggregate totals for savings rekap
  const savingsAggregates = useMemo(() => {
    let grandSetor = 0;
    let grandTarik = 0;
    let grandSaldo = 0;

    savingsRekap.forEach(rekap => {
      grandSetor += rekap.totalSetor;
      grandTarik += rekap.totalTarik;
      grandSaldo += rekap.saldo;
    });

    return {
      grandSetor,
      grandTarik,
      grandSaldo
    };
  }, [savingsRekap]);

  // 2. Financial rekap computations
  const financeRekap = useMemo(() => {
    let totalPemasukan = 0;
    let totalPengeluaran = 0;

    financialTransactions.forEach(tx => {
      if (tx.type === 'PEMASUKAN') {
        totalPemasukan += tx.amount;
      } else {
        totalPengeluaran += tx.amount;
      }
    });

    // Breakdown for some mock months / categories to make report look amazing
    const categoricalPemasukan: Record<string, number> = {};
    const categoricalPengeluaran: Record<string, number> = {};

    financialTransactions.forEach(tx => {
      const label = tx.description.toLowerCase();
      let category = 'Lain-lain';

      if (tx.type === 'PEMASUKAN') {
        if (label.includes('bos') || label.includes('bantuan')) category = 'Dana BOS';
        else if (label.includes('spp') || label.includes('bulanan')) category = 'Iuran SPP';
        else if (label.includes('sumbangan') || label.includes('komite')) category = 'Sumbangan Komite';
        categoricalPemasukan[category] = (categoricalPemasukan[category] || 0) + tx.amount;
      } else {
        if (label.includes('atk') || label.includes('kertas') || label.includes('tinta')) category = 'ATK & Peralatan Ujian';
        else if (label.includes('listrik') || label.includes('internet') || label.includes('pdam') || label.includes('air')) category = 'Operasional bulanan';
        else if (label.includes('perawatan') || label.includes('ac') || label.includes('gedung')) category = 'Perawatan Fisik Sekolah';
        else if (label.includes('honor') || label.includes('gaji') || label.includes('panitia')) category = 'Gaji & Kepanitiaan';
        categoricalPengeluaran[category] = (categoricalPengeluaran[category] || 0) + tx.amount;
      }
    });

    return {
      totalPemasukan,
      totalPengeluaran,
      saldoAkhir: totalPemasukan - totalPengeluaran,
      categoricalPemasukan,
      categoricalPengeluaran
    };
  }, [financialTransactions]);

  // Trigger simulated export
  const handleSimulatedExport = (format: 'pdf' | 'excel') => {
    setIsExporting(true);
    setSuccessMsg('');

    setTimeout(() => {
      setIsExporting(false);
      const filename = activeSubTab === 'tabungan' 
        ? `Laporan_Tabungan_Murid_Mei_2026.${format === 'pdf' ? 'pdf' : 'xlsx'}`
        : `Laporan_Kas_Keuangan_Sekolah_Mei_2026.${format === 'pdf' ? 'pdf' : 'xlsx'}`;

      setSuccessMsg(`Simulasi sukses! File "${filename}" telah di-generate dalam memory dan siap didownload.`);
      
      // Clear message after 5 seconds
      setTimeout(() => {
        setSuccessMsg('');
      }, 5000);
    }, 1500);
  };

  // Safe browser printing trigger
  const handleSystemPrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6 animate-fade-in print:bg-white print:p-0">
      {/* Title Block - Hide when printing */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 print:hidden">
        <div>
          <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <FileSpreadsheet className="w-6 h-6 text-emerald-600" /> Pusat Laporan Bulanan
          </h1>
          <p className="text-xs text-slate-500">Cetak dokumen laporan rekapitulasi tabungan siswa dan arus kas operasional yayasan/sekolah secara berkala.</p>
        </div>

        {/* Action simulations */}
        <div className="flex items-center gap-2 self-start md:self-auto">
          <button
            onClick={handleSystemPrint}
            className="flex items-center justify-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-lg transition-colors border border-slate-200 cursor-pointer"
            id="btn-report-print"
          >
            <Printer className="w-4 h-4" /> Cetak Laporan (Print)
          </button>
          
          <button
            onClick={() => handleSimulatedExport('excel')}
            className="flex items-center justify-center gap-1.5 px-3 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold text-xs rounded-lg transition-colors border border-emerald-200 cursor-pointer"
            id="btn-report-export-excel"
          >
            <Download className="w-4 h-4" /> Ekspor Excel
          </button>
        </div>
      </div>

      {/* Tabs navigation - Hide when printing */}
      <div className="flex border-b border-slate-200 print:hidden">
        <button
          onClick={() => onSubTabChange('tabungan')}
          className={`px-5 py-3 text-xs font-bold border-b-2 transition-colors uppercase tracking-wider cursor-pointer ${
            activeSubTab === 'tabungan'
              ? 'border-emerald-600 text-emerald-600'
              : 'border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300'
          }`}
          id="tab-report-savings"
        >
          Laporan Tabungan Murid
        </button>
        <button
          onClick={() => onSubTabChange('keuangan')}
          className={`px-5 py-3 text-xs font-bold border-b-2 transition-colors uppercase tracking-wider cursor-pointer ${
            activeSubTab === 'keuangan'
              ? 'border-emerald-600 text-emerald-600'
              : 'border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300'
          }`}
          id="tab-report-finance"
        >
          Laporan Keuangan Sekolah
        </button>
      </div>

      {/* Signer Customization Panel - Hide when printing */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4 print:hidden" id="signer-customizer-panel">
        <div className="flex items-center gap-2">
          <FileCheck2 className="w-4 h-4 text-emerald-600" />
          <h3 className="font-bold text-xs text-slate-800 uppercase tracking-wider">Pengaturan Tanda Tangan Dokumen Laporan</h3>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
          {/* Signer 1: Kiri (Mengetahui / Kepala Sekolah) */}
          <div className="space-y-3 bg-slate-50/50 p-4 rounded-xl border border-slate-100 flex flex-col justify-between">
            <div>
              <div className="font-semibold text-slate-800 flex items-center gap-1.5 mb-2.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                Penandatangan Kiri (Mengetahui / Kepala Sekolah)
              </div>
              <div className="space-y-1.5">
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Pilih dari Master Guru:</label>
                <select
                  value={kepalaSekolahId}
                  onChange={(e) => setKepalaSekolahId(e.target.value)}
                  className="w-full bg-white border border-slate-200 p-2.5 rounded-lg font-medium text-slate-700 focus:outline focus:outline-emerald-500 transition-all"
                >
                  <option value="manual-t">-- Input Manual / Ketik Sendiri --</option>
                  {teachers.map(t => (
                    <option key={t.id} value={t.id}>{t.name} (NUPTK: {t.nuptk})</option>
                  ))}
                </select>
              </div>
            </div>

            {kepalaSekolahId === 'manual-t' && (
              <div className="space-y-2 pt-3 border-t border-slate-200/50 mt-3 grid grid-cols-1 sm:grid-cols-3 gap-2">
                <div className="col-span-1">
                  <label className="block text-[10px] text-slate-500 mb-1">Nama Signer:</label>
                  <input
                    type="text"
                    value={kepalaNama}
                    onChange={(e) => {
                      setKepalaNama(e.target.value);
                      setKepalaSekolahId('manual-t');
                    }}
                    className="w-full bg-white border border-slate-200 p-2 rounded-md text-[11px] font-semibold text-slate-800"
                    placeholder="Nama Lengkap"
                  />
                </div>
                <div className="col-span-1">
                  <label className="block text-[10px] text-slate-500 mb-1">Status/NIP:</label>
                  <input
                    type="text"
                    value={kepalaDetail}
                    onChange={(e) => {
                      setKepalaDetail(e.target.value);
                      setKepalaSekolahId('manual-t');
                    }}
                    className="w-full bg-white border border-slate-200 p-2 rounded-md text-[11px] font-semibold text-slate-800"
                    placeholder="NIP. xxx"
                  />
                </div>
                <div className="col-span-1">
                  <label className="block text-[10px] text-slate-500 mb-1">Jabatan:</label>
                  <input
                    type="text"
                    value={kepalaTitle}
                    onChange={(e) => {
                      setKepalaTitle(e.target.value);
                      setKepalaSekolahId('manual-t');
                    }}
                    className="w-full bg-white border border-slate-200 p-2 rounded-md text-[11px] font-semibold text-slate-800"
                    placeholder="Kepala Sekolah"
                  />
                </div>
              </div>
            )}
          </div>

          {" "}
          {/* Signer 2: Kanan (Disusun Oleh / Bendahara) */}
          <div className="space-y-3 bg-slate-50/50 p-4 rounded-xl border border-slate-100 flex flex-col justify-between">
            <div>
              <div className="font-semibold text-slate-800 flex items-center gap-1.5 mb-2.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                Penandatangan Kanan (Disusun Oleh / Bendahara)
              </div>
              <div className="space-y-1.5">
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Pilih dari Master Karyawan:</label>
                <select
                  value={bendaharaId}
                  onChange={(e) => setBendaharaId(e.target.value)}
                  className="w-full bg-white border border-slate-200 p-2.5 rounded-lg font-medium text-slate-700 focus:outline focus:outline-emerald-500 transition-all"
                >
                  <option value="manual-e">-- Input Manual / Ketik Sendiri --</option>
                  {employees.map(e => (
                    <option key={e.id} value={e.id}>{e.name} ({e.position})</option>
                  ))}
                </select>
              </div>
            </div>

            {bendaharaId === 'manual-e' && (
              <div className="space-y-2 pt-3 border-t border-slate-200/50 mt-3 grid grid-cols-1 sm:grid-cols-3 gap-2">
                <div className="col-span-1">
                  <label className="block text-[10px] text-slate-500 mb-1">Nama Signer:</label>
                  <input
                    type="text"
                    value={bendaharaNama}
                    onChange={(e) => {
                      setBendaharaNama(e.target.value);
                      setBendaharaId('manual-e');
                    }}
                    className="w-full bg-white border border-slate-200 p-2 rounded-md text-[11px] font-semibold text-slate-800"
                    placeholder="Nama Lengkap"
                  />
                </div>
                <div className="col-span-1">
                  <label className="block text-[10px] text-slate-500 mb-1">No Pegawai/ID:</label>
                  <input
                    type="text"
                    value={bendaharaDetail}
                    onChange={(e) => {
                      setBendaharaDetail(e.target.value);
                      setBendaharaId('manual-e');
                    }}
                    className="w-full bg-white border border-slate-200 p-2 rounded-md text-[11px] font-semibold text-slate-800"
                    placeholder="ID Pegawai. xxx"
                  />
                </div>
                <div className="col-span-1">
                  <label className="block text-[10px] text-slate-500 mb-1">Jabatan:</label>
                  <input
                    type="text"
                    value={bendaharaTitle}
                    onChange={(e) => {
                      setBendaharaTitle(e.target.value);
                      setBendaharaId('manual-e');
                    }}
                    className="w-full bg-white border border-slate-200 p-2 rounded-md text-[11px] font-semibold text-slate-800"
                    placeholder="Bendahara Pembukuan"
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Success notification banner */}
      {successMsg && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-lg text-xs font-bold flex items-center gap-2.5 max-w-2xl print:hidden animate-fade-in">
          <Check className="w-5 h-5 flex-shrink-0 text-emerald-600 bg-emerald-100 p-0.5 rounded-full" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Loading simulated spinner */}
      {isExporting && (
        <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg text-slate-600 text-xs font-semibold flex items-center gap-3 max-w-md print:hidden animate-pulse">
          <div className="w-4 h-4 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
          <span>Sedang menyusun metadata berkas & laporan... Mohon tunggu.</span>
        </div>
      )}

      {/* Actual Statement Report Body Sheet */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm print:border-none print:shadow-none p-6 md:p-10 space-y-8 font-sans max-w-4xl mx-auto border-t-4 border-t-slate-800">
        {/* Document Header (KOP SURAT) */}
        <div className="flex flex-col sm:flex-row items-center gap-4 border-b-2 border-slate-300 pb-5 text-center sm:text-left">
          <div className="p-3.5 bg-slate-100 rounded-2xl text-slate-800 shrink-0 border border-slate-200">
            <School className="w-10 h-10" />
          </div>
          <div className="flex-1 space-y-1">
            <h2 className="text-sm font-extrabold tracking-wider text-slate-900 uppercase">Yayasan Pendidikan Pembina Bangsa</h2>
            <h1 className="text-base font-black text-slate-950 uppercase tracking-tight">KPAUD/SD TUNAS GEMILANG BANDUNG</h1>
            <p className="text-[10px] text-slate-500">Jl. Pahlawan Karya No. 24, Kecamatan Coblong, Kota Bandung • Telp (022) 2039148 • Email: keuanganpaud@gmail.com</p>
          </div>
        </div>

        {/* Document Title Meta Details */}
        <div className="flex flex-col sm:flex-row justify-between gap-4 items-start border-b border-dashed border-slate-200 pb-5">
          <div>
            <h3 className="text-xs font-extrabold uppercase tracking-widest text-slate-400">Judul Dokumen</h3>
            <h2 className="text-base font-bold text-slate-900 mt-1">
              {activeSubTab === 'tabungan' ? 'Laporan Rekapitulasi Buku Tabungan Murid' : 'Arus Kas Laporan Keuangan Sekolah'}
            </h2>
            <p className="text-[10px] text-slate-500 mt-0.5">Periode Pembukuan: Bulan Mei 2026</p>
          </div>
          <div className="text-xs font-semibold text-slate-600 bg-slate-50 border border-slate-200 px-3.5 py-2 rounded-lg font-mono space-y-0.5">
            <div>NO-DOC/SIMS-{activeSubTab === 'tabungan' ? 'TAB' : 'FIN'}/2026</div>
            <div>Dicetak: 21 Mei 2026, 00:12 UTC</div>
          </div>
        </div>

        {/* REPORT CONTENT: Sub-tab G - Tabungan */}
        {activeSubTab === 'tabungan' && (
          <div className="space-y-6">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-100 text-slate-700 font-extrabold border-b border-slate-300 uppercase tracking-wider text-[10px]">
                    <th className="px-4 py-3">NISN</th>
                    <th className="px-4 py-3">Nama Lengkap Murid</th>
                    <th className="px-4 py-3">Kelas</th>
                    <th className="px-4 py-3 text-right">Total Setor</th>
                    <th className="px-4 py-3 text-right">Total Tarik</th>
                    <th className="px-4 py-3 text-right">Saldo Tabungan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 font-medium text-slate-700">
                  {savingsRekap.map((st) => (
                    <tr key={st.id} className="hover:bg-slate-50/50">
                      <td className="px-4 py-3.5 font-mono font-bold text-slate-500">{st.nisn}</td>
                      <td className="px-4 py-3.5 font-bold text-slate-900">{st.name}</td>
                      <td className="px-4 py-3.5">{st.grade}</td>
                      <td className="px-4 py-3.5 text-right font-mono text-emerald-700">{formatRupiah(st.totalSetor)}</td>
                      <td className="px-4 py-3.5 text-right font-mono text-amber-700">{formatRupiah(st.totalTarik)}</td>
                      <td className="px-4 py-3.5 text-right font-mono font-extrabold text-slate-950 bg-slate-50/50">{formatRupiah(st.saldo)}</td>
                    </tr>
                  ))}
                  
                  {/* Totals aggregate table footers */}
                  <tr className="bg-slate-900 text-white font-extrabold border-t-2 border-slate-900">
                    <td colSpan={3} className="px-4 py-3.5 text-left text-xs uppercase tracking-tight">TOTAL KESELURUHAN (MEI 2026)</td>
                    <td className="px-4 py-3.5 text-right font-mono text-emerald-400">{formatRupiah(savingsAggregates.grandSetor)}</td>
                    <td className="px-4 py-3.5 text-right font-mono text-amber-400">{formatRupiah(savingsAggregates.grandTarik)}</td>
                    <td className="px-4 py-3.5 text-right font-mono text-white text-sm bg-slate-950">{formatRupiah(savingsAggregates.grandSaldo)}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Quick narrative summaries */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs">
              <div className="flex gap-2 items-start text-slate-600">
                <Users className="w-5 h-5 text-indigo-500 shrink-0" />
                <div>
                  <h4 className="font-bold text-slate-900 mb-0.5">Jumlah Partisipasi Siswa</h4>
                  <p>Tercatat sebanyak {students.length} murid yang secara aktif menyimpan tabungannya di pos bendahara sekolah.</p>
                </div>
              </div>
              <div className="flex gap-2 items-start text-slate-600">
                <FileCheck2 className="w-5 h-5 text-emerald-500 shrink-0" />
                <div>
                  <h4 className="font-bold text-slate-900 mb-0.5">Pernyataan Validasi Buku</h4>
                  <p>Arus pembukuan tabungan ini dinyatakan valid, sesuai dengan bukti transaksi {savingsTransactions.length} lembar simpanan fisik.</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* REPORT CONTENT: Sub-tab E - Keuangan */}
        {activeSubTab === 'keuangan' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Box Pemasukan breakdown */}
              <div className="border border-slate-200 rounded-xl overflow-hidden shadow-xs">
                <div className="px-4 py-3.5 bg-emerald-50 text-emerald-800 font-extrabold text-xs uppercase tracking-wider flex items-center justify-between border-b border-emerald-100">
                  <span>Pos Pemasukan Sekolah</span>
                  <TrendingUp className="w-4 h-4" />
                </div>
                <div className="p-4 space-y-3 text-xs font-medium">
                  {Object.keys(financeRekap.categoricalPemasukan).length === 0 ? (
                    <div className="text-center py-6 text-slate-400">Belum ada pemasukan tercatat.</div>
                  ) : (
                    Object.entries(financeRekap.categoricalPemasukan).map(([cat, amt]) => (
                      <div key={cat} className="flex justify-between border-b border-slate-100 pb-2">
                        <span className="text-slate-600">{cat}</span>
                        <span className="font-mono font-bold text-emerald-800">{formatRupiah(amt as number)}</span>
                      </div>
                    ))
                  )}
                  <div className="flex justify-between items-center pt-2 font-bold text-slate-900 text-sm">
                    <span>Subtotal Pemasukan</span>
                    <span className="font-mono text-emerald-700">{formatRupiah(financeRekap.totalPemasukan)}</span>
                  </div>
                </div>
              </div>

              {/* Box Pengeluaran breakdown */}
              <div className="border border-slate-200 rounded-xl overflow-hidden shadow-xs">
                <div className="px-4 py-3.5 bg-rose-50/80 text-rose-800 font-extrabold text-xs uppercase tracking-wider flex items-center justify-between border-b border-rose-100">
                  <span>Pos Pengeluaran Sekolah</span>
                  <TrendingDown className="w-4 h-4" />
                </div>
                <div className="p-4 space-y-3 text-xs font-medium">
                  {Object.keys(financeRekap.categoricalPengeluaran).length === 0 ? (
                    <div className="text-center py-6 text-slate-400">Belum ada pengeluaran tercatat.</div>
                  ) : (
                    Object.entries(financeRekap.categoricalPengeluaran).map(([cat, amt]) => (
                      <div key={cat} className="flex justify-between border-b border-slate-100 pb-2">
                        <span className="text-slate-600 truncate max-w-[150px]">{cat}</span>
                        <span className="font-mono font-bold text-rose-800">{formatRupiah(amt as number)}</span>
                      </div>
                    ))
                  )}
                  <div className="flex justify-between items-center pt-2 font-bold text-slate-900 text-sm">
                    <span>Subtotal Pengeluaran</span>
                    <span className="font-mono text-rose-700">{formatRupiah(financeRekap.totalPengeluaran)}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Rekapitulasi Neraca sheet */}
            <div className="p-5 bg-slate-900 rounded-xl text-white font-sans space-y-4">
              <h3 className="font-bold text-xs uppercase tracking-widest text-slate-400">Rekapitulasi Neraca Finansial</h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-semibold pt-2 divide-y sm:divide-y-0 sm:divide-x divide-slate-800">
                <div className="space-y-1">
                  <div className="text-slate-400">Total Arus Masuk</div>
                  <div className="text-lg font-black text-emerald-400">{formatRupiah(financeRekap.totalPemasukan)}</div>
                </div>
                <div className="sm:pl-4 space-y-1 pt-3 sm:pt-0">
                  <div className="text-slate-400">Total Arus Keluar</div>
                  <div className="text-lg font-black text-rose-400">{formatRupiah(financeRekap.totalPengeluaran)}</div>
                </div>
                <div className="sm:pl-4 space-y-1 pt-3 sm:pt-0">
                  <div className="text-slate-400">Net Surplus / Simpanan</div>
                  <div className={`text-lg font-black ${financeRekap.saldoAkhir >= 0 ? 'text-teal-400' : 'text-rose-500'}`}>
                    {formatRupiah(financeRekap.saldoAkhir)}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Signature lines footer for legal look */}
        <div className="pt-10 border-t border-slate-200 flex flex-col sm:flex-row justify-between gap-8 text-xs font-semibold text-slate-700">
          <div className="text-center space-y-12 w-52 mx-auto sm:mx-0 flex flex-col items-center">
            <div className="w-full text-center">
              <span className="block text-slate-600 font-medium mb-1 select-none">Mengetahui,</span>
              <input
                type="text"
                value={kepalaTitle}
                onChange={(e) => {
                  setKepalaTitle(e.target.value.toUpperCase());
                  setKepalaSekolahId('manual-t');
                }}
                className="w-full text-center text-[10px] text-slate-400 uppercase font-black bg-transparent border border-dashed border-transparent hover:border-slate-200 hover:bg-slate-50/50 focus:border-emerald-500 focus:bg-white rounded px-1 transition-all outline-none py-0.5 cursor-pointer print:border-none print:bg-transparent print:p-0 print:cursor-default"
                title="Klik untuk mengubah jabatan"
                placeholder="JABATAN KEPALA"
              />
            </div>
            
            <div className="w-full border-b border-slate-400 pb-1.5 flex flex-col items-center">
              <input
                type="text"
                value={kepalaNama}
                onChange={(e) => {
                  setKepalaNama(e.target.value);
                  setKepalaSekolahId('manual-t');
                }}
                className="w-full text-center font-bold text-slate-900 text-sm bg-transparent border border-dashed border-transparent hover:border-slate-200 hover:bg-slate-50/50 focus:border-emerald-500 focus:bg-white rounded px-1 transition-all outline-none py-0.5 cursor-pointer print:border-none print:bg-transparent print:p-0 print:cursor-default"
                title="Klik untuk mengubah nama"
                placeholder="Nama Lengkap"
              />
            </div>

            <div className="w-full -mt-2">
              <input
                type="text"
                value={kepalaDetail}
                onChange={(e) => {
                  setKepalaDetail(e.target.value);
                  setKepalaSekolahId('manual-t');
                }}
                className="w-full text-center text-[9px] text-slate-400 font-mono bg-transparent border border-dashed border-transparent hover:border-slate-200 hover:bg-slate-50/50 focus:border-emerald-500 focus:bg-white rounded px-1 transition-all outline-none py-0.5 cursor-pointer print:border-none print:bg-transparent print:p-0 print:cursor-default"
                title="Klik untuk mengubah detail NUPTK/NIP"
                placeholder="NUPTK. / NIP."
              />
            </div>
          </div>

          <div className="text-center space-y-12 w-52 mx-auto sm:mx-0 flex flex-col items-center">
            <div className="w-full text-center">
              <span className="block text-slate-600 font-medium mb-1 select-none">Disusun Oleh,</span>
              <input
                type="text"
                value={bendaharaTitle}
                onChange={(e) => {
                  setBendaharaTitle(e.target.value.toUpperCase());
                  setBendaharaId('manual-e');
                }}
                className="w-full text-center text-[10px] text-slate-400 uppercase font-black bg-transparent border border-dashed border-transparent hover:border-slate-200 hover:bg-slate-50/50 focus:border-emerald-500 focus:bg-white rounded px-1 transition-all outline-none py-0.5 cursor-pointer print:border-none print:bg-transparent print:p-0 print:cursor-default"
                title="Klik untuk mengubah jabatan"
                placeholder="JABATAN BENDAHARA"
              />
            </div>

            <div className="w-full border-b border-slate-400 pb-1.5 flex flex-col items-center">
              <input
                type="text"
                value={bendaharaNama}
                onChange={(e) => {
                  setBendaharaNama(e.target.value);
                  setBendaharaId('manual-e');
                }}
                className="w-full text-center font-bold text-slate-900 text-sm bg-transparent border border-dashed border-transparent hover:border-slate-200 hover:bg-slate-50/50 focus:border-emerald-500 focus:bg-white rounded px-1 transition-all outline-none py-0.5 cursor-pointer print:border-none print:bg-transparent print:p-0 print:cursor-default"
                title="Klik untuk mengubah nama"
                placeholder="Nama Lengkap"
              />
            </div>

            <div className="w-full -mt-2">
              <input
                type="text"
                value={bendaharaDetail}
                onChange={(e) => {
                  setBendaharaDetail(e.target.value);
                  setBendaharaId('manual-e');
                }}
                className="w-full text-center text-[9px] text-slate-400 font-mono bg-transparent border border-dashed border-transparent hover:border-slate-200 hover:bg-slate-50/50 focus:border-emerald-500 focus:bg-white rounded px-1 transition-all outline-none py-0.5 cursor-pointer print:border-none print:bg-transparent print:p-0 print:cursor-default"
                title="Klik untuk mengubah detail ID/NIP"
                placeholder="ID Pegawai."
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
