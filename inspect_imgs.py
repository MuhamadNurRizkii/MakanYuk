import os, glob, re, json

with open('url_to_local_map.json') as f:
    mapped = json.load(f)

img_details = {}
for html_file in glob.glob('stitch_html/*.html'):
    with open(html_file, encoding='utf-8') as f:
        content = f.read()
    matches = re.findall(r'<img([^>]+)>', content)
    for m in matches:
        src_m = re.search(r'src=["\']([^"\']+)["\']', m)
        alt_m = re.search(r'alt=["\']([^"\']+)["\']', m)
        data_alt_m = re.search(r'data-alt=["\']([^"\']+)["\']', m)
        if src_m:
            src = src_m.group(1)
            local = mapped.get(src, src)
            alt = alt_m.group(1) if alt_m else (data_alt_m.group(1) if data_alt_m else '')
            if local not in img_details:
                img_details[local] = alt[:80]

with open('img_details.json', 'w', encoding='utf-8') as f:
    json.dump(img_details, f, indent=2)

for k, v in sorted(img_details.items()):
    print(f"{k} -> {v}")
