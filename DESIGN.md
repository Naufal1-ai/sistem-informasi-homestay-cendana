---
name: Homestay Cendana Design System
description: Sistem desain antarmuka web mobile-first untuk reservasi tamu dan dasbor manajemen Homestay Cendana Kota Sawahlunto.
colors:
  primary: "#047857"
  primary-hover: "#065f46"
  primary-soft: "#ecfdf5"
  surface-bg: "#f8fafc"
  surface-card: "#ffffff"
  border-subtle: "#e2e8f0"
  text-primary: "#0f172a"
  text-secondary: "#475569"
  text-muted: "#64748b"
  status-warning-bg: "#fef3c7"
  status-warning-text: "#92400e"
  status-info-bg: "#dbeafe"
  status-info-text: "#1e40af"
  status-danger-bg: "#fee2e2"
  status-danger-text: "#991b1b"
typography:
  display:
    fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
    fontSize: "2.25rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.025em"
  heading:
    fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 700
    lineHeight: 1.3
  body:
    fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.6
rounded:
  md: "8px"
  lg: "12px"
  xl: "16px"
  full: "9999px"
spacing:
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.surface-card}"
    rounded: "{rounded.md}"
    padding: "10px 16px"
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
  card-surface:
    backgroundColor: "{colors.surface-card}"
    rounded: "{rounded.xl}"
    padding: "24px"
---

## Overview

Sistem desain **Homestay Cendana** memisahkan pendekatan visual berdasarkan mode pengguna:
- **Halaman Publik (`/`, `/kamar`, `/reservasi/*`, `/lacak`)**: Nuansa ramah, hangat, dan terpercaya dengan aksen hijau zamrud (*Emerald*) yang merepresentasikan kesejukan penginapan pegunungan Sawahlunto di atas kanvas bersih (`#f8fafc`).
- **Halaman Admin (`/login`, `/admin/*`)**: Antarmuka *Operate* yang ringkas, padat informasi, kontras tinggi, dan bebas distraksi untuk mempercepat verifikasi DP dan pemantauan kalender okupansi.

## Colors

- **Primary (`#047857` / Tailwind `emerald-700`)**: Tombol aksi utama (*Cek Ketersediaan*, *Pesan Sekarang*, *Konfirmasi DP Valid*, *Masuk ke Dasbor*), tautan aktif, dan ikon penanda fitur.
- **Primary Hover (`#065f46` / `emerald-800`)**: Status hover tombol utama.
- **Neutral Surfaces**: Latar halaman `#f8fafc` (`slate-50`), kartu putih `#ffffff`, garis batas lembut `#e2e8f0` (`slate-200`), teks utama `#0f172a` (`slate-900`), teks sekunder `#475569` (`slate-600`).
- **Semantic Status Badges**:
  - `MENUNGGU_DP`: Kuning hangat (`amber-100` / `amber-800`)
  - `MENUNGGU_VERIFIKASI`: Biru informatif (`blue-100` / `blue-800`)
  - `DIKONFIRMASI` / `LUNAS`: Hijau zamrud (`emerald-100` / `emerald-800`)
  - `DP_DITOLAK` / `DIBATALKAN`: Merah peringatan (`red-100` / `red-800`)

## Typography

- Menggunakan *system sans-serif stack* yang cepat dimuat (`NFR-01`: target $\le 3$ detik di jaringan seluler).
- **Hierarki**: Judul hero `text-3xl sm:text-4xl lg:text-5xl font-bold`, judul halaman `text-2xl font-bold`, sub-judul kartu `text-base font-bold`, teks isi `text-sm`, label metrik/badge `text-xs`, dan *countdown timer* / kode pesanan menggunakan `font-mono` atau `tracking-wide` agar mudah dipindai.

## Layout

- **Mobile-First Responsive (`NFR-14`)**: Seluruh halaman wajib bebas *horizontal overflow* mulai lebar `360px` (smartphone) hingga `1920px` (desktop).
- **Container**: Maksimal `max-w-6xl` (`1152px`) untuk halaman publik dan `max-w-7xl` (`1280px`) untuk dasbor/tabel admin dengan padding `px-4 sm:px-6`.
- **Grid**: Kolom tunggal di mobile (`grid-cols-1`), 2–3 kolom di tablet/desktop (`sm:grid-cols-2 lg:grid-cols-3`), serta *sticky sidebar* ringkasan biaya pada formulir pemesanan dan detail kamar.

## Elevation & Depth

- Kedalaman halus menggunakan border tipis (`border border-slate-200`) dan bayangan minimal (`shadow-sm` pada kartu, `shadow-md` pada bar pencarian hero) — tanpa efek *glassmorphism* berlebihan atau bayangan berat.

## Shapes

- **Kartu & Panel Utama**: `rounded-2xl` (`16px`) atau `rounded-xl` (`12px`).
- **Tombol, Input & Alert**: `rounded-lg` (`8px`).
- **Badge Status & Filter Pill**: `rounded-full`.

## Components

- **Navbar & AdminNav**: Sticky/clean top bar dengan menu dropdown hamburger di mobile (`< 768px`) dan navigasi horizontal di desktop.
- **RoomCard**: Rasio gambar atas seragam (`h-48`), badge tipe kamar (`AC`/`Non-AC`) di pojok kiri atas, chip fasilitas maksimal 4 item, tarif per malam + total estimasi, dan dua tombol seimbang (*Lihat Detail* + *Pesan Sekarang*).
- **Tabel Operasional Admin**: Dibungkus `overflow-x-auto` agar aman digeser di layar sempit, dengan kolom aksi kontekstual (`Lunasi`, `Check-In`, `Check-Out`).
- **Banner Feedback**: Alert sukses (`emerald-50`) dan error (`red-50`) selalu disertai ikon (`CheckCircle2` / `AlertCircle`) agar tidak bergantung pada warna saja.

## Do's and Don'ts

- **Do**: Selalu uji setiap halaman baru di viewport `360px` dan `1280px`; jaga konsistensi badge status reservasi sesuai enum di `AGENTS.md`.
- **Do**: Tampilkan informasi penting (*countdown* 5 jam, nominal DP, sisa tagihan, alasan penolakan wajib) secara eksplisit dan mudah terbaca.
- **Don't**: Jangan menggunakan tombol tanpa label yang jelas atau warna kontras rendah pada teks status.
- **Don't**: Jangan menambahkan animasi berat yang memperlambat waktu muat di perangkat seluler (`NFR-01`).
