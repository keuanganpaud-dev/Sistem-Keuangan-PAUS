import { useState, useMemo, useEffect, FormEvent } from 'react';
import { 
  Wallet, 
  ArrowUpRight, 
  ArrowDownLeft, 
  History, 
  Search, 
  AlertCircle,
  PlusCircle, 
  CheckCircle2,
  Users
} from 'lucide-react';
import { Student, SavingsTransaction } from '../types';
import { formatRupiah, formatDate } from '../utils/formatter';

interface SavingsViewProps {
  students: Student[];
  savingsTransactions: SavingsTransaction[];
  onAddTransaction: (transaction: Omit<SavingsTransaction, 'id' | 'studentName'>) => void;
  user: { email: string; employeeId: string } | null;
  isUserLoggedIn: boolean;
}

export default function SavingsView({
  students,
  savingsTransactions,
  onAddTransaction,
  user,
  isUserLoggedIn
}: SavingsViewProps) {
  // Local Form State with Auto-Save draft support
  const [selectedStudentId, setSelectedStudentId] = useState(() => localStorage.getItem('draft_savings_student_id') || '');
  const [transactionType, setTransactionType] = useState<'SETOR' | 'TARIK'>(() => (localStorage.getItem('draft_savings_type') as 'SETOR' | 'TARIK') || 'SETOR');
  const [amount, setAmount] = useState(() => localStorage.getItem('draft_savings_amount') || '');
  const [date, setDate] = useState(() => localStorage.getItem('draft_savings_date') || '2026-05-21'); // Defaulted to current mock year
  const [description, setDescription] = useState(() => localStorage.getItem('draft_savings_description') || '');
  
  // Real-time synchronization of form inputs to localStorage
  useEffect(() => {
    localStorage.setItem('draft_savings_student_id', selectedStudentId);
    localStorage.setItem('draft_savings_type', transactionType);
    localStorage.setItem('draft_savings_amount', amount);
    localStorage.setItem('draft_savings_date', date);
    localStorage.setItem('draft_savings_description', description);
  }, [selectedStudentId, transactionType, amount, date, description]);
  
  // Feedback states
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Search filter for history & student balances
  const [studentSearch, setStudentSearch] = useState('');
  const [historySearch, setHistorySearch] = useState('');

  // 1. Calculate and index current balances for ALL students
  const studentBalances = useMemo(() => {
    const balances: Record<string, number> = {};
    
    // Initialize
    students.forEach(s => {
      balances[s.id] = 0;
    });

    // Compute from transactions
    savingsTransactions.forEach(tx => {
      if (!balances[tx.studentId]) {
        balances[tx.studentId] = 0;
      }
      if (tx.type === 'SETOR') {
        balances[tx.studentId] += tx.amount;
      } else if (tx.type === 'TARIK') {
        balances[tx.studentId] -= tx.amount;
      }
    });

    return balances;
  }, [students, savingsTransactions]);

  // Selected Student Object and Balance
  const selectedStudent = students.find(s => s.id === selectedStudentId);
  const selectedStudentBalance = selectedStudent ? (studentBalances[selectedStudent.id] || 0) : 0;

  // Handle Form Submission
  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!selectedStudentId) {
      setErrorMsg('Silakan pilih salah satu murid terlebih dahulu!');
      return;
    }

    const txAmount = parseFloat(amount);
    if (isNaN(txAmount) || txAmount <= 0) {
      setErrorMsg('Masukkan jumlah nominal yang valid (di atas Rp 0)!');
      return;
    }

    // Business check: Cant withdraw more than current balance
    if (transactionType === 'TARIK' && txAmount > selectedStudentBalance) {
      setErrorMsg(`Saldo tabungan tidak mencukupi! Saldo saat ini: ${formatRupiah(selectedStudentBalance)}`);
      return;
    }

    // Process Transaction
    onAddTransaction({
      studentId: selectedStudentId,
      type: transactionType,
      amount: txAmount,
      date,
      description: description.trim() || (transactionType === 'SETOR' ? 'Setoran Tabungan' : 'Penarikan Tabungan')
    });

    // Clear Draft storage
    localStorage.removeItem('draft_savings_student_id');
    localStorage.removeItem('draft_savings_type');
    localStorage.removeItem('draft_savings_amount');
    localStorage.removeItem('draft_savings_date');
    localStorage.removeItem('draft_savings_description');

    // Reset Form
    setAmount('');
    setDescription('');
    setSuccessMsg(`Transaksi ${transactionType === 'SETOR' ? 'Setor' : 'Tarik'} sebesar ${formatRupiah(txAmount)} untuk ${selectedStudent?.name} berhasil disimpan!`);
    
    // Clear success message after 4s
    setTimeout(() => {
      setSuccessMsg('');
    }, 4000);
  };

  // Filter students showing their current balances
  const filteredStudents = students.filter(s => 
    s.name.toLowerCase().includes(studentSearch.toLowerCase()) ||
    s.nisn.includes(studentSearch) ||
    s.grade.toLowerCase().includes(studentSearch.toLowerCase())
  );

  // Filter savings history ledger
  const filteredHistory = savingsTransactions.filter(tx => 
    tx.studentName.toLowerCase().includes(historySearch.toLowerCase()) ||
    tx.studentId.includes(historySearch) ||
    (tx.description && tx.description.toLowerCase().includes(historySearch.toLowerCase()))
  ).sort((a, b) => b.date.localeCompare(a.date));

  const selectStudentFromList = (studentId: string) => {
    setSelectedStudentId(studentId);
    setErrorMsg('');
    setSuccessMsg('');
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Page Title */}
      <div>
        <h1 className="text-xl font-bold text-slate-900">Pencatatan Tabungan Murid</h1>
        <p className="text-xs text-slate-500">Mencatat transaksi simpanan/setor dan penarikan tabungan siswa serta menilik nominal saldo ter-update secara otomatis.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: Student balance quick-lists */}
        <div className={`${isUserLoggedIn ? 'lg:col-span-4' : 'lg:col-span-6 md:col-span-6'} bg-white rounded-xl border border-slate-200 shadow-sm p-4 h-[630px] flex flex-col`}>
          <div className="flex items-center justify-between mb-3 shrink-0">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
              <Users className="w-4 h-4 text-emerald-600" /> Saldo Per Murid
            </h2>
            <span className="text-[10px] bg-slate-100 text-slate-600 font-bold px-2 py-0.5 rounded-full">{students.length} Siswa</span>
          </div>

          <div className="relative mb-3 shrink-0">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Cari murid / kelas..."
              value={studentSearch}
              onChange={(e) => setStudentSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 border border-slate-200 rounded-lg text-xs font-medium focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 bg-slate-50/50"
            />
          </div>

          {/* List panel */}
          <div className="flex-1 overflow-y-auto space-y-1.5 pr-1 custom-scrollbar">
            {filteredStudents.length === 0 ? (
              <div className="text-center py-10 text-xs text-slate-400">Murid tidak ditemukan</div>
            ) : (
              filteredStudents.map((student) => {
                const balance = studentBalances[student.id] || 0;
                const isCurrent = selectedStudentId === student.id;
                return (
                  <button
                    key={student.id}
                    id={`student-select-card-${student.id}`}
                    onClick={() => {
                      if (isUserLoggedIn) selectStudentFromList(student.id);
                    }}
                    className={`w-full text-left p-3 rounded-lg border transition-all text-xs flex items-center justify-between gap-2 ${
                      isUserLoggedIn ? 'cursor-pointer' : 'cursor-default group'
                    } ${
                      isCurrent && isUserLoggedIn
                        ? 'border-emerald-600 bg-emerald-50/40 shadow-xs' 
                        : 'border-slate-100 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <div>
                      <h4 className="font-bold text-slate-900 truncate max-w-[170px]">{student.name}</h4>
                      <p className="text-[10px] text-slate-500 mt-0.5">{student.nisn} • Kelas {student.grade}</p>
                    </div>
                    <div className="text-right">
                      <span className="font-semibold text-slate-800 tracking-tight block">{formatRupiah(balance)}</span>
                      {isUserLoggedIn && <span className="text-[10px] text-emerald-600 hover:underline">Klik Pilih</span>}
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* MIDDLE COLUMN: Transaction Form - Mode Tamu hide completely */}
        {isUserLoggedIn && (
          <div className="lg:col-span-4 bg-white rounded-xl border border-slate-200 shadow-sm p-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                <PlusCircle className="w-5 h-5 text-emerald-600" /> Catat Transaksi Baru
              </h2>
              <span className="text-[9px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full flex items-center gap-1" title="Semua ketikan formulir Anda disimpan otomatis sebagai draft">
                <span className="w-1 h-1 rounded-full bg-emerald-500 animate-ping"></span>
                Auto Save
              </span>
            </div>

            {/* Alert Status feedback */}
            {errorMsg && (
              <div className="p-3 bg-rose-50 border border-rose-100 text-rose-700 rounded-lg text-xs font-semibold mb-4 flex items-start gap-2 animate-shake">
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {successMsg && (
              <div className="p-3 bg-emerald-50 border border-emerald-100 text-emerald-700 rounded-lg text-xs font-semibold mb-4 flex items-start gap-2 animate-fade-in">
                <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0 text-emerald-600" />
                <span>{successMsg}</span>
              </div>
            )}

            {/* Form container */}
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Student selection summary */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Nama Murid <span className="text-rose-500">*</span></label>
                <select
                  value={selectedStudentId}
                  onChange={(e) => setSelectedStudentId(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 bg-slate-50/50 rounded-lg text-xs font-semibold text-slate-800 focus:outline-none focus:border-emerald-500"
                  id="select-student-dropdown"
                >
                  <option value="">-- Pilih Murid di sini / klik di daftar kiri --</option>
                  {students.map(s => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.nisn} - Kelas {s.grade})
                    </option>
                  ))}
                </select>

                {/* Student quick balance summary card */}
                {selectedStudent && (
                  <div className="mt-2.5 p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs">
                    <div className="flex justify-between items-center text-slate-500">
                      <span>Saldo Sekarang:</span>
                      <span className="font-extrabold text-slate-900 tracking-tight">{formatRupiah(selectedStudentBalance)}</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Transaction type styled custom Radio cards! */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Jenis Transaksi <span className="text-rose-500">*</span></label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    id="tabungan-type-setor"
                    onClick={() => setTransactionType('SETOR')}
                    className={`py-3.5 px-4 text-center rounded-lg border-2 font-bold text-xs flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
                      transactionType === 'SETOR'
                        ? 'border-emerald-600 bg-emerald-50/30 text-emerald-700'
                        : 'border-slate-100 bg-white text-slate-500 hover:bg-slate-50'
                    }`}
                  >
                    <ArrowUpRight className="w-5 h-5 text-emerald-500 pointer-events-none" />
                    <span>SETOR (Simpan)</span>
                  </button>

                  <button
                    type="button"
                    id="tabungan-type-tarik"
                    onClick={() => setTransactionType('TARIK')}
                    className={`py-3.5 px-4 text-center rounded-lg border-2 font-bold text-xs flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
                      transactionType === 'TARIK'
                        ? 'border-amber-600 bg-amber-50/30 text-amber-700'
                        : 'border-slate-100 bg-white text-slate-500 hover:bg-slate-50'
                    }`}
                  >
                    <ArrowDownLeft className="w-5 h-5 text-amber-500 pointer-events-none" />
                    <span>TARIK (Ambil)</span>
                  </button>
                </div>
              </div>

              {/* Amount input */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Jumlah Nominal (Rupiah) <span className="text-rose-500">*</span></label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">Rp</span>
                  <input
                    type="number"
                    min="0"
                    step="500"
                    required
                    placeholder="Contoh: 50000"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-lg text-xs font-semibold focus:outline-none focus:border-emerald-500 bg-slate-50/50 text-slate-800"
                    id="input-savings-amount"
                  />
                </div>
              </div>

              {/* Tanggal input */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Tanggal Transaksi <span className="text-rose-500">*</span></label>
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs font-semibold focus:outline-none focus:border-emerald-500 bg-slate-50 text-slate-800"
                  id="input-savings-date"
                />
              </div>

              {/* Keterangan */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Keterangan Tambahan</label>
                <input
                  type="text"
                  placeholder="Contoh: Tabungan mingguan, Beli buku"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs font-medium focus:outline-none focus:border-emerald-500 bg-slate-50/50 text-slate-800"
                  id="input-savings-description"
                />
              </div>

              {/* Submit button */}
              <button
                type="submit"
                className={`w-full py-2.5 text-center text-white text-xs font-bold rounded-lg transition-colors shadow-sm cursor-pointer ${
                  transactionType === 'SETOR' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-amber-600 hover:bg-amber-700'
                }`}
                id="btn-submit-tabungan-transaction"
              >
                Simpan Transaksi {transactionType === 'SETOR' ? 'Setoran' : 'Penarikan'}
              </button>
            </form>
          </div>
        )}

        {/* RIGHT COLUMN: Ledger history */}
        <div className={`${isUserLoggedIn ? 'lg:col-span-4' : 'lg:col-span-6 md:col-span-6'} bg-white rounded-xl border border-slate-200 shadow-sm p-4 h-[630px] flex flex-col`}>
          <div className="flex items-center gap-2 mb-3 shrink-0">
            <History className="w-5 h-5 text-indigo-500" />
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">Riwayat Terkini</h2>
          </div>

          <div className="relative mb-3 shrink-0">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Cari kelayakan / keterangan..."
              value={historySearch}
              onChange={(e) => setHistorySearch(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 border border-slate-200 rounded-lg text-xs font-medium focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 bg-slate-50/50"
            />
          </div>

          {/* Ledger logs scrolling list */}
          <div className="flex-1 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
            {filteredHistory.length === 0 ? (
              <div className="text-center py-10 text-xs text-slate-400">Belum ada riwayat transaksi yang cocok.</div>
            ) : (
              filteredHistory.map((tx) => (
                <div key={tx.id} className="p-3 rounded-lg border border-slate-100 bg-white shadow-xs text-xs space-y-1 animate-fade-in">
                  <div className="flex items-center justify-between">
                    <span className="font-extrabold text-slate-900 truncate max-w-[150px]">{tx.studentName}</span>
                    <span className={`inline-block px-1.5 py-0.5 rounded text-[9px] font-extrabold font-mono uppercase ${
                      tx.type === 'SETOR' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                    }`}>
                      {tx.type}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 truncate max-w-full">{tx.description}</p>
                  <div className="flex items-center justify-between mt-1 text-[10px] text-slate-400">
                    <span className="font-mono">{formatDate(tx.date)}</span>
                    <span className={`font-bold ${tx.type === 'SETOR' ? 'text-emerald-700' : 'text-amber-700'}`}>
                      {tx.type === 'SETOR' ? '+' : '-'} {formatRupiah(tx.amount)}
                    </span>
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
