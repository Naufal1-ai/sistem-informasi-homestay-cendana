import os
import subprocess
import docx
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_ALIGN_VERTICAL
from docx.oxml import parse_xml, OxmlElement
from docx.oxml.ns import nsdecls, qn

def create_srs_document():
    doc = docx.Document()

    # 1. Page Setup (A4, Standard Academic Margins: Top 3cm, Bottom 3cm, Left 3.5cm, Right 3cm)
    section = doc.sections[0]
    section.page_width = Inches(8.27)
    section.page_height = Inches(11.69)
    section.top_margin = Inches(1.18)      # 3.0 cm
    section.bottom_margin = Inches(1.18)   # 3.0 cm
    section.left_margin = Inches(1.38)     # 3.5 cm
    section.right_margin = Inches(1.18)    # 3.0 cm

    # Base Styles
    normal_style = doc.styles['Normal']
    normal_font = normal_style.font
    normal_font.name = 'Times New Roman'
    normal_font.size = Pt(12)
    normal_font.color.rgb = RGBColor(0, 0, 0)
    normal_style.paragraph_format.line_spacing = 1.15
    normal_style.paragraph_format.space_after = Pt(4)

    def set_cell_background(cell, fill_hex):
        shd = parse_xml(f'<w:shd {nsdecls("w")} w:fill="{fill_hex}"/>')
        cell._tc.get_or_add_tcPr().append(shd)

    def set_cell_margins(cell, top=100, bottom=100, left=150, right=150):
        tcPr = cell._tc.get_or_add_tcPr()
        tcMar = parse_xml(f'<w:tcMar {nsdecls("w")}><w:top w:w="{top}" w:type="dxa"/><w:bottom w:w="{bottom}" w:type="dxa"/><w:left w:w="{left}" w:type="dxa"/><w:right w:w="{right}" w:type="dxa"/></w:tcMar>')
        tcPr.append(tcMar)

    def add_heading_1(text):
        p = doc.add_paragraph()
        p.paragraph_format.space_before = Pt(18)
        p.paragraph_format.space_after = Pt(6)
        p.paragraph_format.keep_with_next = True
        run = p.add_run(text)
        run.font.name = 'Times New Roman'
        run.font.size = Pt(14)
        run.font.bold = True
        run.font.color.rgb = RGBColor(0, 51, 102) # Formal Navy
        return p

    def add_heading_2(text):
        p = doc.add_paragraph()
        p.paragraph_format.space_before = Pt(14)
        p.paragraph_format.space_after = Pt(4)
        p.paragraph_format.keep_with_next = True
        run = p.add_run(text)
        run.font.name = 'Times New Roman'
        run.font.size = Pt(12.5)
        run.font.bold = True
        run.font.color.rgb = RGBColor(20, 20, 20)
        return p

    def add_heading_3(text):
        p = doc.add_paragraph()
        p.paragraph_format.space_before = Pt(10)
        p.paragraph_format.space_after = Pt(2)
        p.paragraph_format.keep_with_next = True
        run = p.add_run(text)
        run.font.name = 'Times New Roman'
        run.font.size = Pt(12)
        run.font.bold = True
        run.font.italic = True
        run.font.color.rgb = RGBColor(40, 40, 40)
        return p

    def add_body_p(text, bold_prefix="", italic_prefix=""):
        p = doc.add_paragraph()
        p.paragraph_format.line_spacing = 1.15
        p.paragraph_format.space_after = Pt(4)
        p.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
        if bold_prefix:
            r_b = p.add_run(bold_prefix)
            r_b.font.name = 'Times New Roman'
            r_b.font.size = Pt(12)
            r_b.font.bold = True
        if italic_prefix:
            r_i = p.add_run(italic_prefix)
            r_i.font.name = 'Times New Roman'
            r_i.font.size = Pt(12)
            r_i.font.italic = True
        r_t = p.add_run(text)
        r_t.font.name = 'Times New Roman'
        r_t.font.size = Pt(12)
        return p

    def add_bullet_p(text, bold_prefix=""):
        p = doc.add_paragraph(style='List Bullet')
        p.paragraph_format.line_spacing = 1.15
        p.paragraph_format.space_after = Pt(3)
        p.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
        if bold_prefix:
            r_b = p.add_run(bold_prefix)
            r_b.font.name = 'Times New Roman'
            r_b.font.size = Pt(12)
            r_b.font.bold = True
        r_t = p.add_run(text)
        r_t.font.name = 'Times New Roman'
        r_t.font.size = Pt(12)
        return p

    def add_image_figure(img_path, caption, max_width_in=5.6):
        if os.path.exists(img_path):
            p_img = doc.add_paragraph()
            p_img.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.CENTER
            p_img.paragraph_format.space_before = Pt(8)
            p_img.paragraph_format.space_after = Pt(4)
            p_img.paragraph_format.keep_with_next = True
            run = p_img.add_run()
            run.add_picture(img_path, width=Inches(max_width_in))
            
            p_cap = doc.add_paragraph()
            p_cap.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.CENTER
            p_cap.paragraph_format.space_after = Pt(10)
            r_cap = p_cap.add_run(caption)
            r_cap.font.name = 'Times New Roman'
            r_cap.font.size = Pt(10.5)
            r_cap.font.italic = True
            r_cap.font.bold = True
        else:
            add_body_p(f"[Gambar tidak ditemukan di path: {img_path}]")

    # ==========================================
    # COVER PAGE
    # ==========================================
    p_cov_space1 = doc.add_paragraph()
    p_cov_space1.paragraph_format.space_before = Pt(24)

    p_doc_type = doc.add_paragraph()
    p_doc_type.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r = p_doc_type.add_run("Software Requirements Specification\nuntuk")
    r.font.name = 'Times New Roman'
    r.font.size = Pt(16)
    r.font.bold = True

    p_title = doc.add_paragraph()
    p_title.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_title.paragraph_format.space_before = Pt(18)
    p_title.paragraph_format.space_after = Pt(12)
    r = p_title.add_run("HOMESTAY CENDANA")
    r.font.name = 'Times New Roman'
    r.font.size = Pt(22)
    r.font.bold = True
    r.font.color.rgb = RGBColor(0, 51, 102)

    p_sub = doc.add_paragraph()
    p_sub.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_sub.paragraph_format.space_after = Pt(36)
    r = p_sub.add_run("Sistem Informasi Reservasi dan Manajemen Homestay Cendana\nKota Sawahlunto Berbasis Web")
    r.font.name = 'Times New Roman'
    r.font.size = Pt(14)
    r.font.italic = True

    p_ver = doc.add_paragraph()
    p_ver.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_ver.paragraph_format.space_after = Pt(48)
    r = p_ver.add_run("Version 1.1 approved (Revisi Lengkap)")
    r.font.name = 'Times New Roman'
    r.font.size = Pt(12)
    r.font.bold = True

    p_by = doc.add_paragraph()
    p_by.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_by.paragraph_format.line_spacing = 1.3
    r = p_by.add_run("Disusun Oleh:\n")
    r.font.bold = True
    r.font.size = Pt(12)
    r = p_by.add_run("Naufal\n")
    r.font.bold = True
    r.font.size = Pt(13)
    r = p_by.add_run("NIM: 2411083014\n\n")
    r.font.size = Pt(12)
    r = p_by.add_run("Program Studi D-4 Teknologi Rekayasa Perangkat Lunak\n")
    r.font.bold = True
    r.font.size = Pt(12)
    r = p_by.add_run("Jurusan Teknologi Informasi\nPoliteknik Negeri Padang\n2026")
    r.font.bold = True
    r.font.size = Pt(12)

    doc.add_page_break()

    # ==========================================
    # DAFTAR ISI
    # ==========================================
    p_toc_title = doc.add_paragraph()
    p_toc_title.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_toc_title.paragraph_format.space_after = Pt(16)
    r = p_toc_title.add_run("DAFTAR ISI")
    r.font.name = 'Times New Roman'
    r.font.size = Pt(14)
    r.font.bold = True

    toc_items = [
        ("1. Introduction", "3"),
        ("   1.1 Purpose", "3"),
        ("   1.2 Document Conventions", "3"),
        ("   1.3 Product Scope", "3"),
        ("   1.4 Referensi", "4"),
        ("2. Overall Description", "5"),
        ("   2.1 Product Perspective", "5"),
        ("   2.2 Product Function", "5"),
        ("   2.3 User Classes and Characteristics", "6"),
        ("   2.4 Design and Implementation Constraints", "6"),
        ("   2.5 User Documentation", "7"),
        ("   2.6 Assumptions and Dependencies", "7"),
        ("3. External Interface Requirements", "8"),
        ("   3.1 User Interfaces", "8"),
        ("   3.2 Hardware Interfaces", "8"),
        ("   3.3 Software Interface", "8"),
        ("   3.4 Communications Interfaces", "8"),
        ("4. System Features (Kebutuhan Fungsional FR-01 s.d. FR-30)", "9"),
        ("5. Other Nonfunctional Requirements (NFR-01 s.d. NFR-18)", "14"),
        ("   5.1 Performance Requirements", "14"),
        ("   5.2 Safety & Data Integrity Requirements", "14"),
        ("   5.3 Security Requirements", "15"),
        ("   5.4 Software Quality Attributes", "15"),
        ("   5.5 Business Rules", "16"),
        ("   5.6 Other Requirements", "17"),
        ("Appendix A: Glossary", "18"),
        ("Appendix B: Analysis Models", "19"),
        ("   B.1 Daftar Use Case Terstruktur", "19"),
        ("   B.2 Prioritas Kebutuhan (MoSCoW)", "20"),
        ("   B.3 Use Case Diagram (Revisi)", "21"),
        ("   B.4 BPMN As-Is (2 Swimlane)", "22"),
        ("   B.5 BPMN To-Be (3 Swimlane)", "23"),
        ("   B.6 Activity Diagram (AD-01 s.d. AD-04)", "24"),
        ("   B.7 Tabel Relasi (Physical Data Model) & ERD", "27"),
        ("   B.8 Class Diagram (Public +)", "29"),
        ("   B.9 Sequence Diagram (SQ-01 s.d. SQ-08)", "30"),
        ("   B.10 Wireframe Antarmuka Sistem (WF01 s.d. WF12)", "35"),
        ("Appendix C: To Be Determined List", "41")
    ]

    for title, pg in toc_items:
        p_t = doc.add_paragraph()
        p_t.paragraph_format.line_spacing = 1.15
        p_t.paragraph_format.space_after = Pt(2)
        r1 = p_t.add_run(title)
        r1.font.name = 'Times New Roman'
        r1.font.size = Pt(11)
        if not title.startswith("   "):
            r1.font.bold = True
        
        dots_len = max(3, 85 - len(title) * 2)
        r_dots = p_t.add_run(" " + ". " * dots_len + " ")
        r_dots.font.name = 'Times New Roman'
        r_dots.font.size = Pt(9)
        r_dots.font.color.rgb = RGBColor(150, 150, 150)
        
        r2 = p_t.add_run(pg)
        r2.font.name = 'Times New Roman'
        r2.font.size = Pt(11)
        if not title.startswith("   "):
            r2.font.bold = True

    doc.add_page_break()

    # ==========================================
    # 1. INTRODUCTION
    # ==========================================
    add_heading_1("1. Introduction")

    add_heading_2("1.1 Purpose")
    add_body_p(
        "Dokumen Software Requirements Specification (SRS) ini disusun untuk merumuskan secara terperinci "
        "seluruh kebutuhan fungsional (FR-01 s.d. FR-30), kebutuhan non-fungsional (NFR-01 s.d. NFR-18), batasan perancangan arsitektur, "
        "dan model analisis berorientasi objek untuk pengembangan Sistem Informasi Reservasi dan Manajemen Homestay Cendana "
        "Kota Sawahlunto Berbasis Web. Dokumen ini menjadi acuan tunggal yang komprehensif bagi tim pengembang dalam "
        "mengimplementasikan sistem, bagi pemilik penginapan (Homestay Cendana) dalam proses verifikasi operasional harian, "
        "serta sebagai instrumen evaluasi akademik utama dalam mata kuliah Proyek Rekayasa Perangkat Lunak pada Program Studi "
        "D-4 Teknologi Rekayasa Perangkat Lunak, Jurusan Teknologi Informasi, Politeknik Negeri Padang."
    )

    add_heading_2("1.2 Document Conventions")
    add_body_p("Konvensi penulisan dan penomoran dalam dokumen spesifikasi kebutuhan ini diatur sebagai berikut:")
    add_bullet_p("Menggunakan format FR-XX (FR-01 s.d. FR-30), merepresentasikan kebutuhan fungsional spesifik sistem.", bold_prefix="Penomoran Kebutuhan Fungsional (Functional Requirements): ")
    add_bullet_p("Menggunakan format NFR-XX (NFR-01 s.d. NFR-18), merepresentasikan tolok ukur kualitas teknis, kinerja, integritas data, dan keamanan.", bold_prefix="Penomoran Kebutuhan Non-Fungsional (Non-Functional Requirements): ")
    add_bullet_p("Menggunakan format BR-XX, merepresentasikan aturan dan kebijakan operasional bisnis Homestay Cendana.", bold_prefix="Penomoran Aturan Bisnis (Business Rules): ")
    add_bullet_p("Menggunakan kode UC-XX (Use Case), AD-XX (Activity Diagram), SQ-XX (Sequence Diagram), dan WF-XX (Wireframe).", bold_prefix="Penomoran Diagram Pemodelan UML & Antarmuka: ")
    add_bullet_p("Mengadopsi standar MoSCoW: High / Must Have (esensial mutlak), Medium / Should Have (penting dengan nilai tambah tinggi), Low / Could Have (pelengkap), dan Won't Have (tahap lanjutan).", bold_prefix="Penetapan Skala Prioritas: ")

    add_heading_2("1.3 Product Scope")
    add_body_p(
        "Sistem Informasi Homestay Cendana merupakan perangkat lunak berbasis web yang mengotomasi dan mengintegrasikan "
        "seluruh proses bisnis pemesanan kamar dan manajemen operasional penginapan. Ruang lingkup fungsional sistem meliputi:"
    )
    add_bullet_p("Penyajian profil penginapan, katalog tipe kamar (AC & Non-AC), tarif sewa, fasilitas, lokasi peta, dan artikel wisata Kota Sawahlunto.", bold_prefix="Katalog & Informasi Homestay: ")
    add_bullet_p("Pemesanan mandiri oleh calon tamu dengan alur Guest Checkout (tanpa mewajibkan pembuatan akun kata sandi) yang terintegrasi pengecekan ketersediaan kamar secara real-time bebas bentrok jadwal.", bold_prefix="Reservasi Online Bebas Akun: ")
    add_bullet_p("Penguncian kamar otomatis selama 5 (lima) jam sejak formulir diajukan untuk memberi kesempatan tamu mentransfer uang muka (DP) tanpa risiko diserobot orang lain.", bold_prefix="Mekanisme Room Locking (5 Jam): ")
    add_bullet_p("Penerbitan kode pesanan unik (misal: HSC-2026-XXXX) untuk instruksi transfer bank/QRIS, pelacakan status pesanan secara mandiri, dan validasi check-in.", bold_prefix="Penerbitan Kode Pesanan Unik: ")
    add_bullet_p("Fasilitas pengunggahan berkas bukti transfer DP/QRIS secara mandiri oleh tamu melalui halaman pelacakan pesanan.", bold_prefix="Unggah Bukti Pembayaran DP: ")
    add_bullet_p("Penjadwal server (scheduled background cron job) yang otomatis membatalkan reservasi dan melepas kunci kamar jika batas toleransi 5 jam terlewati tanpa unggahan bukti bayar.", bold_prefix="Pembatalan Otomatis (Auto-Cancel 5 Jam): ")
    add_bullet_p("Antarmuka admin untuk memvalidasi bukti pembayaran (konfirmasi DP diterima atau tolak bukti dengan alasan penolakan wajib) dan mencatat pelunasan saat check-in.", bold_prefix="Verifikasi Pembayaran Admin: ")
    add_bullet_p("Fasilitas admin untuk memasukkan data tamu yang datang melalui WhatsApp, telepon, OTA (Traveloka/Tiket.com), maupun walk-in dengan pencegahan bentrok kalender.", bold_prefix="Input Reservasi Manual Multi-Channel: ")
    add_bullet_p("Penyajian visualisasi jadwal kedatangan (check-in) dan kepulangan (check-out) dalam kalender interaktif untuk kesiapan kamar harian.", bold_prefix="Kalender Okupansi Interaktif: ")
    add_bullet_p("Modul kelola data kamar (tambah/edit/nonaktifkan) dan fitur blokir tanggal kamar tertentu untuk renovasi/pemeliharaan.", bold_prefix="Manajemen Kamar & Blokir Tanggal: ")
    add_bullet_p("Fasilitas tamu untuk mengajukan pembatalan sebelum jadwal check-in disertai alasan, yang memerlukan keputusan persetujuan dari admin.", bold_prefix="Kelola Pengajuan Pembatalan: ")
    add_bullet_p("Integrasi WhatsApp Gateway API untuk mendistribusikan notifikasi rincian pesanan, instruksi DP, verifikasi pembayaran, dan pembatalan otomatis secara instan.", bold_prefix="Notifikasi Otomatis WhatsApp Gateway: ")
    add_bullet_p("Fasilitas pengelolaan artikel informasi wisata Sawahlunto dan profil penginapan secara dinamis.", bold_prefix="Content Management System (CMS): ")
    add_bullet_p("Penyusunan laporan rekap transaksi dan pendapatan bersih terfilter periode tanggal yang dapat dicetak atau diekspor ke PDF/Excel.", bold_prefix="Rekapitulasi Laporan: ")

    add_heading_2("1.4 Referensi")
    add_bullet_p("IEEE Std 830-1998: IEEE Recommended Practice for Software Requirements Specifications.")
    add_bullet_p("Buku Pedoman Penyusunan Dokumen Tugas Akhir / Proyek Rekayasa Perangkat Lunak 2026, Program Studi D-4 Teknologi Rekayasa Perangkat Lunak, Jurusan Teknologi Informasi, Politeknik Negeri Padang.")
    add_bullet_p("Dokumen Hasil Observasi dan Wawancara Pemilik Homestay Cendana Kota Sawahlunto (Oktober - November 2026).")

    # ==========================================
    # 2. OVERALL DESCRIPTION
    # ==========================================
    add_heading_1("2. Overall Description")

    add_heading_2("2.1 Product Perspective")
    add_body_p(
        "Homestay Cendana merupakan salah satu akomodasi penginapan yang terletak strategis di Kota Sawahlunto, "
        "sebuah kota warisan dunia UNESCO. Selama ini, operasional pemesanan kamar masih mengandalkan pencatatan "
        "manual di buku agenda fisik serta komunikasi percakapan WhatsApp pribadi pemilik."
    )
    add_body_p(
        "Kondisi manual tersebut menimbulkan berbagai permasalahan: (1) Risiko tinggi terjadinya double-booking jadwal "
        "kamar saat pesanan datang bersamaan dari berbagai saluran; (2) Bukti transfer DP via chat WhatsApp rentan tertimbun "
        "atau terlambat dicek; (3) Tidak adanya batas waktu pembayaran membuat status kamar menggantung tanpa kepastian; "
        "(4) Tidak adanya kalender visual terpusat menyulitkan koordinasi pembersihan kamar; dan (5) Calon tamu harus berkali-kali "
        "bertanya via chat hanya untuk mengetahui ketersediaan kamar dan harga."
    )
    add_body_p(
        "Sistem Informasi Homestay Cendana hadir sebagai solusi komprehensif berbasis web untuk mengotomasi seluruh tahapan "
        "operasional: pengecekan ketersediaan kamar real-time, penguncian kamar 5 jam, verifikasi pembayaran terstruktur, "
        "kalender okupansi visual, serta notifikasi otomatis WhatsApp Gateway."
    )

    add_heading_2("2.2 Product Function")
    add_body_p("Fungsi-fungsi utama sistem diringkas sebagai berikut:")
    add_bullet_p("Menampilkan katalog kamar, foto, fasilitas, harga, dan artikel wisata Kota Sawahlunto.")
    add_bullet_p("Memvalidasi ketersediaan kamar secara instan berdasarkan tanggal masuk dan keluar.")
    add_bullet_p("Menyediakan pemesanan kamar mandiri (Guest Checkout) dan mengunci kamar selama 5 jam.")
    add_bullet_p("Menerbitkan Kode Pesanan unik dan instruksi pembayaran DP.")
    add_bullet_p("Menyediakan formulir unggah bukti transfer DP atau QRIS bagi tamu.")
    add_bullet_p("Membatalkan pesanan dan melepas kunci kamar secara otomatis jika melewati batas 5 jam.")
    add_bullet_p("Mengirim notifikasi resmi via WhatsApp Gateway secara otomatis kepada tamu dan admin.")
    add_bullet_p("Menyediakan antarmuka admin untuk memverifikasi pembayaran (konfirmasi valid atau tolak bukti).")
    add_bullet_p("Menyediakan form reservasi manual bagi admin untuk tamu walk-in/WhatsApp/OTA.")
    add_bullet_p("Menyajikan kalender interaktif jadwal masuk dan keluar tamu harian.")
    add_bullet_p("Menyediakan fitur blokir tanggal kamar tertentu untuk keperluan renovasi/pemeliharaan.")
    add_bullet_p("Mengelola pengajuan pembatalan reservasi oleh tamu yang belum check-in.")
    add_bullet_p("Mengelola artikel wisata dan profil homestay melalui modul CMS.")
    add_bullet_p("Menyajikan rekapitulasi data reservasi dan laporan keuangan pendapatan bersih.")

    add_heading_2("2.3 User Classes and Characteristics")
    add_body_p("Pengguna sistem dikelompokkan ke dalam 3 kelas pengguna sebagaimana dirinci pada Tabel 2.1:")

    table_uc = doc.add_table(rows=4, cols=3)
    table_uc.style = 'Table Grid'
    table_uc.alignment = WD_TABLE_ALIGNMENT.CENTER

    headers_uc = ["User Class", "Deskripsi Peran & Karakteristik", "Hak Akses Sistem"]
    for col_idx, h in enumerate(headers_uc):
        cell = table_uc.cell(0, col_idx)
        cell.text = h
        set_cell_background(cell, "EAEAEA")
        set_cell_margins(cell, top=120, bottom=120, left=150, right=150)
        p = cell.paragraphs[0]
        p.runs[0].font.name = 'Times New Roman'
        p.runs[0].font.bold = True
        p.runs[0].font.size = Pt(11)

    uc_data = [
        ("Pengunjung / Calon Tamu",
         "Wisatawan dan pelancong yang membutuhkan akomodasi di Sawahlunto. Mengakses sistem menggunakan smartphone atau laptop tanpa perlu mendaftar akun kata sandi.",
         "Melihat informasi homestay, mengecek ketersediaan kamar, melakukan reservasi online, mengunggah bukti transfer DP, melacak status pesanan menggunakan Kode Pesanan unik, serta mengajukan pembatalan reservasi."),
        ("Admin / Pemilik Homestay",
         "Pengelola operasional harian Homestay Cendana dengan literasi teknologi menengah.",
         "Login admin, mengakses dashboard analitik, memverifikasi bukti pembayaran DP, mencatat pelunasan saat check-in, menginput reservasi manual, melihat kalender okupansi, mengelola data kamar & blokir tanggal, mengelola pembatalan, mengelola CMS, dan mencetak laporan keuangan."),
        ("Penjadwal Sistem (Background Scheduler / Cron Job)",
         "Layanan proses komputasi otomatis di latar belakang server yang berjalan secara berkala.",
         "Mendeteksi reservasi berstatus MENUNGGU_DP yang melewati batas waktu 5 jam, mengeksekusi pembatalan otomatis, melepaskan kunci kamar ke ketersediaan publik, dan memicu notifikasi pembatalan via WhatsApp.")
    ]

    for row_idx, data in enumerate(uc_data, start=1):
        for col_idx, text in enumerate(data):
            cell = table_uc.cell(row_idx, col_idx)
            cell.text = text
            set_cell_margins(cell, top=100, bottom=100, left=150, right=150)
            p = cell.paragraphs[0]
            p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
            p.runs[0].font.name = 'Times New Roman'
            p.runs[0].font.size = Pt(10.5)

    doc.add_paragraph().paragraph_format.space_after = Pt(4)

    add_heading_2("2.4 Design and Implementation Constraints")
    add_bullet_p("Menggunakan arsitektur aplikasi web modern berbasis framework Next.js / TypeScript atau PHP MVC modern yang memisahkan lapisan antarmuka, rute logika kontrol, dan model data.", bold_prefix="Arsitektur Aplikasi: ")
    add_bullet_p("Menggunakan basis data relasional PostgreSQL dengan integritas referensial kuat (Foreign Keys, Triggers, ACID Transactions, dan Row-Locking concurrency).", bold_prefix="Basis Data Persisten: ")
    add_bullet_p("Antarmuka menerapkan Mobile-First Responsive Web Design dengan Tailwind CSS / CSS modern, optimal pada layar 360px hingga 1920px.", bold_prefix="Desain Antarmuka: ")
    add_bullet_p("Komunikasi pengiriman pesan menggunakan WhatsApp Gateway API berbasis protokol HTTPS terenkripsi.", bold_prefix="Layanan Notifikasi: ")

    add_heading_2("2.5 User Documentation")
    add_body_p(
        "Sistem dilengkapi petunjuk panduan kontekstual pada antarmuka web bagi tamu saat melakukan reservasi, "
        "menghitung sisa waktu transfer DP 5 jam, serta cara melacak status pesanan. Disediakan pula panduan pengoperasian "
        "dashboard bagi admin dalam memverifikasi bukti bayar dan mencatat tamu manual."
    )

    add_heading_2("2.6 Assumptions and Dependencies")
    add_bullet_p("Calon tamu memiliki nomor WhatsApp yang aktif untuk menerima kode pesanan dan pemberitahuan status.")
    add_bullet_p("Pengiriman notifikasi otomatis bergantung pada ketersediaan koneksi internet server dan kelancaran layanan API gateway WhatsApp.")
    add_bullet_p("Kebijakan pengembalian dana (refund) atas reservasi yang dibatalkan diselesaikan di luar sistem secara musyawarah manual langsung antara tamu dan pemilik.")

    # ==========================================
    # 3. EXTERNAL INTERFACE REQUIREMENTS
    # ==========================================
    add_heading_1("3. External Interface Requirements")

    add_heading_2("3.1 User Interfaces")
    add_body_p("Antarmuka pengguna sistem dirancang bersih dan responsif, terdiri dari:")
    add_bullet_p("Halaman Beranda, Katalog Kamar, Detail Kamar & Form Booking, Bukti Pemesanan Sementara (Countdown Timer 5 Jam), Pelacakan Status & Form Upload Bukti DP, serta Form Pengajuan Pembatalan.", bold_prefix="Antarmuka Pengunjung / Calon Tamu: ")
    add_bullet_p("Halaman Login Admin, Dashboard Ringkasan & Kalender Okupansi, Manajemen Reservasi, Detail Verifikasi Bukti Bayar, Form Reservasi Manual, Manajemen Kamar & Blokir Tanggal, Kelola Pembatalan, CMS Wisata & Profil, serta Rekapitulasi Laporan.", bold_prefix="Antarmuka Admin / Pemilik Homestay: ")

    add_heading_2("3.2 Hardware Interfaces")
    add_body_p("Sistem dapat diakses dari berbagai perangkat keras: smartphone (Android/iOS), tablet, laptop, dan komputer desktop yang memiliki peramban web modern.")

    add_heading_2("3.3 Software Interfaces")
    add_bullet_p("PostgreSQL Database Server: Menangani penyimpanan data persisten dengan transaksi ACID dan row-locking.", bold_prefix="Basis Data: ")
    add_bullet_p("WhatsApp Gateway API: Mengirimkan pesan notifikasi transaksi secara otomatis melalui endpoint HTTP POST berbasis JSON.", bold_prefix="Layanan Notifikasi: ")

    add_heading_2("3.4 Communications Interfaces")
    add_body_p("Seluruh pertukaran data antara klien dan server wajib menggunakan protokol HTTPS (TLS 1.2/1.3) guna mencegah penyadapan data identitas dan transaksi tamu.")

    # ==========================================
    # 4. SYSTEM FEATURES
    # ==========================================
    add_heading_1("4. System Features (Kebutuhan Fungsional FR-01 s.d. FR-30)")
    add_body_p(
        "Kebutuhan fungsional Sistem Informasi Homestay Cendana mencakup 30 butir spesifikasi (FR-01 s.d. FR-30) "
        "yang telah distandarisasi secara komprehensif pada Tabel 4.1:"
    )

    # 30 FR Table
    table_fr = doc.add_table(rows=31, cols=4)
    table_fr.style = 'Table Grid'
    table_fr.alignment = WD_TABLE_ALIGNMENT.CENTER

    headers_fr = ["Kode FR", "Modul", "Deskripsi Spesifikasi Kebutuhan Fungsional", "Prioritas"]
    for col_idx, h in enumerate(headers_fr):
        cell = table_fr.cell(0, col_idx)
        cell.text = h
        set_cell_background(cell, "EAEAEA")
        set_cell_margins(cell, top=120, bottom=120, left=150, right=150)
        p = cell.paragraphs[0]
        p.runs[0].font.name = 'Times New Roman'
        p.runs[0].font.bold = True
        p.runs[0].font.size = Pt(10)

    fr_data = [
        ("FR-01", "Umum", "Sistem menyediakan formulir login (username dan kata sandi) untuk Admin/Pemilik. Jika data valid, sesi disimpan di cookie HttpOnly dan pengguna dialihkan ke dasbor admin; jika salah, tampil pesan galat 'Username atau kata sandi salah'.", "High"),
        ("FR-02", "Umum", "Sistem memproteksi seluruh rute dan API khusus admin: setiap permintaan tanpa sesi autentikasi valid otomatis dialihkan ke /login dan endpoint API mengembalikan kode HTTP 401 Unauthorized.", "High"),
        ("FR-03", "Umum", "Sistem menyediakan fitur logout yang menghapus cookie sesi, menghentikan sesi aktif di sisi server, dan mengalihkan pengguna kembali ke halaman login.", "High"),
        ("FR-04", "Dasbor", "Sistem menampilkan kartu ringkasan metrik utama pada dasbor admin: total reservasi aktif bulan ini, reservasi Menunggu Verifikasi, jadwal Check-in hari ini, jadwal Check-out hari ini, dan total estimasi pendapatan bulan berjalan.", "High"),
        ("FR-05", "Dasbor", "Sistem menampilkan kalender interaktif jadwal masuk/keluar (check-in/check-out) serta kamar yang sedang diblokir atau terisi pada dasbor admin untuk memudahkan pemantauan harian.", "High"),
        ("FR-06", "Dasbor", "Sistem menampilkan daftar peringatan (alert) reservasi yang memerlukan tindakan segera: reservasi yang mendekati batas waktu DP (5 jam) dan reservasi dengan bukti pembayaran yang belum diverifikasi.", "Medium"),
        ("FR-07", "Kamar", "Sistem menyediakan pengelolaan data kamar (tambah, lihat, ubah, nonaktifkan) yang mencakup nama kamar, tipe kamar, kapasitas tamu, harga per malam, deskripsi, fasilitas pendukung, dan galeri foto kamar.", "High"),
        ("FR-08", "Kamar", "Sistem menerapkan mekanisme soft delete (status_aktif = false) pada kamar yang dinonaktifkan agar data riwayat transaksi dan reservasi lampau tidak hilang. Kamar nonaktif tidak muncul pada katalog publik.", "High"),
        ("FR-09", "Ketersediaan", "Sistem menyediakan fitur pencarian ketersediaan kamar secara publik berdasarkan input tanggal check-in, check-out, dan jumlah tamu, serta menampilkan daftar kamar yang siap dipesan beserta rincian tarifnya.", "High"),
        ("FR-10", "Ketersediaan", "Sistem secara otomatis memvalidasi tumpang tindih tanggal: kamar tidak tersedia jika pada rentang tanggal yang dipilih telah terdapat reservasi aktif (Menunggu DP, Menunggu Verifikasi, Dikonfirmasi, Check-in) atau status Blokir Tanggal.", "High"),
        ("FR-11", "Reservasi Tamu", "Sistem menyediakan formulir pemesanan kamar mandiri bagi calon tamu dengan mengisi data identitas (nama lengkap, nomor WhatsApp, email opsional, catatan khusus) serta memilih satu atau beberapa kamar yang tersedia.", "High"),
        ("FR-12", "Reservasi Tamu", "Sistem membuat rekaman reservasi baru dengan menghasilkan kode_pesanan unik otomatis, menghitung total biaya sewa, menetapkan status reservasi MENUNGGU_DP, dan mengunci kamar sementara selama 5 jam sejak pemesanan.", "High"),
        ("FR-13", "Pembayaran", "Sistem menampilkan informasi rekening bank tujuan transfer dan QRIS statis homestay, instruksi transfer, nominal minimal DP (down payment), dan countdown timer batas waktu pembayaran 5 jam pada halaman detail reservasi tamu.", "High"),
        ("FR-14", "Pembayaran", "Sistem menyediakan antarmuka unggah bukti transfer pembayaran DP dan pelunasan bagi tamu (format: JPG, JPEG, PNG, PDF; maks. 2 MB) dan memperbarui status pembayaran menjadi MENUNGGU_VERIFIKASI.", "High"),
        ("FR-15", "Verifikasi DP", "Sistem menampilkan daftar reservasi berstatus Menunggu Verifikasi lengkap dengan pratinjau bukti transfer agar Admin dapat memeriksa keabsahan pembayaran berdasarkan mutasi rekening bank.", "High"),
        ("FR-16", "Verifikasi DP", "Sistem memungkinkan Admin mengonfirmasi pembayaran DP valid: status reservasi diperbarui menjadi DIKONFIRMASI, mencatat pembayaran masuk, menghitung sisa tagihan, dan mengunci tanggal kamar di kalender secara permanen.", "High"),
        ("FR-17", "Verifikasi DP", "Sistem memungkinkan Admin menolak bukti pembayaran DP yang tidak valid dengan memasukkan alasan penolakan wajib: status pembayaran diubah menjadi DITOLAK, status reservasi menjadi DP_DITOLAK, dan tamu diminta unggah ulang bukti valid.", "High"),
        ("FR-18", "Pembayaran", "Sistem menyediakan pencatatan pembayaran pelunasan saat tamu check-in atau sebelum check-out (tunai maupun transfer), mengubah status pembayaran menjadi LUNAS, dan memperbarui sisa tagihan menjadi Rp 0.", "High"),
        ("FR-19", "Otomasi Batal", "Sistem menjalankan proses terjadwal (scheduled background job) setiap 5–10 menit untuk membatalkan otomatis reservasi MENUNGGU_DP yang melewati batas 5 jam tanpa bukti bayar, melepas kunci kamar ke status tersedia, dan mengubah status menjadi DIBATALKAN.", "High"),
        ("FR-20", "Pembatalan", "Sistem menyediakan formulir pengajuan pembatalan reservasi oleh tamu dengan memasukkan kode pesanan, nomor WhatsApp, dan alasan pembatalan (hanya berlaku jika status masih DIKONFIRMASI dan sebelum check-in), mengubah status menjadi DIAJUKAN_BATAL.", "Medium"),
        ("FR-21", "Pembatalan", "Sistem menyediakan antarmuka bagi Admin untuk menyetujui atau menolak pengajuan pembatalan tamu. Jika disetujui, status menjadi DIBATALKAN dan jadwal kamar dilepas; jika ditolak, status kembali ke DIKONFIRMASI beserta alasan penolakan.", "Medium"),
        ("FR-22", "Reservasi Manual", "Sistem menyediakan fitur bagi Admin untuk memasukkan reservasi secara manual dari berbagai saluran eksternal (Walk-in, WhatsApp, telepon, Traveloka, Tiket.com) dengan validasi ketersediaan kamar bebas bentrok jadwal.", "High"),
        ("FR-23", "Blokir Tanggal", "Sistem menyediakan fitur pemblokiran tanggal kamar tertentu oleh Admin untuk keperluan renovasi/perawatan (maintenance) atau penggunaan pribadi pemilik homestay, disertai alasan blokir dan rentang tanggal.", "High"),
        ("FR-24", "Blokir Tanggal", "Sistem menolak pembuatan blokir tanggal baru apabila rentang tanggal yang dipilih bertabrakan dengan reservasi tamu yang sudah terkonfirmasi, dengan menampilkan notifikasi konflik jadwal.", "High"),
        ("FR-25", "Notifikasi WA", "Sistem otomatis mengirimkan pesan WhatsApp via gateway API kepada tamu berisi: rincian booking & batas DP 5 jam, instruksi upload bukti bayar, konfirmasi DP diterima, penolakan bukti bayar, pengingat pelunasan, dan notifikasi pembatalan.", "High"),
        ("FR-26", "Notifikasi WA", "Sistem otomatis mengirimkan notifikasi WhatsApp kepada nomor Admin setiap kali ada pemesanan baru masuk, ada bukti transfer baru yang diunggah dan perlu diverifikasi, serta saat tamu mengajukan pembatalan.", "High"),
        ("FR-27", "Lacak Status", "Sistem menyediakan fitur pelacakan reservasi mandiri oleh tamu (tracking page) hanya dengan memasukkan kode_pesanan unik dan nomor WhatsApp untuk melihat status verifikasi, sisa tagihan, dan rincian kamar tanpa mendaftar akun.", "High"),
        ("FR-28", "Laporan", "Sistem menyajikan laporan reservasi dan pendapatan berdasarkan filter rentang tanggal (harian, mingguan, bulanan, bebas), menampilkan total tamu, total transaksi terkonfirmasi/lunas, rata-rata okupansi, dan total pendapatan bersih.", "High"),
        ("FR-29", "Laporan", "Sistem menyediakan fitur cetak langsung serta ekspor data laporan rekap reservasi dan keuangan ke format Excel (.xlsx) dan PDF dengan kop surat resmi Homestay Cendana.", "Medium"),
        ("FR-30", "Konten CMS", "Sistem menyediakan fitur pengelolaan profil homestay (nama, alamat Sawahlunto, kontak, jam check-in/out, aturan) serta pengelolaan artikel destinasi wisata sekitar (nama destinasi, foto, deskripsi, jarak dari homestay).", "Medium")
    ]

    for row_idx, data in enumerate(fr_data, start=1):
        for col_idx, text in enumerate(data):
            cell = table_fr.cell(row_idx, col_idx)
            cell.text = text
            set_cell_margins(cell, top=60, bottom=60, left=80, right=80)
            p = cell.paragraphs[0]
            if col_idx in [0, 1, 3]:
                p.alignment = WD_ALIGN_PARAGRAPH.CENTER
            else:
                p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
            p.runs[0].font.name = 'Times New Roman'
            p.runs[0].font.size = Pt(9.5)

    doc.add_paragraph().paragraph_format.space_after = Pt(4)

    # ==========================================
    # 5. OTHER NONFUNCTIONAL REQUIREMENTS
    # ==========================================
    add_heading_1("5. Other Nonfunctional Requirements (NFR-01 s.d. NFR-18)")
    add_body_p(
        "Kebutuhan non-fungsional merumuskan batasan kualitatif, kinerja, keamanan, dan keandalan operasional sistem. "
        "Rincian 18 butir kebutuhan non-fungsional dijabarkan pada Tabel 5.1:"
    )

    # 18 NFR Table
    table_nfr = doc.add_table(rows=19, cols=3)
    table_nfr.style = 'Table Grid'
    table_nfr.alignment = WD_TABLE_ALIGNMENT.CENTER

    headers_nfr = ["Kode NFR", "Kategori", "Deskripsi Spesifikasi Kebutuhan Non-Fungsional"]
    for col_idx, h in enumerate(headers_nfr):
        cell = table_nfr.cell(0, col_idx)
        cell.text = h
        set_cell_background(cell, "EAEAEA")
        set_cell_margins(cell, top=120, bottom=120, left=150, right=150)
        p = cell.paragraphs[0]
        p.runs[0].font.name = 'Times New Roman'
        p.runs[0].font.bold = True
        p.runs[0].font.size = Pt(10)

    nfr_data = [
        ("NFR-01", "Kinerja", "Halaman katalog kamar, beranda, dan form reservasi publik dimuat dalam waktu <= 3 detik pada kondisi koneksi internet seluler standar (3G/4G)."),
        ("NFR-02", "Kinerja", "Proses pencarian dan pengecekan ketersediaan kamar pada tanggal yang dipilih memberikan respons dalam waktu < 1,5 detik."),
        ("NFR-03", "Kinerja", "Pembuatan reservasi baru beserta pembuatan countdown timer 5 jam dan penguncian kamar sementara selesai dalam waktu <= 2 detik."),
        ("NFR-04", "Kinerja", "Basis data memiliki indeks khusus pada kolom kunci pencarian (kode_pesanan, tanggal_check_in, tanggal_check_out, id_kamar, status_reservasi, no_whatsapp) agar kecepatan query tetap optimal seiring pertambahan data."),
        ("NFR-05", "Integritas data", "Seluruh proses yang melibatkan alokasi kamar dan perubahan status pembayaran dijalankan dalam transaksi atomik (database transaction ACID). Jika penulisan data gagal, seluruh perubahan dibatalkan (rollback) guna mencegah pemesanan ganda (double-booking)."),
        ("NFR-06", "Integritas data", "Data kamar, tamu, dan transaksi pembayaran yang telah memiliki relasi historis tidak dihapus secara permanen (hard delete), melainkan menggunakan soft delete untuk menjamin keabsahan audit laporan keuangan."),
        ("NFR-07", "Integritas data", "Seluruh formulir input divalidasi secara ketat di sisi klien dan server sebelum diproses ke database; format nomor WhatsApp dinormalisasi ke format standar internasional (contoh: 628xxxxxxxxxx)."),
        ("NFR-08", "Keamanan", "Halaman admin, endpoint API mutasi data, dan unduhan laporan hanya dapat diakses setelah melewati autentikasi sesi Admin yang valid."),
        ("NFR-09", "Keamanan", "Kata sandi akun Admin disimpan dalam basis data menggunakan algoritma hashing yang aman (bcrypt atau argon2) dengan salt rounds >= 10, tanpa pernah menyimpan teks asli (plaintext)."),
        ("NFR-10", "Keamanan", "Cookie sesi admin dikonfigurasi dengan atribut keamanan tinggi: HttpOnly (mencegah XSS), SameSite=Lax (mencegah CSRF), dan Secure aktif saat berjalan pada protokol HTTPS."),
        ("NFR-11", "Keamanan", "Sesi aktif Admin kedaluwarsa secara otomatis (auto-logout) setelah 60 menit tidak ada aktivitas interaksi dari pengguna demi melindungi keamanan akses dasbor."),
        ("NFR-12", "Keamanan", "Sistem membatasi percobaan login yang salah (rate limiting / proteksi brute force): akun atau alamat IP dikunci sementara selama 5 menit setelah 5 kali kegagalan login berturut-turut."),
        ("NFR-13", "Keamanan", "File bukti transfer yang diunggah tamu divalidasi tipe MIME dan ekstensinya hanya untuk gambar/PDF, serta disimpan dengan nama unik yang diacak (UUID/hash) guna mencegah eksekusi berkas berbahaya."),
        ("NFR-14", "Kualitas", "Antarmuka pengguna (UI/UX) dirancang responsif menggunakan prinsip mobile-first design, tampil proporsional pada rentang resolusi layar ponsel pintar (lebar mulai 360 px) hingga layar monitor desktop (1920 px)."),
        ("NFR-15", "Kualitas", "Antarmuka alur pemesanan mudah digunakan (usability): calon tamu dapat menyelesaikan alur reservasi mulai dari pemilihan tanggal, kamar, hingga pengisian identitas rata-rata dalam waktu <= 2 menit."),
        ("NFR-16", "Kualitas", "Sistem memiliki tingkat ketersediaan layanan (availability) minimal 98% selama jam operasional dan menyediakan penanganan galat yang ramah pengguna (user-friendly error message) tanpa menampilkan stack trace internal."),
        ("NFR-17", "Kualitas", "Struktur kode program disusun modular memisahkan lapisan tampilan (frontend/components), logika kontrol (controllers/routes/API), model data (models/migrations), dan integrasi pihak ketiga (services/whatsapp)."),
        ("NFR-18", "Kualitas", "Pengiriman notifikasi WhatsApp berjalan secara asinkron (background queue) sehingga kegagalan koneksi API gateway pihak ketiga tidak menghambat alur penyimpanan reservasi utama di sistem.")
    ]

    for row_idx, data in enumerate(nfr_data, start=1):
        for col_idx, text in enumerate(data):
            cell = table_nfr.cell(row_idx, col_idx)
            cell.text = text
            set_cell_margins(cell, top=60, bottom=60, left=80, right=80)
            p = cell.paragraphs[0]
            if col_idx in [0, 1]:
                p.alignment = WD_ALIGN_PARAGRAPH.CENTER
            else:
                p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
            p.runs[0].font.name = 'Times New Roman'
            p.runs[0].font.size = Pt(9.5)

    doc.add_paragraph().paragraph_format.space_after = Pt(4)

    add_heading_2("5.5 Business Rules")
    add_body_p("Aturan bisnis yang menjadi fondasi operasional sistem didefinisikan sebagai berikut:")
    add_bullet_p("Setiap reservasi baru yang diajukan oleh tamu melalui website secara default berstatus 'Menunggu DP'.", bold_prefix="BR-01: ")
    add_bullet_p("Kamar yang dipesan dikunci sementara oleh sistem selama 5 (lima) jam sejak formulir disubmit guna memberi kesempatan pembayaran DP.", bold_prefix="BR-02: ")
    add_bullet_p("Tamu wajib mentransfer Down Payment (DP) dan mengunggah foto bukti transfer ke halaman pelacakan pesanan sebelum batas waktu toleransi 5 jam berakhir.", bold_prefix="BR-03: ")
    add_bullet_p("Apabila dalam kurun waktu 5 jam tamu tidak mengunggah bukti transfer, sistem secara otomatis mengubah status reservasi menjadi 'Dibatalkan' (Kedaluwarsa), melepaskan kunci kamar ke ketersediaan publik, dan mengirim notifikasi pembatalan via WhatsApp.", bold_prefix="BR-04: ")
    add_bullet_p("Setelah tamu berhasil mengunggah bukti bayar, status reservasi berubah menjadi 'Menunggu Verifikasi' dan sistem meneruskan notifikasi kepada admin.", bold_prefix="BR-05: ")
    add_bullet_p("Status reservasi hanya dapat berubah menjadi 'Terkonfirmasi' setelah admin memvalidasi keabsahan mutasi bank dan menekan tombol konfirmasi pada dashboard.", bold_prefix="BR-06: ")
    add_bullet_p("Jika bukti pembayaran yang diunggah tidak valid atau buram, admin berhak menolak bukti tersebut dengan mencantumkan alasan wajib; status pesanan berubah menjadi 'DP Ditolak' dan tamu diminta mengunggah ulang.", bold_prefix="BR-07: ")
    add_bullet_p("Input reservasi manual oleh admin (dari WhatsApp, OTA, atau walk-in) wajib melewati validasi ketersediaan kamar dan langsung mengunci tanggal kamar pada kalender sistem.", bold_prefix="BR-08: ")
    add_bullet_p("Pengajuan pembatalan hanya dapat dilakukan oleh tamu sebelum tanggal jadwal check-in. Pengajuan pembatalan tidak dapat dilakukan apabila tamu telah berstatus 'Check-in'.", bold_prefix="BR-09: ")
    add_bullet_p("Pengajuan pembatalan berstatus 'Diajukan Batal' dan membutuhkan persetujuan admin. Jika admin menyetujui, status berubah menjadi 'Dibatalkan' dan kamar dilepas kembali.", bold_prefix="BR-10: ")
    add_bullet_p("Kebijakan pengembalian dana (refund) atas reservasi yang dibatalkan diselesaikan di luar sistem secara musyawarah manual langsung antara tamu dan pemilik Homestay Cendana.", bold_prefix="BR-11: ")
    add_bullet_p("Pelunasan sisa tagihan sewa kamar diselesaikan saat tamu tiba di lokasi (check-in) baik secara tunai maupun transfer langsung.", bold_prefix="BR-12: ")
    add_bullet_p("Reservasi yang berstatus gagal atau dibatalkan otomatis tidak dihitung dalam rekapitulasi laporan pendapatan dan statistik okupansi homestay.", bold_prefix="BR-13: ")

    # ==========================================
    # APPENDIX A: GLOSSARY
    # ==========================================
    add_heading_1("Appendix A: Glossary")
    add_bullet_p("Keadaan di mana satu unit kamar dipesan oleh dua pihak yang berbeda pada rentang tanggal menginap yang saling bertabrakan.", bold_prefix="Double-Booking: ")
    add_bullet_p("Alur proses transaksi pada sistem web yang memungkinkan pengguna menyelesaikan pesanan tanpa harus melakukan registrasi akun kata sandi.", bold_prefix="Guest Checkout: ")
    add_bullet_p("Mekanisme penahanan status ketersediaan kamar secara sementara di basis data agar tidak dapat dipilih atau dipesan oleh pengguna lain selama batas waktu tertentu.", bold_prefix="Room Locking: ")
    add_bullet_p("Uang muka pembayaran pemesanan kamar yang dibayarkan di awal sebagai tanda jadi komitmen reservasi (umumnya sebesar 30% s.d. 50% dari total tarif).", bold_prefix="Down Payment (DP): ")
    add_bullet_p("Platform agen perjalanan daring berbasis aplikasi/web seperti Traveloka, Tiket.com, Agoda, atau AirBnB.", bold_prefix="Online Travel Agent (OTA): ")
    add_bullet_p("Layanan antarmuka pemrograman aplikasi (API) pihak ketiga yang memungkinkan sistem web mengirimkan notifikasi WhatsApp secara terprogram otomatis.", bold_prefix="WhatsApp Gateway: ")
    add_bullet_p("Proses terjadwal di latar belakang (background service) pada sistem operasi server yang mengeksekusi skrip tertentu secara berkala pada interval waktu yang ditentukan.", bold_prefix="Cron Job / Scheduler: ")
    add_bullet_p("Sistem perangkat lunak yang memfasilitasi pembuatan, penyuntingan, dan publikasi konten digital (artikel wisata dan informasi halaman) secara dinamis.", bold_prefix="Content Management System (CMS): ")

    # ==========================================
    # APPENDIX B: ANALYSIS MODELS
    # ==========================================
    add_heading_1("Appendix B: Analysis Models")

    add_heading_2("B.1 Daftar Use Case Terstruktur")
    add_body_p(
        "Sesuai arahan dosen dan hasil penyederhanaan model analisis, interaksi fungsional Sistem Informasi Homestay Cendana "
        "diorganisasikan ke dalam 10 Use Case inti serta relasi ketergantungan UML «include» dan «extend»:"
    )
    add_bullet_p("Pengunjung menelusuri profil homestay, katalog tipe kamar, galeri foto, fasilitas, dan artikel wisata Kota Sawahlunto.", bold_prefix="UC-01 (Lihat Katalog & Info Homestay): ")
    add_bullet_p("Pengunjung mengisi data booking, memilih kamar dan tanggal menginap, serta menerima kode pesanan dengan countdown pembayaran DP 5 jam (menyerap alur timeout batal otomatis).", bold_prefix="UC-02 (Membuat Reservasi Online): ")
    add_bullet_p("Pengunjung mengecek status pesanan dan rincian kamar secara mandiri hanya menggunakan kode pesanan dan nomor WhatsApp.", bold_prefix="UC-03 (Lacak Status Reservasi): ")
    add_bullet_p("Sub-proses wajib untuk memvalidasi ketersediaan kamar bebas bentrok sebelum transaksi dibuat (di-«include» oleh UC-02 dan UC-07).", bold_prefix="Sub-UC (Cek Ketersediaan Kamar): ")
    add_bullet_p("Fasilitas kondisional di mana tamu yang melacak pesanan dapat mengajukan permohonan pembatalan sebelum jadwal check-in (meng-«extend» UC-03).", bold_prefix="Sub-UC (Ajukan Pembatalan Reservasi): ")
    add_bullet_p("Fasilitas kondisional di mana admin dapat mengunci tanggal kamar tertentu untuk pemeliharaan/renovasi (meng-«extend» UC-05).", bold_prefix="Sub-UC (Blokir Tanggal Kamar): ")
    add_bullet_p("Admin melakukan autentikasi ke dasbor manajemen menggunakan kredensial username dan kata sandi yang sah.", bold_prefix="UC-04 (Login Administrator): ")
    add_bullet_p("Admin mengelola master data kamar (tambah, ubah, foto, fasilitas, harga, dan nonaktifkan kamar).", bold_prefix="UC-05 (Kelola Data Kamar): ")
    add_bullet_p("Admin memeriksa pratinjau bukti transfer DP dan memutuskan konfirmasi valid atau penolakan bukti dengan alasan wajib (bersatu dalam 1 modul).", bold_prefix="UC-06 (Verifikasi Pembayaran DP): ")
    add_bullet_p("Admin memasukkan pesanan yang datang dari saluran luar (WhatsApp, telepon, OTA, walk-in) dengan validasi ketersediaan kamar.", bold_prefix="UC-07 (Input Reservasi Manual OTA/WA): ")
    add_bullet_p("Admin meninjau dan memberikan keputusan setuju atau tolak atas permohonan pembatalan yang diajukan tamu.", bold_prefix="UC-08 (Kelola Pengajuan Pembatalan): ")
    add_bullet_p("Admin memantau kalender okupansi check-in/out harian serta menyusun rekap laporan keuangan dan operasional.", bold_prefix="UC-09 (Kelola Reservasi, Kalender & Laporan): ")
    add_bullet_p("Admin mengelola artikel destinasi wisata sekitar Sawahlunto dan informasi profil penginapan.", bold_prefix="UC-10 (Kelola Konten CMS Wisata & Profil): ")

    add_heading_2("B.2 Prioritas Kebutuhan (MoSCoW)")
    add_bullet_p("FR-01 s.d. FR-05, FR-07 s.d. FR-19, FR-22 s.d. FR-28. Wajib diimplementasikan penuh pada rilis pertama aplikasi.", bold_prefix="Must Have (High): ")
    add_bullet_p("FR-06, FR-20, FR-21, FR-29, FR-30. Kebutuhan penting untuk kemudahan operasional dan kenyamanan pengguna.", bold_prefix="Should Have (Medium): ")
    add_bullet_p("Integrasi payment gateway otomatis instan (Midtrans/Xendit) dan sinkronisasi iCal channel manager OTA.", bold_prefix="Could Have & Won't Have (Tahap Lanjutan): ")

    add_heading_2("B.3 Use Case Diagram (Revisi)")
    add_body_p(
        "Use Case Diagram menyajikan hubungan fungsional antara Aktor Pengunjung (Calon Tamu) dan Admin / Pemilik Homestay "
        "yang ditata seimbang dalam 3 kolom: kolom kiri use case tamu, kolom tengah relasi «include» dan «extend», "
        "serta kolom kanan use case admin."
    )
    add_image_figure("diagram_images/use case/Use Case Diagram - Homestay Cendana (Revisi).png", "Gambar B.1 Use Case Diagram Sistem Informasi Homestay Cendana (Revisi)")

    add_heading_2("B.4 BPMN As-Is (Proses Bisnis Berjalan)")
    add_body_p(
        "BPMN As-Is memodelkan alur proses bisnis reservasi manual yang sedang berjalan saat ini di Homestay Cendana. "
        "Terdiri dari 2 swimlane terpisah: Pengunjung dan Admin. Tamu memesan via chat WhatsApp, admin mengecek agenda fisik, "
        "dan bukti transfer rentan tertimbun."
    )
    add_image_figure("diagram_images/BPMN/BPMN As-Is Alur Reservasi Manual (Revisi Terpisah).png", "Gambar B.2 BPMN As-Is Alur Reservasi Manual (2 Swimlane)")

    add_heading_2("B.5 BPMN To-Be (Proses Bisnis Usulan)")
    add_body_p(
        "BPMN To-Be memodelkan alur proses bisnis usulan yang terintegrasi penuh. Terdiri dari 3 swimlane terpisah: "
        "Pengunjung, Sistem Informasi Homestay, dan Admin. Tamu memesan melalui web, sistem mengunci kamar 5 jam, "
        "tamu mengunggah bukti bayar, admin memverifikasi di dasbor, dan notifikasi dikirim otomatis."
    )
    add_image_figure("diagram_images/BPMN/BPMN To-Be Alur Reservasi Terintegrasi (Revisi Terpisah).png", "Gambar B.3 BPMN To-Be Alur Reservasi Terintegrasi (3 Swimlane)")

    add_heading_2("B.6 Activity Diagram")
    add_body_p("Activity Diagram memodelkan alur kerja logika dinamis pada aktivitas kunci sistem:")

    add_heading_3("B.6.1 AD-01: Input Reservasi Manual (OTA / WhatsApp / Walk-in)")
    add_body_p("Menggambarkan alur saat Admin menginput pesanan dari saluran eksternal dengan validasi ketersediaan kamar.")
    add_image_figure("diagram_images/activity diagram/AD-01 Input Reservasi Manual.png", "Gambar B.4 Activity Diagram AD-01: Input Reservasi Manual")

    add_heading_3("B.6.2 AD-02: Verifikasi Pembayaran DP (Revisi: Konfirmasi & Tolak DP Bersatu)")
    add_body_p(
        "Menggambarkan aktivitas Admin dalam memverifikasi bukti transfer DP: sistem menampilkan detail, admin memeriksa mutasi, "
        "dan percabangan Decision Gateway memisahkan alur persetujuan valid (kunci permanen) atau penolakan dengan alasan wajib."
    )
    add_image_figure("diagram_images/activity diagram/AD-02 Verifikasi Pembayaran DP (Revisi).png", "Gambar B.5 Activity Diagram AD-02: Verifikasi Pembayaran DP (Revisi)")

    add_heading_3("B.6.3 AD-03: Tolak Pembayaran DP (Bukti Tidak Valid)")
    add_body_p("Menggambarkan alur penolakan bukti pembayaran buram dan permintaan unggah ulang kepada tamu.")
    add_image_figure("diagram_images/activity diagram/AD-03 Tolak DP (Bukti Tidak Valid).png", "Gambar B.6 Activity Diagram AD-03: Tolak Pembayaran DP")

    add_heading_3("B.6.4 AD-04: Pembatalan Otomatis (Batas Waktu Toleransi 5 Jam Terlampaui)")
    add_body_p("Menggambarkan eksekusi otomatis oleh penjadwal sistem saat pesanan melewati batas waktu 5 jam tanpa pembayaran DP.")
    add_image_figure("diagram_images/activity diagram/AD-04 Pembatalan Otomatis (Batas 5 Jam).png", "Gambar B.7 Activity Diagram AD-04: Pembatalan Otomatis 5 Jam")

    add_heading_2("B.7 Tabel Relasi (Physical Data Model) & ERD")
    add_body_p(
        "Physical Data Model (PDM) mendefinisikan skema tabel basis data relasional yang menopang persistensi data sistem, "
        "didukung oleh Entity-Relationship Diagram (ERD Chen) yang memetakan entitas dan kardinalitas relasi."
    )
    add_image_figure("diagram_images/tabel relasi/Tabel Relasi (Physical Data Model) - Homestay Cendana.png", "Gambar B.8 Tabel Relasi (Physical Data Model) Homestay Cendana")
    add_image_figure("diagram_images/erd/erd-chen-homestay.drawio.png", "Gambar B.9 Entity-Relationship Diagram (ERD Chen) Homestay Cendana")

    add_heading_2("B.8 Class Diagram (Revisi Public +)")
    add_body_p(
        "Class Diagram memetakan arsitektur kelas berorientasi objek pada sistem. Sesuai masukan dosen pembimbing, "
        "seluruh atribut dan method didefinisikan dengan visibilitas Public (+) guna menyederhanakan pemodelan analisis."
    )
    add_image_figure("diagram_images/class diagram/Class Diagram - Homestay Cendana (Revisi Public).png", "Gambar B.10 Class Diagram Sistem Informasi Homestay Cendana (Revisi Public +)", max_width_in=5.8)

    add_heading_2("B.9 Sequence Diagram (SQ-01 s.d. SQ-08)")
    add_body_p("Sequence Diagram memodelkan interaksi pertukaran pesan antar-objek secara kronologis pada skenario sistem:")

    add_heading_3("B.9.1 SQ-01: Cek Ketersediaan Kamar")
    add_body_p("Interaksi pengecekan ketersediaan kamar pada rentang tanggal yang dipilih oleh pengunjung.")
    add_image_figure("diagram_images/sequence/SQ-01 Cek Ketersediaan Kamar.png", "Gambar B.11 Sequence Diagram SQ-01: Cek Ketersediaan Kamar")

    add_heading_3("B.9.2 SQ-02: Membuat Reservasi & DP Otomatis (Revisi)")
    add_body_p("Interaksi pemesanan mandiri oleh tamu yang menyatukan alur pembayaran DP normal dan alur timeout pembatalan otomatis 5 jam.")
    add_image_figure("diagram_images/sequence/SQ-02 Membuat Reservasi & DP Otomatis (Revisi).png", "Gambar B.12 Sequence Diagram SQ-02: Membuat Reservasi & DP Otomatis (Revisi)")

    add_heading_3("B.9.3 SQ-03: Konfirmasi Pembayaran DP oleh Admin")
    add_body_p("Interaksi admin memverifikasi bukti transfer DP yang sah dan mengunci kalender kamar secara permanen.")
    add_image_figure("diagram_images/sequence/SQ-03 Konfirmasi Pembayaran DP.png", "Gambar B.13 Sequence Diagram SQ-03: Konfirmasi Pembayaran DP")

    add_heading_3("B.9.4 SQ-04: Pembatalan Reservasi")
    add_body_p("Interaksi pengajuan pembatalan oleh tamu dan peninjauan keputusan oleh admin.")
    add_image_figure("diagram_images/sequence/SQ-04 Pembatalan Reservasi.png", "Gambar B.14 Sequence Diagram SQ-04: Pembatalan Reservasi")

    add_heading_3("B.9.5 SQ-05: Pembatalan Otomatis (DP Melewati 5 Jam)")
    add_body_p("Interaksi penjadwal latar belakang sistem dalam mengeksekusi pembatalan pesanan yang kedaluwarsa.")
    add_image_figure("diagram_images/sequence/SQ-05 Pembatalan Otomatis (DP Melewati 5 Jam).png", "Gambar B.15 Sequence Diagram SQ-05: Pembatalan Otomatis 5 Jam")

    add_heading_3("B.9.6 SQ-06: Admin Login")
    add_body_p("Interaksi proses autentikasi akun admin pada sistem login.")
    add_image_figure("diagram_images/sequence/SQ-06 Admin Login.png", "Gambar B.16 Sequence Diagram SQ-06: Admin Login")

    add_heading_3("B.9.7 SQ-07: Input Reservasi Manual oleh Admin")
    add_body_p("Interaksi admin memasukkan pesanan dari saluran luar (OTA/WhatsApp/Walk-in) dengan validasi bebas bentrok.")
    add_image_figure("diagram_images/sequence/SQ-07 Input Reservasi Manual.png", "Gambar B.17 Sequence Diagram SQ-07: Input Reservasi Manual")

    add_heading_3("B.9.8 SQ-08: Blokir Tanggal Kamar oleh Admin")
    add_body_p("Interaksi admin melakukan penguncian tanggal kamar tertentu untuk keperluan renovasi/pemeliharaan.")
    add_image_figure("diagram_images/sequence/SQ-08 Blokir Tanggal Kamar.png", "Gambar B.18 Sequence Diagram SQ-08: Blokir Tanggal Kamar")

    add_heading_2("B.10 Wireframe Antarmuka Sistem (WF01 s.d. WF12)")
    add_body_p("Berikut adalah rancangan visual antarmuka sistem (Wireframe) lengkap yang merepresentasikan seluruh kebutuhan fungsional (FR-01 s.d. FR-30):")

    wf_list = [
        ("docs/wireframe/WF01-katalog-kamar-desktop.png", "Gambar B.19 WF01: Katalog Kamar (Desktop) [FR-09, FR-10]"),
        ("docs/wireframe/WF02-katalog-kamar-mobile.png", "Gambar B.20 WF02: Katalog Kamar (Mobile Responsive) [FR-09, FR-10, NFR-14]"),
        ("docs/wireframe/WF03-booking-dan-upload-bukti-transfer.png", "Gambar B.21 WF03: Formulir Booking & Upload Bukti DP [FR-11 s.d. FR-14]"),
        ("docs/wireframe/WF04-dashboard-admin.png", "Gambar B.22 WF04: Dashboard Utama Admin & Kalender Okupansi [FR-04 s.d. FR-06]"),
        ("docs/wireframe/WF05-login-admin.png", "Gambar B.23 WF05: Login Administrator [FR-01 s.d. FR-03, NFR-08..12]"),
        ("docs/wireframe/WF06-manajemen-kamar.png", "Gambar B.24 WF06: Manajemen Data Kamar CRUD [FR-07, FR-08, NFR-06]"),
        ("docs/wireframe/WF07-detail-verifikasi-dp.png", "Gambar B.25 WF07: Detail Verifikasi Pembayaran DP [FR-15 s.d. FR-18, FR-25]"),
        ("docs/wireframe/WF08-reservasi-manual-dan-blokir.png", "Gambar B.26 WF08: Reservasi Manual & Blokir Tanggal [FR-22 s.d. FR-24]"),
        ("docs/wireframe/WF09-lacak-status-reservasi.png", "Gambar B.27 WF09: Pelacakan Status Reservasi Mandiri [FR-13, FR-19, FR-27]"),
        ("docs/wireframe/WF10-kelola-pembatalan.png", "Gambar B.28 WF10: Kelola Pengajuan Pembatalan [FR-20, FR-21, FR-25, FR-26]"),
        ("docs/wireframe/WF11-laporan-dan-pendapatan.png", "Gambar B.29 WF11: Laporan Reservasi & Pendapatan [FR-28, FR-29]"),
        ("docs/wireframe/WF12-cms-wisata-dan-profil.png", "Gambar B.30 WF12: CMS Wisata & Profil Homestay [FR-30]")
    ]

    for img_path, cap in wf_list:
        add_image_figure(img_path, cap, max_width_in=5.6)

    # ==========================================
    # APPENDIX C: TO BE DETERMINED LIST
    # ==========================================
    add_heading_1("Appendix C: To Be Determined List")
    add_body_p(
        "Tabel C.1 merinci daftar kebutuhan teknis yang dijadwalkan untuk diselesaikan pada tahapan pengembangan lanjutan (Tahap II):"
    )

    table_tbd = doc.add_table(rows=4, cols=4)
    table_tbd.style = 'Table Grid'
    table_tbd.alignment = WD_TABLE_ALIGNMENT.CENTER

    headers_tbd = ["No", "Komponen Kebutuhan", "Deskripsi Hal yang Belum Ditentukan (TBD)", "Target Penyelesaian"]
    for col_idx, h in enumerate(headers_tbd):
        cell = table_tbd.cell(0, col_idx)
        cell.text = h
        set_cell_background(cell, "EAEAEA")
        set_cell_margins(cell, top=120, bottom=120, left=150, right=150)
        p = cell.paragraphs[0]
        p.runs[0].font.name = 'Times New Roman'
        p.runs[0].font.bold = True
        p.runs[0].font.size = Pt(10)

    tbd_data = [
        ("1",
         "Integrasi Payment Gateway Otomatis (Midtrans / Xendit)",
         "Penyusunan modul otomatisasi verifikasi pembayaran digital (QRIS instan, Virtual Account Bank) tanpa perlu pengecekan resi transfer manual oleh admin.",
         "Pengembangan Tahap II"),
        ("2",
         "Standarisasi Kebijakan Refund Pengembalian DP",
         "Formulasi persentase dan klausul pengembalian dana DP pembatalan berdasarkan H-minus tanggal check-in melalui kesepakatan final pemilik homestay.",
         "Sebelum Tahap UAT"),
        ("3",
         "Sinkronisasi Dua Arah Kalender OTA (iCal Channel Manager)",
         "Spesifikasi protokol pertukaran berkas jadwal .ics otomatis untuk sinkronisasi ketersediaan kamar antara website Homestay Cendana dengan AirBnB dan Traveloka.",
         "Pengembangan Tahap II")
    ]

    for row_idx, data in enumerate(tbd_data, start=1):
        for col_idx, text in enumerate(data):
            cell = table_tbd.cell(row_idx, col_idx)
            cell.text = text
            set_cell_margins(cell, top=100, bottom=100, left=120, right=120)
            p = cell.paragraphs[0]
            if col_idx in [0, 3]:
                p.alignment = WD_ALIGN_PARAGRAPH.CENTER
            else:
                p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
            p.runs[0].font.name = 'Times New Roman'
            p.runs[0].font.size = Pt(10)

    doc.add_paragraph().paragraph_format.space_after = Pt(16)

    # Save output docx
    output_docx = "Software Requirements Specification - Homestay Cendana.docx"
    doc.save(output_docx)
    print(f"SUCCESS: DOCX generated at: {output_docx}")

if __name__ == "__main__":
    create_srs_document()
