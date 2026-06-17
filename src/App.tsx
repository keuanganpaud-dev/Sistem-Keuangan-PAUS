import { useState, useEffect, useMemo } from 'react';
import Sidebar from './components/Sidebar';
import DashboardView from './components/DashboardView';
import MasterDataView from './components/MasterDataView';
import SavingsView from './components/SavingsView';
import FinanceView from './components/FinanceView';
import ReportView from './components/ReportView';
import ProfileView from './components/ProfileView';

// Supabase client and helpers
import { supabase, isSupabaseConfigured, dbMapper } from './lib/supabase';
import SupabaseGuideModal from './components/SupabaseGuideModal';
import AuthModal from './components/AuthModal';

import { Teacher, Employee, Student, SavingsTransaction, FinancialTransaction } from './types';
import { 
  initialTeachers, 
  initialEmployees, 
  initialStudents, 
  initialSavingsTransactions, 
  initialFinancialTransactions 
} from './utils/initialData';

export default function App() {
  const [currentView, setCurrentView] = useState('dashboard');
  
  // Integration States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [user, setUser] = useState<{ email: string; employeeId: string } | null>(() => {
    const saved = localStorage.getItem('sch_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [supabaseStatus, setSupabaseStatus] = useState<'connected' | 'not_configured' | 'error'>(() => {
    return isSupabaseConfigured ? 'connected' : 'not_configured';
  });
  const [isLoading, setIsLoading] = useState(false);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);

  // Sync user state with localStorage
  useEffect(() => {
    if (user) {
      localStorage.setItem('sch_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('sch_user');
    }
  }, [user]);

  // Sync / Listen to Supabase Auth Session
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;

    // Get current session
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        const email = session.user.email || '';
        const key = `sch_emp_id_${email.toLowerCase()}`;
        const storedId = localStorage.getItem(key) || (email.toLowerCase() === 'keuanganpaud@gmail.com' ? 'K-001' : 'KS-999');
        setUser({ email, employeeId: storedId });
      }
    });

    // Sub to changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        const email = session.user.email || '';
        const key = `sch_emp_id_${email.toLowerCase()}`;
        const storedId = localStorage.getItem(key) || (email.toLowerCase() === 'keuanganpaud@gmail.com' ? 'K-001' : 'KS-999');
        setUser({ email, employeeId: storedId });
      } else {
        setUser(null);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [supabaseStatus]);

  const handleLogout = async () => {
    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.auth.signOut();
      } catch (err) {
        console.error('Error signing out:', err);
      }
    }
    setUser(null);
    setSyncMessage('Anda berhasil log out.');
    setTimeout(() => setSyncMessage(null), 3000);
  };

  // LocalStorage state engines (fallback / caching mechanism)
  const [teachers, setTeachers] = useState<Teacher[]>(() => {
    const saved = localStorage.getItem('sch_teachers');
    return saved ? JSON.parse(saved) : initialTeachers;
  });

  const [employees, setEmployees] = useState<Employee[]>(() => {
    const saved = localStorage.getItem('sch_employees');
    return saved ? JSON.parse(saved) : initialEmployees;
  });

  const sortedEmployees = useMemo(() => {
    return [...employees].sort((a, b) => {
      const idA = (a.employeeId || '').toUpperCase();
      const idB = (b.employeeId || '').toUpperCase();
      
      const isKsA = idA.startsWith('KS');
      const isKsB = idB.startsWith('KS');
      const isKA = idA.startsWith('K') && !isKsA;
      const isKB = idB.startsWith('K') && !isKsB;

      if (isKA && !isKB) return -1;
      if (!isKA && isKB) return 1;
      
      const startsWithKA = idA.startsWith('K');
      const startsWithKB = idB.startsWith('K');
      if (startsWithKA && !startsWithKB) return -1;
      if (!startsWithKA && startsWithKB) return 1;

      return idA.localeCompare(idB, undefined, { numeric: true, sensitivity: 'base' });
    });
  }, [employees]);

  const [students, setStudents] = useState<Student[]>(() => {
    const saved = localStorage.getItem('sch_students');
    return saved ? JSON.parse(saved) : initialStudents;
  });

  const [savingsTransactions, setSavingsTransactions] = useState<SavingsTransaction[]>(() => {
    const saved = localStorage.getItem('sch_savings');
    return saved ? JSON.parse(saved) : initialSavingsTransactions;
  });

  const [financialTransactions, setFinancialTransactions] = useState<FinancialTransaction[]>(() => {
    const saved = localStorage.getItem('sch_finances');
    return saved ? JSON.parse(saved) : initialFinancialTransactions;
  });

  // Synchronization with browser storage (always backup offline cache)
  useEffect(() => {
    localStorage.setItem('sch_teachers', JSON.stringify(teachers));
  }, [teachers]);

  useEffect(() => {
    localStorage.setItem('sch_employees', JSON.stringify(employees));
  }, [employees]);

  useEffect(() => {
    localStorage.setItem('sch_students', JSON.stringify(students));
  }, [students]);

  useEffect(() => {
    localStorage.setItem('sch_savings', JSON.stringify(savingsTransactions));
  }, [savingsTransactions]);

  useEffect(() => {
    localStorage.setItem('sch_finances', JSON.stringify(financialTransactions));
  }, [financialTransactions]);

  // Sync / Download from Supabase on mount
  useEffect(() => {
    async function loadData() {
      if (!isSupabaseConfigured || !supabase) {
        setSyncMessage('Berjalan dalam mode lokal offline (tanpa Supabase).');
        setTimeout(() => setSyncMessage(null), 5000);
        return;
      }
      
      setIsLoading(true);
      setSyncMessage('Sedang mensinkronisasikan basis data PAUD dari Supabase...');
      try {
        // Fetch database tables to verify configurations
        const [
          { data: teachersDb, error: tErr },
          { data: employeesDb, error: eErr },
          { data: studentsDb, error: sErr },
          { data: savingsDb, error: svErr },
          { data: financesDb, error: fErr }
        ] = await Promise.all([
          supabase.from('teacher').select('*'),
          supabase.from('employee').select('*'),
          supabase.from('student').select('*'),
          supabase.from('savings_transaction').select('*'),
          supabase.from('financial_transaction').select('*')
        ]);

        if (tErr) throw tErr;
        if (eErr) throw eErr;
        if (sErr) throw sErr;
        if (svErr) throw svErr;
        if (fErr) throw fErr;

        // Auto seeding if database is brand new and completely empty!
        const isDatabaseFreshlySetup = 
          (!teachersDb || teachersDb.length === 0) &&
          (!employeesDb || employeesDb.length === 0) &&
          (!studentsDb || studentsDb.length === 0);

        if (isDatabaseFreshlySetup) {
          setSyncMessage('Proyek Supabase Anda kosong. Mengisi data contoh otomatis...');
          
          await Promise.all([
            supabase.from('teacher').insert(initialTeachers.map(dbMapper.teacher.toDb)),
            supabase.from('employee').insert(initialEmployees.map(dbMapper.employee.toDb)),
            supabase.from('student').insert(initialStudents.map(dbMapper.student.toDb)),
          ]);

          // Seed dependencies
          if (initialSavingsTransactions.length > 0) {
            await supabase.from('savings_transaction').insert(initialSavingsTransactions.map(dbMapper.savings.toDb));
          }
          if (initialFinancialTransactions.length > 0) {
            await supabase.from('financial_transaction').insert(initialFinancialTransactions.map(dbMapper.finance.toDb));
          }

          setTeachers(initialTeachers);
          setEmployees(initialEmployees);
          setStudents(initialStudents);
          setSavingsTransactions(initialSavingsTransactions);
          setFinancialTransactions(initialFinancialTransactions);
          setSyncMessage('Berhasil inisialisasi / seeding data di Supabase!');
        } else {
          // If we have rows, pull and hydrate local states
          if (teachersDb) setTeachers(teachersDb.map(dbMapper.teacher.fromDb));
          if (employeesDb) setEmployees(employeesDb.map(dbMapper.employee.fromDb));
          if (studentsDb) setStudents(studentsDb.map(dbMapper.student.fromDb));
          
          // Sort transaction lists by date / time if applicable
          if (savingsDb) {
            setSavingsTransactions(savingsDb.map(dbMapper.savings.fromDb));
          }
          if (financesDb) {
            setFinancialTransactions(financesDb.map(dbMapper.finance.fromDb));
          }
          setSyncMessage('Sinkronisasi Supabase Sukses!');
        }
        setSupabaseStatus('connected');
      } catch (err: any) {
        console.error('Database hydration error:', err);
        setSyncMessage(`Koneksi Supabase Gagal: ${err.message || 'Apakah tabel SQL sudah dibuat?'}`);
        setSupabaseStatus('error');
      } finally {
        setIsLoading(false);
        setTimeout(() => setSyncMessage(null), 5000);
      }
    }
    
    loadData();
  }, []);

  // Master Guru CRUD Operations
  const handleAddTeacher = async (item: Omit<Teacher, 'id'>) => {
    const newGuru: Teacher = {
      id: 't-' + Date.now(),
      ...item
    };
    setTeachers(prev => [...prev, newGuru]);

    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.from('teacher').insert(dbMapper.teacher.toDb(newGuru));
      } catch (e) {
        console.error('Gagal tambah guru ke Supabase:', e);
      }
    }
  };

  const handleUpdateTeacher = async (updated: Teacher) => {
    setTeachers(prev => prev.map(t => t.id === updated.id ? updated : t));

    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.from('teacher').update(dbMapper.teacher.toDb(updated)).eq('id', updated.id);
      } catch (e) {
        console.error('Gagal update guru ke Supabase:', e);
      }
    }
  };

  const handleDeleteTeacher = async (id: string) => {
    setTeachers(prev => prev.filter(t => t.id !== id));

    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.from('teacher').delete().eq('id', id);
      } catch (e) {
        console.error('Gagal delete guru ke Supabase:', e);
      }
    }
  };

  // Master Karyawan CRUD Operations
  const handleAddEmployee = async (item: Omit<Employee, 'id'>) => {
    const newKar: Employee = {
      id: 'e-' + Date.now(),
      ...item
    };
    setEmployees(prev => [...prev, newKar]);

    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.from('employee').insert(dbMapper.employee.toDb(newKar));
      } catch (e) {
        console.error('Gagal tambah karyawan ke Supabase:', e);
      }
    }
  };

  const handleUpdateEmployee = async (updated: Employee) => {
    setEmployees(prev => prev.map(e => e.id === updated.id ? updated : e));

    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.from('employee').update(dbMapper.employee.toDb(updated)).eq('id', updated.id);
      } catch (e) {
        console.error('Gagal update karyawan ke Supabase:', e);
      }
    }
  };

  const handleDeleteEmployee = async (id: string) => {
    setEmployees(prev => prev.filter(e => e.id !== id));

    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.from('employee').delete().eq('id', id);
      } catch (e) {
        console.error('Gagal delete karyawan ke Supabase:', e);
      }
    }
  };

  // Master Murid CRUD Operations (supports cascading updates into savings ledger)
  const handleAddStudent = async (item: Omit<Student, 'id'>) => {
    const newStudent: Student = {
      id: 's-' + Date.now(),
      ...item
    };
    setStudents(prev => [...prev, newStudent]);

    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.from('student').insert(dbMapper.student.toDb(newStudent));
      } catch (e) {
        console.error('Gagal tambah murid ke Supabase:', e);
      }
    }
  };

  const handleUpdateStudent = async (updated: Student) => {
    setStudents(prev => prev.map(s => s.id === updated.id ? updated : s));
    
    // Cascade student name changes into savings ledger to keep consistent logs!
    setSavingsTransactions(prev => prev.map(tx => {
      if (tx.studentId === updated.id) {
        return { ...tx, studentName: updated.name };
      }
      return tx;
    }));

    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.from('student').update(dbMapper.student.toDb(updated)).eq('id', updated.id);
        // Sync affected transaction rows, since name is cached in table
        await supabase.from('savings_transaction').update({ student_name: updated.name }).eq('student_id', updated.id);
      } catch (e) {
        console.error('Gagal update murid ke Supabase:', e);
      }
    }
  };

  const handleDeleteStudent = async (id: string) => {
    setStudents(prev => prev.filter(s => s.id !== id));
    // Cascade delete of transactions
    setSavingsTransactions(prev => prev.filter(tx => tx.studentId !== id));

    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.from('student').delete().eq('id', id);
        // Postgres cascade deletion handles savings_transaction automatically if FK set,
        // but we can make a parallel delete call to be safe in all setups!
        await supabase.from('savings_transaction').delete().eq('student_id', id);
      } catch (e) {
        console.error('Gagal delete murid ke Supabase:', e);
      }
    }
  };

  // Savings (Tabungan) Transactions Operations
  const handleAddSavingsTransaction = async (item: Omit<SavingsTransaction, 'id' | 'studentName'>) => {
    const associatedStudent = students.find(s => s.id === item.studentId);
    const newTx: SavingsTransaction = {
      id: 'ts-' + Date.now(),
      studentId: item.studentId,
      studentName: associatedStudent ? associatedStudent.name : 'Siswa Terhapus',
      date: item.date,
      type: item.type,
      amount: item.amount,
      description: item.description
    };
    setSavingsTransactions(prev => [newTx, ...prev]);

    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.from('savings_transaction').insert(dbMapper.savings.toDb(newTx));
      } catch (e) {
        console.error('Gagal tambah tabungan ke Supabase:', e);
      }
    }
  };

  // Finance Transactions Operations
  const handleAddFinancialTransaction = async (item: Omit<FinancialTransaction, 'id'>) => {
    const newTx: FinancialTransaction = {
      id: 'f-' + Date.now(),
      ...item
    };
    setFinancialTransactions(prev => [newTx, ...prev]);

    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.from('financial_transaction').insert(dbMapper.finance.toDb(newTx));
      } catch (e) {
        console.error('Gagal tambah transaksi keuangan ke Supabase:', e);
      }
    }
  };

  const handleDeleteFinancialTransaction = async (id: string) => {
    setFinancialTransactions(prev => prev.filter(tx => tx.id !== id));

    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.from('financial_transaction').delete().eq('id', id);
      } catch (e) {
        console.error('Gagal hapus transaksi keuangan ke Supabase:', e);
      }
    }
  };

  // Redirect handling helper
  const handleRedirectView = (viewId: string) => {
    setCurrentView(viewId);
  };

  const isUserLoggedIn = !!user;
  const isYayasanAdmin = !!user && (user.employeeId.toUpperCase().startsWith('K') && !user.employeeId.toUpperCase().startsWith('KS'));
  const isSchoolStaff = !!user && user.employeeId.toUpperCase().startsWith('KS');

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-slate-50 text-slate-800">
      {/* Dynamic Left Navigation Sidebar */}
      <Sidebar 
        currentView={currentView} 
        onNavigate={handleRedirectView} 
        supabaseStatus={supabaseStatus}
        onOpenSupabaseModal={() => setIsModalOpen(true)}
        user={user}
        onLogout={handleLogout}
        onOpenLogin={() => setIsAuthModalOpen(true)}
      />

      {/* Main Content Workspace viewport */}
      <main className="flex-1 w-full px-4 py-8 md:px-8 max-w-7xl mx-auto overflow-hidden print:p-0 print:bg-white print:max-w-none">
        

        
        {/* Render Dashboard View */}
        {currentView === 'dashboard' && (
          <DashboardView
            teachers={teachers}
            employees={sortedEmployees}
            students={students}
            savingsTransactions={savingsTransactions}
            financialTransactions={financialTransactions}
            onNavigate={handleRedirectView}
          />
        )}

        {/* Render Master Guru View */}
        {currentView === 'master-guru' && (
          <MasterDataView
            type="guru"
            teachers={teachers}
            employees={sortedEmployees}
            students={students}
            onAddTeacher={handleAddTeacher}
            onUpdateTeacher={handleUpdateTeacher}
            onDeleteTeacher={handleDeleteTeacher}
            onAddEmployee={handleAddEmployee}
            onUpdateEmployee={handleUpdateEmployee}
            onDeleteEmployee={handleDeleteEmployee}
            onAddStudent={handleAddStudent}
            onUpdateStudent={handleUpdateStudent}
            onDeleteStudent={handleDeleteStudent}
            user={user}
            isUserLoggedIn={isUserLoggedIn}
            isYayasanAdmin={isYayasanAdmin}
            isSchoolStaff={isSchoolStaff}
          />
        )}

        {/* Render Master Karyawan View */}
        {currentView === 'master-karyawan' && (
          <MasterDataView
            type="karyawan"
            teachers={teachers}
            employees={sortedEmployees}
            students={students}
            onAddTeacher={handleAddTeacher}
            onUpdateTeacher={handleUpdateTeacher}
            onDeleteTeacher={handleDeleteTeacher}
            onAddEmployee={handleAddEmployee}
            onUpdateEmployee={handleUpdateEmployee}
            onDeleteEmployee={handleDeleteEmployee}
            onAddStudent={handleAddStudent}
            onUpdateStudent={handleUpdateStudent}
            onDeleteStudent={handleDeleteStudent}
            user={user}
            isUserLoggedIn={isUserLoggedIn}
            isYayasanAdmin={isYayasanAdmin}
            isSchoolStaff={isSchoolStaff}
          />
        )}

        {/* Render Master Murid View */}
        {currentView === 'master-murid' && (
          <MasterDataView
            type="murid"
            teachers={teachers}
            employees={sortedEmployees}
            students={students}
            onAddTeacher={handleAddTeacher}
            onUpdateTeacher={handleUpdateTeacher}
            onDeleteTeacher={handleDeleteTeacher}
            onAddEmployee={handleAddEmployee}
            onUpdateEmployee={handleUpdateEmployee}
            onDeleteEmployee={handleDeleteEmployee}
            onAddStudent={handleAddStudent}
            onUpdateStudent={handleUpdateStudent}
            onDeleteStudent={handleDeleteStudent}
            user={user}
            isUserLoggedIn={isUserLoggedIn}
            isYayasanAdmin={isYayasanAdmin}
            isSchoolStaff={isSchoolStaff}
          />
        )}

        {/* Render Savings Tabungan View */}
        {currentView === 'tabungan' && (
          <SavingsView
            students={students}
            savingsTransactions={savingsTransactions}
            onAddTransaction={handleAddSavingsTransaction}
            user={user}
            isUserLoggedIn={isUserLoggedIn}
          />
        )}

        {/* Render School Finance Book View */}
        {currentView === 'keuangan' && (
          <FinanceView
            financialTransactions={financialTransactions}
            onAddTransaction={handleAddFinancialTransaction}
            onDeleteTransaction={handleDeleteFinancialTransaction}
            user={user}
            isUserLoggedIn={isUserLoggedIn}
          />
        )}

        {/* Render Printable Report Views */}
        {currentView === 'laporan' && (
          <ReportView
            activeSubTab="tabungan"
            onSubTabChange={(tab) => setCurrentView(`laporan-${tab}`)}
            students={students}
            savingsTransactions={savingsTransactions}
            financialTransactions={financialTransactions}
            teachers={teachers}
            employees={sortedEmployees}
          />
        )}
        
        {currentView === 'laporan-tabungan' && (
          <ReportView
            activeSubTab="tabungan"
            onSubTabChange={(tab) => setCurrentView(`laporan-${tab}`)}
            students={students}
            savingsTransactions={savingsTransactions}
            financialTransactions={financialTransactions}
            teachers={teachers}
            employees={sortedEmployees}
          />
        )}

        {currentView === 'laporan-keuangan' && (
          <ReportView
            activeSubTab="keuangan"
            onSubTabChange={(tab) => setCurrentView(`laporan-${tab}`)}
            students={students}
            savingsTransactions={savingsTransactions}
            financialTransactions={financialTransactions}
            teachers={teachers}
            employees={sortedEmployees}
          />
        )}

        {currentView === 'profile' && (
          <ProfileView
            user={user}
            employees={sortedEmployees}
            isUserLoggedIn={isUserLoggedIn}
            onUpdateEmployee={handleUpdateEmployee}
            onAddEmployee={handleAddEmployee}
            isCloudMode={supabaseStatus === 'connected'}
            onOpenLogin={() => setIsAuthModalOpen(true)}
          />
        )}

      </main>

      {/* Supabase Setup Guidance popup overlay */}
      {isModalOpen && (
        <SupabaseGuideModal onClose={() => setIsModalOpen(false)} />
      )}

      {/* Account Authentication modal popup */}
      {isAuthModalOpen && (
        <AuthModal
          onClose={() => setIsAuthModalOpen(false)}
          onLoginSuccess={(userData) => setUser(userData)}
          isCloudMode={supabaseStatus === 'connected'}
        />
      )}
    </div>
  );
}
