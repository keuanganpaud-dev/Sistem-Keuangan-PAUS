import { useState, useEffect, FormEvent } from 'react';
import { Lock, X, LogIn, AlertCircle, CheckCircle2 } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface AuthModalProps {
  onClose: () => void;
  onLoginSuccess: (user: { email: string; employeeId: string }) => void;
  isCloudMode: boolean;
}

export default function AuthModal({ onClose, onLoginSuccess, isCloudMode }: AuthModalProps) {
  const [employeeId, setEmployeeId] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Clear messages and values on open
  useEffect(() => {
    setErrorMessage(null);
    setSuccessMessage(null);
    setEmployeeId('');
    setPassword('');
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    // Basic Validation
    if (!employeeId.trim() || !password) {
      setErrorMessage('Harap isi semua kolom.');
      return;
    }

    const idUpper = employeeId.trim().toUpperCase();
    if (!idUpper.startsWith('K') && !idUpper.startsWith('KS')) {
      setErrorMessage('ID Karyawan harus diawali dengan "K" (Yayasan) atau "KS" (Sekolah). Contoh: K-005, KS-001.');
      return;
    }

    if (password.length < 6) {
      setErrorMessage('Password minimal harus berisi 6 karakter.');
      return;
    }

    setLoading(true);

    try {
      const virtualEmail = idUpper === 'K-001' ? 'keuanganpaud@gmail.com' : `${idUpper.toLowerCase()}@sekolah.com`;

      if (isCloudMode && supabase) {
        // --- REAL SUPABASE AUTHENTICATION ---
        const { data, error } = await supabase.auth.signInWithPassword({
          email: virtualEmail,
          password,
        });

        if (error) throw error;
        if (data.user) {
          setSuccessMessage('Berhasil masuk menggunakan akun Supabase!');
          
          // Save mapping in localStorage
          localStorage.setItem(`sch_emp_id_${virtualEmail.toLowerCase()}`, idUpper);

          setTimeout(() => {
            onLoginSuccess({ 
              email: data.user!.email || virtualEmail,
              employeeId: idUpper
            });
            onClose();
          }, 1000);
        }
      } else {
        // --- SIMULATED LOCAL OFFLINE AUTHENTICATION ---
        // Get local users bank
        const localUsersSaved = localStorage.getItem('sch_simulated_users');
        const localUsers = localUsersSaved ? JSON.parse(localUsersSaved) : [
          { email: 'keuanganpaud@gmail.com', password: 'password123', employeeId: 'K-001' },
          { email: 'k-002@sekolah.com', password: 'password123', employeeId: 'K-002' },
          { email: 'k-003@sekolah.com', password: 'password123', employeeId: 'K-003' },
          { email: 'k-004@sekolah.com', password: 'password123', employeeId: 'K-004' },
          { email: 'ks-001@sekolah.com', password: 'password123', employeeId: 'KS-001' },
          { email: 'ks-002@sekolah.com', password: 'password123', employeeId: 'KS-002' }
        ];

        // Check credentials
        let foundUser = localUsers.find(
          (u: any) => 
            (u.employeeId && u.employeeId.toUpperCase() === idUpper && u.password === password) ||
            (u.email && u.email.toLowerCase() === idUpper.toLowerCase() && u.password === password)
        );

        // Fallback: If ID is not in user simulator, but the password entered is 'password123', we auto-register it on-the-fly so they can log in instantly
        if (!foundUser && password === 'password123') {
          const newUser = { email: virtualEmail, password: 'password123', employeeId: idUpper };
          const updatedUsers = [...localUsers, newUser];
          localStorage.setItem('sch_simulated_users', JSON.stringify(updatedUsers));
          foundUser = newUser;
        }

        if (!foundUser) {
          throw new Error('ID Karyawan atau password salah.');
        }

        setSuccessMessage('Berhasil masuk! (Mode Simulasi Lokal)');
        setTimeout(() => {
          onLoginSuccess({ 
            email: foundUser!.email || virtualEmail, 
            employeeId: foundUser!.employeeId || idUpper 
          });
          onClose();
        }, 1000);
      }
    } catch (err: any) {
      console.error('Authentication Error:', err);
      // Clean readable messages in Indonesian
      let msg = err.message || 'Terjadi kesalahan sistem';
      if (msg.includes('Invalid login credentials') || msg.includes('Email or password is invalid')) {
        msg = 'ID Karyawan atau password salah.';
      }
      setErrorMessage(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md">
      {/* Close target backdrop */}
      <div className="absolute inset-0" onClick={onClose}></div>

      {/* Modal Card Content */}
      <div className="relative bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden z-10 animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header decoration bar */}
        <div className={`h-1.5 w-full ${isCloudMode ? 'bg-indigo-600' : 'bg-emerald-600'}`}></div>

        {/* Modal Header */}
        <div className="px-6 pt-5 pb-3 flex items-center justify-between border-b border-slate-100 dark:border-slate-800">
          <div>
            <h3 className="font-bold text-slate-900 dark:text-white text-base">Autentikasi Akun</h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              {isCloudMode ? '🛡️ Cloud Mode (Supabase Auth terhubung)' : '💾 Local Mode (Simulasi Keamanan Lokal)'}
            </p>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-700 transition"
            id="auth-modal-close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          
          {/* Action Header */}
          <div className="flex items-center gap-2 pb-1 text-slate-800 dark:text-slate-200">
            <LogIn className="w-5 h-5 text-emerald-500 shrink-0" />
            <span className="text-xs font-bold uppercase tracking-wider">Silakan Masuk ke Akun Anda</span>
          </div>

          {/* Alert Handling message */}
          {errorMessage && (
            <div className="flex gap-2 p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-lg text-xs font-semibold animate-shake">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <div>{errorMessage}</div>
            </div>
          )}

          {successMessage && (
            <div className="flex gap-2 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg text-xs font-semibold">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <div>{successMessage}</div>
            </div>
          )}

          {/* Form Fields container */}
          <div className="space-y-3.5">
            <div>
              <label className="block text-[10px] text-slate-500 dark:text-slate-400 font-bold mb-1 uppercase tracking-wider">
                ID Karyawan:
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 font-mono text-xs font-extrabold text-slate-400 uppercase">
                  ID
                </span>
                <input
                  type="text"
                  required
                  value={employeeId}
                  onChange={(e) => setEmployeeId(e.target.value)}
                  placeholder="Contoh: K-001 atau KS-001"
                  className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-850 hover:bg-slate-100/50 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-semibold text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all placeholder:text-slate-400"
                />
              </div>
              <span className="text-[9px] text-slate-400 dark:text-slate-500 mt-1 block leading-normal">
                💡 Gunakan awalan <strong>K</strong> (Yayasan) atau <strong>KS</strong> (Staf). Kata sandi Anda telah disiapkan oleh <strong>Admin / Pemilik ID dengan huruf depan K (Yayasan)</strong> ketika mendaftarkan data Anda di Master Data.
              </span>
            </div>

            <div>
              <label className="block text-[10px] text-slate-500 dark:text-slate-400 font-bold mb-1 uppercase tracking-wider">
                Kata Sandi:
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                  <Lock className="w-4 h-4" />
                </span>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-850 hover:bg-slate-100/50 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-semibold text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all placeholder:text-slate-400"
                />
              </div>
            </div>
          </div>

          {/* Submit Action */}
          <button
            type="submit"
            disabled={loading}
            className={`w-full py-2.5 rounded-xl text-white text-xs font-extrabold flex items-center justify-center gap-2 transition shadow-lg ${
              loading 
                ? 'bg-slate-400 cursor-not-allowed shadow-none' 
                : isCloudMode 
                  ? 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-500/10' 
                  : 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-500/10'
            }`}
          >
            {loading ? (
              <span className="block border-2 border-white/30 border-t-white h-4 w-4 rounded-full animate-spin"></span>
            ) : (
              <>
                <LogIn className="w-4 h-4" />
                Masuk ke Portal
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
