import { Teacher, Employee, Student, SavingsTransaction, FinancialTransaction } from '../types';

export const initialTeachers: Teacher[] = [
  {
    id: 't-1',
    nuptk: '1029384756',
    name: 'Drs. Bambang Wijaya',
    subject: 'Matematika',
    status: 'PNS',
  },
  {
    id: 't-2',
    nuptk: '2039485761',
    name: 'Siti Aminah, S.Pd.',
    subject: 'Bahasa Indonesia',
    status: 'Tetap Yayasan',
  },
  {
    id: 't-3',
    nuptk: '3049586772',
    name: 'Rian Hidayat, M.Kom.',
    subject: 'Informatika',
    status: 'Honorer',
  },
  {
    id: 't-4',
    nuptk: '4059687883',
    name: 'Dewi Lestari, S.Si.',
    subject: 'Fisika & IPA',
    status: 'PNS',
  }
];

export const initialEmployees: Employee[] = [
  {
    id: 'e-1',
    employeeId: 'K-001',
    name: 'Ahmad Fauzi',
    position: 'Kepala Tata Usaha',
    status: 'Tetap',
  },
  {
    id: 'e-2',
    employeeId: 'K-002',
    name: 'Sri Wahyuni',
    position: 'Bendahara Sekolah',
    status: 'Tetap',
  },
  {
    id: 'e-3',
    employeeId: 'K-003',
    name: 'Andi Pratama',
    position: 'Staf IT & Operator Dapodik',
    status: 'Kontrak',
  },
  {
    id: 'e-4',
    employeeId: 'K-004',
    name: 'Ujang Koswara',
    position: 'Keamanan / Security',
    status: 'Tetap',
  }
];

export const initialStudents: Student[] = [
  {
    id: 's-1',
    nisn: '0087654321',
    name: 'Aditya Pratama',
    grade: 'XC',
    address: 'Jl. Merdeka No. 12, Bandung',
  },
  {
    id: 's-2',
    nisn: '0091827364',
    name: 'Bunga Citra Lestari',
    grade: 'XI IPA 1',
    address: 'Perum Asri Indah Blok B-4, Bandung',
  },
  {
    id: 's-3',
    nisn: '0098761234',
    name: 'Candra Wijaya',
    grade: 'XII IPS 2',
    address: 'Gg. Masjid Al-Ikhlas No. 45, Bandung',
  },
  {
    id: 's-4',
    nisn: '0076543210',
    name: 'Dina Mariana',
    grade: 'XA',
    address: 'Jl. Diponegoro No. 89, Dusun Sukamaju',
  },
  {
    id: 's-5',
    nisn: '0089012345',
    name: 'Eko Prasetyo',
    grade: 'XI IPA 2',
    address: 'Jl. Buah Batu No. 201, Bandung',
  }
];

export const initialSavingsTransactions: SavingsTransaction[] = [
  {
    id: 'ts-1',
    studentId: 's-1',
    studentName: 'Aditya Pratama',
    date: '2026-05-10',
    type: 'SETOR',
    amount: 150000,
    description: 'Setoran awal awal tahun ajaran baru',
  },
  {
    id: 'ts-2',
    studentId: 's-2',
    studentName: 'Bunga Citra Lestari',
    date: '2026-05-11',
    type: 'SETOR',
    amount: 250000,
    description: 'Tabungan bulanan',
  },
  {
    id: 'ts-3',
    studentId: 's-1',
    studentName: 'Aditya Pratama',
    date: '2026-05-12',
    type: 'SETOR',
    amount: 50000,
    description: 'Tabungan mingguan',
  },
  {
    id: 'ts-4',
    studentId: 's-3',
    studentName: 'Candra Wijaya',
    date: '2026-05-13',
    type: 'SETOR',
    amount: 300000,
    description: 'Setoran tabungan ekstrakurikuler',
  },
  {
    id: 'ts-5',
    studentId: 's-1',
    studentName: 'Aditya Pratama',
    date: '2026-05-15',
    type: 'TARIK',
    amount: 75000,
    description: 'Penarikan untuk membeli modul pratikum',
  },
  {
    id: 'ts-6',
    studentId: 's-4',
    studentName: 'Dina Mariana',
    date: '2026-05-16',
    type: 'SETOR',
    amount: 100000,
    description: 'Menabung uang saku harian',
  },
  {
    id: 'ts-7',
    studentId: 's-2',
    studentName: 'Bunga Citra Lestari',
    date: '2026-05-18',
    type: 'TARIK',
    amount: 50000,
    description: 'Keperluan fotokopi dan tugas kelompok',
  }
];

export const initialFinancialTransactions: FinancialTransaction[] = [
  {
    id: 'f-1',
    date: '2026-05-01',
    type: 'PEMASUKAN',
    amount: 12500000,
    description: 'Penerimaan Dana BOS (Bantuan Operasional Sekolah) Tahap 1',
  },
  {
    id: 'f-2',
    date: '2026-05-02',
    type: 'PENGELUARAN',
    amount: 1850000,
    description: 'Pembelian ATK, kertas, tinta printer, dan perlengkapan ujian',
  },
  {
    id: 'f-3',
    date: '2026-05-05',
    type: 'PEMASUKAN',
    amount: 4750000,
    description: 'Penerimaan SPP siswa terintegrasi kelas X & XI Mei 2026',
  },
  {
    id: 'f-4',
    date: '2026-05-10',
    type: 'PENGELUARAN',
    amount: 3500000,
    description: 'Pembayaran tagihan Listrik, Internet Wifi Telkom, dan Air PDAM',
  },
  {
    id: 'f-5',
    date: '2026-05-12',
    type: 'PEMASUKAN',
    amount: 2100000,
    description: 'Dana sumbangan sukarela pembangunan dari komite sekolah',
  },
  {
    id: 'f-6',
    date: '2026-05-14',
    type: 'PENGELUARAN',
    amount: 2400000,
    description: 'Biaya perawatan gedung, penggantian lampu kelas, AC rusak',
  },
  {
    id: 'f-7',
    date: '2026-05-15',
    type: 'PENGELUARAN',
    amount: 4500000,
    description: 'Honor kepanitiaan ujian tengah semester (UTS) genap',
  }
];
