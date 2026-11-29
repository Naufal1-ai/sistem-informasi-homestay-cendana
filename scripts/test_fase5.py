import os
import time
import subprocess
import requests
from selenium import webdriver
from selenium.webdriver.chrome.options import Options
from selenium.webdriver.common.by import By

os.makedirs("docs/test-screenshots", exist_ok=True)

server = subprocess.Popen(
    ["node", "node_modules/next/dist/bin/next", "start", "-p", "3098"],
    stdout=subprocess.PIPE,
    stderr=subprocess.PIPE,
)

created_room_id = None
created_kode = None
created_block_id = None

try:
    time.sleep(3)
    base = "http://localhost:3098"

    sess = requests.Session()
    rl = sess.post(
        f"{base}/api/auth/login",
        json={"username": "admin", "password": "admin12345"},
        timeout=5,
    )
    assert rl.status_code == 200, rl.text

    # 1. TC-501: Create Room + Soft Delete
    rr = sess.post(
        f"{base}/api/admin/rooms",
        json={
            "namaKamar": "Kamar Uji Soft Delete",
            "tipe": "AC",
            "kapasitas": 3,
            "harga": 300000,
            "deskripsi": "Kamar pengujian fase 5",
            "fasilitasIds": [1, 2],
        },
        timeout=5,
    )
    assert rr.status_code == 201, rr.text
    created_room_id = rr.json()["room"]["idKamar"]
    r_off = sess.patch(
        f"{base}/api/admin/rooms/{created_room_id}",
        json={"statusAktif": False},
        timeout=5,
    )
    assert r_off.status_code == 200
    r_pub = requests.get(f"{base}/api/public/rooms/{created_room_id}", timeout=5)
    assert r_pub.status_code == 404
    print("1. TC-501 Soft Delete OK (public returns 404)")

    # 2. TC-502: Manual Booking + Anti Double-Booking
    rm = sess.post(
        f"{base}/api/admin/manual-bookings",
        json={
            "idKamar": 1,
            "checkIn": "2026-12-26",
            "checkOut": "2026-12-28",
            "jumlahTamu": 2,
            "namaLengkap": "Tamu Manual WA",
            "noWhatsapp": "081255556666",
            "sumberReservasi": "WHATSAPP",
            "statusAwal": "DIKONFIRMASI",
        },
        timeout=5,
    )
    assert rm.status_code == 201, rm.text
    created_kode = rm.json()["kodePesanan"]

    rm_dup = sess.post(
        f"{base}/api/admin/manual-bookings",
        json={
            "idKamar": 1,
            "checkIn": "2026-12-26",
            "checkOut": "2026-12-28",
            "jumlahTamu": 2,
            "namaLengkap": "Tamu Bentrok",
            "noWhatsapp": "081277778888",
            "sumberReservasi": "WALK_IN",
            "statusAwal": "DIKONFIRMASI",
        },
        timeout=5,
    )
    assert rm_dup.status_code == 409
    print("2. TC-502 Manual Booking + 409 Conflict OK:", created_kode)

    # 3. TC-503: Block Dates Conflict (409) + Clean Block (201)
    rb_conflict = sess.post(
        f"{base}/api/admin/blocks",
        json={
            "idKamar": 1,
            "tanggalMulai": "2026-12-27",
            "tanggalSelesai": "2026-12-28",
            "alasan": "Perbaikan AC",
        },
        timeout=5,
    )
    assert rb_conflict.status_code == 409

    rb_ok = sess.post(
        f"{base}/api/admin/blocks",
        json={
            "idKamar": 1,
            "tanggalMulai": "2027-01-05",
            "tanggalSelesai": "2027-01-07",
            "alasan": "Maintenance Rutin",
        },
        timeout=5,
    )
    assert rb_ok.status_code == 201, rb_ok.text
    created_block_id = rb_ok.json()["block"]["idBlokir"]
    print("3. TC-503 Block Conflict 409 + Clean Block 201 OK")

    # 4. TC-504: Guest Cancellation Request
    rc_req = requests.post(
        f"{base}/api/public/bookings/{created_kode}/cancel",
        json={"noWhatsapp": "081255556666", "alasan": "Perubahan jadwal dinas mendadak"},
        timeout=5,
    )
    assert rc_req.status_code == 200, rc_req.text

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

        driver.get(f"{base}/admin/kamar")
        time.sleep(1)
        driver.save_screenshot("docs/test-screenshots/fase5-admin-kamar.png")

        driver.get(f"{base}/admin/reservasi-manual")
        time.sleep(1)
        driver.save_screenshot("docs/test-screenshots/fase5-manual-blokir.png")

        driver.get(f"{base}/admin/pembatalan")
        time.sleep(1)
        driver.save_screenshot("docs/test-screenshots/fase5-pembatalan.png")
    finally:
        driver.quit()

    # Approve Cancellation -> releases room
    rc_list = sess.get(f"{base}/api/admin/cancellations", timeout=5)
    assert rc_list.status_code == 200
    target_c = [c for c in rc_list.json()["items"] if c["kodePesanan"] == created_kode][0]
    rc_dec = sess.post(
        f"{base}/api/admin/cancellations/{target_c['idPembatalan']}/decide",
        json={"action": "APPROVE"},
        timeout=5,
    )
    assert rc_dec.status_code == 200
    assert rc_dec.json()["statusReservasi"] == "DIBATALKAN"

    r_avail = requests.get(
        f"{base}/api/public/rooms/1?checkIn=2026-12-26&checkOut=2026-12-28",
        timeout=5,
    )
    assert r_avail.status_code == 200 and r_avail.json()["available"] is True
    print("4. TC-504 Cancellation Approved & Room Released OK")

    print("SUCCESS: All Fase 5 live tests & screenshots passed!")
finally:
    server.terminate()
    server.wait()
    psql = r"C:\laragon\bin\postgresql\postgresql-14.5-1\bin\psql.exe"
    stmts = []
    if created_block_id:
        stmts.append(f"DELETE FROM blokir_tanggal WHERE id_blokir = {created_block_id};")
    if created_kode:
        stmts.append(f"DELETE FROM pembatalan WHERE id_reservasi IN (SELECT id_reservasi FROM reservasi WHERE kode_pesanan = '{created_kode}');")
        stmts.append(f"DELETE FROM reservasi WHERE kode_pesanan = '{created_kode}';")
        stmts.append("DELETE FROM tamu WHERE no_whatsapp = '6281255556666';")
    if created_room_id:
        stmts.append(f"DELETE FROM kamar_fasilitas WHERE id_kamar = {created_room_id};")
        stmts.append(f"DELETE FROM kamar WHERE id_kamar = {created_room_id};")
    if stmts:
        subprocess.run([psql, "-U", "postgres", "-h", "localhost", "-d", "homestay_cendana", "-w", "-c", "".join(stmts)], check=False)
