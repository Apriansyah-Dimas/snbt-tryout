# SNBT Tryout Platform

Platform tryout online untuk persiapan UTBK-SNBT dengan sistem per-subtest, timer real-time, dan analisis hasil yang detail.

![SNBT Tryout](https://img.shields.io/badge/SNBT-Tryout-10b981?style=for-the-badge)
![Next.js](https://img.shields.io/badge/Next.js-16-black?style=for-the-badge)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?style=for-the-badge)
![SQLite](https://img.shields.io/badge/SQLite-3-003B57?style=for-the-badge)

## Fitur Utama

### Untuk Peserta (User)
- **Landing Page Modern** dengan design hijau yang fresh
- **7 Subtest Lengkap** sesuai standar SNBT:
  - Penalaran Umum (PU)
  - Pengetahuan dan Pemahaman Umum (PPU)
  - Pemahaman Bacaan dan Menulis (PBM)
  - Penalaran Matematika (TPS)
  - Literasi Bahasa Indonesia (LBI)
  - Literasi Bahasa Inggris (LBE)
  - Penalaran Matematika (Literasi)
- **Tryout Per Subtest** - Kerjakan satu subtest per sesi
- **Timer Real-time** dengan visual warning
- **Navigasi Soal** yang intuitif
- **Flag Soal** untuk menandai soal ragu-ragu
- **Hasil & Pembahasan** langsung setelah submit
- **Riwayat Tryout** untuk tracking progress

### Untuk Admin
- **Dashboard Admin** dengan statistik lengkap
- **Manajemen Pengguna** - Create & Delete user (tanpa registrasi publik)
- **Bank Soal** - CRUD soal dengan support gambar
- **Manajemen Tryout** - Buat tryout dengan memilih soal dari bank soal
- **Jumlah Soal Fleksibel** - Tidak dibatasi 20 soal
- **Waktu Customizable** - Set waktu per tryout

## Teknologi Stack

- **Framework**: Next.js 16 dengan App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS dengan Design System kustom
- **Database**: SQLite dengan better-sqlite3
- **Auth**: NextAuth.js dengan Credentials Provider
- **Animation**: Framer Motion
- **Icons**: Lucide React

## Struktur Database

### Tabel Utama
1. **users** - Data pengguna (admin & user)
2. **subtests** - Master data 7 subtest SNBT
3. **questions** - Bank soal dengan support gambar
4. **tryout_packages** - Paket tryout yang dapat dikerjakan
5. **tryout_questions** - Relasi soal dengan tryout
6. **user_tryout_sessions** - Sesi pengerjaan tryout
7. **user_answers** - Jawaban peserta

## Cara Menjalankan

### 1. Clone & Install
```bash
cd snbt-tryout
npm install
```

### 2. Environment Variables
File `.env.local` sudah tersedia dengan konfigurasi default:
```env
NEXTAUTH_SECRET=snbt-tryout-secret-key-change-in-production
NEXTAUTH_URL=http://localhost:3000
```

### 3. Jalankan Development Server
```bash
npm run dev
```
Buka http://localhost:3000

### 4. Build Production
```bash
npm run build
npm start
```

## Akun Default

### Admin
- **Username**: `admin`
- **Password**: `admin123`

Admin dapat:
- Membuat user baru
- Menambah soal ke bank soal
- Membuat paket tryout
- Melihat statistik dan riwayat

### User
User hanya bisa dibuat oleh admin melalui panel admin. Tidak ada fitur registrasi publik.

## Alur Penggunaan

### Admin Flow
1. Login sebagai admin
2. Buat user baru di menu "Pengguna"
3. Tambah soal di menu "Bank Soal"
4. Buat tryout di menu "Tryout" dengan memilih soal dari bank soal
5. Publish tryout agar user dapat mengerjakan

### User Flow
1. Login dengan akun yang dibuatkan admin
2. Pilih tryout yang tersedia di dashboard
3. Kerjakan soal dengan timer
4. Submit dan lihat hasil + pembahasan
5. Lihat riwayat di dashboard

## Design System

### Warna
- **Primary**: Emerald Green (#10b981)
- **Secondary**: Teal (#14b8a6)
- **Neutral**: Gray dengan green tint
- **Semantic**: Success, Warning, Error, Info

### Typography
- **Display**: Plus Jakarta Sans
- **Body**: Inter
- **Type Scale**: Fluid sizing dengan clamp()

### Spacing
- Menggunakan fluid spacing scale
- Consistent rhythm dan hierarchy

## API Routes

### Auth
- `POST /api/auth/[...nextauth]` - NextAuth.js handler

### Admin API
- `GET /api/admin/users` - Get all users

### Server Actions
- `src/actions/admin.ts` - Admin operations
- `src/actions/tryout.ts` - Tryout operations
- `src/actions/session.ts` - Session operations

## Fitur Keamanan

- Password hashing dengan bcrypt
- Session-based authentication dengan JWT
- SQL injection protection via parameterized queries
- Role-based access control (RBAC)
- CSRF protection via NextAuth

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Kontribusi

Project ini dibuat sebagai platform tryout SNBT yang lengkap dengan fitur:
- Modern UI dengan animasi smooth
- Responsive design untuk mobile dan desktop
- Sistem per-subtest sesuai kebutuhan
- Manajemen konten yang mudah untuk admin

## Lisensi

MIT License - Feel free to use and modify!

---

**Dibuat dengan untuk persiapan SNBT yang lebih baik!**
