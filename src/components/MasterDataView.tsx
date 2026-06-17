import { useState, useEffect, FormEvent } from 'react';
import { 
  Plus, 
  Search, 
  Edit2, 
  Trash2, 
  X,
  UserCheck,
  UserX,
  GraduationCap,
  Briefcase,
  Users,
  AlertTriangle,
  Lock
} from 'lucide-react';
import { Teacher, Employee, Student } from '../types';

interface MasterDataViewProps {
  type: 'guru' | 'karyawan' | 'murid';
  teachers: Teacher[];
  employees: Employee[];
  students: Student[];
  onAddTeacher: (teacher: Omit<Teacher, 'id'>) => void;
  onUpdateTeacher: (teacher: Teacher) => void;
  onDeleteTeacher: (id: string) => void;
  onAddEmployee: (employee: Omit<Employee, 'id'>) => void;
  onUpdateEmployee: (employee: Employee) => void;
  onDeleteEmployee: (id: string) => void;
  onAddStudent: (student: Omit<Student, 'id'>) => void;
  onUpdateStudent: (student: Student) => void;
  onDeleteStudent: (id: string) => void;
  user: { email: string; employeeId: string } | null;
  isUserLoggedIn: boolean;
  isYayasanAdmin: boolean;
  isSchoolStaff: boolean;
}

