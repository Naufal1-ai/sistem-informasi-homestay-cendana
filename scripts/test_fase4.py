import os
import time
import subprocess
import requests
from io import BytesIO
from PIL import Image as PILImage
from selenium import webdriver
from selenium.webdriver.chrome.options import Options
from selenium.webdriver.common.by import By

os.makedirs("docs/test-screenshots", exist_ok=True)

server = subprocess.Popen(
    ["node", "node_modules/next/dist/bin/next", "start", "-p", "3005"],
    stdout=subprocess.PIPE,
    stderr=subprocess.PIPE,
)

kodes = []
uploaded_files = []

def make_png_bytes():
    buf = BytesIO()
    PILImage.new("RGB", (260, 140), color=(16, 185, 129)).save(buf, format="PNG")
    return buf.getvalue()

try:
    time.sleep(3)
    base = "http://localhost:3005"

    # Create 2 bookings & upload DP for each
    for idx, (ci, co, wa) in enumerate([
        ("2026-12-15", "2026-12-17", "081211112222"),
        ("2026-12-18", "2026-12-20", "081233334444"),
    ]):
        rb = requests.post(
            f"{base}/api/public/bookings",
            json={
                "idKamar": 1,
                "checkIn": ci,
                "checkOut": co,
                "jumlahTamu": 2,
                "namaLengkap": f"Tamu Uji {idx+1}",
                "noWhatsapp": wa,
            },
            timeout=5,
        )
        assert rb.status_code == 201, rb.text
        kode = rb.json()["kodePesanan"]
        kodes.append(kode)

        ru = requests.post(
            f"{base}/api/public/bookings/{kode}/upload-dp",
            files={"file": (f"dp-{idx+1}.png", make_png_bytes(), "image/png")},
            data={"metode": "Transfer Bank"},
            timeout=5,
        )
        assert ru.status_code == 200, ru.text
        uploaded_files.append(os.path.basename(ru.json()["buktiPath"]))

    # Admin login
    sess = requests.Session()
    rl = sess.post(
        f"{base}/api/auth/login",
        json={"username": "admin", "password": "admin12345"},
        timeout=5,
    )
    assert rl.status_code == 200, rl.text

    # 1. Dashboard API (TC-401)
    rd = sess.get(f"{base}/api/admin/dashboard?year=2026&month=12", timeout=5)
    assert rd.status_code == 200, rd.text
    dash = rd.json()
    print("1. Dashboard pendingVerificationCount:", dash["metrics"]["pendingVerificationCount"])
    assert dash["metrics"]["pendingVerificationCount"] >= 2

    # Pending DP queue
    rp = sess.get(f"{base}/api/admin/payments/pending", timeout=5)
    assert rp.status_code == 200, rp.text
    pending_items = [it for it in rp.json()["items"] if it["kodePesanan"] in kodes]
    assert len(pending_items) == 2

    # Capture screenshots while items are pending
    options = Options()
    options.add_argument("--headless=new")
    options.add_argument("--no-sandbox")
    options.add_argument("--disable-gpu")
    options.add_argument("--window-size=1280,900")

    driver = webdriver.Chrome(options=options)
    try:
        driver.get(f"{base}/login")
        time.sleep(1)
        driver.find_element(By.ID, "username").send_keys("admin")
        driver.find_element(By.ID, "password").send_keys("admin12345")
        driver.find_element(By.CSS_SELECTOR, "button[type='submit']").click()
        time.sleep(1.5)
        driver.save_screenshot("docs/test-screenshots/fase4-admin-dashboard.png")

        driver.get(f"{base}/admin/verifikasi-dp")
        time.sleep(1.2)
        driver.save_screenshot("docs/test-screenshots/fase4-verifikasi-dp.png")

        # 2. Reject without reason -> 400 (TC-403)
        pay1_id = pending_items[0]["pembayaran"][0]["idPembayaran"]
        rr_bad = sess.post(
            f"{base}/api/admin/payments/{pay1_id}/verify",
            json={"action": "REJECT", "catatanAdmin": ""},
            timeout=5,
        )
        print("2. Reject without reason:", rr_bad.status_code)
        assert rr_bad.status_code == 400

        # 3. Reject with reason -> 200 DP_DITOLAK (TC-403)
        rr_ok = sess.post(
            f"{base}/api/admin/payments/{pay1_id}/verify",
            json={"action": "REJECT", "catatanAdmin": "Foto bukti buram"},
            timeout=5,
        )
        print("3. Reject with reason:", rr_ok.status_code, rr_ok.json())
        assert rr_ok.status_code == 200
        assert rr_ok.json()["statusReservasi"] == "DP_DITOLAK"

        # 4. Approve DP -> 200 DIKONFIRMASI (TC-402)
        res2_id = pending_items[1]["idReservasi"]
        pay2_id = pending_items[1]["pembayaran"][0]["idPembayaran"]
        ra = sess.post(
            f"{base}/api/admin/payments/{pay2_id}/verify",
            json={"action": "APPROVE"},
            timeout=5,
        )
        print("4. Approve DP:", ra.status_code, ra.json())
        assert ra.status_code == 200
        assert ra.json()["statusReservasi"] == "DIKONFIRMASI"
        assert ra.json()["sisaTagihan"] == 250000

        # 5. Settle remaining balance -> 200 LUNAS, sisaTagihan=0 (TC-403)
        rs = sess.post(
            f"{base}/api/admin/bookings/{res2_id}/settle",
            json={"metode": "Tunai"},
            timeout=5,
        )
        print("5. Settle payment:", rs.status_code, rs.json())
        assert rs.status_code == 200
        assert rs.json()["sisaTagihan"] == 0

        # 6. Check-In & Check-Out (SELESAI)
        rc1 = sess.patch(
            f"{base}/api/admin/bookings/{res2_id}/status",
            json={"status": "CHECK_IN"},
            timeout=5,
        )
        assert rc1.status_code == 200
        rc2 = sess.patch(
            f"{base}/api/admin/bookings/{res2_id}/status",
            json={"status": "SELESAI"},
            timeout=5,
        )
        assert rc2.status_code == 200
        print("6. Stay status transitions: CHECK_IN -> SELESAI OK")

        driver.get(f"{base}/admin")
        time.sleep(1.2)
        driver.save_screenshot("docs/test-screenshots/fase4-dashboard-after-verify.png")
    finally:
        driver.quit()

    print("SUCCESS: All Fase 4 live tests & screenshots passed!")
finally:
    server.terminate()
    server.wait()
    if kodes:
        psql = r"C:\laragon\bin\postgresql\postgresql-14.5-1\bin\psql.exe"
        in_clause = ",".join(f"'{k}'" for k in kodes)
        sql = (
            f"DELETE FROM pembayaran WHERE id_reservasi IN (SELECT id_reservasi FROM reservasi WHERE kode_pesanan IN ({in_clause}));"
            f"DELETE FROM reservasi WHERE kode_pesanan IN ({in_clause});"
            f"DELETE FROM tamu WHERE no_whatsapp IN ('6281211112222', '6281233334444');"
        )
        subprocess.run([psql, "-U", "postgres", "-h", "localhost", "-d", "homestay_cendana", "-w", "-c", sql], check=False)
    for fname in uploaded_files:
        fpath = os.path.join("storage", "uploads", fname)
        if os.path.exists(fpath):
            os.remove(fpath)
