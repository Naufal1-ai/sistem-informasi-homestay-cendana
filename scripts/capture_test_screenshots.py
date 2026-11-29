import os
import time
import subprocess
import urllib.request
import urllib.error
import json
from selenium import webdriver
from selenium.webdriver.chrome.options import Options
from selenium.webdriver.common.by import By

os.makedirs("docs/test-screenshots", exist_ok=True)

server = subprocess.Popen(
    ["node", "node_modules/next/dist/bin/next", "start", "-p", "3099"],
    stdout=subprocess.PIPE,
    stderr=subprocess.PIPE,
)

def fetch_json(url):
    req = urllib.request.Request(url)
    try:
        with urllib.request.urlopen(req, timeout=5) as resp:
            return resp.status, json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as e:
        return e.code, json.loads(e.read().decode("utf-8"))

try:
    time.sleep(3)

    # API checks
    st1, d1 = fetch_json("http://localhost:3099/api/public/homestay")
    print(f"API /homestay: {st1}, destinasi={len(d1.get('destinasi', []))}, fasilitas={len(d1.get('fasilitas', []))}")

    st2, d2 = fetch_json("http://localhost:3099/api/public/rooms/availability?checkIn=2026-12-10&checkOut=2026-12-12&guests=2")
    print(f"API /availability valid: {st2}, total={d2.get('total')}, nights={d2.get('nights')}")

    st3, d3 = fetch_json("http://localhost:3099/api/public/rooms/availability?checkIn=2026-12-12&checkOut=2026-12-10")
    print(f"API /availability invalid range: {st3}, error={d3.get('error')}")

    st4, d4 = fetch_json("http://localhost:3099/api/public/rooms/1?checkIn=2026-12-10&checkOut=2026-12-12")
    print(f"API /rooms/1: {st4}, available={d4.get('available')}, nights={d4.get('nights')}")

    options = Options()
    options.add_argument("--headless=new")
    options.add_argument("--no-sandbox")
    options.add_argument("--disable-gpu")
    options.add_argument("--window-size=1280,800")

    driver = webdriver.Chrome(options=options)
    try:
        # Fase 2: Home Desktop
        driver.get("http://localhost:3099/")
        time.sleep(1)
        driver.save_screenshot("docs/test-screenshots/fase2-home-desktop.png")

        # Fase 2: Catalog Desktop
        driver.get("http://localhost:3099/kamar?checkIn=2026-12-10&checkOut=2026-12-12&guests=2")
        time.sleep(1)
        driver.save_screenshot("docs/test-screenshots/fase2-kamar-catalog.png")

        # Fase 2: Room Detail Desktop
        driver.get("http://localhost:3099/kamar/1?checkIn=2026-12-10&checkOut=2026-12-12&guests=2")
        time.sleep(1)
        driver.save_screenshot("docs/test-screenshots/fase2-kamar-detail.png")

        # Fase 2: Home Mobile 360px + overflow check
        driver.set_window_size(360, 740)
        driver.get("http://localhost:3099/")
        time.sleep(1)
        overflow = driver.execute_script("return document.documentElement.scrollWidth > document.documentElement.clientWidth;")
        print(f"Mobile 360px horizontal overflow: {overflow}")
        driver.save_screenshot("docs/test-screenshots/fase2-home-mobile.png")

        print("SUCCESS: Fase 2 tests & screenshots completed")
    finally:
        driver.quit()
finally:
    server.terminate()
    server.wait()
