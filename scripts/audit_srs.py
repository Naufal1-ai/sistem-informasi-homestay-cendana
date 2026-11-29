import docx
import os

doc = docx.Document("Software Requirements Specification - Homestay Cendana.docx")
print("=== AUDIT DOKUMEN SRS ===")
print("Total Paragraf:", len(doc.paragraphs))
print("Total Tabel:", len(doc.tables))

for i, table in enumerate(doc.tables):
    rows = len(table.rows)
    cols = len(table.columns)
    header = [cell.text.strip() for cell in table.rows[0].cells]
    print(f"Tabel {i+1}: {rows} baris x {cols} kolom | Header: {header}")

images = doc.inline_shapes
print(f"Total Gambar Tertanam: {len(images)}")

# Check FRs
fr_codes = []
for row in doc.tables[1].rows[1:]:
    fr_codes.append(row.cells[0].text.strip())
print(f"Cakupan FR: {len(fr_codes)} butir ({fr_codes[0]} s/d {fr_codes[-1]})")

# Check NFRs
nfr_codes = []
for row in doc.tables[2].rows[1:]:
    nfr_codes.append(row.cells[0].text.strip())
print(f"Cakupan NFR: {len(nfr_codes)} butir ({nfr_codes[0]} s/d {nfr_codes[-1]})")

# Check Section Appendix B Headings & Figures
print("\n--- Model Analisis di Appendix B ---")
app_b_items = [p.text for p in doc.paragraphs if "Gambar B." in p.text]
for it in app_b_items:
    print("  *", it)

