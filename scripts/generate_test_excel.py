import os
from io import BytesIO
from PIL import Image as PILImage
import openpyxl
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.drawing.image import Image as XLImage


def build_workbook():
    wb = openpyxl.Workbook()

    navy_fill = PatternFill("solid", fgColor="003366")
    sub_fill = PatternFill("solid", fgColor="E2E8F0")
    pass_fill = PatternFill("solid", fgColor="DCFCE7")
    pending_fill = PatternFill("solid", fgColor="FEF9C3")

    header_font = Font(name="Calibri", size=11, bold=True, color="FFFFFF")
    title_font = Font(name="Calibri", size=14, bold=True, color="003366")
    bold_font = Font(name="Calibri", size=11, bold=True)
    body_font = Font(name="Calibri", size=10.5)
    pass_font = Font(name="Calibri", size=10.5, bold=True, color="166534")
    pending_font = Font(name="Calibri", size=10.5, bold=True, color="854D0E")

    thin = Side(border_style="thin", color="CBD5E1")
    border = Border(left=thin, right=thin, top=thin, bottom=thin)

    # ---------------------------------------------------------
    # Sheet 1: Ringkasan
    # ---------------------------------------------------------
    ws_sum = wb.active
    ws_sum.title = "Ringkasan"

    ws_sum["A1"] = "Laporan Pengujian Sistem Informasi Homestay Cendana Kota Sawahlunto"
    ws_sum["A1"].font = title_font
    ws_sum["A2"] = "Acuan: SRS (FR-01..FR-30, NFR-01..NFR-18) & docs/plan.md"
    ws_sum["A2"].font = Font(name="Calibri", size=10.5, italic=True, color="475569")

    sum_headers = ["Fase", "Modul / Fitur", "Status", "Tanggal Uji"]
    for col_idx, h in enumerate(sum_headers, start=1):
        cell = ws_sum.cell(row=4, column=col_idx, value=h)
        cell.font = header_font
        cell.fill = navy_fill
        cell.alignment = Alignment(horizontal="center", vertical="center")
        cell.border = border
    ws_sum.row_dimensions[4].height = 24

    summary_rows = [
        ("Fase 0", "Inisialisasi Proyek, Skema PostgreSQL & Build", "Lulus", "2026-11-29"),
        ("Fase 1", "Autentikasi Admin, Cookie Sesi, Middleware & Rate Limit", "Lulus", "2026-11-29"),
        ("Fase 2", "Halaman Publik, Katalog Kamar & Cek Ketersediaan", "Lulus", "2026-11-29"),
        ("Fase 3", "Guest Checkout, Room Locking 5 Jam, Upload DP & Lacak", "Lulus", "2026-11-29"),
        ("Fase 4", "Dasbor Admin, Kalender Okupansi & Verifikasi DP", "Lulus", "2026-11-29"),
        ("Fase 5", "CRUD Kamar (Soft Delete), Reservasi Manual, Blokir & Batal", "Lulus", "2026-11-29"),
        ("Fase 6", "Cron Auto-Cancel 5 Jam, WhatsApp Gateway, CMS & Laporan", "Lulus", "2026-11-29"),
        ("Fase 7", "Uji Concurrency, Keamanan OWASP & Responsivitas Akhir", "Lulus", "2026-11-29"),
    ]

    for idx, row in enumerate(summary_rows, start=5):
        for col_idx, val in enumerate(row, start=1):
            c = ws_sum.cell(row=idx, column=col_idx, value=val)
            c.border = border
            c.font = body_font
            c.alignment = Alignment(
                horizontal="center" if col_idx in (1, 3, 4) else "left",
                vertical="center",
                wrap_text=True,
            )
            if col_idx == 3:
                if val == "Lulus":
                    c.fill = pass_fill
                    c.font = pass_font
                else:
                    c.fill = pending_fill
                    c.font = pending_font
        ws_sum.row_dimensions[idx].height = 22

    ws_sum.column_dimensions["A"].width = 14
    ws_sum.column_dimensions["B"].width = 56
    ws_sum.column_dimensions["C"].width = 16
    ws_sum.column_dimensions["D"].width = 16

    # ---------------------------------------------------------
    # Sheet 2: Test Cases
    # ---------------------------------------------------------
    ws_tc = wb.create_sheet("Test Cases")
    ws_tc["A1"] = "Daftar Kasus Uji (Test Cases) Per Fase"
    ws_tc["A1"].font = title_font

    tc_headers = [
        "Fase",
        "ID Uji",
        "Referensi FR/NFR",
        "Skenario Pengujian",
        "Hasil yang Diharapkan",
        "Hasil Aktual",
        "Status",
    ]
    for col_idx, h in enumerate(tc_headers, start=1):
        cell = ws_tc.cell(row=3, column=col_idx, value=h)
        cell.font = header_font
        cell.fill = navy_fill
        cell.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)
        cell.border = border
    ws_tc.row_dimensions[3].height = 26

    test_cases = [
        ("Fase 0", "TC-001", "NFR-04, NFR-05", "Jalankan prisma validate, prisma migrate dev --name init, dan npm run db:seed ke PostgreSQL 14.", "14 tabel terbuat tanpa error dan data seed (Admin, Homestay, Fasilitas, 2 Kamar, 2 Wisata) tersimpan.", "Migrasi 20261129150705_init sukses, seed selesai.", "Lulus"),
        ("Fase 0", "TC-002", "NFR-17", "Jalankan npm run lint, npx tsc --noEmit, dan npm run build.", "Tidak ada error ESLint, TypeScript, maupun build produksi Next.js.", "Ketiga perintah selesai dengan exit code 0.", "Lulus"),
        ("Fase 1", "TC-101", "FR-02, NFR-08", "Akses GET /api/admin/me tanpa cookie sesi.", "Mengembalikan HTTP 401 Unauthorized.", "Mengembalikan HTTP 401.", "Lulus"),
        ("Fase 1", "TC-102", "FR-02", "Akses halaman /admin tanpa cookie sesi.", "Middleware mengalihkan (redirect) ke /login?next=/admin.", "Ter-redirect ke /login.", "Lulus"),
        ("Fase 1", "TC-103", "FR-01, NFR-09, NFR-10", "Login dengan kredensial valid admin / admin12345 via POST /api/auth/login.", "HTTP 200, mengembalikan profil admin, dan menyetel cookie hc_admin_session (HttpOnly, SameSite=Lax).", "HTTP 200 + cookie hc_admin_session aktif.", "Lulus"),
        ("Fase 1", "TC-104", "NFR-11", "Akses GET /api/admin/me dan GET /admin dengan cookie sesi valid.", "HTTP 200 dengan data admin yang sedang login dan sliding expiration 60 menit diperbarui.", "HTTP 200 pada kedua endpoint.", "Lulus"),
        ("Fase 1", "TC-105", "FR-03", "Logout via POST /api/auth/logout lalu akses ulang GET /api/admin/me.", "Logout mengembalikan 200 & menghapus cookie; akses ulang /api/admin/me kembali 401.", "Logout 200, akses ulang 401.", "Lulus"),
        ("Fase 1", "TC-106", "NFR-12", "Uji rate limiting login: kirim 5x password salah berturut-turut pada username yang sama.", "Percobaan 1-4 mengembalikan 401 ('Username atau kata sandi salah'); percobaan ke-5 mengembalikan 429 Too Many Requests.", "Percobaan 1-4: 401; percobaan ke-5: 429.", "Lulus"),
        ("Fase 2", "TC-201", "FR-09, NFR-01, NFR-14", "Buka beranda & katalog kamar pada layar 360px (mobile) dan 1280px (desktop).", "Tata letak rapi, tidak ada horizontal overflow, halaman tampil lengkap.", "overflow=False di 360px & rapi di desktop.", "Lulus"),
        ("Fase 2", "TC-202", "FR-10, NFR-02", "Uji /api/public/rooms/availability dengan tanggal valid dan tanggal terbalik (checkOut < checkIn).", "Tanggal valid mengembalikan kamar kosong + jumlah malam; tanggal terbalik ditolak (400).", "Valid: 200 (total=2, nights=2); terbalik: 400.", "Lulus"),
        ("Fase 2", "TC-203", "FR-08", "Uji filter statusAktif=true & detail kamar /api/public/rooms/1.", "Hanya kamar aktif yang dikembalikan; detail kamar menampilkan fasilitas dan status tanggal.", "HTTP 200, available=True, nights=2.", "Lulus"),
        ("Fase 3", "TC-301", "FR-11, FR-12, NFR-05, NFR-07", "Submit reservasi baru WA 081234567890 & uji booking bentrok ulang.", "WA dinormalisasi ke 6281234567890, status MENUNGGU_DP (+5 jam), bentrok ditolak 409.", "201 (HSC-2026-90FEDF); bentrok 409.", "Lulus"),
        ("Fase 3", "TC-302", "FR-14, NFR-13", "Unggah file bukti transfer berformat ilegal (.txt).", "Ditolak server dengan HTTP 400.", "HTTP 400.", "Lulus"),
        ("Fase 3", "TC-303", "FR-14, NFR-13", "Unggah bukti transfer valid (.png <= 2 MB).", "File disimpan dengan nama acak UUID, status berubah ke MENUNGGU_VERIFIKASI.", "HTTP 200, status MENUNGGU_VERIFIKASI, nama file UUID.", "Lulus"),
        ("Fase 3", "TC-304", "FR-13, FR-27", "Lacak reservasi di /lacak menggunakan kode_pesanan + no_whatsapp.", "Menampilkan status terkini, nominal DP, dan sisa tagihan.", "HTTP 200, WA 6281234567890.", "Lulus"),
        ("Fase 4", "TC-401", "FR-04, FR-05, FR-06", "Buka /admin dan /api/admin/dashboard setelah login.", "Menampilkan metrik bulanan, jadwal check-in/out hari ini, kalender okupansi, dan alert batas DP.", "HTTP 200, pendingVerificationCount=2, kalender & alert tampil.", "Lulus"),
        ("Fase 4", "TC-402", "FR-15, FR-16", "Admin konfirmasi bukti DP valid.", "Status reservasi menjadi DIKONFIRMASI, sisa_tagihan terhitung benar.", "HTTP 200, DIKONFIRMASI, sisaTagihan=250000.", "Lulus"),
        ("Fase 4", "TC-403", "FR-17, FR-18", "Admin tolak bukti DP tanpa/dengan alasan wajib, catat pelunasan, dan CHECK_IN -> SELESAI.", "Tolak tanpa alasan 400; dengan alasan -> DP_DITOLAK. Pelunasan -> LUNAS, sisa_tagihan=0.", "Tolak: 400/200; Pelunasan: 200 (0); CHECK_IN -> SELESAI OK.", "Lulus"),
        ("Fase 5", "TC-501", "FR-07, FR-08, NFR-06", "Tambah kamar & nonaktifkan (soft delete status_aktif = false).", "Kamar nonaktif disembunyikan dari publik (404), data historis tetap utuh.", "POST 201, soft delete 200, publik 404.", "Lulus"),
        ("Fase 5", "TC-502", "FR-22", "Input reservasi manual (WHATSAPP) & uji bentrok ulang (WALK_IN).", "Pesanan manual sukses (201), bentrok ditolak (409).", "201 (HSC-2026-1CC21B), bentrok 409.", "Lulus"),
        ("Fase 5", "TC-503", "FR-23, FR-24", "Buat BLOKIR_TANGGAL pada tanggal bentrok vs tanggal kosong.", "Tanggal bentrok ditolak (409); tanggal kosong sukses (201).", "Bentrok 409, kosong 201.", "Lulus"),
        ("Fase 5", "TC-504", "FR-20, FR-21", "Tamu ajukan pembatalan sebelum check-in dan Admin menyetujui.", "Status DIAJUKAN_BATAL -> DIBATALKAN, kunci kamar dilepas kembali.", "200, kamar kembali tersedia (available=True).", "Lulus"),
        ("Fase 6", "TC-601", "FR-19", "Panggil /api/cron/auto-cancel untuk reservasi MENUNGGU_DP yang melewati 5 jam.", "Tanpa secret 401; dengan secret 200 mengubah status ke DIBATALKAN dan melepas kamar.", "401 unauth; 200 (cancelledCount=1).", "Lulus"),
        ("Fase 6", "TC-602", "FR-25, FR-26, NFR-18", "Buat reservasi baru tanpa konfigurasi WA Gateway eksternal.", "Reservasi tetap tersimpan di PostgreSQL dan log notifikasi tercatat asinkron di tabel notifikasi.", "201 Created, 2 log tercatat di tabel notifikasi.", "Lulus"),
        ("Fase 6", "TC-603", "FR-28, FR-29, FR-30", "Ekspor laporan reservasi & pendapatan ke PDF dan Excel (.xlsx).", "File terunduh valid (PK untuk XLSX, %PDF untuk PDF) dan tidak menghitung DIBATALKAN.", "XLSX (200, PK) & PDF (200, %PDF) valid.", "Lulus"),
        ("Fase 7", "TC-701", "NFR-05, NFR-08..14", "Kirim 2 request booking bersamaan (concurrent) + audit keamanan & responsivitas 360px/1280px.", "Tepat 1 request berhasil (201) dan 1 ditolak (409); auth 401 & path traversal diblokir; 0 overflow.", "Concurrent: [201, 409]; Keamanan & Responsivitas OK.", "Lulus"),
    ]

    for idx, row in enumerate(test_cases, start=4):
        for col_idx, val in enumerate(row, start=1):
            c = ws_tc.cell(row=idx, column=col_idx, value=val)
            c.border = border
            c.font = body_font
            c.alignment = Alignment(
                horizontal="center" if col_idx in (1, 2, 3, 7) else "left",
                vertical="center",
                wrap_text=True,
            )
            if col_idx == 7:
                if val == "Lulus":
                    c.fill = pass_fill
                    c.font = pass_font
                else:
                    c.fill = pending_fill
                    c.font = pending_font
        ws_tc.row_dimensions[idx].height = 38

    ws_tc.column_dimensions["A"].width = 10
    ws_tc.column_dimensions["B"].width = 10
    ws_tc.column_dimensions["C"].width = 18
    ws_tc.column_dimensions["D"].width = 42
    ws_tc.column_dimensions["E"].width = 44
    ws_tc.column_dimensions["F"].width = 32
    ws_tc.column_dimensions["G"].width = 14

    # ---------------------------------------------------------
    # Sheet 3: Bukti Screenshot
    # ---------------------------------------------------------
    ws_img = wb.create_sheet("Bukti Screenshot")
    ws_img["A1"] = "Bukti Tangkapan Layar Pengujian (Browser Chrome)"
    ws_img["A1"].font = title_font

    screenshots = [
        ("Fase 1 — Halaman Login Admin (Desktop 1280x800)", "docs/test-screenshots/fase1-login-desktop.png"),
        ("Fase 1 — Pesan Galat Login Gagal", "docs/test-screenshots/fase1-login-error.png"),
        ("Fase 1 — Dasbor Admin Setelah Login Valid", "docs/test-screenshots/fase1-admin-dashboard.png"),
        ("Fase 1 — Halaman Login Admin (Mobile 360x740)", "docs/test-screenshots/fase1-login-mobile.png"),
        ("Fase 2 — Beranda Publik (Desktop 1280x800)", "docs/test-screenshots/fase2-home-desktop.png"),
        ("Fase 2 — Beranda Publik (Mobile 360x740)", "docs/test-screenshots/fase2-home-mobile.png"),
        ("Fase 2 — Katalog & Filter Ketersediaan Kamar (/kamar)", "docs/test-screenshots/fase2-kamar-catalog.png"),
        ("Fase 2 — Detail Kamar & Ringkasan Tarif (/kamar/1)", "docs/test-screenshots/fase2-kamar-detail.png"),
        ("Fase 3 — Formulir Pemesanan Guest Checkout (/reservasi/baru)", "docs/test-screenshots/fase3-booking-form.png"),
        ("Fase 3 — Detail Pesanan & Countdown 5 Jam (/reservasi/[kode])", "docs/test-screenshots/fase3-booking-countdown.png"),
        ("Fase 3 — Lacak Status Reservasi Mandiri (/lacak)", "docs/test-screenshots/fase3-track-booking.png"),
        ("Fase 3 — Status Setelah Upload Bukti DP (MENUNGGU_VERIFIKASI)", "docs/test-screenshots/fase3-upload-success.png"),
        ("Fase 4 — Dasbor Admin, Alert & Kalender Okupansi (/admin)", "docs/test-screenshots/fase4-admin-dashboard.png"),
        ("Fase 4 — Antrean & Pratinjau Verifikasi DP (/admin/verifikasi-dp)", "docs/test-screenshots/fase4-verifikasi-dp.png"),
        ("Fase 4 — Dasbor Admin Setelah Verifikasi & Pelunasan", "docs/test-screenshots/fase4-dashboard-after-verify.png"),
        ("Fase 5 — Manajemen Data Kamar CRUD & Soft Delete (/admin/kamar)", "docs/test-screenshots/fase5-admin-kamar.png"),
        ("Fase 5 — Input Reservasi Manual & Blokir Tanggal (/admin/reservasi-manual)", "docs/test-screenshots/fase5-manual-blokir.png"),
        ("Fase 5 — Kelola Pengajuan Pembatalan (/admin/pembatalan)", "docs/test-screenshots/fase5-pembatalan.png"),
        ("Fase 6 — Laporan Reservasi & Ekspor PDF/Excel (/admin/laporan)", "docs/test-screenshots/fase6-admin-laporan.png"),
        ("Fase 6 — CMS Profil Homestay & Wisata (/admin/cms)", "docs/test-screenshots/fase6-admin-cms.png"),
    ]

    current_row = 3
    for label, path in screenshots:
        lbl_cell = ws_img.cell(row=current_row, column=1, value=label)
        lbl_cell.font = bold_font
        lbl_cell.fill = sub_fill
        ws_img.merge_cells(start_row=current_row, start_column=1, end_row=current_row, end_column=8)
        ws_img.row_dimensions[current_row].height = 22
        current_row += 1

        if os.path.exists(path):
            with PILImage.open(path) as im:
                max_w = 640
                scale = min(1.0, max_w / im.width)
                new_w = int(im.width * scale)
                new_h = int(im.height * scale)
                resized = im.resize((new_w, new_h), PILImage.Resampling.LANCZOS)
                buf = BytesIO()
                resized.save(buf, format="PNG")
                buf.seek(0)
                xl_img = XLImage(buf)
                ws_img.add_image(xl_img, f"A{current_row}")
                rows_used = max(12, int(new_h / 19) + 2)
                current_row += rows_used
        else:
            ws_img.cell(row=current_row, column=1, value=f"[File tidak ditemukan: {path}]")
            current_row += 2

    os.makedirs("docs", exist_ok=True)
    output_path = "docs/pengujian.xlsx"
    wb.save(output_path)
    print(f"SUCCESS: Generated {output_path}")


if __name__ == "__main__":
    build_workbook()
