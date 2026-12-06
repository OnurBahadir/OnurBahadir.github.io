# onurbahadir.github.io

Kişisel akademik site: posterler, sunumlar, yayınlar ve projeler.
GitHub Pages bu repoyu Jekyll ile otomatik derler; `main` dalına her push'tan
1-2 dakika sonra site güncellenir.

## Yeni poster / sunum ekleme

1. **PDF'i koyun:** `files/posters/2026-kisa-ad.pdf`
2. **Önizleme görselini üretin** (PDF'in ilk sayfasından PNG):
   ```
   pip install pymupdf
   python scripts/make_thumbnails.py
   ```
3. **Bilgi dosyasını yazın:** `_posters/2026-kisa-ad.md`. Mevcut
   `_posters/2022-spr-based-sensors.md` dosyasını kopyalayıp düzenleyin:
   ```yaml
   ---
   title: Poster başlığı
   type: Poster            # Poster, Talk veya Report
   date: 2026-05-20
   authors: H. Onur Bahadır, Ortak Yazar
   event: Konferans adı
   institution: Department of Photonics, Gazi University
   location: Ankara, Türkiye
   topics: [Photonics, Konu 2]
   pdf: /files/posters/2026-kisa-ad.pdf
   thumbnail: /files/posters/2026-kisa-ad.png
   code: ""                # isteğe bağlı: GitHub bağlantısı
   doi: ""                 # isteğe bağlı: 10.5281/zenodo.xxxxx
   abstract: >-
     Özet metni buraya.
   ---
   ```
4. Commit + push. Kart, detay penceresi ve kendi sayfası (`/posters/2026-kisa-ad/`)
   otomatik oluşur.

## Diğer düzenlemeler

| Ne | Nerede |
|---|---|
| İsim, kurum, kısa biyografi, ilgi alanları | `_config.yml` |
| ORCID, Google Scholar, e-posta, CV bağlantıları (boş bırakılan gizlenir) | `_config.yml` → `links` |
| Projeler | `_data/projects.yml` (`featured: true` ana sayfada da gösterir) |
| CV sayfası (boşken "yakında" yazar) | `_data/cv.yml`; PDF için `files/cv.pdf` + `_config.yml` → `links.cv` |
| Yayınlar (ilk kayıt eklenince menüde "Publications" çıkar) | `_data/publications.yml` |
| Renkler ve görünüm | `assets/css/style.css` |
