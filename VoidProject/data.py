import requests
from bs4 import BeautifulSoup
import json
import time

# List of websites to crawl
websites = [
    "https://www.google.com",
    "https://www.youtube.com",
    "https://www.wikipedia.org",
    "https://github.com",
    "https://stackoverflow.com"
]

sites_data = []

for url in websites:
    try:
        res = requests.get(url, timeout=10)
        soup = BeautifulSoup(res.text, "html.parser")

        title = soup.title.string.strip() if soup.title else url
        desc_tag = soup.find("meta", attrs={"name": "description"})
        description = desc_tag["content"].strip() if desc_tag and "content" in desc_tag.attrs else ""

        sites_data.append({
            "name": title,
            "url": url,
            "description": description
        })

        print(f"✅ Added: {title}")
        time.sleep(1)

    except Exception as e:
        print(f"❌ Failed: {url} -> {e}")

# Save to sites.json
with open("sites.json", "w", encoding="utf-8") as f:
    json.dump({"websites": sites_data}, f, ensure_ascii=False, indent=2)

print("\n🎉 Done! sites.json created with", len(sites_data), "sites.")
