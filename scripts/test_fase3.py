import os
import time
import json
import subprocess
import urllib.request
import urllib.error
import requests
from PIL import Image as PILImage
from io import BytesIO
from selenium import webdriver
from selenium.webdriver.chrome.options import Options
from selenium.webdriver.common.by import By

os.makedirs("docs/test-screenshots", exist_ok=True)

server = subprocess.Popen(
    ["node", "node_modules/next/dist/bin/next", "start", "-p", "3005"],
    stdout=subprocess.PIPE,
    stderr=subprocess.PIPE,
)

kode = None
uploaded_url = None

try:
    time.sleep(3)
    base = "http://localhost:3005"

    # 1. Create booking (TC-301)
    r1 = requests.post(
        f"{base}/api/public/bookings",
        json={
            "idKamar": 1,
            "checkIn": "2026-12-20",
            "checkOut": "2026-12-22",
            "jumlahTamu": 2,
            "namaLengkap": "Budi Santoso",
            "noWhatsapp": "081234567890",
            "email": "budi@example.com",
        },
        timeout=5,
    )
    print("1. POST /bookings:", r1.status_code, r1.json())
    assert r1.status_code == 201
    d1 = r1.json()
    kode = d1["kodePesanan"]
    assert d1["statusReservasi"] == "MENUNGGU_DP"

    # 2. Overlapping booking -> 409 Conflict
    r2 = requests.post(
        f"{base}/api/public/bookings",
        json={
            "idKamar": 1,
            "checkIn": "2026-12-20",
            "checkOut": "2026-12-22",
            "jumlahTamu": 2,
            "namaLengkap": "Andi Bentrok",
            "noWhatsapp": "081299998888",
        },
        timeout=5,
    )
    print("2. Overlapping POST /bookings:", r2.status_code, r2.json())
    assert r2.status_code == 409

    # 3. Track booking (TC-304)
    r3 = requests.get(
        f"{base}/api/public/bookings/track",
        params={"kode": kode, "wa": "081234567890"},
        timeout=5,
    )
    print("3. GET /bookings/track:", r3.status_code, "wa=", r3.json()["booking"]["tamu"]["noWhatsapp"])
    assert r3.status_code == 200
    assert r3.json()["booking"]["tamu"]["noWhatsapp"] == "6281234567890"

    # 4. Upload invalid file (.txt) -> 400 (TC-302)
    r4 = requests.post(
        f"{base}/api/public/bookings/{kode}/upload-dp",
        files={"file": ("bukti.txt", b"not an image", "text/plain")},
        data={"metode": "Transfer Bank"},
        timeout=5,
    )
    print("4. Upload invalid .txt:", r4.status_code, r4.json())
    assert r4.status_code == 400

    # Capture browser screenshots before upload
    options = Options()
    options.add_argument("--headless=new")
    options.add_argument("--no-sandbox")
    options.add_argument("--disable-gpu")
    options.add_argument("--window-size=1280,860")

    driver = webdriver.Chrome(options=options)
    try:
        driver.get(f"{base}/reservasi/baru?roomId=1&checkIn=2026-12-25&checkOut=2026-12-27&guests=2")
        time.sleep(1)
        driver.save_screenshot("docs/test-screenshots/fase3-booking-form.png")

        driver.get(f"{base}/reservasi/{kode}")
        time.sleep(1)
        driver.save_screenshot("docs/test-screenshots/fase3-booking-countdown.png")

        driver.get(f"{base}/lacak")
        time.sleep(1)
        driver.find_element(By.ID, "track-kode").send_keys(kode)
        driver.find_element(By.ID, "track-wa").send_keys("081234567890")
        driver.find_element(By.CSS_SELECTOR, "button[type='submit']").click()
        time.sleep(1)
        driver.save_screenshot("docs/test-screenshots/fase3-track-booking.png")

        # 5. Upload valid PNG (TC-303)
        buf = BytesIO()
        PILImage.new("RGB", (200, 100), color="emerald" if False else (16, 185, 129)).save(buf, format="PNG")
        buf.seek(0)
        r5 = requests.post(
            f"{base}/api/public/bookings/{kode}/upload-dp",
            files={"file": ("bukti-dp.png", buf.getvalue(), "image/png")},
            data={"metode": "Transfer Bank"},
            timeout=5,
        )
        print("5. Upload valid .png:", r5.status_code, r5.json())
        assert r5.status_code == 200
        assert r5.json()["statusReservasi"] == "MENUNGGU_VERIFIKASI"
        uploaded_url = r5.json()["buktiPath"]

        driver.get(f"{base}/reservasi/{kode}")
        time.sleep(1)
        driver.save_screenshot("docs/test-screenshots/fase3-upload-success.png")
    finally:
        driver.quit()

    print("SUCCESS: All Fase 3 live tests & screenshots passed!")
finally:
    server.terminate()
    server.wait()
    if kode:
        psql = r"C:\laragon\bin\postgresql\postgresql-14.5-1\bin\psql.exe"
        sql = (
            f"DELETE FROM pembayaran WHERE id_reservasi IN (SELECT id_reservasi FROM reservasi WHERE kode_pesanan = '{kode}');"
            f"DELETE FROM reservasi WHERE kode_pesanan = '{kode}';"
            f"DELETE FROM tamu WHERE no_whatsapp = '6281234567890';"
        )
        subprocess.run([psql, "-U", "postgres", "-h", "localhost", "-d", "homestay_cendana", "-w", "-c", sql], check=False)
    if uploaded_url:
        fname = os.path.basename(uploaded_url)
        fpath = os.path.join("storage", "uploads", fname)
        if os.path.exists(fpath):
            os.remove(fpath)
