import xml.etree.ElementTree as ET
import xml.dom.minidom
import html

def create_erd_drawio():
    # Root drawio structure
    mxfile = ET.Element('mxfile', host='Electron', agent='Antigravity', type='device')
    diagram = ET.SubElement(mxfile, 'diagram', id='erd-chen-homestay', name='ERD Chen - Homestay Cendana')
    mxGraphModel = ET.SubElement(diagram, 'mxGraphModel', dx='2500', dy='2000', grid='1', gridSize='10', guides='1', tooltips='1', connect='1', arrows='1', fold='1', page='1', pageScale='1', pageWidth='3300', pageHeight='2500', math='0', shadow='0')
    root = ET.SubElement(mxGraphModel, 'root')

    # Base cells
    ET.SubElement(root, 'mxCell', id='0')
    ET.SubElement(root, 'mxCell', id='1', parent='0')

    cell_id = 2
    def get_id():
        nonlocal cell_id
        cid = str(cell_id)
        cell_id += 1
        return cid

    # Styles
    ENTITY_STYLE = "rounded=0;whiteSpace=wrap;html=1;fillColor=#dae8fc;strokeColor=#6c8ebf;fontStyle=1;fontSize=13;fontColor=#1e3a8a;strokeWidth=2;"
    REL_STYLE = "rhombus;whiteSpace=wrap;html=1;fillColor=#d5e8d4;strokeColor=#82b366;fontStyle=1;fontSize=11;fontColor=#15803d;strokeWidth=2;"
    ATTR_STYLE = "ellipse;whiteSpace=wrap;html=1;fillColor=#fef3c7;strokeColor=#d97706;fontSize=11;fontColor=#78350f;strokeWidth=1;"
    ATTR_PK_STYLE = "ellipse;whiteSpace=wrap;html=1;fillColor=#fef08a;strokeColor=#ca8a04;fontStyle=5;fontSize=11;fontColor=#854d0e;strokeWidth=2;"
    EDGE_ATTR_STYLE = "endArrow=none;html=1;rounded=0;strokeColor=#d97706;"
    EDGE_REL_STYLE = "endArrow=none;html=1;rounded=0;strokeColor=#2563eb;strokeWidth=1.8;fontSize=13;fontStyle=1;fontColor=#1e3a8a;"

    # Layout Map of Entities (x, y)
    # Using a spacious canvas (3300 x 2500)
    entities_cfg = {
        "Foto":             {"pos": (200, 200),  "size": (130, 50)},
        "Fasilitas":        {"pos": (200, 650),  "size": (130, 50)},
        "Kamar_Fasilitas":  {"pos": (200, 1050), "size": (140, 50)},
        "Destinasi_Wisata": {"pos": (200, 1500), "size": (140, 50)},

        "Homestay":         {"pos": (800, 200),  "size": (140, 55)},
        "Kamar":            {"pos": (800, 850),  "size": (140, 55)},
        "Blokir_Tanggal":   {"pos": (800, 1400), "size": (140, 55)},
        "Konten_Halaman":   {"pos": (800, 1950), "size": (140, 55)},

        "Admin":            {"pos": (1450, 200), "size": (140, 55)},

        "Tamu":             {"pos": (2050, 200), "size": (140, 55)},
        "Reservasi":        {"pos": (2050, 850), "size": (150, 55)},
        "Notifikasi":       {"pos": (2050, 1550), "size": (140, 55)},

        "Pembayaran":       {"pos": (2750, 700), "size": (140, 55)},
        "Pembatalan":       {"pos": (2750, 1150), "size": (140, 55)},
    }

    entity_cells = {}

    # Add Entities to XML
    for name, cfg in entities_cfg.items():
        eid = get_id()
        entity_cells[name] = eid
        x, y = cfg["pos"]
        w, h = cfg["size"]
        cell = ET.SubElement(root, 'mxCell', id=eid, value=name, style=ENTITY_STYLE, vertex='1', parent='1')
        ET.SubElement(cell, 'mxGeometry', x=str(x), y=str(y), width=str(w), height=str(h), as_='geometry')

    # Attributes definition
    # format: (name, is_pk, dx, dy) relative to entity center
    attributes_data = {
        "Foto": [
            ("id_foto", True, -140, -60),
            ("url", False, -140, 20),
            ("keterangan", False, -140, 90),
            ("urutan", False, 0, -80)
        ],
        "Fasilitas": [
            ("id_fasilitas", True, -140, -40),
            ("nama_fasilitas", False, -140, 30),
            ("ikon", False, -140, 90)
        ],
        "Kamar_Fasilitas": [
            ("id_kamar", True, -140, -30),
            ("id_fasilitas", True, -140, 50)
        ],
        "Destinasi_Wisata": [
            ("id_destinasi", True, -150, -60),
            ("nama_destinasi", False, -150, 10),
            ("deskripsi", False, -150, 70),
            ("lokasi", False, -150, 130),
            ("jarak_dari_homestay", False, 0, 80)
        ],
        "Homestay": [
            ("id_homestay", True, -140, -80),
            ("nama", False, 0, -80),
            ("alamat", False, 140, -80),
            ("no_whatsapp", False, 150, -20),
            ("jam_check_in", False, 150, 40),
            ("jam_check_out", False, 150, 100)
        ],
        "Kamar": [
            ("id_kamar", True, -150, -80),
            ("nama_kamar", False, -150, -20),
            ("tipe", False, -150, 40),
            ("kapasitas", False, -150, 100),
            ("harga", False, -80, 120),
            ("deskripsi", False, 30, 120),
            ("status_aktif", False, 140, 120)
        ],
        "Blokir_Tanggal": [
            ("id_blokir", True, -140, -40),
            ("tanggal_mulai", False, -140, 30),
            ("tanggal_selesai", False, -140, 90),
            ("alasan", False, 0, 90)
        ],
        "Konten_Halaman": [
            ("id_konten", True, -140, 70),
            ("nama_halaman", False, 0, 80),
            ("judul", False, 140, 70),
            ("isi", False, 150, 0)
        ],
        "Admin": [
            ("id_admin", True, -120, -80),
            ("nama_lengkap", False, 0, -80),
            ("username", False, 120, -80),
            ("password_hash", False, 150, 0)
        ],
        "Tamu": [
            ("id_tamu", True, -120, -80),
            ("nama_lengkap", False, 0, -80),
            ("no_whatsapp", False, 120, -80),
            ("email", False, 150, 0)
        ],
        "Reservasi": [
            ("id_reservasi", True, 170, -130),
            ("kode_pesanan", False, 170, -70),
            ("tgl_check_in", False, 170, -10),
            ("tgl_check_out", False, 170, 50),
            ("jumlah_tamu", False, 170, 110),
            ("total_harga", False, 110, 140),
            ("total_dibayar", False, 0, 140),
            ("sisa_tagihan", False, -110, 140),
            ("status_reservasi", False, -170, 100),
            ("sumber_reservasi", False, -170, 40),
            ("batas_bayar_dp", False, -170, -20)
        ],
        "Pembayaran": [
            ("id_pembayaran", True, 150, -80),
            ("jenis_pembayaran", False, 150, -20),
            ("jumlah", False, 150, 40),
            ("metode", False, 150, 100),
            ("bukti_bayar", False, 70, 120),
            ("status_pembayaran", False, -40, 120),
            ("waktu_bayar", False, -150, 100)
        ],
        "Pembatalan": [
            ("id_pembatalan", True, 150, -60),
            ("alasan", False, 150, 0),
            ("status_pembatalan", False, 150, 60),
            ("waktu_pengajuan", False, 70, 100),
            ("waktu_keputusan", False, -50, 100)
        ],
        "Notifikasi": [
            ("id_notifikasi", True, 150, -60),
            ("penerima", False, 150, 0),
            ("jenis", False, 150, 60),
            ("pesan", False, 60, 100),
            ("status_kirim", False, -70, 100)
        ]
    }

    # Add Attributes and Connectors to XML
    for ent_name, attrs in attributes_data.items():
        ent_id = entity_cells[ent_name]
        ex, ey = entities_cfg[ent_name]["pos"]
        ew, eh = entities_cfg[ent_name]["size"]
        ecx, ecy = ex + ew / 2, ey + eh / 2

        for attr_name, is_pk, dx, dy in attrs:
            aid = get_id()
            style = ATTR_PK_STYLE if is_pk else ATTR_STYLE
            val = f"<u>{attr_name}</u>" if is_pk else attr_name
            aw, ah = (115, 38)
            ax = int(ecx + dx - aw / 2)
            ay = int(ecy + dy - ah / 2)

            cell = ET.SubElement(root, 'mxCell', id=aid, value=val, style=style, vertex='1', parent='1')
            ET.SubElement(cell, 'mxGeometry', x=str(ax), y=str(ay), width=str(aw), height=str(ah), as_='geometry')

            # Edge to Entity
            edge_id = get_id()
            edge = ET.SubElement(root, 'mxCell', id=edge_id, style=EDGE_ATTR_STYLE, edge='1', parent='1', source=ent_id, target=aid)
            ET.SubElement(edge, 'mxGeometry', relative='1', as_='geometry')

    # Relationships data
    # (name, ent1, card1, ent2, card2, (rx, ry))
    relationships_data = [
        # Tamu & Reservasi
        ("mengajukan", "Tamu", "1", "Reservasi", "N", (2060, 520)),
        # Reservasi & Kamar
        ("memesan", "Reservasi", "N", "Kamar", "1", (1450, 850)),
        # Reservasi & Pembayaran
        ("dibayar lewat", "Reservasi", "1", "Pembayaran", "N", (2450, 720)),
        # Reservasi & Pembatalan
        ("dibatalkan lewat", "Reservasi", "1", "Pembatalan", "0..1", (2450, 1030)),
        # Reservasi & Notifikasi
        ("memicu", "Reservasi", "1", "Notifikasi", "N", (2060, 1250)),

        # Homestay & Kamar
        ("memiliki", "Homestay", "1", "Kamar", "N", (810, 520)),
        # Kamar & Blokir
        ("memiliki blokir", "Kamar", "1", "Blokir_Tanggal", "N", (810, 1150)),

        # Kamar & Fasilitas via Kamar_Fasilitas
        ("memiliki", "Kamar", "1", "Kamar_Fasilitas", "N", (500, 950)),
        ("terdiri dari", "Fasilitas", "1", "Kamar_Fasilitas", "N", (210, 850)),

        # Foto connections
        ("galeri", "Homestay", "1", "Foto", "N", (500, 200)),
        ("memiliki foto", "Kamar", "1", "Foto", "N", (500, 480)),
        ("memiliki foto", "Destinasi_Wisata", "1", "Foto", "N", (130, 850)),

        # Admin connections
        ("mengelola", "Admin", "1", "Reservasi", "N", (1770, 520)),
        ("mengelola", "Admin", "1", "Kamar", "N", (1150, 520)),
        ("menyetujui", "Admin", "1", "Pembatalan", "N", (2450, 400)),
        ("membuat", "Admin", "1", "Blokir_Tanggal", "N", (1150, 1150)),
        ("mengelola", "Admin", "1", "Destinasi_Wisata", "N", (500, 1400)),
        ("mengubah", "Admin", "1", "Konten_Halaman", "N", (1150, 1750)),

        # Homestay & Konten
        ("menampilkan", "Homestay", "1", "Konten_Halaman", "N", (650, 1750)),
    ]

    for rel_name, ent1, card1, ent2, card2, (rx, ry) in relationships_data:
        rid = get_id()
        rw, rh = (130, 60)
        cell = ET.SubElement(root, 'mxCell', id=rid, value=rel_name, style=REL_STYLE, vertex='1', parent='1')
        ET.SubElement(cell, 'mxGeometry', x=str(rx), y=str(ry), width=str(rw), height=str(rh), as_='geometry')

        # Edge from ent1 to rel (with card1)
        e1_id = get_id()
        e1 = ET.SubElement(root, 'mxCell', id=e1_id, value=card1, style=EDGE_REL_STYLE, edge='1', parent='1', source=entity_cells[ent1], target=rid)
        ET.SubElement(e1, 'mxGeometry', relative='1', as_='geometry')

        # Edge from rel to ent2 (with card2)
        e2_id = get_id()
        e2 = ET.SubElement(root, 'mxCell', id=e2_id, value=card2, style=EDGE_REL_STYLE, edge='1', parent='1', source=rid, target=entity_cells[ent2])
        ET.SubElement(e2, 'mxGeometry', relative='1', as_='geometry')

    # Format XML nicely
    xml_str = ET.tostring(mxfile, encoding='utf-8')
    dom = xml.dom.minidom.parseString(xml_str)
    pretty_xml = dom.toprettyxml(indent="  ")

    output_path = r"c:\Users\Nopal\OneDrive\Documents\KULIAH\semester 5\Proyek\Homestay-cendana\docs\erd-chen-homestay.drawio"
    with open(output_path, "w", encoding="utf-8") as f:
        f.write(pretty_xml)

    print(f"File successfully created: {output_path}")

if __name__ == "__main__":
    create_erd_drawio()

