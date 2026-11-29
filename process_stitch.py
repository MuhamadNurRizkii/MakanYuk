import json
import os
import re
import urllib.request
import ssl

ssl_context = ssl._create_unverified_context()

steps_map = {
    "01_beranda": 25,
    "02_katalog_menu": 31,
    "03_detail_menu": 32,
    "04_keranjang": 33,
    "05_riwayat_pesanan": 35,
    "06_checkout": 34,
    "07_login": 36,
    "08_registrasi": 37,
    "09_dashboard_penjual": 40,
    "10_kelola_menu": 41,
    "11_tambah_menu": 42,
    "12_edit_menu": 43,
    "13_kelola_pesanan": 44,
    "14_detail_pesanan": 45,
}

base_brain_dir = r"C:/Users/Asus/.gemini/antigravity/brain/7bd11e4d-a0e6-4203-8919-5102be71aab4/.system_generated/steps"
out_dir = r"c:\Users\Asus\Documents\Perkuliahan\Semester 5\digital entrepreneurship\kelompok\stitch_html"
img_out_dir = r"c:\Users\Asus\Documents\Perkuliahan\Semester 5\digital entrepreneurship\kelompok\public\assets\images"

os.makedirs(out_dir, exist_ok=True)
os.makedirs(img_out_dir, exist_ok=True)

all_images = {}

for name, step_num in steps_map.items():
    step_file = os.path.join(base_brain_dir, str(step_num), "output.txt")
    if not os.path.exists(step_file):
        print(f"File missing for {name}: {step_file}")
        continue
    
    with open(step_file, "r", encoding="utf-8") as f:
        data = json.load(f)
        html = data.get("html", "")
        
    out_file = os.path.join(out_dir, f"{name}.html")
    with open(out_file, "w", encoding="utf-8") as f:
        f.write(html)
    print(f"Wrote {out_file} ({len(html)} bytes)")

    # Extract img src
    img_urls = re.findall(r'<img[^>]+src=["\']([^"\']+)["\']', html)
    for url in img_urls:
        if url.startswith("http"):
            if url not in all_images:
                all_images[url] = []
            all_images[url].append(name)

print(f"\nFound {len(all_images)} unique images across all 14 screens.")

# Save image map
with open("images_found.json", "w", encoding="utf-8") as f:
    json.dump(all_images, f, indent=2)

# Download images
downloaded = {}
for idx, (url, screens) in enumerate(all_images.items()):
    ext = "png"
    if "jpeg" in url or "jpg" in url:
        ext = "jpg"
    filename = f"img_{idx+1:02d}.{ext}"
    filepath = os.path.join(img_out_dir, filename)
    try:
        req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
        with urllib.request.urlopen(req, context=ssl_context) as response, open(filepath, 'wb') as out_file:
            out_file.write(response.read())
        downloaded[url] = f"/assets/images/{filename}"
        print(f"Downloaded [{idx+1}/{len(all_images)}] -> {filename}")
    except Exception as e:
        print(f"Failed to download {url}: {e}")
        downloaded[url] = url

with open("url_to_local_map.json", "w", encoding="utf-8") as f:
    json.dump(downloaded, f, indent=2)

print("Done processing Stitch designs!")
