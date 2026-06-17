import { useState } from 'react';
import { 
  Database, 
  Copy, 
  Check, 
  X, 
  Settings, 
  Terminal, 
  AlertCircle, 
  CheckCircle2, 
  FileCode,
  Info
} from 'lucide-react';
import { isSupabaseConfigured } from '../lib/supabase';

interface SupabaseGuideModalProps {
  onClose: () => void;
}

export default function SupabaseGuideModal({ onClose }: SupabaseGuideModalProps) {
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<'langkah' | 'sql'>('langkah');

  // SQL code to setup tables in Supabase
  const sqlScript = `-- 1. Data Guru
create table if not exists teacher (
  id text primary key,
  nuptk text unique not null,
  name text not null,
  subject text not null,
  status text not null
);

-- 2. Data Karyawan
create table if not exists employee (
  id text primary key,
  employee_id text unique not null,
  name text not null,
  position text not null,
  status text not null
);

-- 3. Data Murid
create table if not exists student (
  id text primary key,
  nisn text unique not null,
  name text not null,
  grade text not null,
  address text not null
);

-- 4. Transaksi Tabungan Murid
create table if not exists savings_transaction (
  id text primary key,
  student_id text not null references student(id) on delete cascade,
  student_name text not null,
  date date not null,
  type text not null check (type in ('SETOR', 'TARIK')),
  amount numeric not null check (amount > 0),
  description text
);

-- 5. Pencatatan Kas Keuangan Sekolah
create table if not exists financial_transaction (
  id text primary key,
  date date not null,
  type text not null check (type in ('PEMASUKAN', 'PENGELUARAN')),
  amount numeric not null check (amount > 0),
  description text not null
);

-- Aktifkan Row Level Security (RLS) jika dibutuhkan, atau matikan RLS bawaan di Supabase Console untuk kemudahan demo.
alter table teacher enable row level security;
alter table employee enable row level security;
alter table student enable row level security;
alter table savings_transaction enable row level security;
alter table financial_transaction enable row level security;

-- Buat Policy sederhana jika RLS dinyalakan (Akses penuh untuk siapa saja dengan anon key)
create policy "Allow all master guru" on teacher for all using (true) with check (true);
create policy "Allow all master karyawan" on employee for all using (true) with check (true);
create policy "Allow all master murid" on student for all using (true) with check (true);
create policy "Allow all savings table" on savings_transaction for all using (true) with check (true);
create policy "Allow all financial" on financial_transaction for all using (true) with check (true);
`;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(sqlScript);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-xl border border-slate-200 max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in duration-200" id="supabase-guide-modal-container">
        
        {/* Modal Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Database className="w-5 h-5 text-emerald-400" />
            <div>
              <h3 className="font-bold text-base">Panduan Integrasi Supabase</h3>
              <p className="text-xs text-slate-400">Hubungkan database cloud dengan aplikasi</p>
            </div>
          </div>
          <button 
            type="button"
            onClick={onClose}
            className="p-1 hover:bg-slate-800 rounded-md text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Connection Banner Status */}
        <div className={`px-6 py-3.5 border-b flex items-center gap-3 ${
          isSupabaseConfigured 
            ? 'bg-emerald-50 border-emerald-100 text-emerald-800' 
            : 'bg-amber-50 border-amber-100 text-amber-800'
        }`}>
          {isSupabaseConfigured ? (
            <>
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              <div className="text-xs">
                <span className="font-bold">Supabase Terkoneksi Lancar!</span> Data sekarang disinkronisasikan langsung ke server Supabase Anda secara real-time.
              </div>
            </>
          ) : (
            <>
              <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" />
              <div className="text-xs">
                <span className="font-bold">Mode Lokal / Simulasi Aktif.</span> Saat ini data disimpan di memori browser lokal (LocalStorage). Ikuti panduan di bawah untuk menyambungkan ke Supabase cloud.
              </div>
            </>
          )}
        </div>

        {/* Tabs selector */}
        <div className="flex border-b border-slate-200 bg-slate-50">
          <button
            type="button"
            onClick={() => setActiveTab('langkah')}
            className={`flex-1 py-3 text-xs font-semibold border-b-2 text-center transition-all ${
              activeTab === 'langkah'
                ? 'border-emerald-600 text-emerald-700 bg-white'
                : 'border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-100/60'
            }`}
          >
            <Settings className="w-4 h-4 inline-block mr-1.5 -mt-0.5" />
            Langkah Konfigurasi
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('sql')}
            className={`flex-1 py-3 text-xs font-semibold border-b-2 text-center transition-all ${
              activeTab === 'sql'
                ? 'border-emerald-600 text-emerald-700 bg-white'
                : 'border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-100/60'
            }`}
          >
            <Terminal className="w-4 h-4 inline-block mr-1.5 -mt-0.5" />
            Skrip SQL Supabase
          </button>
        </div>

        {/* Modal Scrollable Content */}
        <div className="p-6 overflow-y-auto flex-1 space-y-4 text-xs text-slate-600 leading-relaxed">
          {activeTab === 'langkah' ? (
            <div className="space-y-4">
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex gap-3">
                <Info className="w-5 h-5 text-slate-500 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-slate-800 mb-1">Cara Menyambungkan Ke Aplikasi</h4>
                  <p className="text-slate-500 text-[11px]">
                    Anda hanya perlu mendaftarkan <strong>URL Proyek</strong> dan <strong>Anon Key / Public Key</strong> Supabase Anda ke dalam Variable Lingkungan (Environment Variables) di AI Studio.
                  </p>
                </div>
              </div>

              <div className="space-y-3.5">
                <div className="flex gap-3">
                  <div className="w-6 h-6 rounded-full bg-slate-900 text-white flex items-center justify-center font-bold font-mono text-[11px] shrink-0">1</div>
                  <div>
                    <h5 className="font-bold text-slate-800">Buka Proyek Supabase Anda</h5>
                    <p className="text-slate-500 mt-0.5">Masuk ke dashboard Supabase Anda di <a href="https://supabase.com" target="_blank" rel="noopener noreferrer" className="text-emerald-600 hover:underline font-semibold">supabase.com</a>. Buat proyek baru jika belum ada.</p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <div className="w-6 h-6 rounded-full bg-slate-900 text-white flex items-center justify-center font-bold font-mono text-[11px] shrink-0">2</div>
                  <div>
                    <h5 className="font-bold text-slate-800">Masukkan Skrip SQL Pembuat Tabel</h5>
                    <p className="text-slate-500 mt-0.5">Buka menu <strong>SQL Editor</strong> di dashboard Supabase milik Anda, klik <strong>New Query</strong>, salin skrip SQL di tab sebelah kanan (Skrip SQL Supabase), tempelkan di editor, lalu klik <strong>Run</strong>.</p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <div className="w-6 h-6 rounded-full bg-slate-900 text-white flex items-center justify-center font-bold font-mono text-[11px] shrink-0">3</div>
                  <div>
                    <h5 className="font-bold text-slate-800">Salin API Credentials</h5>
                    <p className="text-slate-500 mt-0.5">Pergi ke menu <strong>Project Settings → API</strong>. Ambil nilai baris <strong>Project URL</strong> dan <strong>anon (public) API Key</strong> Anda.</p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <div className="w-6 h-6 rounded-full bg-slate-900 text-white flex items-center justify-center font-bold font-mono text-[11px] shrink-0">4</div>
                  <div>
                    <h5 className="font-bold text-slate-800">Simpan Secrets di AI Studio Build</h5>
                    <p className="text-slate-500 mt-0.5">Buka menu <strong>Settings</strong> di pojok kanan atas aplikasi AI Studio ini, temukan opsi konfigurasi <strong>Secrets / Environment Variables</strong>, lalu tambahkan:</p>
                    <div className="mt-2 text-[11px] space-y-1.5 font-mono bg-slate-100 p-2.5 rounded-lg border border-slate-200">
                      <div><span className="text-emerald-700 font-bold">VITE_SUPABASE_URL</span> = <span className="text-slate-500">&lt;URL Proyek Supabase Anda&gt;</span></div>
                      <div><span className="text-emerald-700 font-bold">VITE_SUPABASE_ANON_KEY</span> = <span className="text-slate-500">&lt;Anon API Key Anda&gt;</span></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex justify-between items-center bg-slate-100 border border-slate-200 px-3.5 py-2 rounded-lg">
                <span className="text-slate-700 font-bold flex items-center gap-1.5 font-mono">
                  <FileCode className="w-4 h-4 text-emerald-600" />
                  sekolah_schema.sql
                </span>
                <button
                  type="button"
                  onClick={copyToClipboard}
                  className="flex items-center gap-1 text-xs px-2.5 py-1 bg-emerald-600 active:bg-emerald-700 text-white font-medium rounded-md hover:bg-emerald-500 transition-colors"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      Tersalin!
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      Salin SQL
                    </>
                  )}
                </button>
              </div>

              <div className="overflow-x-auto border border-slate-200 rounded-lg">
                <pre className="bg-slate-950 p-4 text-slate-200 font-mono text-[10px] whitespace-pre overflow-y-auto max-h-[300px]">
                  {sqlScript}
                </pre>
              </div>
              <p className="text-[11px] text-slate-400 italic">
                *Catatan: Pastikan Anda menjalankan skrip di atas agar struktur tabel di Supabase sinkron dengan field aplikasi.
              </p>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex justify-end gap-3 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 text-white rounded-lg hover:bg-slate-700 text-xs font-semibold transition-all shadow-xs"
          >
            Tutup Dialog
          </button>
        </div>

      </div>
    </div>
  );
}
