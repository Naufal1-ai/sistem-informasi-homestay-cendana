/**
 * Script Otomatis Pembuatan Diagram BPMN di Enterprise Architect (Sparx Systems)
 * Diagram: BPMN To-Be – Alur Reservasi Terintegrasi Berbasis Sistem
 * Proyek: Sistem Informasi Homestay Cendana Kota Sawahlunto
 * Sumber data: SRS_Homestay_Cendana_Final_v3.pdf & diagram_images/bpmn_to_be.png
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

    log("=== Memulai Pembuatan Diagram: BPMN To-Be Alur Reservasi Terintegrasi ===");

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
    var diagName = "BPMN To-Be: Alur Reservasi Terintegrasi";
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
        diagram.Notes = "BPMN To-Be: Menggambarkan proses bisnis reservasi kamar terotomasi berbasis web Next.js, PostgreSQL, validasi real-time, penguncian 5 jam, dan notifikasi WhatsApp.";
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

    // Helper: Tambah Aliran Urutan (Sequence Flow / Control Flow)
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

    // 3. Buat Elemen-Elemen BPMN To-Be
    log("Membuat Node dan Task BPMN To-Be...");
    var nodeMulai = getOrCreateElement(bpmnPackage, "Calon Tamu Akses Website", "StateNode", 100, "BPMN2.0::StartEvent");

    var t1 = getOrCreateElement(bpmnPackage, "Lihat Katalog Kamar, Fasilitas, & Artikel Wisata", "Activity", null, "BPMN2.0::Task");
    var t2 = getOrCreateElement(bpmnPackage, "Pilih Tanggal Menginap & Cek Ketersediaan Kamar Real-time", "Activity", null, "BPMN2.0::Task");

    var gwKamar = getOrCreateElement(bpmnPackage, "Kamar Tersedia?", "Decision", null, "BPMN2.0::ExclusiveGateway");

    var t3 = getOrCreateElement(bpmnPackage, "Isi Formulir Reservasi - Guest Checkout", "Activity", null, "BPMN2.0::Task");
    var t4 = getOrCreateElement(bpmnPackage, "Sistem Mengunci Kamar Sementara 5 Jam & Terbitkan Kode Pesanan", "Activity", null, "BPMN2.0::Task");
    var t5 = getOrCreateElement(bpmnPackage, "WhatsApp Gateway Kirim Instruksi Pembayaran DP ke Tamu", "Activity", null, "BPMN2.0::Task");
    var t6 = getOrCreateElement(bpmnPackage, "Tamu Transfer DP & Unggah Bukti Bayar di Website", "Activity", null, "BPMN2.0::Task");

    var gwTimer = getOrCreateElement(bpmnPackage, "Unggah Bukti Sebelum 5 Jam?", "Decision", null, "BPMN2.0::ExclusiveGateway");

    // Cabang Kiri (Batal Otomatis 5 Jam)
    var tAutoCancel = getOrCreateElement(bpmnPackage, "Sistem Auto-Cancel: Batal Otomatis & Kunci Kamar Dilepas", "Activity", null, "BPMN2.0::Task");
    var endBatal    = getOrCreateElement(bpmnPackage, "Reservasi Kedaluwarsa", "StateNode", 101, "BPMN2.0::EndEvent");

    // Cabang Lanjut (Verifikasi Admin)
    var t8 = getOrCreateElement(bpmnPackage, "Admin Terima Notifikasi & Verifikasi Bukti di Dashboard", "Activity", null, "BPMN2.0::Task");

    var gwBukti = getOrCreateElement(bpmnPackage, "Bukti Transfer Valid?", "Decision", null, "BPMN2.0::ExclusiveGateway");

    var tTolak = getOrCreateElement(bpmnPackage, "Admin Tolak Pembayaran & Kirim Alasan via WhatsApp", "Activity", null, "BPMN2.0::Task");

    var tKonfirmasi = getOrCreateElement(bpmnPackage, "Admin Konfirmasi DP: Status Menjadi Terkonfirmasi", "Activity", null, "BPMN2.0::Task");
    var tUpdateCal  = getOrCreateElement(bpmnPackage, "Sistem Update Kalender Check-in & Kirim WA Konfirmasi Resmi", "Activity", null, "BPMN2.0::Task");
    var tCheckIn    = getOrCreateElement(bpmnPackage, "Tamu Check-In, Verifikasi Kode Pesanan, & Pelunasan di Lokasi", "Activity", null, "BPMN2.0::Task");

    var nodeSelesai = getOrCreateElement(bpmnPackage, "Check-Out & Selesai Menginap", "StateNode", 101, "BPMN2.0::EndEvent");

    // 4. Letakkan Elemen pada Diagram
    log("Menyusun Posisi Layout Diagram...");

    // Jalur Utama (Spine) di Tengah: L: 310, R: 610
    placeDiagramObject(diagram, nodeMulai,     445, 475,   -40,   -70, 1);
    placeDiagramObject(diagram, t1,            310, 610,  -100,  -150, 1);
    placeDiagramObject(diagram, t2,            310, 610,  -180,  -230, 1);
    placeDiagramObject(diagram, gwKamar,       430, 490,  -260,  -310, 1);

    placeDiagramObject(diagram, t3,            310, 610,  -340,  -390, 1);
    placeDiagramObject(diagram, t4,            300, 620,  -420,  -470, 1);
    placeDiagramObject(diagram, t5,            300, 620,  -500,  -550, 1);
    placeDiagramObject(diagram, t6,            310, 610,  -580,  -630, 1);
    placeDiagramObject(diagram, gwTimer,       430, 490,  -660,  -710, 1);

    // Cabang Kiri untuk Timer Habis (Auto-Cancel)
    placeDiagramObject(diagram, tAutoCancel,    60, 260,  -660,  -710, 1);
    placeDiagramObject(diagram, endBatal,      145, 175,  -740,  -770, 1);

    // Alur Lanjut jika Unggah Bukti <= 5 Jam (Ya)
    placeDiagramObject(diagram, t8,            300, 620,  -740,  -790, 1);
    placeDiagramObject(diagram, gwBukti,       430, 490,  -820,  -870, 1);

    // Cabang Kiri jika Bukti Ditolak
    placeDiagramObject(diagram, tTolak,         60, 260,  -820,  -870, 1);

    // Alur Lanjut jika Bukti Valid (Ya)
    placeDiagramObject(diagram, tKonfirmasi,   310, 610,  -900,  -950, 1);
    placeDiagramObject(diagram, tUpdateCal,    300, 620,  -980, -1030, 1);
    placeDiagramObject(diagram, tCheckIn,      300, 620, -1060, -1110, 1);
    placeDiagramObject(diagram, nodeSelesai,   445, 475, -1140, -1170, 1);

    // 5. Hubungkan Aliran Urutan (Flows)
    log("Menghubungkan Aliran Urutan (Sequence Flows)...");
    addFlow(nodeMulai, t1, "");
    addFlow(t1, t2, "");
    addFlow(t2, gwKamar, "");

    // Loop jika kamar tidak tersedia
    addFlow(gwKamar, t2, "Tidak (Pilih Tanggal Lain)");
    addFlow(gwKamar, t3, "Ya");

    addFlow(t3, t4, "");
    addFlow(t4, t5, "");
    addFlow(t5, t6, "");
    addFlow(t6, gwTimer, "");

    // Percabangan Timer 5 Jam
    addFlow(gwTimer, tAutoCancel, "Tidak (Lewat 5 Jam)");
    addFlow(tAutoCancel, endBatal, "");
    addFlow(gwTimer, t8, "Ya (Unggah < 5 Jam)");

    addFlow(t8, gwBukti, "");

    // Percabangan Validasi Bukti
    addFlow(gwBukti, tTolak, "Tidak (Bukti Salah)");
    addFlow(tTolak, t6, "Minta Unggah Ulang");

    addFlow(gwBukti, tKonfirmasi, "Ya (Valid)");
    addFlow(tKonfirmasi, tUpdateCal, "");
    addFlow(tUpdateCal, tCheckIn, "");
    addFlow(tCheckIn, nodeSelesai, "");

    // 6. Simpan dan Buka Diagram
    diagram.Update();
    diagram.DiagramObjects.Refresh();
    repo.ReloadDiagram(diagram.DiagramID);
    repo.OpenDiagram(diagram.DiagramID);

    log("=== SELESAI: Diagram BPMN To-Be Berhasil Dibuat di Enterprise Architect! ===");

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
