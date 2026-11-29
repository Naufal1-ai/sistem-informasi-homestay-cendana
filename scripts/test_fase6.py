import os
import time
import subprocess
import requests
from selenium import webdriver
from selenium.webdriver.chrome.options import Options
from selenium.webdriver.common.by import By

os.makedirs("docs/test-screenshots", exist_ok=True)
psql = r"C:\laragon\bin\postgresql\postgresql-14.5-1\bin\psql.exe"

server = subprocess.Popen(
    ["node", "node_modules/next/dist/bin/next", "start", "-p", "3098"],
    stdout=subprocess.PIPE,
    stderr=subprocess.PIPE,
)

kode = None

try:
    time.sleep(3)
    base = "http://localhost:3098"

    # 1. TC-602: Booking triggers async WA notifications (logged in notifikasi)
    rb = requests.post(
        f"{base}/api/public/bookings",
        json={
            "idKamar": 1,
            "checkIn": "2027-02-10",
            "checkOut": "2027-02-12",
            "jumlahTamu": 2,
            "namaLengkap": "Tamu Cron WA",
            "noWhatsapp": "081288889999",
        },
        timeout=5,
    )
    assert rb.status_code == 201, rb.text
    kode = rb.json()["kodePesanan"]
    time.sleep(1)

    notif_check = subprocess.run(
        [
            psql, "-U", "postgres", "-h", "localhost", "-d", "homestay_cendana", "-w", "-t", "-c",
            f"SELECT COUNT(*) FROM notifikasi WHERE id_reservasi IN (SELECT id_reservasi FROM reservasi WHERE kode_pesanan = '{kode}');"
        ],
        capture_output=True, text=True, check=True
    )
    notif_count = int(notif_check.stdout.strip())
    assert notif_count >= 1
    print(f"1. TC-602 Async WA Notifications logged: {notif_count} rows")

    # 2. TC-601: Backdate batas_bayar_dp -> Cron auto-cancel
    subprocess.run(
        [
            psql, "-U", "postgres", "-h", "localhost", "-d", "homestay_cendana", "-w", "-c",
            f"UPDATE reservasi SET batas_bayar_dp = (NOW() AT TIME ZONE 'UTC') - INTERVAL '10 minutes' WHERE kode_pesanan = '{kode}';"
        ],
        check=True
    )
    rc_unauth = requests.post(f"{base}/api/cron/auto-cancel", timeout=5)
    assert rc_unauth.status_code == 401

    rc_ok = requests.post(
        f"{base}/api/cron/auto-cancel",
        headers={"Authorization": "Bearer change-this-cron-secret"},
        timeout=5,
    )
    assert rc_ok.status_code == 200, rc_ok.text
    assert kode in rc_ok.json()["cancelledCodes"]
    print("2. TC-601 Cron Auto-Cancel OK:", rc_ok.json())

    # 3. TC-603: Reports + XLSX + PDF export + CMS
    sess = requests.Session()
    rl = sess.post(
        f"{base}/api/auth/login",
        json={"username": "admin", "password": "admin12345"},
        timeout=5,
    )
    assert rl.status_code == 200

    r_rep = sess.get(f"{base}/api/admin/reports?start=2026-01-01&end=2027-12-31", timeout=5)
    assert r_rep.status_code == 200

    r_xlsx = sess.get(f"{base}/api/admin/reports/export?start=2026-01-01&end=2027-12-31&format=xlsx", timeout=10)
    assert r_xlsx.status_code == 200 and r_xlsx.content[:2] == b"PK"

    r_pdf = sess.get(f"{base}/api/admin/reports/export?start=2026-01-01&end=2027-12-31&format=pdf", timeout=10)
    assert r_pdf.status_code == 200 and r_pdf.content[:4] == b"%PDF"
    print("3. TC-603 Reports XLSX & PDF exports valid!")

    # Capture Screenshots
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

        driver.get(f"{base}/admin/laporan")
        time.sleep(1)
        driver.save_screenshot("docs/test-screenshots/fase6-admin-laporan.png")

        driver.get(f"{base}/admin/cms")
        time.sleep(1)
        driver.save_screenshot("docs/test-screenshots/fase6-admin-cms.png")
    finally:
        driver.quit()

    print("SUCCESS: All Fase 6 live tests & screenshots passed!")
finally:
    server.terminate()
    server.wait()
    if kode:
        sql = (
            f"DELETE FROM notifikasi WHERE id_reservasi IN (SELECT id_reservasi FROM reservasi WHERE kode_pesanan = '{kode}');"
            f"DELETE FROM reservasi WHERE kode_pesanan = '{kode}';"
            "DELETE FROM tamu WHERE no_whatsapp = '6281288889999';"
        )
        subprocess.run([psql, "-U", "postgres", "-h", "localhost", "-d", "homestay_cendana", "-w", "-c", sql], check=False)
