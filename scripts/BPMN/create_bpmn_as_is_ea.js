/**
 * Script Otomatis Pembuatan Diagram BPMN di Enterprise Architect (Sparx Systems)
 * Diagram: BPMN As-Is – Alur Reservasi Manual Berjalan (REVISI: Pemisahan Swimlane)
 * Proyek: Sistem Informasi Homestay Cendana Kota Sawahlunto
 * Pembagian Swimlane: 
 *   1. Pengunjung (Calon Tamu)
 *   2. Admin / Pemilik Homestay
 */

(function () {
    var repo = null;

    try {
        if (typeof Repository !== "undefined" && Repository !== null) {
            repo = Repository;
        } else {
            var eaApp = new ActiveXObject("EA.App");
            repo = eaApp.Repository;
        }
    } catch (e) {
        log("ERROR: Gagal menghubungkan ke Enterprise Architect: " + e.message);
        return;
    }

    if (!repo) {
        log("ERROR: Repository Enterprise Architect tidak ditemukan.");
        return;
    }

    log("=== Memulai Pembuatan Diagram: BPMN As-Is Revisi (Dengan Pemisahan Swimlane) ===");

    var targetPackage = null;
    try {
        targetPackage = repo.GetTreeSelectedPackage();
    } catch (e) {}

    if (!targetPackage) {
        try {
            if (repo.Models && repo.Models.Count > 0) {
                targetPackage = repo.Models.GetAt(0);
            }
        } catch (e) {}
    }

    if (!targetPackage) {
        log("ERROR: Tidak ada package yang dipilih dan model kosong.");
        return;
    }

    log("Package Target: " + targetPackage.Name);

    // 1. Buat / Dapatkan Sub-Package Khusus untuk BPMN Models
    var pkgName = "Homestay Cendana - BPMN Model";
    var bpmnPackage = null;
    for (var i = 0; i < targetPackage.Packages.Count; i++) {
        var p = targetPackage.Packages.GetAt(i);
        if (p.Name === pkgName) {
            bpmnPackage = p;
            break;
        }
    }

    if (!bpmnPackage) {
        bpmnPackage = targetPackage.Packages.AddNew(pkgName, "Package");
        bpmnPackage.Update();
        targetPackage.Packages.Refresh();
        log("Sub-package baru dibuat: " + pkgName);
    }

    // 2. Buat Diagram BPMN / Business Process
    var diagName = "BPMN As-Is: Alur Reservasi Manual (Revisi Terpisah)";
    var diagram = null;
    for (var d = 0; d < bpmnPackage.Diagrams.Count; d++) {
        var existingDiag = bpmnPackage.Diagrams.GetAt(d);
        if (existingDiag.Name === diagName) {
            diagram = existingDiag;
            break;
        }
    }

    if (!diagram) {
        diagram = bpmnPackage.Diagrams.AddNew(diagName, "Activity");
        diagram.MetaType = "BPMN2.0::Business Process";
        diagram.Notes = "BPMN As-Is (Revisi): Memisahkan peran Pengunjung (Calon Tamu) dan Admin/Pemilik dalam proses pemesanan manual berbasis WhatsApp dan buku catatan kertas.";
        diagram.Update();
        bpmnPackage.Diagrams.Refresh();
        log("Diagram baru dibuat: " + diagName);
    }

    // Helper: Cari atau Buat Elemen
    function getOrCreateElement(pkg, name, type, subtype, stereotype) {
        for (var e = 0; e < pkg.Elements.Count; e++) {
            var el = pkg.Elements.GetAt(e);
            if (el.Name === name && el.Type === type) {
                return el;
            }
        }
        var newEl = pkg.Elements.AddNew(name, type);
        if (subtype !== undefined && subtype !== null) {
            newEl.Subtype = subtype;
        }
        if (stereotype) {
            newEl.Stereotype = stereotype;
        }
        newEl.Update();
        pkg.Elements.Refresh();
        return newEl;
    }

    // Helper: Letakkan Objek pada Diagram
    function placeDiagramObject(diag, element, left, right, top, bottom, sequence) {
        var diagObj = null;
        for (var o = 0; o < diag.DiagramObjects.Count; o++) {
            var obj = diag.DiagramObjects.GetAt(o);
            if (obj.ElementID === element.ElementID) {
                diagObj = obj;
                break;
            }
        }
        if (!diagObj) {
            diagObj = diag.DiagramObjects.AddNew("l=" + left + ";r=" + right + ";t=" + top + ";b=" + bottom + ";", "");
            diagObj.ElementID = element.ElementID;
        }
        diagObj.left = left;
        diagObj.right = right;
        diagObj.top = top;
        diagObj.bottom = bottom;
        if (sequence !== undefined && sequence !== null) {
            diagObj.Sequence = sequence;
        }
        diagObj.Update();
        return diagObj;
    }

    // Helper: Tambah Aliran Urutan (Sequence Flow)
    function addFlow(sourceEl, targetEl, guard) {
        for (var c = 0; c < sourceEl.Connectors.Count; c++) {
            var connExisting = sourceEl.Connectors.GetAt(c);
            if (connExisting.SupplierID === targetEl.ElementID && connExisting.Name === (guard || "")) {
                return connExisting;
            }
        }

        var conn = sourceEl.Connectors.AddNew(guard || "", "ControlFlow");
        conn.SupplierID = targetEl.ElementID;
        conn.Direction = "Source -> Destination";
        conn.Stereotype = "BPMN2.0::SequenceFlow";
        conn.Update();
        sourceEl.Connectors.Refresh();
        return conn;
    }

    // 3. Buat Swimlanes / Partisi Pemisahan
    log("Membuat Swimlane Partisi: Pengunjung dan Admin...");
    var lanePengunjung = getOrCreateElement(bpmnPackage, "Pengunjung (Calon Tamu)", "ActivityPartition", null, "BPMN2.0::Lane");
    var laneAdmin      = getOrCreateElement(bpmnPackage, "Admin / Pemilik Homestay", "ActivityPartition", null, "BPMN2.0::Lane");

    // 4. Buat Elemen-Elemen Aktivitas
    log("Membuat Elemen Aktivitas...");

    // Kolom Pengunjung
    var nodeMulai = getOrCreateElement(bpmnPackage, "Mulai: Butuh Penginapan", "StateNode", 100, "BPMN2.0::StartEvent");
    var t1_tamu   = getOrCreateElement(bpmnPackage, "Cari Informasi Homestay via Instagram / Teman", "Activity", null, "BPMN2.0::Task");
    var t2_tamu   = getOrCreateElement(bpmnPackage, "Kirim Pesan WhatsApp untuk Tanya Kamar", "Activity", null, "BPMN2.0::Task");
    var t5_tamu   = getOrCreateElement(bpmnPackage, "Transfer DP ke Rekening Bank Pemilik", "Activity", null, "BPMN2.0::Task");
    var t6_tamu   = getOrCreateElement(bpmnPackage, "Kirim Foto Resi Transfer via Chat WhatsApp", "Activity", null, "BPMN2.0::Task");
    var t11_tamu  = getOrCreateElement(bpmnPackage, "Datang Check-In & Pelunasan Manual di Tempat", "Activity", null, "BPMN2.0::Task");
    var nodeSelesai = getOrCreateElement(bpmnPackage, "Selesai Menginap", "StateNode", 101, "BPMN2.0::EndEvent");

    // Kolom Admin
    var t3_admin   = getOrCreateElement(bpmnPackage, "Terima Pesan & Cek Jadwal di Buku Catatan Manual", "Activity", null, "BPMN2.0::Task");
    var gwKamar    = getOrCreateElement(bpmnPackage, "Kamar Tersedia?", "Decision", null, "BPMN2.0::ExclusiveGateway");
    var endDitolak = getOrCreateElement(bpmnPackage, "Kirim Pesan: Kamar Penuh / Ditolak", "StateNode", 101, "BPMN2.0::EndEvent");
    var t4_admin   = getOrCreateElement(bpmnPackage, "Kirim Rincian Harga & Nomor Rekening via Chat", "Activity", null, "BPMN2.0::Task");
    var t7_admin   = getOrCreateElement(bpmnPackage, "Buka M-Banking Manual untuk Cek Mutasi", "Activity", null, "BPMN2.0::Task");
    var gwMutasi   = getOrCreateElement(bpmnPackage, "Mutasi Sesuai?", "Decision", null, "BPMN2.0::ExclusiveGateway");
    var t8_admin   = getOrCreateElement(bpmnPackage, "Chat Ulang Tamu untuk Klarifikasi Bukti", "Activity", null, "BPMN2.0::Task");
    var t9_admin   = getOrCreateElement(bpmnPackage, "Catat Nama Tamu & Jadwal di Buku Kertas", "Activity", null, "BPMN2.0::Task");
    var t10_admin  = getOrCreateElement(bpmnPackage, "Kendala: Rentan Double-Booking & Lupa Konfirmasi", "Activity", null, "BPMN2.0::Task");

    // 5. Letakkan Elemen pada Diagram
    log("Menata Layout Swimlanes dan Objek Diagram...");

    // Background Swimlanes
    // Pengunjung: L: 60, R: 460 | Admin: L: 500, R: 900 | Tinggi: -40 s.d. -1140
    placeDiagramObject(diagram, lanePengunjung,  60, 460,  -40, -1140, 1);
    placeDiagramObject(diagram, laneAdmin,      500, 900,  -40, -1140, 1);

    // Objek di Kolom Pengunjung (Pusat X: ~260)
    placeDiagramObject(diagram, nodeMulai,   245, 275,   -70,  -100, 2);
    placeDiagramObject(diagram, t1_tamu,     130, 390,  -130,  -180, 2);
    placeDiagramObject(diagram, t2_tamu,     130, 390,  -210,  -260, 2);

    // Objek di Kolom Admin (Pusat X: ~700)
    placeDiagramObject(diagram, t3_admin,    570, 830,  -210,  -260, 2);
    placeDiagramObject(diagram, gwKamar,     670, 730,  -290,  -340, 2);
    placeDiagramObject(diagram, endDitolak,  570, 830,  -370,  -410, 2);
    placeDiagramObject(diagram, t4_admin,    570, 830,  -440,  -490, 2);

    // Objek Lanjutan di Kolom Pengunjung
    placeDiagramObject(diagram, t5_tamu,     130, 390,  -510,  -560, 2);
    placeDiagramObject(diagram, t6_tamu,     130, 390,  -590,  -640, 2);

    // Objek Lanjutan di Kolom Admin
    placeDiagramObject(diagram, t7_admin,    570, 830,  -590,  -640, 2);
    placeDiagramObject(diagram, gwMutasi,    670, 730,  -670,  -720, 2);
    placeDiagramObject(diagram, t8_admin,    570, 830,  -750,  -800, 2);
    placeDiagramObject(diagram, t9_admin,    570, 830,  -830,  -880, 2);
    placeDiagramObject(diagram, t10_admin,   570, 830,  -910,  -960, 2);

    // Objek Selesai di Kolom Pengunjung
    placeDiagramObject(diagram, t11_tamu,    130, 390,  -990, -1040, 2);
    placeDiagramObject(diagram, nodeSelesai, 245, 275, -1070, -1100, 2);

    // 6. Hubungkan Aliran Urutan (Flows) Antar-Lane
    log("Menghubungkan Aliran Urutan (Sequence Flows)...");
    addFlow(nodeMulai, t1_tamu, "");
    addFlow(t1_tamu, t2_tamu, "");

    // Pengunjung -> Admin
    addFlow(t2_tamu, t3_admin, "Kirim Chat WA");
    addFlow(t3_admin, gwKamar, "");

    // Percabangan Kamar
    addFlow(gwKamar, endDitolak, "Tidak Tersedia");
    addFlow(gwKamar, t4_admin, "Tersedia");

    // Admin -> Pengunjung
    addFlow(t4_admin, t5_tamu, "Kirim Info Rekening");
    addFlow(t5_tamu, t6_tamu, "");

    // Pengunjung -> Admin
    addFlow(t6_tamu, t7_admin, "Kirim Bukti Resi");
    addFlow(t7_admin, gwMutasi, "");

    // Percabangan Mutasi
    addFlow(gwMutasi, t8_admin, "Tidak Sesuai");
    addFlow(t8_admin, t6_tamu, "Minta Resi Valid");

    addFlow(gwMutasi, t9_admin, "Sesuai");
    addFlow(t9_admin, t10_admin, "");
    addFlow(t10_admin, t11_tamu, "Konfirmasi Manual");

    addFlow(t11_tamu, nodeSelesai, "");

    // 7. Simpan dan Buka Diagram
    diagram.Update();
    diagram.DiagramObjects.Refresh();
    repo.ReloadDiagram(diagram.DiagramID);
    repo.OpenDiagram(diagram.DiagramID);

    log("=== SELESAI: Diagram BPMN As-Is (Revisi) Berhasil Dibuat di Enterprise Architect! ===");

    function log(msg) {
        try {
            Session.Output(msg);
        } catch (e1) {
            try {
                Repository.WriteOutput("Script", msg, 0);
            } catch (e2) {}
        }
    }
})();

