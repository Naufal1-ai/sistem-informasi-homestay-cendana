import { NextRequest, NextResponse } from "next/server";
import ExcelJS from "exceljs";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { getReservationReport } from "@/services/report";

const dateRegex = /^\d{4}-\d{2}-\d{2}$/;

function formatRp(val: number): string {
  return `Rp ${val.toLocaleString("id-ID")}`;
}

export async function GET(req: NextRequest) {
  try {
    const now = new Date();
    const defaultStart = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-01`;
    const defaultEnd = now.toISOString().slice(0, 10);

    const startDate = req.nextUrl.searchParams.get("start") ?? defaultStart;
    const endDate = req.nextUrl.searchParams.get("end") ?? defaultEnd;
    const format = req.nextUrl.searchParams.get("format") ?? "xlsx";

    if (!dateRegex.test(startDate) || !dateRegex.test(endDate)) {
      return NextResponse.json(
        { error: "Format tanggal tidak valid" },
        { status: 400 }
      );
    }

    const report = await getReservationReport({ startDate, endDate });

    if (format === "pdf") {
      const doc = new jsPDF({ orientation: "landscape" });
      doc.setFontSize(14);
      doc.text(report.homestay.nama.toUpperCase(), 14, 16);
      doc.setFontSize(10);
      doc.text(report.homestay.alamat, 14, 22);
      doc.text(
        `Laporan Reservasi & Pendapatan | Periode: ${startDate} s/d ${endDate}`,
        14,
        29
      );
      doc.text(
        `Transaksi Valid: ${report.summary.totalTransaksi} | Total Tamu: ${report.summary.totalTamu} | Okupansi: ${report.summary.occupancyRate}% | Pendapatan Bersih: ${formatRp(report.summary.totalPendapatanBersih)}`,
        14,
        35
      );

      autoTable(doc, {
        startY: 40,
        head: [
          [
            "Kode",
            "Nama Tamu",
            "Kamar",
            "Check-In",
            "Check-Out",
            "Malam",
            "Status",
            "Total Harga",
            "Sudah Dibayar",
          ],
        ],
        body: report.rows.map((r) => [
          r.kodePesanan,
          r.namaTamu,
          r.namaKamar,
          r.tanggalCheckIn,
          r.tanggalCheckOut,
          String(r.nights),
          r.statusReservasi,
          formatRp(r.totalHarga),
          formatRp(r.totalDibayar),
        ]),
        styles: { fontSize: 8.5 },
        headStyles: { fillColor: [4, 120, 87] },
      });

      const pdfBuffer = Buffer.from(doc.output("arraybuffer"));
      return new NextResponse(pdfBuffer, {
        status: 200,
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": `attachment; filename="laporan-homestay-${startDate}-${endDate}.pdf"`,
        },
      });
    }

    // Default: XLSX
    const wb = new ExcelJS.Workbook();
    const ws = wb.addWorksheet("Laporan Reservasi");

    ws.addRow([report.homestay.nama.toUpperCase()]);
    ws.addRow([report.homestay.alamat]);
    ws.addRow([`Periode Laporan: ${startDate} s/d ${endDate}`]);
    ws.addRow([
      `Total Transaksi Valid: ${report.summary.totalTransaksi}`,
      `Total Tamu: ${report.summary.totalTamu}`,
      `Okupansi: ${report.summary.occupancyRate}%`,
      `Pendapatan Bersih: ${formatRp(report.summary.totalPendapatanBersih)}`,
    ]);
    ws.addRow([]);

    const headerRow = ws.addRow([
      "Kode Pesanan",
      "Nama Tamu",
      "Kamar",
      "Check-In",
      "Check-Out",
      "Malam",
      "Sumber",
      "Status",
      "Total Harga",
      "Sudah Dibayar",
      "Sisa Tagihan",
    ]);
    headerRow.font = { bold: true };

    for (const r of report.rows) {
      ws.addRow([
        r.kodePesanan,
        r.namaTamu,
        r.namaKamar,
        r.tanggalCheckIn,
        r.tanggalCheckOut,
        r.nights,
        r.sumberReservasi,
        r.statusReservasi,
        r.totalHarga,
        r.totalDibayar,
        r.sisaTagihan,
      ]);
    }

    const xlsxBuffer = Buffer.from(await wb.xlsx.writeBuffer());
    return new NextResponse(xlsxBuffer, {
      status: 200,
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="laporan-homestay-${startDate}-${endDate}.xlsx"`,
      },
    });
  } catch (error) {
    console.error("Export report error:", error);
    return NextResponse.json(
      { error: "Gagal mengekspor laporan" },
      { status: 500 }
    );
  }
}
