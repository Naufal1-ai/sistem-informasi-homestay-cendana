/**
 * Script Otomatis Pembuatan Diagram BPMN di Enterprise Architect (Sparx Systems)
 * Diagram: BPMN To-Be – Alur Reservasi Terintegrasi Berbasis Sistem (REVISI: Pemisahan Swimlane)
 * Proyek: Sistem Informasi Homestay Cendana Kota Sawahlunto
 * Pembagian Swimlane:
 *   1. Pengunjung (Calon Tamu)
 *   2. Sistem Informasi Homestay
 *   3. Admin / Pemilik Homestay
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

    log("=== Memulai Pembuatan Diagram: BPMN To-Be Revisi (Dengan Pemisahan Swimlane) ===");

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
    var diagName = "BPMN To-Be: Alur Reservasi Terintegrasi (Revisi Terpisah)";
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
        diagram.Notes = "BPMN To-Be (Revisi): Memisahkan peran Pengunjung (Calon Tamu), Sistem Informasi, dan Admin dalam proses reservasi terintegrasi, timer 5 jam, dan notifikasi WhatsApp.";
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

    // 3. Buat Swimlanes / Partisi Pemisahan: Pengunjung, Sistem, dan Admin
    log("Membuat Swimlane Partisi: Pengunjung, Sistem, dan Admin...");
    var lanePengunjung = getOrCreateElement(bpmnPackage, "Pengunjung (Calon Tamu)", "ActivityPartition", null, "BPMN2.0::Lane");
    var laneSistem     = getOrCreateElement(bpmnPackage, "Sistem Informasi Homestay", "ActivityPartition", null, "BPMN2.0::Lane");
    var laneAdmin      = getOrCreateElement(bpmnPackage, "Admin / Pemilik Homestay", "ActivityPartition", null, "BPMN2.0::Lane");

    // 4. Buat Elemen-Elemen Aktivitas
    log("Membuat Elemen Aktivitas...");

    // Kolom Pengunjung
    var nodeMulai = getOrCreateElement(bpmnPackage, "Mulai: Akses Website", "StateNode", 100, "BPMN2.0::StartEvent");
    var t1_tamu   = getOrCreateElement(bpmnPackage, "Lihat Katalog Kamar, Fasilitas, & Artikel Wisata", "Activity", null, "BPMN2.0::Task");
    var t2_tamu   = getOrCreateElement(bpmnPackage, "Pilih Tanggal Menginap & Klik Cek Ketersediaan", "Activity", null, "BPMN2.0::Task");
    var t3_tamu   = getOrCreateElement(bpmnPackage, "Isi Formulir Reservasi (Guest Checkout)", "Activity", null, "BPMN2.0::Task");
    var t4_tamu   = getOrCreateElement(bpmnPackage, "Transfer DP & Unggah Bukti Bayar di Website", "Activity", null, "BPMN2.0::Task");
    var t5_tamu   = getOrCreateElement(bpmnPackage, "Datang Check-In & Pelunasan di Lokasi", "Activity", null, "BPMN2.0::Task");
    var nodeSelesai = getOrCreateElement(bpmnPackage, "Check-Out & Selesai Menginap", "StateNode", 101, "BPMN2.0::EndEvent");

    // Kolom Sistem
    var s1_sys     = getOrCreateElement(bpmnPackage, "Cek Ketersediaan Kamar Real-time di Database", "Activity", null, "BPMN2.0::Task");
    var gwKamar    = getOrCreateElement(bpmnPackage, "Kamar Tersedia?", "Decision", null, "BPMN2.0::ExclusiveGateway");
    var s2_sys     = getOrCreateElement(bpmnPackage, "Kunci Kamar Sementara 5 Jam & Terbitkan Kode Pesanan", "Activity", null, "BPMN2.0::Task");
    var s3_sys     = getOrCreateElement(bpmnPackage, "WhatsApp Gateway Kirim Instruksi Pembayaran DP", "Activity", null, "BPMN2.0::Task");
    var gwTimer    = getOrCreateElement(bpmnPackage, "Unggah Bukti Sebelum 5 Jam?", "Decision", null, "BPMN2.0::ExclusiveGateway");
    var sAutoCancel = getOrCreateElement(bpmnPackage, "Auto-Cancel: Batal Otomatis & Kunci Kamar Dilepas", "Activity", null, "BPMN2.0::Task");
    var endBatal   = getOrCreateElement(bpmnPackage, "Reservasi Kedaluwarsa", "StateNode", 101, "BPMN2.0::EndEvent");
    var s4_sys     = getOrCreateElement(bpmnPackage, "Update Kalender Check-in & Kirim WA Konfirmasi Resmi", "Activity", null, "BPMN2.0::Task");

    // Kolom Admin
    var a1_adm     = getOrCreateElement(bpmnPackage, "Terima Notifikasi & Verifikasi Bukti di Dashboard", "Activity", null, "BPMN2.0::Task");
    var gwBukti    = getOrCreateElement(bpmnPackage, "Bukti Transfer Valid?", "Decision", null, "BPMN2.0::ExclusiveGateway");
    var aTolak     = getOrCreateElement(bpmnPackage, "Tolak Pembayaran & Kirim Alasan via WhatsApp", "Activity", null, "BPMN2.0::Task");
    var aKonfirmasi = getOrCreateElement(bpmnPackage, "Konfirmasi DP: Status Menjadi Terkonfirmasi", "Activity", null, "BPMN2.0::Task");

    // 5. Letakkan Elemen pada Diagram
    log("Menata Layout Swimlanes dan Objek Diagram...");

    // Background Swimlanes
    // Pengunjung: L: 60, R: 380 | Sistem: L: 420, R: 740 | Admin: L: 780, R: 1100 | Tinggi: -40 s.d. -1220
    placeDiagramObject(diagram, lanePengunjung,  60,  380,  -40, -1210, 1);
    placeDiagramObject(diagram, laneSistem,     420,  740,  -40, -1210, 1);
    placeDiagramObject(diagram, laneAdmin,      780, 1100,  -40, -1210, 1);

    // Objek Kolom Pengunjung (Pusat X: ~220)
    placeDiagramObject(diagram, nodeMulai,   205, 235,   -70,  -100, 2);
    placeDiagramObject(diagram, t1_tamu,      90, 350,  -130,  -180, 2);
    placeDiagramObject(diagram, t2_tamu,      90, 350,  -210,  -260, 2);

    // Objek Kolom Sistem (Pusat X: ~580)
    placeDiagramObject(diagram, s1_sys,      450, 710,  -210,  -260, 2);
    placeDiagramObject(diagram, gwKamar,     550, 610,  -290,  -340, 2);

    // Form Reservasi di Pengunjung
    placeDiagramObject(diagram, t3_tamu,      90, 350,  -380,  -430, 2);

    // Lanjutan Sistem: Penguncian & WhatsApp
    placeDiagramObject(diagram, s2_sys,      440, 720,  -460,  -510, 2);
    placeDiagramObject(diagram, s3_sys,      440, 720,  -540,  -590, 2);

    // Pengunjung Transfer & Unggah
    placeDiagramObject(diagram, t4_tamu,      90, 350,  -620,  -670, 2);

    // Sistem Validasi Timer 5 Jam
    placeDiagramObject(diagram, gwTimer,     550, 610,  -700,  -750, 2);
    placeDiagramObject(diagram, sAutoCancel, 440, 720,  -780,  -830, 2);
    placeDiagramObject(diagram, endBatal,    565, 595,  -850,  -880, 2);

    // Objek Kolom Admin (Pusat X: ~940)
    placeDiagramObject(diagram, a1_adm,      800, 1080,  -700,  -750, 2);
    placeDiagramObject(diagram, gwBukti,     910,  970,  -780,  -830, 2);
    placeDiagramObject(diagram, aTolak,      800, 1080,  -860,  -910, 2);
    placeDiagramObject(diagram, aKonfirmasi, 800, 1080,  -940,  -990, 2);

    // Konfirmasi Akhir di Sistem
    placeDiagramObject(diagram, s4_sys,      440, 720,  -940,  -990, 2);

    // Penyelesaian di Pengunjung
    placeDiagramObject(diagram, t5_tamu,      90, 350, -1030, -1080, 2);
    placeDiagramObject(diagram, nodeSelesai, 205, 235, -1110, -1140, 2);

    // 6. Hubungkan Aliran Urutan (Flows) Antar-Lane
    log("Menghubungkan Aliran Urutan (Sequence Flows)...");
    addFlow(nodeMulai, t1_tamu, "");
    addFlow(t1_tamu, t2_tamu, "");

    // Pengunjung -> Sistem (Cek Ketersediaan)
    addFlow(t2_tamu, s1_sys, "Cek Tanggal");
    addFlow(s1_sys, gwKamar, "");

    // Percabangan Kamar
    addFlow(gwKamar, t2_tamu, "Tidak (Pilih Tanggal Lain)");
    addFlow(gwKamar, t3_tamu, "Ya (Tersedia)");

    // Pengunjung -> Sistem (Kunci & WA)
    addFlow(t3_tamu, s2_sys, "Submit Booking");
    addFlow(s2_sys, s3_sys, "Kunci 5 Jam");
    addFlow(s3_sys, t4_tamu, "Notifikasi Instruksi DP");

    // Pengunjung -> Sistem (Unggah Bukti)
    addFlow(t4_tamu, gwTimer, "Unggah Bukti Bayar");

    // Percabangan Timer 5 Jam di Sistem
    addFlow(gwTimer, sAutoCancel, "Tidak (Lewat 5 Jam)");
    addFlow(sAutoCancel, endBatal, "");

    // Sistem -> Admin (Jika <= 5 Jam)
    addFlow(gwTimer, a1_adm, "Ya (Tepat Waktu)");
    addFlow(a1_adm, gwBukti, "");

    // Percabangan Validasi Bukti di Admin
    addFlow(gwBukti, aTolak, "Bukti Tidak Valid");
    addFlow(aTolak, t4_tamu, "Minta Unggah Ulang via WA");

    addFlow(gwBukti, aKonfirmasi, "Bukti Valid");

    // Admin -> Sistem (Update Kalender & Notifikasi)
    addFlow(aKonfirmasi, s4_sys, "Status Terkonfirmasi");

    // Sistem -> Pengunjung (Jadwal Menginap)
    addFlow(s4_sys, t5_tamu, "Notifikasi Sukses via WA");
    addFlow(t5_tamu, nodeSelesai, "");

    // 7. Simpan dan Buka Diagram
    diagram.Update();
    diagram.DiagramObjects.Refresh();
    repo.ReloadDiagram(diagram.DiagramID);
    repo.OpenDiagram(diagram.DiagramID);

    log("=== SELESAI: Diagram BPMN To-Be (Revisi) Berhasil Dibuat di Enterprise Architect! ===");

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

