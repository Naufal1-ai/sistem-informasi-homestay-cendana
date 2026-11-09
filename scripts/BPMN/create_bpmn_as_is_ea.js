/**
 * Script Otomatis Pembuatan Diagram BPMN di Enterprise Architect (Sparx Systems)
 * Diagram: BPMN As-Is – Alur Reservasi Manual Berjalan
 * Proyek: Sistem Informasi Homestay Cendana Kota Sawahlunto
 * Sumber data: SRS_Homestay_Cendana_Final_v3.pdf & diagram_images/bpmn_as_is.png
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

    log("=== Memulai Pembuatan Diagram: BPMN As-Is Alur Reservasi Manual ===");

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
    var diagName = "BPMN As-Is: Alur Reservasi Manual";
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
        diagram.Notes = "BPMN As-Is: Menggambarkan proses bisnis manual pemesanan kamar via WhatsApp dan buku catatan fisik yang rentan double-booking.";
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

    // 3. Buat Elemen-Elemen BPMN As-Is
    log("Membuat Node dan Task BPMN As-Is...");
    var nodeMulai = getOrCreateElement(bpmnPackage, "Calon Tamu Butuh Penginapan", "StateNode", 100, "BPMN2.0::StartEvent");

    var t1 = getOrCreateElement(bpmnPackage, "Cari Informasi Homestay via Instagram / Teman", "Activity", null, "BPMN2.0::Task");
    var t2 = getOrCreateElement(bpmnPackage, "Kirim Pesan WhatsApp ke Pemilik Homestay", "Activity", null, "BPMN2.0::Task");
    var t3 = getOrCreateElement(bpmnPackage, "Pemilik Buka Buku Catatan Manual untuk Cek Jadwal Kamar", "Activity", null, "BPMN2.0::Task");

    var gwKamar = getOrCreateElement(bpmnPackage, "Kamar Tersedia?", "Decision", null, "BPMN2.0::ExclusiveGateway");

    var endDitolak = getOrCreateElement(bpmnPackage, "Pesanan Ditolak / Kamar Penuh", "StateNode", 101, "BPMN2.0::EndEvent");

    var t4 = getOrCreateElement(bpmnPackage, "Pemilik Berikan Rincian Harga & Nomor Rekening via Chat", "Activity", null, "BPMN2.0::Task");
    var t5 = getOrCreateElement(bpmnPackage, "Tamu Transfer DP ke Rekening Bank Pemilik", "Activity", null, "BPMN2.0::Task");
    var t6 = getOrCreateElement(bpmnPackage, "Tamu Kirim Foto Resi Transfer via Chat WhatsApp", "Activity", null, "BPMN2.0::Task");
    var t7 = getOrCreateElement(bpmnPackage, "Pemilik Buka M-Banking Manual untuk Cek Mutasi", "Activity", null, "BPMN2.0::Task");

    var gwMutasi = getOrCreateElement(bpmnPackage, "Mutasi Sesuai?", "Decision", null, "BPMN2.0::ExclusiveGateway");

    var t8 = getOrCreateElement(bpmnPackage, "Chat Ulang Tamu untuk Klarifikasi", "Activity", null, "BPMN2.0::Task");
    var t9 = getOrCreateElement(bpmnPackage, "Pemilik Catat Nama Tamu & Tanggal di Buku Kertas", "Activity", null, "BPMN2.0::Task");
    var t10 = getOrCreateElement(bpmnPackage, "Kendala: Rentan Double-Booking & Lupa Konfirmasi", "Activity", null, "BPMN2.0::Task");
    var t11 = getOrCreateElement(bpmnPackage, "Tamu Datang Check-In & Pelunasan Manual di Tempat", "Activity", null, "BPMN2.0::Task");

    var nodeSelesai = getOrCreateElement(bpmnPackage, "Selesai Menginap", "StateNode", 101, "BPMN2.0::EndEvent");

    // 4. Letakkan Elemen pada Diagram
    log("Menyusun Posisi Layout Diagram...");

    // Jalur Utama (Spine) di Tengah: L: 280, R: 540
    placeDiagramObject(diagram, nodeMulai,   395, 425,   -40,   -70, 1);
    placeDiagramObject(diagram, t1,          280, 540,  -100,  -150, 1);
    placeDiagramObject(diagram, t2,          280, 540,  -180,  -230, 1);
    placeDiagramObject(diagram, t3,          270, 550,  -260,  -310, 1);
    placeDiagramObject(diagram, gwKamar,     380, 440,  -340,  -390, 1);

    // Cabang Kiri untuk Ditolak
    placeDiagramObject(diagram, endDitolak,   60, 230,  -350,  -390, 1);

    // Alur Lanjut jika Kamar Tersedia (Ya)
    placeDiagramObject(diagram, t4,          270, 550,  -420,  -470, 1);
    placeDiagramObject(diagram, t5,          280, 540,  -500,  -550, 1);
    placeDiagramObject(diagram, t6,          280, 540,  -580,  -630, 1);
    placeDiagramObject(diagram, t7,          280, 540,  -660,  -710, 1);
    placeDiagramObject(diagram, gwMutasi,    380, 440,  -740,  -790, 1);

    // Cabang Kiri untuk Mutasi Tidak Sesuai (Chat Ulang)
    placeDiagramObject(diagram, t8,           60, 240,  -745,  -795, 1);

    // Alur Lanjut jika Mutasi Sesuai (Ya)
    placeDiagramObject(diagram, t9,          270, 550,  -820,  -870, 1);
    placeDiagramObject(diagram, t10,         270, 550,  -900,  -950, 1);
    placeDiagramObject(diagram, t11,         270, 550,  -980, -1030, 1);
    placeDiagramObject(diagram, nodeSelesai, 395, 425, -1060, -1090, 1);

    // 5. Hubungkan Aliran Urutan (Flows)
    log("Menghubungkan Aliran Urutan (Sequence Flows)...");
    addFlow(nodeMulai, t1, "");
    addFlow(t1, t2, "");
    addFlow(t2, t3, "");
    addFlow(t3, gwKamar, "");

    addFlow(gwKamar, endDitolak, "Tidak");
    addFlow(gwKamar, t4, "Ya");

    addFlow(t4, t5, "");
    addFlow(t5, t6, "");
    addFlow(t6, t7, "");
    addFlow(t7, gwMutasi, "");

    addFlow(gwMutasi, t8, "Tidak");
    addFlow(t8, t6, "Kirim Ulang Resi");

    addFlow(gwMutasi, t9, "Ya");
    addFlow(t9, t10, "");
    addFlow(t10, t11, "");
    addFlow(t11, nodeSelesai, "");

    // 6. Simpan dan Buka Diagram
    diagram.Update();
    diagram.DiagramObjects.Refresh();
    repo.ReloadDiagram(diagram.DiagramID);
    repo.OpenDiagram(diagram.DiagramID);

    log("=== SELESAI: Diagram BPMN As-Is Berhasil Dibuat di Enterprise Architect! ===");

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