export default function MasterDataView({
  type,
  teachers,
  employees,
  students,
  onAddTeacher,
  onUpdateTeacher,
  onDeleteTeacher,
  onAddEmployee,
  onUpdateEmployee,
  onDeleteEmployee,
  onAddStudent,
  onUpdateStudent,
  onDeleteStudent,
  user,
  isUserLoggedIn,
  isYayasanAdmin,
  isSchoolStaff
}: MasterDataViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  // Form states with Auto-Save draft support (loaded on-mount)
  const [formGuru, setFormGuru] = useState(() => {
    try {
      const saved = localStorage.getItem('draft_master_guru');
      return saved ? JSON.parse(saved) : { nuptk: '', name: '', subject: '', status: 'PNS' as any };
    } catch {
      return { nuptk: '', name: '', subject: '', status: 'PNS' as any };
    }
  });

  const [formKaryawan, setFormKaryawan] = useState(() => {
    try {
      const saved = localStorage.getItem('draft_master_karyawan');
      return saved ? JSON.parse(saved) : { employeeId: '', name: '', position: '', status: 'Tetap' as any, password: 'password123' };
    } catch {
      return { employeeId: '', name: '', position: '', status: 'Tetap' as any, password: 'password123' };
    }
  });

  const [formMurid, setFormMurid] = useState(() => {
    try {
      const saved = localStorage.getItem('draft_master_murid');
      return saved ? JSON.parse(saved) : { nisn: '', name: '', grade: '', address: '' };
    } catch {
      return { nisn: '', name: '', grade: '', address: '' };
    }
  });

  // Automatically save form values as draft to localStorage when they change (only if we're adding a new entry, not editing)
  useEffect(() => {
    if (!editingItem) {
      localStorage.setItem('draft_master_guru', JSON.stringify(formGuru));
    }
  }, [formGuru, editingItem]);

  useEffect(() => {
    if (!editingItem) {
      localStorage.setItem('draft_master_karyawan', JSON.stringify(formKaryawan));
    }
  }, [formKaryawan, editingItem]);

  useEffect(() => {
    if (!editingItem) {
      localStorage.setItem('draft_master_murid', JSON.stringify(formMurid));
    }
  }, [formMurid, editingItem]);

  const [formError, setFormError] = useState('');

  const openAddModal = () => {
    setFormError('');
    setEditingItem(null);
    if (type === 'guru') {
      setFormGuru({ nuptk: '', name: '', subject: '', status: 'PNS' });
    } else if (type === 'karyawan') {
      setFormKaryawan({ employeeId: '', name: '', position: '', status: 'Tetap', password: 'password123' });
    } else if (type === 'murid') {
      setFormMurid({ nisn: '', name: '', grade: '', address: '' });
    }
    setIsModalOpen(true);
  };

  const openEditModal = (item: any) => {
    setFormError('');
    setEditingItem(item);
    if (type === 'guru') {
      setFormGuru({ nuptk: item.nuptk, name: item.name, subject: item.subject, status: item.status });
    } else if (type === 'karyawan') {
      let currentPassword = '';
      try {
        const localUsersSaved = localStorage.getItem('sch_simulated_users');
        if (localUsersSaved) {
          const localUsers = JSON.parse(localUsersSaved);
          const found = localUsers.find((u: any) => u.employeeId?.toUpperCase() === item.employeeId?.toUpperCase());
          if (found) {
            currentPassword = found.password;
          }
        }
      } catch (err) {
        console.error(err);
      }
      if (!currentPassword) {
        currentPassword = 'password123';
      }
      setFormKaryawan({ 
        employeeId: item.employeeId, 
        name: item.name, 
        position: item.position, 
        status: item.status,
        password: currentPassword
      });
    } else if (type === 'murid') {
      setFormMurid({ nisn: item.nisn, name: item.name, grade: item.grade, address: item.address });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (type === 'guru') {
      if (!formGuru.nuptk.trim() || !formGuru.name.trim() || !formGuru.subject.trim()) {
        setFormError('Harap isi semua kolom wajib!');
        return;
      }
      if (editingItem) {
        onUpdateTeacher({ id: editingItem.id, ...formGuru });
      } else {
        if (teachers.some(t => t.nuptk === formGuru.nuptk)) {
          setFormError('NUPTK/ID sudah terdaftar!');
          return;
        }
        onAddTeacher(formGuru);
      }
    } else if (type === 'karyawan') {
      if (!formKaryawan.employeeId.trim() || !formKaryawan.name.trim() || !formKaryawan.position.trim()) {
        setFormError('Harap isi semua kolom wajib!');
        return;
      }

      const { password: pw, ...empData } = formKaryawan;

      if (editingItem) {
        onUpdateEmployee({ id: editingItem.id, ...empData });
      } else {
        if (employees.some(e => e.employeeId === formKaryawan.employeeId)) {
          setFormError('ID Karyawan sudah terdaftar!');
          return;
        }
        onAddEmployee(empData);
      }

      // Update / Sync Kata Sandi in simulated users list
      try {
        const localUsersSaved = localStorage.getItem('sch_simulated_users');
        const defaultUsers = [
          { email: 'keuanganpaud@gmail.com', password: 'password123', employeeId: 'K-001' },
          { email: 'k-002@sekolah.com', password: 'password123', employeeId: 'K-002' },
          { email: 'k-003@sekolah.com', password: 'password123', employeeId: 'K-003' },
          { email: 'k-004@sekolah.com', password: 'password123', employeeId: 'K-004' },
          { email: 'ks-001@sekolah.com', password: 'password123', employeeId: 'KS-001' },
          { email: 'ks-002@sekolah.com', password: 'password123', employeeId: 'KS-002' }
        ];
        const localUsers = localUsersSaved ? JSON.parse(localUsersSaved) : defaultUsers;
        const idUpper = formKaryawan.employeeId.trim().toUpperCase();
        const existingUserIdx = localUsers.findIndex((u: any) => u.employeeId?.toUpperCase() === idUpper);
        if (existingUserIdx > -1) {
          localUsers[existingUserIdx] = {
            ...localUsers[existingUserIdx],
            password: pw || 'password123'
          };
        } else {
          localUsers.push({
            email: `${idUpper.toLowerCase()}@sekolah.com`,
            password: pw || 'password123',
            employeeId: idUpper
          });
        }
        localStorage.setItem('sch_simulated_users', JSON.stringify(localUsers));
      } catch (err) {
        console.error('Gagal sinkron sandi:', err);
      }
    } else if (type === 'murid') {
      if (!formMurid.nisn.trim() || !formMurid.name.trim() || !formMurid.grade.trim() || !formMurid.address.trim()) {
        setFormError('Harap isi semua kolom wajib!');
        return;
      }
      if (editingItem) {
        onUpdateStudent({ id: editingItem.id, ...formMurid });
      } else {
        if (students.some(s => s.nisn === formMurid.nisn)) {
          setFormError('NISN/ID sudah terdaftar!');
          return;
        }
        onAddStudent(formMurid);
      }
    }

    setIsModalOpen(false);

    // Clear saved drafts on successful submission
    if (type === 'guru' && !editingItem) {
      localStorage.removeItem('draft_master_guru');
      setFormGuru({ nuptk: '', name: '', subject: '', status: 'PNS' });
    } else if (type === 'karyawan' && !editingItem) {
      localStorage.removeItem('draft_master_karyawan');
      setFormKaryawan({ employeeId: '', name: '', position: '', status: 'Tetap', password: 'password123' });
    } else if (type === 'murid' && !editingItem) {
      localStorage.removeItem('draft_master_murid');
      setFormMurid({ nisn: '', name: '', grade: '', address: '' });
    }
  };

  const handleDelete = (id: string) => {
    if (type === 'guru') {
      onDeleteTeacher(id);
    } else if (type === 'karyawan') {
      onDeleteEmployee(id);
    } else if (type === 'murid') {
      onDeleteStudent(id);
    }
    setDeleteConfirmId(null);
  };

  // Filter criteria based on search query
  const filteredGuru = teachers.filter(
    t => t.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
         t.nuptk.toLowerCase().includes(searchQuery.toLowerCase()) ||
         t.subject.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredKaryawan = employees.filter(
    e => e.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
         e.employeeId.toLowerCase().includes(searchQuery.toLowerCase()) ||
         e.position.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredMurid = students.filter(
    s => s.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
         s.nisn.toLowerCase().includes(searchQuery.toLowerCase()) ||
         s.grade.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const canAdd = type === 'murid' ? isUserLoggedIn : isYayasanAdmin;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Role-based Authorization Banner Notice */}
      {!isUserLoggedIn && (
        <div className="flex gap-3 p-4 bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/60 text-amber-900 dark:text-amber-200 rounded-xl text-xs font-semibold shadow-sm leading-normal">
          <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h4 className="font-bold">🔐 Mode Tamu (Akses Terbatas: Hanya Lihat)</h4>
            <p className="text-slate-600 dark:text-slate-400 font-medium text-[11px]">Anda belum masuk (login). Silakan masuk terlebih dahulu untuk dapat menambahkan, mengubah, atau menghapus data.</p>
          </div>
        </div>
      )}

      {isUserLoggedIn && (type === 'guru' || type === 'karyawan') && isSchoolStaff && (
        <div className="flex gap-3 p-4 bg-sky-50 dark:bg-sky-950/20 border border-sky-200 dark:border-sky-900/40 text-sky-900 dark:text-sky-200 rounded-xl text-xs font-semibold shadow-sm leading-normal">
          <AlertTriangle className="w-5 h-5 text-sky-500 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h4 className="font-bold">🏫 Akses Khusus Karyawan Sekolah ({user?.employeeId})</h4>
            <p className="text-slate-600 dark:text-slate-400 font-medium text-[11px]">Anda berwenang penuh untuk <strong>mengelola data siswa</strong>, namun Anda <strong>tidak memiliki izin</strong> dari Yayasan untuk mengubah data Guru atau Karyawan Sekolah.</p>
          </div>
        </div>
      )}

      {/* Title block */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-emerald-100 rounded-lg text-emerald-700">
            {type === 'guru' && <GraduationCap className="w-6 h-6" />}
            {type === 'karyawan' && <Briefcase className="w-6 h-6" />}
            {type === 'murid' && <Users className="w-6 h-6" />}
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">
              {type === 'guru' && 'Master Data Guru'}
              {type === 'karyawan' && 'Master Data Karyawan'}
              {type === 'murid' && 'Master Data Murid'}
            </h1>
            <p className="text-xs text-slate-500">
              {type === 'guru' && 'Kelola daftar pengajar sekolah beserta status kepegawaian.'}
              {type === 'karyawan' && 'Kelola staf administrasi, operator, dan penunjang sekolah.'}
              {type === 'murid' && 'Daftar murid resmi yang terdaftar beserta informasi NISN dan kelas.'}
            </p>
          </div>
        </div>

        {canAdd ? (
          <button
            onClick={openAddModal}
            className="flex items-center justify-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded-lg transition-colors shadow-sm self-start sm:self-auto"
            id={`btn-add-master-${type}`}
          >
            <Plus className="w-4 h-4" /> Tambah {type === 'guru' ? 'Guru' : type === 'karyawan' ? 'Karyawan' : 'Murid'}
          </button>
        ) : (
          <button
            disabled
            className="flex items-center justify-center gap-2 px-4 py-2 bg-slate-200 text-slate-400 border border-slate-300 font-semibold text-xs rounded-lg cursor-not-allowed shadow-none self-start sm:self-auto"
            title={
              !isUserLoggedIn 
                ? "Harap login untuk menambah data" 
                : "Hanya Anggota Yayasan yang dapat menambahkan Guru / Karyawan"
            }
          >
            <span>🔒 Tambah {type === 'guru' ? 'Guru' : type === 'karyawan' ? 'Karyawan' : 'Murid'}</span>
          </button>
        )}
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm flex flex-col sm:flex-row items-center gap-3">
        <div className="relative w-full sm:flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder={`Cari berdasarkan Nama, ID, atau ${type === 'guru' ? 'Mata Pelajaran' : type === 'karyawan' ? 'Jabatan' : 'Kelas'}...`}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg text-xs font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all text-slate-700 bg-slate-50/50"
            id={`input-search-master-${type}`}
          />
        </div>
        {searchQuery && (
          <button 
            onClick={() => setSearchQuery('')}
            className="text-xs font-medium text-slate-400 hover:text-slate-600 cursor-pointer text-center px-2 py-1 bg-slate-100 rounded-md"
          >
            Reset
          </button>
        )}
      </div>

      {/* Tables showing the structures */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          {type === 'guru' && (
            <table className="w-full text-left border-collapse" id="table-guru">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 text-xs font-semibold uppercase tracking-wider">
                  <th className="px-6 py-4">NUPTK / ID</th>
                  <th className="px-6 py-4">Nama</th>
                  <th className="px-6 py-4">Mata Pelajaran</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700 text-xs font-medium">
                {filteredGuru.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-10 text-center text-slate-400">Tidak ada data guru yang memenuhi syarat pencarian.</td>
                  </tr>
                ) : (
                  filteredGuru.map((guru) => (
                    <tr key={guru.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4 font-mono font-bold text-slate-800">{guru.nuptk}</td>
                      <td className="px-6 py-4 font-semibold text-slate-900">{guru.name}</td>
                      <td className="px-6 py-4">{guru.subject}</td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-bold text-[10px] ${
                          guru.status === 'PNS' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                        }`}>
                          {guru.status === 'PNS' ? <UserCheck className="w-3 h-3" /> : <UserX className="w-3 h-3" />}
                          {guru.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right flex items-center justify-end gap-2.5">
                        {isYayasanAdmin ? (
                          <>
                            <button 
                              onClick={() => openEditModal(guru)}
                              className="p-1.5 hover:bg-slate-100 rounded text-slate-500 hover:text-emerald-600 transition-colors cursor-pointer"
                              title="Edit Guru"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button 
                              onClick={() => setDeleteConfirmId(guru.id)}
                              className="p-1.5 hover:bg-rose-50 rounded text-slate-500 hover:text-rose-600 transition-colors cursor-pointer"
                              title="Hapus Guru"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </>
                        ) : (
                          <span className="text-slate-400 font-semibold text-[10px] bg-slate-100 px-2 py-0.5 rounded flex items-center gap-1 leading-none select-none">
                            🔒 Terkunci
                          </span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}

          {type === 'karyawan' && (
            <table className="w-full text-left border-collapse" id="table-karyawan">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 text-xs font-semibold uppercase tracking-wider">
                  <th className="px-6 py-4">ID Karyawan</th>
                  <th className="px-6 py-4">Nama</th>
                  <th className="px-6 py-4">Jabatan</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700 text-xs font-medium">
                {filteredKaryawan.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-10 text-center text-slate-400">Tidak ada data karyawan yang memenuhi syarat pencarian.</td>
                  </tr>
                ) : (
                  filteredKaryawan.map((kar) => (
                    <tr key={kar.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4 font-mono font-bold text-slate-800">{kar.employeeId}</td>
                      <td className="px-6 py-4 font-semibold text-slate-900">{kar.name}</td>
                      <td className="px-6 py-4">{kar.position}</td>
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-sky-50 text-sky-700 font-mono">
                          {kar.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right flex items-center justify-end gap-2.5">
                        {isYayasanAdmin ? (
                          <>
                            <button 
                              onClick={() => openEditModal(kar)}
                              className="p-1.5 hover:bg-slate-100 rounded text-slate-500 hover:text-emerald-600 transition-colors cursor-pointer"
                              title="Edit Karyawan"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button 
                              onClick={() => setDeleteConfirmId(kar.id)}
                              className="p-1.5 hover:bg-rose-50 rounded text-slate-500 hover:text-rose-600 transition-colors cursor-pointer"
                              title="Hapus Karyawan"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </>
                        ) : (
                          <span className="text-slate-400 font-semibold text-[10px] bg-slate-100 px-2 py-0.5 rounded flex items-center gap-1 leading-none select-none">
                            🔒 Terkunci
                          </span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}

          {type === 'murid' && (
            <table className="w-full text-left border-collapse" id="table-murid">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 text-xs font-semibold uppercase tracking-wider">
                  <th className="px-6 py-4">NISN / ID</th>
                  <th className="px-6 py-4">Nama Murid</th>
                  <th className="px-6 py-4">Kelas</th>
                  <th className="px-6 py-3.5">Alamat Tempat Tinggal</th>
                  <th className="px-6 py-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700 text-xs font-medium">
                {filteredMurid.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-10 text-center text-slate-400">Tidak ada data murid yang memenuhi syarat pencarian.</td>
                  </tr>
                ) : (
                  filteredMurid.map((murid) => (
                    <tr key={murid.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4 font-mono font-bold text-slate-800">{murid.nisn}</td>
                      <td className="px-6 py-4 font-semibold text-slate-900">{murid.name}</td>
                      <td className="px-6 py-4">
                        <span className="inline-block px-2 py-0.5 bg-indigo-50 text-indigo-700 font-bold rounded text-[10px]">
                          {murid.grade}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-slate-500 truncate max-w-xs">{murid.address}</td>
                      <td className="px-6 py-4 text-right flex items-center justify-end gap-2.5">
                        {isUserLoggedIn ? (
                          <>
                            <button 
                              onClick={() => openEditModal(murid)}
                              className="p-1.5 hover:bg-slate-100 rounded text-slate-500 hover:text-emerald-600 transition-colors cursor-pointer"
                              title="Edit Murid"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button 
                              onClick={() => setDeleteConfirmId(murid.id)}
                              className="p-1.5 hover:bg-rose-50 rounded text-slate-500 hover:text-rose-600 transition-colors cursor-pointer"
                              title="Hapus Murid"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </>
                        ) : (
                          <span className="text-slate-400 font-semibold text-[10px] bg-slate-100 px-2 py-0.5 rounded flex items-center gap-1 leading-none select-none">
                            🔒 Terkunci
                          </span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Confirm deletion banner modal */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white rounded-xl shadow-lg border border-slate-200 max-w-sm w-full p-6 animate-scale-up">
            <div className="flex items-center gap-3 text-amber-500">
              <AlertTriangle className="w-8 h-8 flex-shrink-0" id="dialog-warn-icon" />
              <h3 className="font-bold text-slate-900 text-sm">Konfirmasi Penghapusan</h3>
            </div>
            <p className="text-xs text-slate-500 mt-3 leading-relaxed">
              Apakah Anda yakin ingin menghapus data master ini? Tindakan ini bersifat permanen dan tidak dapat dibatalkan.
            </p>
            <div className="flex items-center justify-end gap-2 mt-5">
              <button 
                onClick={() => setDeleteConfirmId(null)}
                className="px-3.5 py-1.5 text-xs font-semibold text-slate-500 hover:bg-slate-100 rounded-lg cursor-pointer transition-colors"
                id="btn-delete-cancel"
              >
                Batal
              </button>
              <button 
                onClick={() => handleDelete(deleteConfirmId)}
                className="px-3.5 py-1.5 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-lg cursor-pointer transition-colors"
                id="btn-delete-confirm"
              >
                Hapus Permanen
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CRUD Add/Edit Modal Form */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white rounded-xl shadow-lg border border-slate-200 max-w-md w-full overflow-hidden animate-scale-up">
            {/* Modal Header */}
            <div className="bg-slate-900 px-6 py-4 flex items-center justify-between text-white">
              <div className="flex items-center gap-2.5">
                <h2 className="text-sm font-bold tracking-wide">
                  {editingItem ? 'Edit' : 'Tambah'} {type === 'guru' ? 'Guru' : type === 'karyawan' ? 'Karyawan' : 'Murid'}
                </h2>
                {!editingItem && (
                  <span className="text-[8px] pb-0.5 uppercase tracking-wider font-extrabold text-emerald-400 bg-emerald-950/45 border border-emerald-500/30 px-1.5 py-0.5 rounded flex items-center gap-1">
                    <span className="w-1 h-1 rounded-full bg-emerald-400 animate-ping"></span>
                    Auto Save
                  </span>
                )}
              </div>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="p-1 hover:bg-slate-800 rounded transition-colors text-slate-200 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body Form */}
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {formError && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-rose-700 text-xs font-medium flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              {/* Form elements for GURU */}
              {type === 'guru' && (
                <>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">NUPTK / ID Pengajar <span className="text-rose-500">*</span></label>
                    <input
                      type="text"
                      maxLength={15}
                      required
                      placeholder="Contoh: 1029384756"
                      disabled={!!editingItem}
                      value={formGuru.nuptk}
                      onChange={(e) => setFormGuru({ ...formGuru, nuptk: e.target.value.replace(/\D/g, '') })}
                      className="w-full px-3 py-2 border border-slate-200 bg-slate-50/50 rounded-lg text-xs font-medium focus:outline-none focus:border-emerald-500 text-slate-800 disabled:bg-slate-100 disabled:text-slate-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">Nama Guru Lengkap <span className="text-rose-500">*</span></label>
                    <input
                      type="text"
                      required
                      placeholder="Contoh: Siti Aminah, S.Pd."
                      value={formGuru.name}
                      onChange={(e) => setFormGuru({ ...formGuru, name: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-200 bg-slate-50/50 rounded-lg text-xs font-medium focus:outline-none focus:border-emerald-500 text-slate-800"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">Mata Pelajaran <span className="text-rose-500">*</span></label>
                    <input
                      type="text"
                      required
                      placeholder="Contoh: Bahasa Inggris, Matematika"
                      value={formGuru.subject}
                      onChange={(e) => setFormGuru({ ...formGuru, subject: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-200 bg-slate-50/50 rounded-lg text-xs font-medium focus:outline-none focus:border-emerald-500 text-slate-800"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">Status Kepegawaian <span className="text-rose-500">*</span></label>
                    <select
                      value={formGuru.status}
                      onChange={(e) => setFormGuru({ ...formGuru, status: e.target.value as any })}
                      className="w-full px-3 py-2 border border-slate-200 bg-slate-50 rounded-lg text-xs font-medium focus:outline-none focus:border-emerald-500 text-slate-800"
                    >
                      <option value="PNS">PNS</option>
                      <option value="Honorer">Honorer</option>
                      <option value="Tetap Yayasan">Tetap Yayasan</option>
                      <option value="Kontrak">Kontrak</option>
                    </select>
                  </div>
                </>
              )}

              {/* Form elements for KARYAWAN */}
              {type === 'karyawan' && (
                <>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">ID Karyawan <span className="text-rose-500">*</span></label>
                    <input
                      type="text"
                      required
                      placeholder="Contoh: K-005"
                      disabled={!!editingItem}
                      value={formKaryawan.employeeId}
                      onChange={(e) => setFormKaryawan({ ...formKaryawan, employeeId: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-200 bg-slate-50/50 rounded-lg text-xs font-medium focus:outline-none focus:border-emerald-500 text-slate-800 disabled:bg-slate-100 disabled:text-slate-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">Nama Lengkap Karyawan <span className="text-rose-500">*</span></label>
                    <input
                      type="text"
                      required
                      placeholder="Contoh: Ahmad Fauzi"
                      value={formKaryawan.name}
                      onChange={(e) => setFormKaryawan({ ...formKaryawan, name: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-200 bg-slate-50/50 rounded-lg text-xs font-medium focus:outline-none focus:border-emerald-500 text-slate-800"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">Jabatan Kerja <span className="text-rose-500">*</span></label>
                    <input
                      type="text"
                      required
                      placeholder="Contoh: Bendahara, Kepala Tata Usaha, Operator"
                      value={formKaryawan.position}
                      onChange={(e) => setFormKaryawan({ ...formKaryawan, position: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-200 bg-slate-50/50 rounded-lg text-xs font-medium focus:outline-none focus:border-emerald-500 text-slate-800"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">Kata Sandi (Password) <span className="text-rose-500">*</span></label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                        <Lock className="w-4 h-4" />
                      </span>
                      <input
                        type="text"
                        required
                        placeholder="Minimal 6 karakter"
                        value={formKaryawan.password}
                        onChange={(e) => setFormKaryawan({ ...formKaryawan, password: e.target.value })}
                        className="w-full pl-9 pr-4 py-2 border border-slate-200 bg-slate-50/50 rounded-lg text-xs font-medium focus:outline-none focus:border-emerald-500 text-slate-800"
                      />
                    </div>
                    <span className="text-[9px] text-slate-400 mt-1 block">💡 Kata sandi ini digunakan karyawan untuk masuk ke dalam aplikasi.</span>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">Status Kerja <span className="text-rose-500">*</span></label>
                    <select
                      value={formKaryawan.status}
                      onChange={(e) => setFormKaryawan({ ...formKaryawan, status: e.target.value as any })}
                      className="w-full px-3 py-2 border border-slate-200 bg-slate-50 rounded-lg text-xs font-medium focus:outline-none focus:border-emerald-500 text-slate-800"
                    >
                      <option value="Tetap">Tetap</option>
                      <option value="Kontrak">Kontrak</option>
                      <option value="Magang">Magang</option>
                    </select>
                  </div>
                </>
              )}

              {/* Form elements for MURID */}
              {type === 'murid' && (
                <>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">NISN / ID Murid <span className="text-rose-500">*</span></label>
                    <input
                      type="text"
                      maxLength={10}
                      required
                      placeholder="Contoh: 0087654321"
                      disabled={!!editingItem}
                      value={formMurid.nisn}
                      onChange={(e) => setFormMurid({ ...formMurid, nisn: e.target.value.replace(/\D/g, '') })}
                      className="w-full px-3 py-2 border border-slate-200 bg-slate-50/50 rounded-lg text-xs font-medium focus:outline-none focus:border-emerald-500 text-slate-800 disabled:bg-slate-100 disabled:text-slate-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">Nama Lengkap Murid <span className="text-rose-500">*</span></label>
                    <input
                      type="text"
                      required
                      placeholder="Contoh: Aditya Pratama"
                      value={formMurid.name}
                      onChange={(e) => setFormMurid({ ...formMurid, name: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-200 bg-slate-50/50 rounded-lg text-xs font-medium focus:outline-none focus:border-emerald-500 text-slate-800"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">Kelas <span className="text-rose-500">*</span></label>
                    <input
                      type="text"
                      required
                      placeholder="Contoh: XA, XI IPA 1, PAUD Belimbing"
                      value={formMurid.grade}
                      onChange={(e) => setFormMurid({ ...formMurid, grade: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-200 bg-slate-50/50 rounded-lg text-xs font-medium focus:outline-none focus:border-emerald-500 text-slate-800"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">Alamat Tempat Tinggal <span className="text-rose-500">*</span></label>
                    <textarea
                      required
                      placeholder="Alamat lengkap siswa..."
                      rows={2}
                      value={formMurid.address}
                      onChange={(e) => setFormMurid({ ...formMurid, address: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-200 bg-slate-50/50 rounded-lg text-xs font-medium focus:outline-none focus:border-emerald-500 text-slate-800 resize-none font-sans"
                    />
                  </div>
                </>
              )}

              {/* Form Buttons */}
              <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 rounded-lg text-xs font-bold text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition-colors cursor-pointer shadow-sm"
                  id={`btn-submit-${type}`}
                >
                  {editingItem ? 'Simpan Perubahan' : 'Simpan Data'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
