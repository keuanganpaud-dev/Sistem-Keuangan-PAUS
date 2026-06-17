import { createClient } from '@supabase/supabase-js';

const supabaseUrl = (import.meta as any).env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = (import.meta as any).env.VITE_SUPABASE_ANON_KEY || '';

// Check if credentials are correct & available
export const isSupabaseConfigured = !!(supabaseUrl && supabaseAnonKey && supabaseUrl !== 'YOUR_SUPABASE_URL');

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

/**
 * SQL SCHEMA REKOMENDASI (Bisa disalin ke SQL Editor di Console Supabase):
 * 
 * -- 1. Data Guru
 * create table if not exists teacher (
 *   id text primary key,
 *   nuptk text unique not null,
 *   name text not null,
 *   subject text not null,
 *   status text not null
 * );
 * 
 * -- 2. Data Karyawan
 * create table if not exists employee (
 *   id text primary key,
 *   employee_id text unique not null,
 *   name text not null,
 *   position text not null,
 *   status text not null
 * );
 * 
 * -- 3. Data Murid
 * create table if not exists student (
 *   id text primary key,
 *   nisn text unique not null,
 *   name text not null,
 *   grade text not null,
 *   address text not null
 * );
 * 
 * -- 4. Transaksi Tabungan Murid
 * create table if not exists savings_transaction (
 *   id text primary key,
 *   student_id text not null references student(id) on delete cascade,
 *   student_name text not null,
 *   date date not null,
 *   type text not null check (type in ('SETOR', 'TARIK')),
 *   amount numeric not null check (amount > 0),
 *   description text
 * );
 * 
 * -- 5. Pencatatan Kas Keuangan Sekolah
 * create table if not exists financial_transaction (
 *   id text primary key,
 *   date date not null,
 *   type text not null check (type in ('PEMASUKAN', 'PENGELUARAN')),
 *   amount numeric not null check (amount > 0),
 *   description text not null
 * );
 */

// Easy utilities to map Supabase database columns if needed
export const dbMapper = {
  teacher: {
    fromDb: (row: any) => ({
      id: row.id,
      nuptk: row.nuptk,
      name: row.name,
      subject: row.subject,
      status: row.status,
    }),
    toDb: (data: any) => ({
      id: data.id,
      nuptk: data.nuptk,
      name: data.name,
      subject: data.subject,
      status: data.status,
    })
  },
  employee: {
    fromDb: (row: any) => ({
      id: row.id,
      employeeId: row.employee_id,
      name: row.name,
      position: row.position,
      status: row.status,
    }),
    toDb: (data: any) => ({
      id: data.id,
      employee_id: data.employeeId,
      name: data.name,
      position: data.position,
      status: data.status,
    })
  },
  student: {
    fromDb: (row: any) => ({
      id: row.id,
      nisn: row.nisn,
      name: row.name,
      grade: row.grade,
      address: row.address,
    }),
    toDb: (data: any) => ({
      id: data.id,
      nisn: data.nisn,
      name: data.name,
      grade: data.grade,
      address: data.address,
    })
  },
  savings: {
    fromDb: (row: any) => ({
      id: row.id,
      studentId: row.student_id,
      studentName: row.student_name,
      date: row.date,
      type: row.type,
      amount: Number(row.amount),
      description: row.description,
    }),
    toDb: (data: any) => ({
      id: data.id,
      student_id: data.studentId,
      student_name: data.studentName,
      date: data.date,
      type: data.type,
      amount: data.amount,
      description: data.description,
    })
  },
  finance: {
    fromDb: (row: any) => ({
      id: row.id,
      date: row.date,
      type: row.type,
      amount: Number(row.amount),
      description: row.description,
    }),
    toDb: (data: any) => ({
      id: data.id,
      date: data.date,
      type: data.type,
      amount: data.amount,
      description: data.description,
    })
  }
};
