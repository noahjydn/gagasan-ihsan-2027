# Panduan foto dan aset

Versi pelancaran menggunakan tipografi dan corak geometri. Laman akan memaparkan foto yang diluluskan apabila fail awam dan penerangan kedua-dua bahasa tersedia.

| Slot | Lokasi derivatif dalam `public/images/` | Dimensi sasaran |
|---|---|---|
| Potret utama | `candidate/hero.webp` | 960 × 1200 |
| Potret profil | `candidate/about.webp` | 960 × 1200 |
| Masjid sebenar | `campus/masjid.webp` | 1280 × 720 |
| Kampus sebenar | `campus/campus.webp` | 1280 × 720 |
| Galeri aktiviti | `activities/activity-01.webp` | Nyatakan dimensi setiap foto |
| Logo kempen | `branding/ihsan-logo.png` | 128 × 128 |
| Pratonton sosial | `branding/social-cover.jpg` | 1200 × 630 |

1. Pilih foto sendiri atau foto dengan kebenaran jelas. Semak persetujuan sesiapa yang dapat dikenali.
2. Simpan asal secara peribadi. Pangkas, mampat dan eksport WebP atau AVIF. Buang EXIF termasuk koordinat dan butiran peranti. Semak dimensi fail hasil eksport.
3. Salin derivatif yang diluluskan sahaja ke folder di atas. Pembina mengesan AVIF, WebP, JPG, JPEG dan PNG, mengikut keutamaan tersebut.
4. Tambah `alt: { ms: '...', en: '...' }` dan `caption: { ms: '...', en: '...' }` jika perlu pada `content/site.mjs`. Gunakan butiran yang boleh disahkan. Isi `width` dan `height` sebenar. Untuk galeri, tambah entri dalam `photos.activities` dengan `stem` seperti `activities/activity-01`.
5. Jalankan `npm run qa` dan `npm run dev`, kemudian periksa potongan foto, teks alternatif dan pautan sosial dalam kedua-dua bahasa.

Logo dan pratonton sosial asal tersedia sebagai PNG dalam `public/assets/`. Skrip PowerShell `scripts/make-brand.ps1` menjana semula kedua-duanya daripada tipografi dan grafik projek. Foto yang gagal menyamai konfigurasi akan diabaikan semasa binaan.
