import { useState, useEffect, FormEvent } from 'react';
import { User, Shield, Lock, AlertTriangle, CheckCircle, Save, Key, Briefcase } from 'lucide-react';
import { Employee } from '../types';
import { supabase } from '../lib/supabase';

interface ProfileViewProps {
  user: { email: string; employeeId: string } | null;
  employees: Employee[];
  isUserLoggedIn: boolean;
  onUpdateEmployee: (updated: Employee) => void;
  onAddEmployee: (employee: Omit<Employee, 'id'>) => void;
  isCloudMode: boolean;
  onOpenLogin: () => void;
}

export default function ProfileView({
  user,
  employees,
  isUserLoggedIn,
  onUpdateEmployee,
  onAddEmployee,
  isCloudMode,
  onOpenLogin
}: ProfileViewProps) {
  // Profil States
  const [fullName, setFullName] = useState('');
  const [position, setPosition] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  // Status feedback states
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [autoSaveStatus, setAutoSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');

  // Find corresponding employee record
  const currentEmployee = user 
    ? employees.find(e => e.employeeId?.toUpperCase() === user.employeeId.toUpperCase())
    : null;

  // Initialize form with existing values on-load (only depend on user load, not keystrokes)
  useEffect(() => {
    if (user) {
      if (currentEmployee) {
        setFullName(currentEmployee.name || '');
        setPosition(currentEmployee.position || '');
      } else {
        // Fallback or seed data match
        if (user.employeeId.toUpperCase() === 'K-001') {
          setFullName('Ahmad Fauzi');
          setPosition('Kepala Tata Usaha');
        } else {
          setFullName('');
          setPosition('');
        }
      }
      setErrorMessage(null);
      setSuccessMessage(null);
    }
  }, [user]);

  // AUTO-SAVE EFFECT for Info Utama Pegawai (Nama & Jabatan) as they type!
  useEffect(() => {
    if (!isUserLoggedIn || !user || !fullName.trim() || !position.trim()) return;

    // Check if there is actual difference
    const isNameDifferent = currentEmployee ? fullName.trim() !== (currentEmployee.name || '') : fullName.trim() !== '';
    const isPositionDifferent = currentEmployee ? position.trim() !== (currentEmployee.position || '') : position.trim() !== '';

    if (!isNameDifferent && !isPositionDifferent) {
      return;
    }

    setAutoSaveStatus('saving');

    const debounceTimer = setTimeout(() => {
      try {
        if (currentEmployee) {
          onUpdateEmployee({
            ...currentEmployee,
            name: fullName.trim(),
            position: position.trim()
          });
        } else {
          onAddEmployee({
            employeeId: user.employeeId.toUpperCase(),
            name: fullName.trim(),
            position: position.trim(),
            status: 'Tetap'
          });
        }
        setAutoSaveStatus('saved');
        const resetStatus = setTimeout(() => setAutoSaveStatus('idle'), 3000);
        return () => clearTimeout(resetStatus);
      } catch (err: any) {
        console.error('Error auto-saving profile:', err);
        setAutoSaveStatus('idle');
      }
    }, 800); // 800ms debounce

    return () => clearTimeout(debounceTimer);
  }, [fullName, position, currentEmployee, user, isUserLoggedIn]);

  if (!isUserLoggedIn || !user) {
    return (
      <div className="max-w-2xl mx-auto py-12 animate-fade-in">
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-8 shadow-sm text-center space-y-6">
          <div className="w-16 h-16 bg-amber-50 dark:bg-amber-950/20 rounded-2xl flex items-center justify-center mx-auto text-amber-500 border border-amber-100 dark:border-amber-900/40">
            <Lock className="w-8 h-8" />
          </div>
          <div className="space-y-2">
            <h3 className="text-xl font-bold text-slate-800 dark:text-white">🔐 Mode Tamu (Akses Terbatas)</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
              Anda belum masuk ke dalam sistem. Silakan login terlebih dahulu untuk mengakses menu profil dan melakukan perubahan data pengguna.
            </p>
          </div>
          <button
            onClick={onOpenLogin}
            className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition-all shadow-md shadow-emerald-900/10 inline-flex items-center gap-2 cursor-pointer"
          >
            <User className="w-4 h-4" /> Masuk Sekarang (Login)
          </button>
        </div>
      </div>
    );
  }

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    // Validation
    if (!fullName.trim()) {
      setErrorMessage('Nama Lengkap tidak boleh kosong.');
      return;
    }
    if (!position.trim()) {
      setErrorMessage('Jabatan / Posisi tidak boleh kosong.');
      return;
    }

    if (password) {
      if (password.length < 6) {
        setErrorMessage('Sandi Baru minimal harus terdiri dari 6 karakter.');
        return;
      }
      if (password !== confirmPassword) {
        setErrorMessage('Konfirmasi Sandi Baru tidak cocok.');
        return;
      }
    }

    setLoading(true);

    try {
      // 1. UPDATE EMPLOYEE DATA (Nama & Jabatan)
      if (currentEmployee) {
        onUpdateEmployee({
          ...currentEmployee,
          name: fullName.trim(),
          position: position.trim()
        });
      } else {
        // Create new employee mapping record on-the-fly if not present
        onAddEmployee({
          employeeId: user.employeeId.toUpperCase(),
          name: fullName.trim(),
          position: position.trim(),
          status: 'Tetap'
        });
      }

      // 2. UPDATE PASSWORD
      if (password) {
        if (isCloudMode && supabase) {
          // Real Supabase User Password Update
          const { error } = await supabase.auth.updateUser({ password });
          if (error) throw error;
        } else {
          // Local simulate password update
          const localUsersSaved = localStorage.getItem('sch_simulated_users');
          const localUsers = localUsersSaved ? JSON.parse(localUsersSaved) : [
            { email: 'keuanganpaud@gmail.com', password: 'password123', employeeId: 'K-001' },
            { email: 'k-002@sekolah.com', password: 'password123', employeeId: 'K-002' },
            { email: 'k-003@sekolah.com', password: 'password123', employeeId: 'K-003' },
            { email: 'k-004@sekolah.com', password: 'password123', employeeId: 'K-004' },
            { email: 'ks-001@sekolah.com', password: 'password123', employeeId: 'KS-001' },
            { email: 'ks-002@sekolah.com', password: 'password123', employeeId: 'KS-002' }
          ];

          const isExist = localUsers.some(
            (u: any) => u.employeeId?.toUpperCase() === user.employeeId.toUpperCase()
          );

          let updatedUsers;
          if (isExist) {
            updatedUsers = localUsers.map((u: any) => {
              if (u.employeeId?.toUpperCase() === user.employeeId.toUpperCase()) {
                return { ...u, password };
              }
              return u;
            });
          } else {
            updatedUsers = [...localUsers, {
              email: user.email,
              password,
              employeeId: user.employeeId.toUpperCase()
            }];
          }

          localStorage.setItem('sch_simulated_users', JSON.stringify(updatedUsers));
        }
        setPassword('');
        setConfirmPassword('');
      }

      // Success feedback
      setSuccessMessage('Profil Anda berhasil diperbarui!');
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || 'Gagal menyimpan perubahan profil.');
    } finally {
      setLoading(false);
    }
  };

  const isYayasanAdmin = user.employeeId.toUpperCase().startsWith('K') && !user.employeeId.toUpperCase().startsWith('KS');

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      {/* Title */}
      <div className="flex items-center gap-3">
        <div className="p-2.5 bg-slate-900 text-emerald-400 rounded-xl shadow-md shadow-slate-900/10">
          <User className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-lg font-extrabold text-slate-900 dark:text-white leading-none">Pengaturan Profil</h2>
          <p className="text-xs text-slate-500 mt-1">Ubah nama panggilan, jabatan, atau perbarui kata sandi Anda.</p>
        </div>
      </div>

      {/* Response Banners */}
      {errorMessage && (
        <div className="flex gap-3 p-4 bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/40 text-rose-800 dark:text-rose-200 rounded-xl text-xs font-semibold leading-normal">
          <AlertTriangle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
          <p>{errorMessage}</p>
        </div>
      )}

      {successMessage && (
        <div className="flex gap-3 p-4 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/40 text-emerald-800 dark:text-emerald-200 rounded-xl text-xs font-semibold leading-normal animate-pulse">
          <CheckCircle className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
          <p>{successMessage}</p>
        </div>
      )}

      {/* Cards Body Form */}
      <form onSubmit={handleSaveProfile} className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden divide-y divide-slate-100 dark:divide-slate-800">
        
        {/* Profile Card Header */}
        <div className="p-6 bg-slate-50/70 dark:bg-slate-850/40 flex flex-col sm:flex-row items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-emerald-600 to-emerald-400 flex items-center justify-center text-white text-2xl font-black shadow-md shadow-emerald-600/10 shrink-0 uppercase">
            {fullName ? fullName.slice(0, 2) : user.employeeId.slice(0, 2)}
          </div>
          <div className="text-center sm:text-left space-y-1">
            <h4 className="text-base font-bold text-slate-800 dark:text-white flex items-center justify-center sm:justify-start gap-2">
              <span>{fullName || 'Pengguna Baru'}</span>
              <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full leading-none shrink-0 ${
                isYayasanAdmin ? 'bg-amber-100 text-amber-800 border border-amber-200/60 dark:bg-amber-950/30' : 'bg-sky-100 text-sky-800 border border-sky-200/60 dark:bg-sky-950/30'
              }`}>
                {isYayasanAdmin ? '🏆 Yayasan' : '🏫 Sekolah'}
              </span>
            </h4>
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-3 gap-y-1 text-slate-500 text-xs">
              <span className="font-mono text-[11px] font-bold">ID: {user.employeeId}</span>
              <span>•</span>
              <span>{position || 'Belum Mengisi Posisi'}</span>
              <span>•</span>
              <span className="text-slate-400 dark:text-slate-500 truncate max-w-[200px]" title={user.email}>{user.email}</span>
            </div>
          </div>
        </div>

        {/* Form Fields: Informasi Utama */}
        <div className="p-6 space-y-5">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h5 className="text-xs font-black text-slate-800 dark:text-slate-200 uppercase tracking-widest flex items-center gap-2">
              <Shield className="w-4 h-4 text-emerald-500" /> Informasi Utama Pegawai
            </h5>
            
            {/* Auto Save Badge */}
            <div className="flex items-center gap-1.5 text-[10px] font-bold px-2 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
              {autoSaveStatus === 'idle' && (
                <>
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 ring-4 ring-emerald-500/20"></span>
                  <span>Auto Save Aktif</span>
                </>
              )}
              {autoSaveStatus === 'saving' && (
                <>
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping"></span>
                  <span className="text-amber-600 dark:text-amber-400">Menyimpan otomatis...</span>
                </>
              )}
              {autoSaveStatus === 'saved' && (
                <>
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                  <span className="text-emerald-600 dark:text-emerald-400">✓ Perubahan Tersimpan</span>
                </>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="space-y-1">
              <label className="block text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider">
                Nama Lengkap Anda:
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                  <User className="w-4 h-4" />
                </span>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Contoh: Ahmad Fauzi, S.Pd"
                  className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-850 hover:bg-slate-100/50 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-semibold text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider">
                Jabatan / Posisi Kerja:
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                  <Briefcase className="w-4 h-4" />
                </span>
                <input
                  type="text"
                  required
                  value={position}
                  onChange={(e) => setPosition(e.target.value)}
                  placeholder="Contoh: Bendahara, Operator Dapodik"
                  className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-850 hover:bg-slate-100/50 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-semibold text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Form Fields: Keamanan & Sandi */}
        <div className="p-6 space-y-5">
          <div className="flex items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-2">
            <h5 className="text-xs font-black text-slate-800 dark:text-slate-200 uppercase tracking-widest flex items-center gap-2">
              <Key className="w-4 h-4 text-emerald-500" /> Perbarui Kata Sandi
            </h5>
            <span className="text-[10px] text-slate-400 italic">Kosongkan jika tidak ingin mengubah</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="space-y-1">
              <label className="block text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider">
                Kata Sandi Baru:
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                  <Lock className="w-4 h-4" />
                </span>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimal 6 karakter"
                  className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-850 hover:bg-slate-100/50 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-semibold text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider">
                Konfirmasi Kata Sandi Baru:
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                  <Lock className="w-4 h-4" />
                </span>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Ulangi sandi baru"
                  className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-850 hover:bg-slate-100/50 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-semibold text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Guard warning and submit button footer */}
        <div className="p-6 bg-slate-50 dark:bg-slate-850/40 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-[10px] text-slate-400 max-w-sm sm:text-left leading-normal text-center">
            Perubahan profil akan terintegrasi ke seluruh modul administrasi sekolah, termasuk daftar Master Data Karyawan, laporan bendahara, serta riwayat transaksi.
          </p>
          <button
            type="submit"
            disabled={loading}
            className="w-full sm:w-auto px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white font-bold text-xs rounded-xl shadow-md shadow-emerald-950/15 flex items-center justify-center gap-2 transition-all cursor-pointer hover:scale-[1.01] active:scale-[0.99]"
          >
            <Save className="w-4 h-4" />
            {loading ? 'Menyimpan...' : 'Simpan Perubahan'}
          </button>
        </div>

      </form>
    </div>
  );
}
