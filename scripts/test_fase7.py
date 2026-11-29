import os
import time
import subprocess
from concurrent.futures import ThreadPoolExecutor
import requests
from selenium import webdriver
from selenium.webdriver.chrome.options import Options

psql = r"C:\laragon\bin\postgresql\postgresql-14.5-1\bin\psql.exe"

server = subprocess.Popen(
    ["node", "node_modules/next/dist/bin/next", "start", "-p", "3098"],
    stdout=subprocess.PIPE,
    stderr=subprocess.PIPE,
)

created_kodes = []

try:
    time.sleep(3)
    base = "http://localhost:3098"

    # 1. TC-701: Concurrency test (2 simultaneous requests for same room & dates)
    def send_booking(idx):
        return requests.post(
            f"{base}/api/public/bookings",
            json={
                "idKamar": 1,
                "checkIn": "2027-03-10",
                "checkOut": "2027-03-12",
                "jumlahTamu": 2,
                "namaLengkap": f"Tamu Concurrent {idx}",
                "noWhatsapp": f"08120000000{idx}",
            },
            timeout=10,
        )

    with ThreadPoolExecutor(max_workers=2) as pool:
        results = list(pool.map(send_booking, [1, 2]))

    statuses = sorted([r.status_code for r in results])
    print("1. TC-701 Concurrent booking statuses:", statuses)
    assert statuses == [201, 409], f"Expected [201, 409], got {statuses}"
    for r in results:
        if r.status_code == 201:
            created_kodes.append(r.json()["kodePesanan"])

    # 2. Security checks: unauthorized admin endpoints & path traversal
    assert requests.get(f"{base}/api/admin/dashboard", timeout=5).status_code == 401
    assert requests.get(f"{base}/api/admin/reports", timeout=5).status_code == 401
    assert requests.get(f"{base}/api/uploads/..%2F..%2Fpackage.json", timeout=5).status_code in (400, 404)
    print("2. Security audit (auth 401 & path traversal blocked) OK")

    # 3. Responsiveness check at 360px & 1280px
    options = Options()
    options.add_argument("--headless=new")
    options.add_argument("--no-sandbox")
    options.add_argument("--disable-gpu")
    driver = webdriver.Chrome(options=options)
    try:
        for width, height in [(360, 740), (1280, 860)]:
            driver.set_window_size(width, height)
            for route in ["/", "/kamar", "/lacak", "/login"]:
                driver.get(f"{base}{route}")
                time.sleep(0.5)
                overflow = driver.execute_script(
                    "return document.documentElement.scrollWidth > document.documentElement.clientWidth;"
                )
                assert not overflow, f"Horizontal overflow on {route} at {width}px"
        print("3. Responsiveness audit (360px & 1280px zero overflow) OK")
    finally:
        driver.quit()

    print("SUCCESS: All Fase 7 concurrency, security, and responsiveness tests passed!")
finally:
    server.terminate()
    server.wait()
    if created_kodes:
        in_clause = ",".join(f"'{k}'" for k in created_kodes)
        sql = (
            f"DELETE FROM notifikasi WHERE id_reservasi IN (SELECT id_reservasi FROM reservasi WHERE kode_pesanan IN ({in_clause}));"
            f"DELETE FROM reservasi WHERE kode_pesanan IN ({in_clause});"
            "DELETE FROM tamu WHERE no_whatsapp IN ('6281200000001', '6281200000002');"
        )
        subprocess.run([psql, "-U", "postgres", "-h", "localhost", "-d", "homestay_cendana", "-w", "-c", sql], check=False)
