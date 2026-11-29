$docxPath = (Resolve-Path "Software Requirements Specification - Homestay Cendana.docx").Path
$pdfPath = Join-Path (Get-Location).Path "SRS_Homestay_Cendana_Revisi.pdf"

Write-Host "Target: $pdfPath"

$word = New-Object -ComObject Word.Application
$word.Visible = $false
$word.DisplayAlerts = 0

try {
    # Open(FileName, ConfirmConversions, ReadOnly, AddToRecentFiles)
    $doc = $word.Documents.Open($docxPath, $false, $true, $false)
    Write-Host "Document opened. Exporting to PDF..."
    # 17 = wdExportFormatPDF
    $doc.ExportAsFixedFormat($pdfPath, 17)
    $doc.Close($false)
    Write-Host "SUCCESS! PDF created. Size: $((Get-Item $pdfPath).Length) bytes"
    
    # Also copy to SRS_Homestay_Cendana_Final_v3.pdf if not locked
    try {
        Copy-Item -Path $pdfPath -Destination "SRS_Homestay_Cendana_Final_v3.pdf" -Force
        Write-Host "Also copied to SRS_Homestay_Cendana_Final_v3.pdf"
    } catch {
        Write-Host "Could not overwrite SRS_Homestay_Cendana_Final_v3.pdf (file may be open in viewer)."
    }
} catch {
    Write-Host "ERROR: $($_.Exception.Message)"
} finally {
    $word.Quit()
}
