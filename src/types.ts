export interface Teacher {
  id: string; // Internal uniquely generated ID
  nuptk: string; // NUPTK / ID Guru
  name: string;
  subject: string; // Mata Pelajaran
  status: 'PNS' | 'Honorer' | 'Tetap Yayasan' | 'Kontrak';
}

export interface Employee {
  id: string; // Internal ID
  employeeId: string; // ID Karyawan
  name: string;
  position: string; // Jabatan
  status: 'Tetap' | 'Kontrak' | 'Magang';
}

export interface Student {
  id: string; // Internal ID
  nisn: string; // NISN / ID Murid
  name: string;
  grade: string; // Kelas
  address: string;
}

export type SavingsType = 'SETOR' | 'TARIK';

export interface SavingsTransaction {
  id: string;
  studentId: string; // NISN or internal ID of Student
  studentName: string; // Cached name for quick lookup and preservation
  date: string; // YYYY-MM-DD
  type: SavingsType;
  amount: number;
  description: string;
}

export type FinanceType = 'PEMASUKAN' | 'PENGELUARAN';

export interface FinancialTransaction {
  id: string;
  date: string; // YYYY-MM-DD
  type: FinanceType;
  amount: number;
  description: string;
}
