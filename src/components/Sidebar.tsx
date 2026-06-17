import { useState } from 'react';
import { 
  LayoutDashboard, 
  Database, 
  GraduationCap, 
  Briefcase, 
  Users, 
  Wallet, 
  DollarSign, 
  FileSpreadsheet, 
  ChevronDown, 
  ChevronRight,
  Menu,
  X,
  School,
  LogIn,
  LogOut,
  User
} from 'lucide-react';
import { initialEmployees } from '../utils/initialData';

interface SidebarProps {
  currentView: string;
  onNavigate: (view: string) => void;
  supabaseStatus: 'connected' | 'not_configured' | 'error';
  onOpenSupabaseModal: () => void;
  user: { email: string; employeeId: string } | null;
  onLogout: () => void;
  onOpenLogin: () => void;
}

export default function Sidebar({ 
  currentView, 
  onNavigate, 
  supabaseStatus, 
  onOpenSupabaseModal,
  user,
  onLogout,
  onOpenLogin
}: SidebarProps) {
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isMasterOpen, setIsMasterOpen] = useState(true);
  const [isLaporanOpen, setIsLaporanOpen] = useState(true);

  const isUserLoggedIn = !!user;
  const userEmployeeId = user?.employeeId || '';
  const isYayasanAdmin = isUserLoggedIn && userEmployeeId.toUpperCase().startsWith('K') && !userEmployeeId.toUpperCase().startsWith('KS');
  const isSchoolStaff = isUserLoggedIn && userEmployeeId.toUpperCase().startsWith('KS');

  // Cari nama pegawai berdasarkan employeeId
  let activeName = '';
  if (isUserLoggedIn && userEmployeeId) {
    try {
      const savedEmps = localStorage.getItem('sch_employees');
      const emps = savedEmps ? JSON.parse(savedEmps) : [];
      const foundEmp = emps.find((e: any) => e.employeeId?.toUpperCase() === userEmployeeId.toUpperCase());
      if (foundEmp) {
        activeName = foundEmp.name;
      } else {
        const foundInit = initialEmployees.find((e: any) => e.employeeId?.toUpperCase() === userEmployeeId.toUpperCase());
        if (foundInit) {
          activeName = foundInit.name;
        }
      }
    } catch (err) {
      console.error(err);
    }
  }

  const menuItems = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: LayoutDashboard,
      type: 'single',
    },
    {
      id: 'master',
      label: 'Data Master',
      icon: Database,
      type: 'dropdown',
      isOpen: isMasterOpen,
      setIsOpen: setIsMasterOpen,
      subItems: [
        { 
          id: 'master-guru', 
          label: 'Data Guru', 
          icon: GraduationCap,
          restricted: !isYayasanAdmin // Only Yayasan (K-...) can add/edit guru
        },
        { 
          id: 'master-karyawan', 
          label: 'Data Karyawan', 
          icon: Briefcase,
          restricted: !isYayasanAdmin // Only Yayasan (K-...) can add/edit employees
        },
        { 
          id: 'master-murid', 
          label: 'Data Murid', 
          icon: Users,
          restricted: !isUserLoggedIn // Anyone logged in can manage students
        },
      ],
    },
    {
      id: 'tabungan',
      label: 'Tabungan Murid',
      icon: Wallet,
      type: 'single',
    },
    {
      id: 'keuangan',
      label: 'Pencatatan Keuangan',
      icon: DollarSign,
      type: 'single',
    },
    {
      id: 'laporan',
      label: 'Laporan & Rekap',
      icon: FileSpreadsheet,
      type: 'dropdown',
      isOpen: isLaporanOpen,
      setIsOpen: setIsLaporanOpen,
      subItems: [
        { id: 'laporan-tabungan', label: 'Laporan Tabungan', icon: FileSpreadsheet, restricted: !isUserLoggedIn },
        { id: 'laporan-keuangan', label: 'Laporan Keuangan', icon: FileSpreadsheet, restricted: !isUserLoggedIn },
      ],
    },
    {
      id: 'profile',
      label: 'Profil Pengguna',
      icon: User,
      type: 'single',
    },
  ];

  const handleItemClick = (id: string) => {
    onNavigate(id);
    setIsMobileOpen(false);
  };

  const isActive = (id: string) => {
    if (currentView === id) return true;
    if (id === 'master' && currentView.startsWith('master-')) return true;
    if (id === 'laporan' && currentView.startsWith('laporan-')) return true;
    return false;
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-slate-900 text-slate-100 border-r border-slate-800">
      {/* Brand Header */}
      <div className="flex items-center gap-3 px-6 py-5 border-b border-slate-800">
        <div className="p-2 bg-emerald-600 rounded-lg text-white">
          <School className="w-6 h-6" id="school-logo-icon" />
        </div>
        <div>
          <h2 className="font-bold text-sm tracking-wide text-white uppercase">Admin Sekolah</h2>
          <p className="text-xs text-slate-400">Portal Utama PAUD/SD</p>
        </div>
      </div>

      {/* Nav Link Lists */}
      <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto custom-scrollbar">
        {menuItems.map((item) => {
          if (item.type === 'single') {
            const Icon = item.icon;
            const active = isActive(item.id);
            return (
              <button
                key={item.id}
                id={`btn-nav-${item.id}`}
                onClick={() => handleItemClick(item.id)}
                className={`flex items-center justify-between w-full px-4 py-3 text-sm font-medium rounded-lg transition-all duration-200 ${
                  active
                    ? 'bg-emerald-600 text-white shadow-md shadow-emerald-900/20'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-5 h-5 ${active ? 'text-white' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                </div>
              </button>
            );
          } else {
            const Icon = item.icon;
            const activeHeader = isActive(item.id);
            return (
              <div key={item.id} className="space-y-1">
                <button
                  id={`btn-nav-parent-${item.id}`}
                  onClick={() => item.setIsOpen(!item.isOpen)}
                  className={`flex items-center justify-between w-full px-4 py-3 text-sm font-medium rounded-lg transition-all duration-200 ${
                    activeHeader
                      ? 'text-white bg-slate-800/60 border-l-2 border-emerald-500'
                      : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className="w-5 h-5 text-slate-400" />
                    <span>{item.label}</span>
                  </div>
                  {item.isOpen ? (
                    <ChevronDown className="w-4 h-4 text-slate-400" />
                  ) : (
                    <ChevronRight className="w-4 h-4 text-slate-400" />
                  )}
                </button>

                 {item.isOpen && (
                  <div className="pl-6 space-y-1 mt-1 transition-all duration-300">
                    {item.subItems?.map((subItem) => {
                      const SubIcon = subItem.icon;
                      const subActive = currentView === subItem.id;
                      const isRestricted = (subItem as any).restricted;
                      return (
                        <button
                          key={subItem.id}
                          id={`btn-nav-sub-${subItem.id}`}
                          onClick={() => handleItemClick(subItem.id)}
                          className={`flex items-center justify-between gap-3 w-full px-4 py-2.5 text-xs font-medium rounded-md transition-all duration-200 ${
                            subActive
                              ? 'bg-emerald-600 text-white shadow-sm'
                              : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'
                          } ${isRestricted ? 'opacity-70 font-normal hover:opacity-100' : ''}`}
                        >
                          <div className="flex items-center gap-3">
                            <SubIcon className={`w-4 h-4 ${subActive ? 'text-white' : 'text-slate-400'}`} />
                            <span>{subItem.label}</span>
                          </div>
                          {isRestricted && (
                            <span className="text-[10px] text-amber-500 font-bold" title="Akses Diperluas (Admin K)">🔒</span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          }
        })}
      </nav>

      {/* Footer Profile Details */}
      <div className="px-6 py-4 border-t border-slate-800 bg-slate-950/40 text-xs text-slate-500 flex flex-col gap-1.5">
        <div className="text-slate-300 font-semibold truncate">Keuangan PAUD</div>
        <div className="text-slate-400 truncate">Sistem Manajemen Sekolah</div>
        
        {/* Supabase Status Indicator */}
        <button 
          onClick={onOpenSupabaseModal}
          className="mt-1 flex items-center gap-1.5 text-[10px] text-slate-600 hover:text-slate-400 font-medium transition-colors text-left w-fit"
          id="supabase-status-trigger"
        >
          <span className={`w-1.5 h-1.5 rounded-full ${supabaseStatus === 'connected' ? 'bg-emerald-500/60' : 'bg-slate-700'}`}></span>
          <span>Database: {supabaseStatus === 'connected' ? 'Cloud' : 'Lokal'}</span>
          <span className="text-[8px] opacity-40">↗</span>
        </button>

         {/* Dynamic Login / Logout Buttons */}
        <div className="mt-2 pt-2 border-t border-slate-800/60 flex flex-col gap-1.5 w-full">
          {user ? (
            <div className="space-y-2">
              <div className="space-y-1">
                <div className="flex items-center gap-1.5 text-slate-300">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                  <span className="font-semibold text-[11px] truncate max-w-[170px]" title={activeName || userEmployeeId}>
                    👤 {activeName || `Pegawai ${userEmployeeId}`}
                  </span>
                </div>
                <div className="flex flex-col gap-0.5 pl-3">
                  <span className={`text-[9px] font-extrabold tracking-wide uppercase ${
                    isYayasanAdmin ? 'text-amber-400' : 'text-sky-400'
                  }`}>
                    {isYayasanAdmin ? '🏆 Yayasan Admin' : '🏫 Karyawan Sekolah'}
                  </span>
                  <span className="text-[9px] font-mono text-slate-500 font-bold">
                    ID: {userEmployeeId}
                  </span>
                </div>
              </div>
              <button 
                onClick={onLogout}
                className="w-full py-1.5 px-3 bg-red-950/35 hover:bg-red-900/40 border border-red-900/40 text-red-200 hover:text-red-100 rounded-lg text-[10px] font-bold transition duration-150 flex items-center justify-center gap-1.5"
                id="btn-logout"
              >
                <LogOut className="w-3 h-3" />
                Keluar (Logout)
              </button>
            </div>
          ) : (
            <div className="space-y-1.5">
              <div className="text-[10px] text-slate-400 italic">👤 Mode Tamu (Read-Only)</div>
              <button 
                onClick={onOpenLogin}
                className="w-full py-1.5 px-3 bg-emerald-950/30 hover:bg-emerald-900/40 border border-emerald-900/40 text-emerald-300 hover:text-emerald-100 rounded-lg text-[10px] font-bold transition duration-150 flex items-center justify-center gap-1.5 shadow-sm"
                id="btn-login"
              >
                <LogIn className="w-3 h-3" />
                Masuk (Login)
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Top Header Bar */}
      <div className="md:hidden flex items-center justify-between px-6 py-4 bg-slate-900 border-b border-slate-800 text-white w-full sticky top-0 z-40">
        <div className="flex items-center gap-2">
          <School className="w-6 h-6 text-emerald-500" />
          <span className="font-bold text-sm uppercase text-slate-100">SiSekolah</span>
        </div>
        <button
          onClick={() => setIsMobileOpen(!isMobileOpen)}
          className="p-1 border border-slate-700 bg-slate-800 rounded-md text-slate-100 focus:outline-none"
          id="mobile-menu-burger"
        >
          {isMobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Desktop Sidebar Panel */}
      <div className="hidden md:flex flex-col w-64 h-screen sticky top-0 shrink-0">
        {sidebarContent}
      </div>

      {/* Mobile Sidebar Overlay */}
      {isMobileOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          {/* Backdrop screen filter */}
          <div 
            className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity" 
            onClick={() => setIsMobileOpen(false)}
          ></div>
          
          <div className="relative flex flex-col w-72 max-w-[80vw] h-full shadow-2xl animate-slide-in-right z-50">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}
