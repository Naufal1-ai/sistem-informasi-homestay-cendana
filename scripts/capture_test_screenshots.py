import os
import time
import subprocess
from selenium import webdriver
from selenium.webdriver.chrome.options import Options
from selenium.webdriver.common.by import By

os.makedirs("docs/test-screenshots", exist_ok=True)

server = subprocess.Popen(
    ["node", "node_modules/next/dist/bin/next", "start", "-p", "3099"],
    stdout=subprocess.PIPE,
    stderr=subprocess.PIPE,
)

try:
    time.sleep(3)
    options = Options()
    options.add_argument("--headless=new")
    options.add_argument("--no-sandbox")
    options.add_argument("--disable-gpu")
    options.add_argument("--window-size=1280,800")

    driver = webdriver.Chrome(options=options)
    try:
        # 1. Login Page Desktop
        driver.get("http://localhost:3099/login")
        time.sleep(1)
        driver.save_screenshot("docs/test-screenshots/fase1-login-desktop.png")

        # 2. Login Error State
        driver.find_element(By.ID, "username").send_keys("admin")
        driver.find_element(By.ID, "password").send_keys("salah123")
        driver.find_element(By.CSS_SELECTOR, "button[type='submit']").click()
        time.sleep(1)
        driver.save_screenshot("docs/test-screenshots/fase1-login-error.png")

        # 3. Valid Login -> Admin Page
        driver.find_element(By.ID, "password").clear()
        driver.find_element(By.ID, "password").send_keys("admin12345")
        driver.find_element(By.CSS_SELECTOR, "button[type='submit']").click()
        time.sleep(1.5)
        driver.save_screenshot("docs/test-screenshots/fase1-admin-dashboard.png")

        # 4. Login Page Mobile (360x740)
        driver.delete_all_cookies()
        driver.set_window_size(360, 740)
        driver.get("http://localhost:3099/login")
        time.sleep(1)
        driver.save_screenshot("docs/test-screenshots/fase1-login-mobile.png")

        print("SUCCESS: Captured 4 screenshots in docs/test-screenshots/")
    finally:
        driver.quit()
finally:
    server.terminate()
    server.wait()
