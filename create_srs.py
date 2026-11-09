import os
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
        p.paragraph_format.space_before = Pt(16)
        p.paragraph_format.space_after = Pt(6)
        p.paragraph_format.keep_with_next = True
        run = p.add_run(text)
        run.font.name = 'Times New Roman'
        run.font.size = Pt(14)
        run.font.bold = True
        run.font.color.rgb = RGBColor(0, 51, 102) # Formal Navy Accent
        return p

    def add_heading_2(text):
        p = doc.add_paragraph()
        p.paragraph_format.space_before = Pt(12)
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
        p.paragraph_format.space_before = Pt(8)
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

    def add_image_figure(img_path, caption, max_width_in=5.8):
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
    r = p_ver.add_run("Version 1.0 approved")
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
    r = p_by.add_run("NIM: [Isi NIM Mahasiswa]\n\n")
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
        ("   3.2 Software Interface", "8"),
        ("4. System Features", "9"),
        ("5. Other Nonfunctional Requirements", "12"),
        ("   5.1 Performance Requirements", "12"),
        ("   5.2 Safety Requirement", "12"),
        ("   5.3 Security Requirements", "12"),
        ("   5.4 Software Quality Attributes", "13"),
        ("   5.5 Business Rules", "13"),
        ("   5.6 Other Requirements", "14"),
        ("Appendix A: Glossary", "15"),
        ("Appendix B: Analysis Models", "16"),
        ("   B.1 Daftar Use Case", "16"),
        ("   B.2 Prioritas Kebutuhan", "17"),
        ("   B.3 Use Case Diagram", "18"),
        ("   B.4 BPMN As-Is", "19"),
        ("   B.5 BPMN To-Be", "20"),
        ("   B.6 Activity Diagram", "21"),
        ("   B.7 Tabel Relasi (Physical Data Model)", "24"),
        ("   B.8 Class Diagram", "26"),
        ("   B.9 Sequence Diagram", "28"),
        ("   B.10 Wireframe", "32"),
        ("Appendix C: To Be Determined List", "34")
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
        
        # Dots leader simulation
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
        "seluruh kebutuhan fungsional, kebutuhan non-fungsional, batasan perancangan arsitektur, dan model analisis sistem "
        "untuk pengembangan Sistem Informasi Reservasi dan Manajemen Homestay Cendana Kota Sawahlunto Berbasis Web. "
        "Dokumen ini dirancang sebagai acuan tunggal yang komprehensif bagi pihak pengembang dalam mengimplementasikan sistem, "
        "bagi pemilik penginapan (Homestay Cendana) dalam proses verifikasi kesesuaian operasional, serta sebagai instrumen "
        "evaluasi akademik dalam mata kuliah Proyek Rekayasa Perangkat Lunak pada Program Studi D-4 Teknologi Rekayasa Perangkat Lunak, "
        "Politeknik Negeri Padang."
    )

    add_heading_2("1.2 Document Conventions")
    add_body_p("Konvensi penulisan dan penomoran dalam dokumen spesifikasi kebutuhan ini diatur sebagai berikut:")
    add_bullet_p(" menggunakan format FR-XX, di mana XX merepresentasikan nomor urut dua digit (misalnya: FR-01, FR-02).", bold_prefix="Penomoran Kebutuhan Fungsional (Functional Requirements):")
    add_bullet_p(" menggunakan format NFR-XX, di mana XX merepresentasikan nomor urut dua digit (misalnya: NFR-01, NFR-02).", bold_prefix="Penomoran Kebutuhan Non-Fungsional (Non-Functional Requirements):")
    add_bullet_p(" menggunakan format BR-XX, merepresentasikan aturan dan batasan operasional bisnis homestay.", bold_prefix="Penomoran Aturan Bisnis (Business Rules):")
    add_bullet_p(" menggunakan kode UC-XX (Use Case), AD-XX (Activity Diagram), dan SQ-XX (Sequence Diagram).", bold_prefix="Penomoran Diagram Pemodelan UML:")
    add_bullet_p(" mengadopsi standar MoSCoW: Must Have (kebutuhan esensial mutlak), Should Have (kebutuhan penting dengan solusi alternatif sementara), Could Have (kebutuhan pelengkap bernilai tambah), dan Won't Have (kebutuhan yang ditunda untuk rilis berikutnya).", bold_prefix="Penetapan Skala Prioritas:")

    add_heading_2("1.3 Product Scope")
    add_body_p(
        "Sistem Informasi Homestay Cendana merupakan perangkat lunak berbasis web yang mengotomasi dan mengintegrasikan "
        "seluruh proses bisnis pemesanan kamar dan manajemen operasional penginapan. Ruang lingkup fungsional sistem meliputi:"
    )
    add_bullet_p("Penyajian informasi profil penginapan, galeri foto representatif, katalog kamar (AC & Non-AC), daftar fasilitas, tarif per malam, serta artikel rekomendasi destinasi wisata unggulan di Kota Sawahlunto.", bold_prefix="Katalog & Informasi Homestay: ")
    add_bullet_p("Fasilitas pemesanan mandiri oleh calon tamu dengan alur Guest Checkout (tanpa mewajibkan pembuatan akun kata sandi) yang terintegrasi pengecekan ketersediaan kamar secara real-time.", bold_prefix="Reservasi Tamu Online: ")
    add_bullet_p("Mekanisme penguncian kamar otomatis selama 5 (lima) jam sejak formulir disubmit guna memberikan toleransi waktu bagi tamu untuk melakukan pembayaran Down Payment (DP) tanpa risiko diserobot pemesan lain.", bold_prefix="Mekanisme Room Locking (5 Jam): ")
    add_bullet_p("Penerbitan nomor identifikasi pemesanan unik (misal: HSC-2026-XXXX) yang digunakan untuk instruksi transfer bank/QRIS, pelacakan status pesanan secara transparan, dan validasi check-in.", bold_prefix="Penerbitan Kode Pesanan Unik: ")
    add_bullet_p("Fasilitas pengunggahan berkas bukti transfer DP/QRIS secara mandiri oleh tamu melalui antarmuka web yang dapat diakses langsung menggunakan kode pesanan.", bold_prefix="Unggah Bukti Pembayaran DP: ")
    add_bullet_p("Penjadwalan otomatis di sisi server (cron job) yang mengeksekusi pembatalan reservasi dan membuka kembali ketersediaan kamar secara instan jika batas waktu 5 jam terlewati tanpa unggahan bukti bayar.", bold_prefix="Pembatalan Otomatis (Auto-Cancel): ")
    add_bullet_p("Antarmuka manajemen khusus admin pemilik homestay untuk memvalidasi keabsahan bukti transfer DP (konfirmasi diterima atau tolak dengan alasan), memantau status pesanan, dan mencatat pelunasan tunai/transfer saat check-in.", bold_prefix="Verifikasi Pembayaran Admin: ")
    add_bullet_p("Fasilitas bagi admin untuk memasukkan data pesanan yang datang melalui saluran luar seperti percakapan WhatsApp, platform Online Travel Agent (OTA Traveloka/Tiket.com), maupun tamu langsung (walk-in) dengan validasi pencegahan jadwal bentrok.", bold_prefix="Input Reservasi Manual Multi-Channel: ")
    add_bullet_p("Penyajian visualisasi jadwal kedatangan (check-in) dan kepulangan (check-out) tamu dalam format kalender interaktif untuk memudahkan koordinasi kesiapan dan pembersihan kamar harian.", bold_prefix="Kalender Okupansi Interaktif: ")
    add_bullet_p("Modul untuk mengelola data kamar (tambah, edit, perbarui tarif) serta fitur blokir tanggal kamar tertentu saat kamar memerlukan perbaikan fisik (maintenance) atau dialokasikan offline.", bold_prefix="Manajemen Kamar & Blokir Tanggal: ")
    add_bullet_p("Fasilitas pengajuan pembatalan mandiri oleh tamu yang belum check-in disertai alasan, yang memerlukan keputusan persetujuan atau penolakan dari admin pemilik.", bold_prefix="Manajemen Pembatalan Reservasi: ")
    add_bullet_p("Integrasi layanan WhatsApp Gateway berbasis REST API untuk mendistribusikan notifikasi rincian pesanan, instruksi pembayaran DP, pengingat batas waktu, status verifikasi, dan pembatalan otomatis secara instan.", bold_prefix="Notifikasi Otomatis WhatsApp Gateway: ")
    add_bullet_p("Fasilitas penulisan dan pembaruan artikel panduan destinasi wisata bersejarah Sawahlunto, fasilitas publik, dan berita penginapan secara dinamis.", bold_prefix="Content Management System (CMS): ")
    add_bullet_p("Penyusunan laporan riwayat transaksi dan okupansi kamar yang telah terkonfirmasi dan selesai menginap.", bold_prefix="Rekapitulasi Laporan: ")

    add_heading_2("1.4 Referensi")
    add_bullet_p("IEEE Std 830-1998: IEEE Recommended Practice for Software Requirements Specifications.")
    add_bullet_p("Panduan Proyek Rekayasa Perangkat Lunak (2026), Program Studi D-4 Teknologi Rekayasa Perangkat Lunak, Jurusan Teknologi Informasi, Politeknik Negeri Padang.")
    add_bullet_p("Hasil observasi dan wawancara mendalam bersama Pemilik dan Pengelola Homestay Cendana Kota Sawahlunto mengenai alur operasional, kendala pencatatan manual, dan aturan pemesanan kamar.")

    # ==========================================
    # 2. OVERALL DESCRIPTION
    # ==========================================
    add_heading_1("2. Overall Description")

    add_heading_2("2.1 Product Perspective")
    add_body_p(
        "Homestay Cendana merupakan salah satu akomodasi penginapan yang terletak strategis di Kota Sawahlunto, "
        "sebuah kota warisan dunia UNESCO yang kaya akan sejarah pertambangan batu bara Ombilin. Selama ini, operasional "
        "pemesanan kamar pada Homestay Cendana masih mengandalkan pencatatan manual di buku agenda fisik serta komunikasi "
        "percakapan melalui aplikasi pesan instan WhatsApp pribadi milik pemilik."
    )
    add_body_p(
        "Pola operasional manual tersebut memiliki berbagai kelemahan mendasar: (1) Risiko terjadinya double-booking atau "
        "tumpang tindih jadwal pemesanan sangat tinggi saat pesanan datang bersamaan dari calon tamu WhatsApp, platform OTA, "
        "dan tamu langsung (walk-in); (2) Berkas bukti transfer pembayaran DP yang dikirimkan via chat sering kali tertimbun, "
        "hilang, atau terlambat diverifikasi; (3) Tidak adanya mekanisme batas waktu pembayaran yang pasti membuat kamar "
        "sering menggantung tanpa kejelasan apakah tamu jadi menginap atau batal; (4) Tidak adanya kalender visual terpusat "
        "yang menyulitkan pengelola dalam mengatur jadwal pembersihan dan kesiapan kamar sebelum tamu tiba; serta (5) Calon "
        "tamu sering mengirimkan chat berulang kali hanya untuk menanyakan ketersediaan kamar, tarif, dan lokasi wisata sekitar."
    )
    add_body_p(
        "Sistem Informasi Homestay Cendana hadir sebagai solusi terpusat yang menggantikan proses manual tersebut dengan sistem web "
        "yang cerdas, transparan, dan otomatis. Sistem menyediakan mekanisme pengecekan ketersediaan kamar real-time, penguncian "
        "kamar 5 jam dengan auto-cancel, verifikasi pembayaran terstruktur, kalender check-in/out digital, serta pengiriman "
        "notifikasi otomatis ke nomor WhatsApp tamu."
    )

    add_heading_2("2.2 Product Function")
    add_body_p("Fungsi-fungsi utama yang disediakan oleh Sistem Informasi Homestay Cendana meliputi:")
    add_bullet_p("Menampilkan informasi profil lengkap, pilihan kamar (AC/Non-AC), galeri foto, fasilitas, lokasi peta, dan artikel destinasi wisata Sawahlunto.")
    add_bullet_p("Memfasilitasi pengecekan ketersediaan kamar secara instan berdasarkan tanggal check-in dan check-out yang dipilih.")
    add_bullet_p("Menyediakan formulir pemesanan kamar online dengan konsep Guest Checkout yang cepat dan mudah tanpa perlu mendaftar akun.")
    add_bullet_p("Mengunci kamar sementara selama 5 jam sejak pesanan disubmit dan menghitung nominal kewajiban DP secara otomatis.")
    add_bullet_p("Menerbitkan Kode Pesanan unik (misal: HSC-2026-001) dan halaman pelacakan status pesanan bagi tamu.")
    add_bullet_p("Menyediakan fitur unggah foto/dokumen bukti transfer DP atau QRIS oleh tamu langsung di halaman web.")
    add_bullet_p("Membatalkan reservasi secara otomatis dan melepaskan status kunci kamar jika tamu tidak mengunggah bukti bayar dalam batas waktu 5 jam.")
    add_bullet_p("Mengirimkan notifikasi WhatsApp otomatis kepada tamu dan admin untuk setiap pembaruan status reservasi.")
    add_bullet_p("Menyediakan antarmuka bagi admin untuk memvalidasi bukti pembayaran DP (konfirmasi valid atau tolak dengan alasan).")
    add_bullet_p("Menyediakan formulir input reservasi manual bagi admin untuk memasukkan tamu dari sumber WhatsApp, OTA, atau walk-in dengan pencegahan bentrok tanggal.")
    add_bullet_p("Menyajikan kalender interaktif kedatangan (check-in) dan kepulangan (check-out) tamu harian.")
    add_bullet_p("Menyediakan fitur blokir tanggal kamar tertentu untuk keperluan pemeliharaan (maintenance) atau renovasi.")
    add_bullet_p("Mengelola pengajuan pembatalan reservasi oleh tamu yang belum check-in.")
    add_bullet_p("Mengelola konten promosi dan artikel wisata Sawahlunto melalui modul CMS sederhana.")
    add_bullet_p("Menyajikan rekapitulasi data reservasi terkonfirmasi dan selesai untuk bahan evaluasi bisnis pemilik.")

    add_heading_2("2.3 User Classes and Characteristics")
    add_body_p("Pengguna sistem dikelompokkan ke dalam 3 kelas pengguna sebagaimana dirinci pada Tabel 2.1:")

    # Table 2.1: User Classes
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
         "Wisatawan, pelancong keluarga, atau tamu instansi yang membutuhkan penginapan di Kota Sawahlunto. Mengakses sistem menggunakan smartphone atau laptop tanpa perlu mendaftar akun kata sandi.",
         "Melihat informasi homestay, mengecek ketersediaan kamar, melakukan reservasi online, mengunggah bukti transfer DP, melacak status pesanan menggunakan Kode Pesanan unik, serta mengajukan permohonan pembatalan reservasi."),
        ("Admin / Pemilik Homestay",
         "Pemilik dan pengelola operasional harian Homestay Cendana. Memiliki tingkat literasi teknologi informasi tingkat menengah.",
         "Login akun admin, mengakses dashboard analitik, memverifikasi bukti transfer DP, mengonfirmasi check-in dan check-out tamu, menginput reservasi manual (WA/OTA/Walk-in), melihat kalender okupansi, mengelola kamar & blokir tanggal, mengelola pengajuan batal, mengelola CMS wisata, dan mengunduh laporan."),
        ("Penjadwal Sistem (Background Scheduler / Cron Job)",
         "Proses komputasi otomatis di sisi server yang berjalan secara berkala setiap menit.",
         "Mendeteksi reservasi berstatus 'Menunggu DP' yang telah melewati batas toleransi 5 jam, mengeksekusi pembatalan otomatis, melepaskan kunci kamar, dan memicu WhatsApp Gateway untuk mengirim notifikasi pembatalan.")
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
    add_bullet_p(" dikembangkan menggunakan arsitektur Model-View-Controller (MVC) berbasis bahasa pemrograman PHP modern (Framework CodeIgniter 4 / Laravel) untuk menjamin kerapian struktur kode, pemisahan tugas logika bisnis, dan kemudahan perawatan sistem.", bold_prefix="Arsitektur Aplikasi: Sistem")
    add_bullet_p(" menggunakan sistem manajemen basis data relasional MySQL dengan relasi tabel yang terindeks dan terintegritas secara referensial (foreign keys dan ACID transaction locking).", bold_prefix="Basis Data Persisten: Penyimpanan data")
    add_bullet_p(" mengadopsi prinsip Responsive Web Design (Mobile-First) dengan Vanilla CSS / CSS modern tanpa framework CSS berat yang tidak perlu, memastikan waktu rendering cepat pada layar ponsel 360px hingga layar desktop 1920px.", bold_prefix="Desain Antarmuka: Tampilan antarmuka")
    add_bullet_p(" menggunakan layanan pihak ketiga berbasis RESTful API (seperti Fonnte atau WhatsApp Cloud API) yang berkomunikasi melalui protokol aman HTTPS.", bold_prefix="Komunikasi Notifikasi: Pengiriman notifikasi WhatsApp")
    add_bullet_p(" dijalankan pada sistem operasi server berbasis Linux (Ubuntu Server) dengan web server Apache atau Nginx, PHP versi 8.1+, dan ekstensi CURL, OpenSSL, GD/Imagick aktif.", bold_prefix="Lingkungan Server: Aplikasi")

    add_heading_2("2.5 User Documentation")
    add_body_p(
        "Sistem dilengkapi dengan panduan visual dan petunjuk langkah demi langkah yang ditempatkan secara kontekstual "
        "pada antarmuka pemesanan web. Petunjuk ini memandu tamu dalam memilih tanggal, menghitung batas toleransi pembayaran DP 5 jam, "
        "dan mengunggah bukti transfer. Selain itu, disediakan modul panduan penggunaan ringkas di dalam dashboard admin "
        "untuk membantu staf pengelola dalam mengoperasikan fitur kalender, verifikasi pembayaran, dan input reservasi manual."
    )

    add_heading_2("2.6 Assumptions and Dependencies")
    add_bullet_p("Calon tamu memiliki nomor telepon seluler dengan akun WhatsApp aktif dan valid untuk menerima kode pesanan dan pesan pembaruan status reservasi.")
    add_bullet_p("Keberhasilan pengiriman pesan notifikasi otomatis bergantung penuh pada ketersediaan koneksi internet server dan kelancaran layanan API gateway pihak ketiga.")
    add_bullet_p("Proses pengembalian dana (refund) atas reservasi yang dibatalkan diselesaikan di luar sistem secara manual dan musyawarah antara tamu dan pemilik Homestay Cendana.")
    add_bullet_p("Pelunasan sisa tagihan sewa kamar (50% atau sesuai kesepakatan) dilakukan saat tamu tiba di lokasi (check-in) baik secara tunai maupun transfer langsung.")

    # ==========================================
    # 3. EXTERNAL INTERFACE REQUIREMENTS
    # ==========================================
    add_heading_1("3. External Interface Requirements")

    add_heading_2("3.1 User Interfaces")
    add_body_p("Antarmuka pengguna sistem dirancang bersih, intuitif, dan responsif yang terbagi menjadi dua kelompok:")
    add_bullet_p("Terdiri dari: (1) Halaman Beranda (profil penginapan, fasilitas unggulan, artikel wisata terdekat Kota Sawahlunto, testimoni, dan kontak); (2) Halaman Katalog Kamar (daftar kamar AC/Non-AC, foto representatif, kapasitas, fasilitas spesifik kamar, dan tarif per malam); (3) Halaman Detail Kamar & Formulir Reservasi (pemilihan tanggal menginap, kalkulator tarif total, input data tamu, catatan khusus); (4) Halaman Bukti Pemesanan Sementara (menampilkan Kode Pesanan unik, rincian biaya, nomor rekening bank/QRIS, serta countdown timer 5 jam batas pembayaran); (5) Halaman Pelacakan Reservasi & Unggah Bukti Bayar (tamu memasukkan kode pesanan, melihat status pengerjaan reservasi, dan mengunggah foto struk transfer); dan (6) Formulir Pengajuan Pembatalan Reservasi.", bold_prefix="Antarmuka Pengunjung / Calon Tamu: ")
    add_bullet_p("Terdiri dari: (1) Halaman Login Admin yang terproteksi kredensial; (2) Dashboard Ringkasan Okupansi (statistik kamar terisi, reservasi menunggu verifikasi, dan jadwal check-in/out hari ini); (3) Halaman Manajemen Reservasi (tabel seluruh pesanan dengan filter status); (4) Halaman Detail Verifikasi Bukti Pembayaran (pratinjau foto struk transfer, tombol konfirmasi valid, dan form tolak bukti); (5) Kalender Interaktif Kedatangan & Kepulangan Tamu; (6) Formulir Input Reservasi Manual (WhatsApp/OTA/Walk-in); (7) Halaman Manajemen Kamar & Blokir Tanggal; (8) Halaman Manajemen Pengajuan Pembatalan; (9) Halaman CMS Pengelolaan Konten Wisata & Berita; serta (10) Halaman Rekapitulasi Laporan.", bold_prefix="Antarmuka Admin / Pemilik Homestay: ")

    add_heading_2("3.2 Software Interface")
    add_bullet_p("Database Driver MySQL: Menggunakan ekstensi PDO (PHP Data Objects) atau MySQLi untuk menjamin keamanan query, pencegahan SQL Injection, serta pengelolaan transaksi data ACID.", bold_prefix="Antarmuka Basis Data: ")
    add_bullet_p("WhatsApp Gateway API: Layanan RESTful API pihak ketiga (misal: Fonnte / WhatsApp Business API) yang menerima parameter token otorisasi, nomor tujuan, dan teks pesan melalui protokol HTTP POST berbasis JSON.", bold_prefix="Antarmuka Komunikasi Eksternal: ")
    add_bullet_p("Web Server Environment: Menggunakan web server Apache 2.4 atau Nginx 1.20+ dengan modul rewrite engine aktif untuk mendukung mekanisme routing Pretty URL / RESTful API.", bold_prefix="Antarmuka Web Server: ")

    # ==========================================
    # 4. SYSTEM FEATURES
    # ==========================================
    add_heading_1("4. System Features")
    add_body_p(
        "Spesifikasi kebutuhan fungsional (Functional Requirements) pada Sistem Informasi Homestay Cendana "
        "dijabarkan secara sistematis pada Tabel 4.1. Setiap kebutuhan dipetakan berdasarkan modul, deskripsi spesifikasi, "
        "aktor yang berinteraksi, dan skala prioritas implementasi:"
    )

    # Table 4.1: FR Table
    table_fr = doc.add_table(rows=19, cols=5)
    table_fr.style = 'Table Grid'
    table_fr.alignment = WD_TABLE_ALIGNMENT.CENTER

    headers_fr = ["Kode FR", "Modul Kebutuhan", "Deskripsi Spesifikasi Fungsional", "Aktor", "Prioritas"]
    for col_idx, h in enumerate(headers_fr):
        cell = table_fr.cell(0, col_idx)
        cell.text = h
        set_cell_background(cell, "EAEAEA")
        set_cell_margins(cell, top=120, bottom=120, left=150, right=150)
        p = cell.paragraphs[0]
        p.runs[0].font.name = 'Times New Roman'
        p.runs[0].font.bold = True
        p.runs[0].font.size = Pt(10.5)

    fr_data = [
        ("FR-01", "Katalog & Profil", "Sistem menyajikan katalog informasi tipe kamar (AC & Non-AC), kapasitas, harga sewa per malam, galeri foto, fasilitas, lokasi peta, serta artikel wisata Kota Sawahlunto.", "Pengunjung", "Must"),
        ("FR-02", "Ketersediaan Kamar", "Sistem memvalidasi ketersediaan kamar secara instan berdasarkan input tanggal check-in dan tanggal check-out yang dipilih pengguna, menolak rentang tanggal yang telah dipesan atau diblokir.", "Pengunjung, Admin", "Must"),
        ("FR-03", "Reservasi Online", "Sistem menyediakan formulir pemesanan kamar mandiri (Guest Checkout) yang menampung data nama lengkap, nomor WhatsApp aktif, alamat email, jumlah tamu, dan permintaan khusus.", "Pengunjung", "Must"),
        ("FR-04", "Penguncian Kamar", "Sistem secara otomatis mengunci kamar yang dipilih selama 5 jam sejak formulir reservasi diajukan agar tidak dapat dipesan oleh pengunjung lain selama menunggu pembayaran DP.", "Sistem", "Must"),
        ("FR-05", "Penerbitan Kode Pesanan", "Sistem menerbitkan Kode Pesanan unik (contoh: HSC-2026-001) dan menghitung nominal kewajiban Down Payment (DP) serta menampilkan rekening tujuan transfer / QRIS.", "Sistem", "Must"),
        ("FR-06", "Unggah Bukti Bayar", "Sistem menyediakan form unggah file bukti transfer pembayaran DP atau QRIS bagi tamu melalui halaman detail reservasi.", "Pengunjung", "Must"),
        ("FR-07", "Pelacakan Status", "Sistem menyediakan fitur pencarian dan pelacakan status reservasi secara transparan (Menunggu DP, Menunggu Verifikasi, Terkonfirmasi, Check-In, Selesai, Dibatalkan) berdasarkan Kode Pesanan.", "Pengunjung", "Must"),
        ("FR-08", "Pengajuan Pembatalan", "Sistem memfasilitasi tamu untuk mengajukan permohonan pembatalan reservasi yang telah terkonfirmasi sebelum tanggal check-in dengan menyertakan alasan yang sah.", "Pengunjung", "Should"),
        ("FR-09", "Pembatalan Otomatis (Auto-Cancel)", "Sistem secara otomatis membatalkan pesanan dan membuka kembali ketersediaan kamar apabila tamu tidak mengunggah bukti pembayaran DP dalam batas waktu toleransi 5 jam.", "Sistem", "Must"),
        ("FR-10", "Notifikasi WhatsApp", "Sistem secara otomatis mengirimkan pesan konfirmasi reservasi baru, instruksi transfer DP, pengingat tenggat waktu, verifikasi pembayaran, dan status pembatalan ke nomor WhatsApp tamu dan admin.", "Sistem", "Should"),
        ("FR-11", "Autentikasi Admin", "Sistem mengamankan dashboard manajemen operasional melalui form autentikasi login dengan verifikasi username dan password hash yang sah.", "Admin", "Must"),
        ("FR-12", "Input Reservasi Manual", "Admin dapat menginput data reservasi yang masuk melalui saluran luar (WhatsApp, OTA Traveloka/Tiket.com, maupun walk-in) dengan validasi pencegahan jadwal bentrok.", "Admin", "Must"),
        ("FR-13", "Verifikasi Pembayaran", "Admin dapat memeriksa pratinjau bukti transfer DP yang diunggah tamu, memvalidasi dana di rekening, serta memutuskan apakah bukti 'Diterima' (status Terkonfirmasi) atau 'Ditolak' dengan alasan.", "Admin", "Must"),
        ("FR-14", "Kalender Okupansi", "Admin dapat melihat jadwal kedatangan (check-in) dan kepulangan (check-out) seluruh tamu dalam tampilan kalender interaktif untuk kesiapan kamar harian.", "Admin", "Must"),
        ("FR-15", "Manajemen Kamar & Blokir", "Admin dapat mengelola data kamar (tambah/edit/nonaktifkan) dan memblokir tanggal kamar tertentu pada kalender untuk keperluan pemeliharaan/perbaikan fisik kamar.", "Admin", "Must"),
        ("FR-16", "Kelola Pembatalan", "Admin dapat meninjau daftar pengajuan pembatalan reservasi dari tamu, kemudian memberikan keputusan 'Setujui' (kamar dilepas kembali) atau 'Tolak' disertai alasan.", "Admin", "Should"),
        ("FR-17", "Pengelolaan Konten CMS", "Admin dapat mengelola artikel informasi wisata seputar Kota Sawahlunto, destinasi sejarah, kuliner, dan berita/promo homestay secara dinamis.", "Admin", "Should"),
        ("FR-18", "Laporan Reservasi", "Admin dapat memfilter dan melihat rekapitulasi data reservasi terkonfirmasi/selesai berdasarkan periode tanggal tertentu untuk laporan keuangan dan operasional.", "Admin", "Should")
    ]

    for row_idx, data in enumerate(fr_data, start=1):
        for col_idx, text in enumerate(data):
            cell = table_fr.cell(row_idx, col_idx)
            cell.text = text
            set_cell_margins(cell, top=80, bottom=80, left=100, right=100)
            p = cell.paragraphs[0]
            if col_idx in [0, 3, 4]:
                p.alignment = WD_ALIGN_PARAGRAPH.CENTER
            else:
                p.alignment = WD_ALIGN_PARAGRAPH.LEFT
            p.runs[0].font.name = 'Times New Roman'
            p.runs[0].font.size = Pt(9.5)

    doc.add_paragraph().paragraph_format.space_after = Pt(4)

    # ==========================================
    # 5. OTHER NONFUNCTIONAL REQUIREMENTS
    # ==========================================
    add_heading_1("5. Other Nonfunctional Requirements")

    add_heading_2("5.1 Performance Requirements")
    add_bullet_p(" Waktu muat (page load time) seluruh halaman publik aplikasi tidak melebihi 3 detik pada kondisi jaringan internet seluler 4G standar atau koneksi broadband 10 Mbps.", bold_prefix="NFR-01: ")
    add_bullet_p(" Sistem secara otomatis membatasi dan mengompresi ukuran berkas bukti pembayaran atau foto galeri yang diunggah pengguna maksimal 2 MB guna menghemat kapasitas penyimpanan server dan mempercepat proses transmisi.", bold_prefix="NFR-02: ")

    add_heading_2("5.2 Safety Requirement")
    add_body_p(
        "Sistem beroperasi pada lingkungan server web terisolasi. Penanganan berkas unggahan bukti transfer "
        "wajib menerapkan sanitasi ketat dan verifikasi tipe MIME berkas (hanya memperbolehkan ekstensi .jpg, .jpeg, .png, dan .pdf). "
        "Berkas yang tersimpan di server tidak diberi hak izin eksekusi (non-executable directory permissions) guna menjamin "
        "tidak terjadinya injeksi berkas jahat (malware/web shell). Selain itu, sistem mendukung pencadangan basis data berkala "
        "guna menjamin integritas data operasional homestay tetap terjaga dari risiko kehilangan atau kerusakan perangkat keras."
    )

    add_heading_2("5.3 Security Requirements")
    add_bullet_p(" Kredensial kata sandi akun admin wajib dienkripsi menggunakan fungsi cryptographic hash standar industri yang kuat (bcrypt dengan work factor minimal 10 atau Argon2) dan tidak boleh disimpan dalam format teks terbuka (plaintext).", bold_prefix="NFR-03: ")
    add_bullet_p(" Sistem menerapkan mekanisme perlindungan terhadap ancaman keamanan web OWASP Top 10, meliputi pencegahan SQL Injection menggunakan parameterized queries / ORM, Cross-Site Scripting (XSS) melalui escaping output otomatis, dan Cross-Site Request Forgery (CSRF) dengan mewajibkan validasi token pada seluruh metode HTTP POST/PUT/DELETE.", bold_prefix="NFR-04: ")
    add_bullet_p(" Informasi kontak pribadi tamu (nomor WhatsApp dan alamat email) dirahasiakan dari publik. Rincian reservasi dan tautan pengunggahan bukti transfer hanya dapat diakses melalui verifikasi Kode Pesanan unik yang sah.", bold_prefix="NFR-05: ")
    add_bullet_p(" Sesi autentikasi admin diatur dengan masa kedaluwarsa otomatis (session timeout) setelah 60 menit inaktivitas guna mencegah akses tidak sah pada perangkat komputer yang ditinggalkan.", bold_prefix="NFR-06: ")

    add_heading_2("5.4 Software Quality Attributes")
    add_bullet_p(" Logika pengecekan ketersediaan kamar dan pembuatan pesanan menerapkan transaksi basis data ACID dengan mekanisme row-locking (SELECT ... FOR UPDATE) guna menjamin keandalan data dan mencegah terjadinya pemesanan ganda (double-booking) saat dua pengguna melakukan reservasi pada kamar dan tanggal yang sama secara bersamaan.", bold_prefix="NFR-07 (Integritas & Concurrency): ")
    add_bullet_p(" Aplikasi memiliki tingkat ketersediaan layanan minimal 98% selama 24 jam sehari, 7 hari seminggu, didukung oleh infrastruktur hosting berbasis cloud/VPS yang stabil.", bold_prefix="NFR-08 (Availability): ")
    add_bullet_p(" Alur pemesanan dirancang dengan konsep Guest Checkout tanpa registrasi akun sehingga calon tamu dapat menyelesaikan reservasi dalam waktu kurang dari 3 menit.", bold_prefix="NFR-09 (Usability): ")
    add_bullet_p(" Tata letak antarmuka bersifat sepenuhnya responsif dan proporsional pada berbagai ukuran layar gawai, mulai dari layar ponsel pintar (360x640px) hingga layar monitor komputer desktop (1920x1080px).", bold_prefix="NFR-10 (Responsiveness): ")
    add_bullet_p(" Struktur kode program dibangun mengacu pada prinsip Clean Architecture MVC dan struktur relasi tabel basis data memenuhi kaidah normalisasi bentuk ketiga (3NF) untuk memudahkan pengembangan dan pemeliharaan jangka panjang.", bold_prefix="NFR-11 (Maintainability): ")

    add_heading_2("5.5 Business Rules")
    add_body_p("Aturan bisnis yang menjadi fondasi operasional sistem informasi ini didefinisikan sebagai berikut:")
    add_bullet_p("Setiap reservasi baru yang diajukan oleh tamu melalui website secara default berstatus 'Menunggu DP'.", bold_prefix="BR-01: ")
    add_bullet_p("Kamar yang dipesan akan dikunci sementara oleh sistem selama 5 (lima) jam sejak formulir pemesanan disubmit guna memberi kesempatan kepada tamu untuk menyelesaikan pembayaran DP.", bold_prefix="BR-02: ")
    add_bullet_p("Tamu wajib mentransfer Down Payment (DP) dan mengunggah foto bukti transfer ke halaman pelacakan pesanan sebelum batas waktu toleransi 5 jam berakhir.", bold_prefix="BR-03: ")
    add_bullet_p("Apabila dalam kurun waktu 5 jam tamu tidak mengunggah bukti transfer, sistem secara otomatis mengubah status reservasi menjadi 'Batal Otomatis' (Kedaluwarsa), melepaskan kunci kamar ke ketersediaan publik, dan mendistribusikan notifikasi pembatalan via WhatsApp.", bold_prefix="BR-04: ")
    add_bullet_p("Setelah tamu berhasil mengunggah bukti bayar, status reservasi berubah menjadi 'Menunggu Verifikasi' dan sistem meneruskan notifikasi kepada admin.", bold_prefix="BR-05: ")
    add_bullet_p("Status reservasi hanya dapat berubah menjadi 'Terkonfirmasi' setelah admin memvalidasi keabsahan mutasi bank dan menekan tombol 'Konfirmasi Pembayaran DP' pada dashboard.", bold_prefix="BR-06: ")
    add_bullet_p("Jika bukti pembayaran yang diunggah tidak valid, buram, atau nominal tidak sesuai, admin berhak menolak bukti tersebut dengan mencantumkan alasan; status pesanan berubah menjadi 'DP Ditolak' dan tamu diminta mengunggah ulang selama batas waktu belum kedaluwarsa.", bold_prefix="BR-07: ")
    add_bullet_p("Input reservasi manual oleh admin (dari WhatsApp, OTA, atau walk-in) wajib melewati validasi ketersediaan kamar dan secara langsung mengunci tanggal kamar tersebut pada kalender sistem.", bold_prefix="BR-08: ")
    add_bullet_p("Pengajuan pembatalan hanya dapat dilakukan oleh tamu sebelum tanggal jadwal check-in. Pengajuan pembatalan tidak dapat dilakukan apabila tamu telah berstatus 'Check-in' atau telah melewati tanggal masuk.", bold_prefix="BR-09: ")
    add_bullet_p("Pengajuan pembatalan berstatus 'Diajukan Batal' dan membutuhkan persetujuan admin. Jika admin menyetujui, status berubah menjadi 'Dibatalkan' dan kamar dilepas kembali. Jika ditolak, status reservasi kembali ke status sebelumnya.", bold_prefix="BR-10: ")
    add_bullet_p("Kebijakan pengembalian dana (refund) atas reservasi yang dibatalkan tidak diotomasi di dalam sistem, melainkan diselesaikan secara musyawarah manual langsung antara tamu dan pemilik Homestay Cendana.", bold_prefix="BR-11: ")
    add_bullet_p("Pelunasan sisa tagihan sewa kamar diselesaikan saat tamu tiba di lokasi (check-in) baik secara tunai maupun transfer langsung.", bold_prefix="BR-12: ")
    add_bullet_p("Reservasi yang berstatus gagal atau dibatalkan otomatis tidak dihitung dalam rekapitulasi laporan pendapatan dan statistik okupansi homestay.", bold_prefix="BR-13: ")

    add_heading_2("5.6 Other Requirements")
    add_bullet_p("Penyediaan integrasi payment gateway otomatis (seperti Midtrans Snap / Xendit) untuk memverifikasi pembayaran instan tanpa memerlukan validasi manual bukti transfer oleh admin pada rilis tahap lanjutan.", bold_prefix="Integrasi Payment Gateway Otomatis: ")
    add_bullet_p("Penyediaan fitur ekspor kalender pemesanan kamar berbasis standar iCalendar (.ics) untuk sinkronisasi ketersediaan kamar dua arah dengan platform Online Travel Agent (OTA seperti AirBnB, Booking.com, dan Traveloka).", bold_prefix="Sinkronisasi Channel Manager OTA (iCal): ")

    # ==========================================
    # APPENDIX A: GLOSSARY
    # ==========================================
    add_heading_1("Appendix A: Glossary")
    add_bullet_p("Keadaan di mana satu unit kamar dipesan oleh dua pihak yang berbeda pada rentang tanggal menginap yang saling bertabrakan atau tumpang tindih.", bold_prefix="Double-Booking: ")
    add_bullet_p("Alur proses transaksi pada sistem web yang memungkinkan pengguna menyelesaikan pesanan tanpa harus melakukan registrasi akun kata sandi terlebih dahulu.", bold_prefix="Guest Checkout: ")
    add_bullet_p("Mekanisme penahanan status ketersediaan kamar secara sementara di basis data agar tidak dapat dipilih atau dipesan oleh pengguna lain selama batas waktu tertentu.", bold_prefix="Room Locking: ")
    add_bullet_p("Uang muka pembayaran pemesanan kamar yang dibayarkan di awal sebagai tanda jadi komitmen reservasi (umumnya sebesar 30% s.d. 50% dari total tarif).", bold_prefix="Down Payment (DP): ")
    add_bullet_p("Platform agen perjalanan daring berbasis aplikasi/web seperti Traveloka, Tiket.com, Agoda, atau AirBnB.", bold_prefix="Online Travel Agent (OTA): ")
    add_bullet_p("Layanan antarmuka pemrograman aplikasi (API) pihak ketiga yang memungkinkan sistem web mengirimkan pesan notifikasi WhatsApp secara terprogram otomatis.", bold_prefix="WhatsApp Gateway: ")
    add_bullet_p("Proses terjadwal di latar belakang (background service) pada sistem operasi server yang mengeksekusi skrip tertentu secara berkala pada interval waktu yang ditentukan.", bold_prefix="Cron Job / Scheduler: ")
    add_bullet_p("Karakteristik operasi sistem atau API di mana eksekusi permintaan yang sama secara berulang kali akan selalu menghasilkan kondisi akhir data yang identik tanpa memicu efek samping ganda.", bold_prefix="Idempotent: ")
    add_bullet_p("Kelas antarmuka dalam pemodelan analisis berorientasi objek yang berinteraksi langsung dengan pengguna atau sistem eksternal (layar formulir, halaman web).", bold_prefix="Boundary Object: ")
    add_bullet_p("Kelas pengendali logika bisnis dalam pemodelan analisis yang mengoordinasikan aliran data dan aturan sistem antara antarmuka dan basis data.", bold_prefix="Control Object: ")
    add_bullet_p("Kelas penyimpan data persisten dalam pemodelan analisis yang merepresentasikan tabel relasional di dalam basis data.", bold_prefix="Entity Object: ")
    add_bullet_p("Sistem perangkat lunak yang memfasilitasi pembuatan, penyuntingan, dan publikasi konten digital (artikel wisata dan informasi halaman) secara dinamis tanpa perlu mengubah kode sumber program.", bold_prefix="Content Management System (CMS): ")

    # ==========================================
    # APPENDIX B: ANALYSIS MODELS
    # ==========================================
    add_heading_1("Appendix B: Analysis Models")

    add_heading_2("B.1 Daftar Use Case")
    add_body_p("Sistem Informasi Homestay Cendana membagi seluruh interaksi pengguna ke dalam 14 Use Case utama:")
    add_bullet_p("Pengunjung menelusuri profil homestay, katalog pilihan kamar, fasilitas, dan artikel wisata Kota Sawahlunto.", bold_prefix="UC-01 (Lihat Info Homestay & Kamar): ")
    add_bullet_p("Pengunjung mengisi formulir pemesanan kamar, menentukan tanggal check-in/out, mengisi data diri, dan mengajukan reservasi.", bold_prefix="UC-02 (Buat Reservasi): ")
    add_bullet_p("Pengunjung melakukan transfer pembayaran uang muka (DP) dan mengunggah foto berkas bukti transfer atau resi QRIS.", bold_prefix="UC-03 (Bayar DP / Bukti Transfer): ")
    add_bullet_p("Pengunjung memeriksa status pemesanan terkini menggunakan nomor Kode Pesanan unik yang valid.", bold_prefix="UC-04 (Lacak Status Reservasi): ")
    add_bullet_p("Admin melakukan autentikasi login ke dashboard manajemen operasional menggunakan username dan password yang sah.", bold_prefix="UC-05 (Login Admin): ")
    add_bullet_p("Admin memasukkan data pesanan yang diterima dari saluran luar (WhatsApp, OTA, walk-in) ke dalam sistem.", bold_prefix="UC-06 (Input Reservasi Manual): ")
    add_bullet_p("Admin memeriksa foto bukti transfer pembayaran DP dan memberikan persetujuan (status Terkonfirmasi) atau penolakan bukti.", bold_prefix="UC-07 (Verifikasi Pembayaran DP): ")
    add_bullet_p("Admin memantau rekapitulasi data pesanan masuk, status menginap, serta mencetak laporan riwayat reservasi.", bold_prefix="UC-08 (Kelola Reservasi & Laporan): ")
    add_bullet_p("Admin memperbarui data kamar, tarif, fasilitas, serta mengaktifkan blokir tanggal kamar tertentu pada kalender.", bold_prefix="UC-09 (Kelola Kamar & Blokir Tanggal): ")
    add_bullet_p("Admin memantau agenda kedatangan dan kepulangan tamu dalam tampilan kalender interaktif.", bold_prefix="UC-10 (Lihat Kalender Check-in / Check-out): ")
    add_bullet_p("Admin membuat, menyunting, dan memperbarui artikel destinasi wisata sekitar Kota Sawahlunto serta berita penginapan.", bold_prefix="UC-11 (Kelola Konten CMS): ")
    add_bullet_p("Sub-proses otomatis sistem untuk memeriksa apakah kamar yang dipilih tersedia pada rentang tanggal yang diminta (di-include oleh UC-02 dan UC-06).", bold_prefix="UC-12 (Cek Ketersediaan Kamar): ")
    add_bullet_p("Sub-proses otomatis sistem untuk mendistribusikan notifikasi WhatsApp ke tamu dan admin (di-include oleh UC-02, UC-06, UC-07, dan UC-14).", bold_prefix="UC-13 (Kirim Notifikasi WhatsApp): ")
    add_bullet_p("Proses pengajuan permohonan pembatalan oleh tamu serta peninjauan keputusan persetujuan atau penolakan oleh admin.", bold_prefix="UC-14 (Kelola Pembatalan): ")

    add_heading_2("B.2 Prioritas Kebutuhan (MoSCoW)")
    add_bullet_p("FR-01, FR-02, FR-03, FR-04, FR-05, FR-06, FR-07, FR-09, FR-11, FR-12, FR-13, FR-14, FR-15. Seluruh kebutuhan ini wajib diimplementasikan penuh pada rilis pertama aplikasi.", bold_prefix="Must Have (M): ")
    add_bullet_p("FR-08, FR-10, FR-16, FR-17, FR-18. Kebutuhan penting yang meningkatkan efisiensi operasional dan kenyamanan pengguna secara signifikan.", bold_prefix="Should Have (S): ")
    add_bullet_p("Integrasi payment gateway otomatis dan fitur kalkulator estimasi rute wisata Sawahlunto.", bold_prefix="Could Have (C): ")
    add_bullet_p("Sinkronisasi otomatis channel manager OTA dua arah berbasis iCal (ditunda untuk pengembangan rilis lanjutan).", bold_prefix="Won't Have (W): ")

    add_heading_2("B.3 Use Case Diagram")
    add_body_p(
        "Use Case Diagram menggambarkan interaksi fungsional antara Aktor Pengunjung (Calon Tamu) dan Admin / Pemilik "
        "terhadap 14 use case sistem, termasuk relasi ketergantungan «include» untuk pengecekan kamar dan pengiriman notifikasi WhatsApp."
    )
    add_image_figure("diagram_images/usecase_diagram.png", "Gambar B.1 Use Case Diagram Sistem Informasi Homestay Cendana")

    add_heading_2("B.4 BPMN As-Is")
    add_body_p(
        "BPMN As-Is memetakan alur proses bisnis reservasi manual yang sedang berjalan saat ini di Homestay Cendana. "
        "Tamu memesan via chat WhatsApp, pemilik memeriksa jadwal di buku agenda fisik, transfer dilakukan secara manual, "
        "dan bukti pembayaran rentan tertimbun. Pola ini rawan menimbulkan double-booking jadwal kamar dan keterlambatan konfirmasi."
    )
    add_image_figure("diagram_images/bpmn_as_is.png", "Gambar B.2 Business Process Model and Notation (BPMN) As-Is")

    add_heading_2("B.5 BPMN To-Be")
    add_body_p(
        "BPMN To-Be menggambarkan solusi terintegrasi Sistem Informasi Homestay Cendana. Tamu memesan melalui website "
        "dengan validasi ketersediaan instan, kamar dikunci otomatis selama 5 jam, bukti pembayaran diunggah langsung ke web, "
        "admin memvalidasi pembayaran di dashboard, dan WhatsApp Gateway mengirimkan notifikasi resmi secara otomatis."
    )
    add_image_figure("diagram_images/bpmn_to_be.png", "Gambar B.3 Business Process Model and Notation (BPMN) To-Be")

    add_heading_2("B.6 Activity Diagram")
    add_body_p("Activity Diagram memodelkan alur kerja logika dinamis dari aktivitas-aktivitas kunci pada sistem:")

    add_heading_3("B.6.1 AD-01: Input Reservasi Manual (dari WhatsApp / OTA / Walk-in)")
    add_body_p(
        "Menggambarkan aktivitas Admin saat menerima pesanan kamar dari saluran luar, membuka menu penambahan reservasi, "
        "mengisi data tamu dan tanggal menginap, serta sistem memvalidasi ketersediaan dan mengunci kamar."
    )
    add_image_figure("diagram_images/AD1.png", "Gambar B.4 Activity Diagram AD-01: Input Reservasi Manual")

    add_heading_3("B.6.2 AD-02: Konfirmasi Reservasi (DP Valid)")
    add_body_p(
        "Menggambarkan alur kerja Admin dalam memverifikasi bukti transfer pembayaran DP tamu yang sah, menaikkan status "
        "menjadi 'Terkonfirmasi', memperbarui kalender check-in/out, dan mengirim pesan konfirmasi WhatsApp ke tamu."
    )
    add_image_figure("diagram_images/AD2.png", "Gambar B.5 Activity Diagram AD-02: Konfirmasi Reservasi DP Valid")

    add_heading_3("B.6.3 AD-03: Tolak Pembayaran DP (Bukti Tidak Valid)")
    add_body_p(
        "Menggambarkan alur saat Admin menolak bukti transfer yang buram atau tidak sesuai nominal, menyertakan alasan penolakan, "
        "dan sistem mengirimkan notifikasi permintaan unggah ulang kepada tamu via WhatsApp."
    )
    add_image_figure("diagram_images/AD3.png", "Gambar B.6 Activity Diagram AD-03: Tolak Pembayaran DP Tidak Valid")

    add_heading_3("B.6.4 AD-04: Pembatalan Otomatis (Batas Waktu Toleransi 5 Jam Terlampaui)")
    add_body_p(
        "Menggambarkan alur kerja otomatis penjadwal sistem (cron job) ketika batas waktu 5 jam terlampaui tanpa ada bukti bayar, "
        "mengubah status pesanan menjadi Dibatalkan, melepaskan kunci kamar ke ketersediaan publik, dan mendistribusikan notifikasi."
    )
    add_image_figure("diagram_images/AD4.png", "Gambar B.7 Activity Diagram AD-04: Pembatalan Otomatis 5 Jam")

    add_heading_2("B.7 Tabel Relasi (Physical Data Model)")
    add_body_p(
        "Physical Data Model (PDM) mendefinisikan skema tabel basis data relasional yang menopang persistensi data sistem. "
        "Berikut struktur tabel utama hasil normalisasi:"
    )
    add_bullet_p("(id [PK], nama, email, password_hash, phone, role, created_at, updated_at)", bold_prefix="1. USERS: ")
    add_bullet_p("(id [PK], nomor_kamar, tipe_fasilitas, harga_per_malam, kapasitas, deskripsi, status_aktif)", bold_prefix="2. ROOMS: ")
    add_bullet_p("(id [PK], kode_pesanan [UNIQUE], user_id [FK], room_id [FK], nama_tamu, no_whatsapp, email_tamu, jumlah_tamu, tanggal_check_in, tanggal_check_out, total_harga, sisa_tagihan, status_pesanan, sumber_reservasi, catatan, batas_bayar_dp, created_at)", bold_prefix="3. BOOKINGS: ")
    add_bullet_p("(id [PK], booking_id [FK], jenis_pembayaran, jumlah_bayar, metode_pembayaran, bukti_transfer_url, status_verifikasi, catatan_admin, tanggal_upload, waktu_verifikasi)", bold_prefix="4. PAYMENTS: ")
    add_bullet_p("(id [PK], booking_id [FK], alasan_pembatalan, status_pembatalan, catatan_keputusan_admin, waktu_pengajuan, waktu_keputusan)", bold_prefix="5. CANCELLATIONS: ")
    add_bullet_p("(id [PK], room_id [FK], tanggal_mulai, tanggal_selesai, alasan_blokir, created_at)", bold_prefix="6. ROOM_BLOCKS: ")
    add_bullet_p("(id [PK], nomor_tujuan, jenis_notifikasi, isi_pesan, status_kirim, waktu_kirim)", bold_prefix="7. NOTIFICATIONS: ")
    add_bullet_p("(id [PK], author_id [FK], judul, slug, isi_konten, kategori, gambar_cover_url, created_at, updated_at)", bold_prefix="8. CONTENTS: ")
    add_bullet_p("(id [PK], nama_fasilitas, ikon_fa, kategori_fasilitas)", bold_prefix="9. FACILITIES: ")
    add_bullet_p("(id [PK], entity_type, entity_id, url_foto, keterangan_foto, urutan_tampil)", bold_prefix="10. PHOTOS: ")

    add_image_figure("diagram_images/erd_diagram.png", "Gambar B.8 Entity-Relationship Diagram (ERD) Sistem Informasi Homestay Cendana")

    add_heading_2("B.8 Class Diagram")
    add_body_p(
        "Class Diagram memetakan arsitektur kelas berorientasi objek di dalam kode program backend sistem yang mencakup "
        "entitas domain bisnis, atribut, visibilitas method, serta relasi asosiasi, agregasi, dan dependensi."
    )
    add_image_figure("diagram_images/class_diagram.png", "Gambar B.9 Class Diagram Sistem Informasi Homestay Cendana", max_width_in=6.0)

    add_heading_2("B.9 Sequence Diagram")
    add_body_p("Sequence Diagram memodelkan interaksi pertukaran pesan antar-objek secara kronologis pada skenario sistem:")

    add_heading_3("B.9.1 SQ-01: Cek Ketersediaan Kamar")
    add_body_p("Interaksi aktor Pengunjung dengan Halaman Katalog Kamar dan objek Kamar dalam mengecek tanggal menginap.")
    add_image_figure("diagram_images/SQ1-membuat-ketersediaan-kamar.png", "Gambar B.10 Sequence Diagram SQ-01: Cek Ketersediaan Kamar")

    add_heading_3("B.9.2 SQ-02: Membuat Reservasi Online")
    add_body_p("Interaksi aktor Pengunjung mengisi form, sistem mengunci kamar, membuat reservasi, menghitung batas DP 5 jam, dan memicu notifikasi WhatsApp.")
    add_image_figure("diagram_images/SQ2-membuat-reservasi.png", "Gambar B.11 Sequence Diagram SQ-02: Membuat Reservasi")

    add_heading_3("B.9.3 SQ-03: Konfirmasi Pembayaran DP oleh Admin")
    add_body_p("Interaksi Admin membuka daftar reservasi, memvalidasi bukti transfer DP, mengubah status menjadi terkonfirmasi, dan notifikasi konfirmasi dikirim.")
    add_image_figure("diagram_images/SQ3-Konfirmasi_Pembayaran_DP.png", "Gambar B.12 Sequence Diagram SQ-03: Konfirmasi Pembayaran DP")

    add_heading_3("B.9.4 SQ-04: Pembatalan Reservasi (Diajukan Tamu, Diputuskan Admin)")
    add_body_p("Interaksi pengajuan pembatalan oleh tamu, peninjauan oleh admin, serta percabangan persetujuan (kamar dilepas) atau penolakan permohonan batal.")
    add_image_figure("diagram_images/SQ4-Pembatalan_Reservasi.png", "Gambar B.13 Sequence Diagram SQ-04: Pembatalan Reservasi")

    add_heading_3("B.9.5 SQ-05: Pembatalan Otomatis (DP Melewati Batas 5 Jam)")
    add_body_p("Interaksi loop terjadwal otomatis sistem mendeteksi pesanan kedaluwarsa, melepas kunci kamar, dan mengirim notifikasi pembatalan otomatis.")
    add_image_figure("diagram_images/SQ5-Pembatalan_Otomatis__DP_Melewati_5_Jam_.png", "Gambar B.14 Sequence Diagram SQ-05: Pembatalan Otomatis 5 Jam")

    add_heading_3("B.9.6 SQ-06: Admin Login")
    add_body_p("Interaksi proses autentikasi akun admin pada sistem login, verifikasi kredensial hash, dan redirect ke dashboard.")
    add_image_figure("diagram_images/SQ6-Admin_Login.png", "Gambar B.15 Sequence Diagram SQ-06: Admin Login")

    add_heading_3("B.9.7 SQ-07: Input Reservasi Manual oleh Admin")
    add_body_p("Interaksi Admin memasukkan data pesanan dari saluran eksternal (WhatsApp/OTA/Walk-in) dengan validasi kamar bebas bentrok.")
    add_image_figure("diagram_images/SQ7-Input_Reservasi_Manual.png", "Gambar B.16 Sequence Diagram SQ-07: Input Reservasi Manual Admin")

    add_heading_3("B.9.8 SQ-08: Blokir Tanggal Kamar oleh Admin")
    add_body_p("Interaksi Admin melakukan penguncian tanggal kamar tertentu untuk keperluan renovasi/pemeliharaan berkala.")
    add_image_figure("diagram_images/SQ8-Blokir_Tanggal_Kamar.png", "Gambar B.17 Sequence Diagram SQ-08: Blokir Tanggal Kamar")

    add_heading_2("B.10 Wireframe Antarmuka Sistem")
    add_body_p("Berikut adalah rancangan visual antarmuka (wireframe) halaman utama sistem informasi Homestay Cendana:")

    add_heading_3("B.10.1 Wireframe Katalog Kamar (Desktop)")
    add_body_p("Menampilkan tata letak katalog pilihan kamar, filter tanggal ketersediaan, rincian fasilitas, dan tombol pemesanan versi desktop.")
    add_image_figure("docs/wireframe/katalog-kamar-desktop.png", "Gambar B.18 Wireframe Katalog Kamar Versi Desktop", max_width_in=5.8)

    add_heading_3("B.10.2 Wireframe Katalog Kamar (Mobile)")
    add_body_p("Menampilkan rancangan responsif katalog kamar yang dioptimalkan untuk navigasi layar sentuh ponsel pintar.")
    add_image_figure("docs/wireframe/Katalog-kamar-mobile.png", "Gambar B.19 Wireframe Katalog Kamar Versi Mobile", max_width_in=4.5)

    add_heading_3("B.10.3 Wireframe Formulir Booking & Upload Bukti Pembayaran (Desktop)")
    add_body_p("Menampilkan formulir reservasi guest checkout, instruksi nomor rekening DP, countdown timer batas 5 jam, dan area unggah berkas bukti transfer.")
    add_image_figure("docs/wireframe/Booking-dan-upload-bukti-pembayaran-desktop.png", "Gambar B.20 Wireframe Booking & Upload Bukti Pembayaran Versi Desktop", max_width_in=5.8)

    add_heading_3("B.10.4 Wireframe Dashboard Admin")
    add_body_p("Menampilkan panel ringkasan okupansi, kalender interaktif kedatangan/kepulangan tamu, tabel verifikasi bukti pembayaran, dan menu navigasi manajemen.")
    add_image_figure("docs/wireframe/dashboard-admin.png", "Gambar B.21 Wireframe Dashboard Manajemen Admin", max_width_in=5.8)

    # ==========================================
    # APPENDIX C: TO BE DETERMINED LIST
    # ==========================================
    add_heading_1("Appendix C: To Be Determined List")
    add_body_p(
        "Tabel C.1 merinci daftar kebutuhan dan spesifikasi teknis yang akan diselesaikan atau diintegrasikan pada tahapan "
        "pengembangan lanjutan (Tahap II) setelah implementasi sistem utama selesai dievaluasi:"
    )

    # Table C.1: TBD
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
        p.runs[0].font.size = Pt(10.5)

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

    # Save output
    output_path = "Software Requirements Specification - Homestay Cendana.docx"
    doc.save(output_path)
    print(f"Successfully generated: {output_path}")

if __name__ == "__main__":
    create_srs_document()
