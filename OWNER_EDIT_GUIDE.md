# Panduan penyelenggaraan Gagasan IHSAN 2027

## Mula dari salinan kerja

1. Klon repositori `noahjydn/gagasan-ihsan-2027` atau ekstrak salinan sumber.
2. Buka folder yang mengandungi `package.json`. Gunakan Node.js 24 LTS dengan npm.
3. Jalankan `npm ci`, kemudian `npm run dev`. Buka [laman pratonton](http://localhost:4173/gagasan-ihsan-2027/).
4. Jalankan `npm run qa` sebelum commit. Perintah ini menyemak sintaks, ujian dan binaan statik. Versi prakeluaran menyekat indeks carian.
5. Commit pada cawangan kerja, semak perbezaan dan buka pull request. Selepas perubahan digabungkan ke `main`, semak tab Actions dan URL daripada job `deploy`.

| Perkara | Fail dan medan |
|---|---|
| Nama, perihal bidang, fakulti, sesi, nombor calon, `contact` | `content/site.mjs`, objek `site`. Isi hanya butiran yang diluluskan untuk penerbitan. |
| Pengenalan dan biodata | `content/copy.mjs`, `ms.intro` dan `en.intro`. Untuk pengalaman tambahan gunakan `site.optionalBio`. |
| Manifesto dan ukuran | `content/initiatives.mjs`. Kekalkan slug dan kedudukan seksyen BM/EN. Kemas kini kedua-dua bahasa dalam perubahan yang sama. |
| Garis masa dan kos | `content/site.mjs`, `months`, `costRows`, `reservePercent`, `sponsorTarget`, `calculatorDefaults`. Selaraskan naratif kewangan dalam `content/copy.mjs` dan ujian dengan kelulusan baharu. |
| Status | `initiativeStatus` dalam `content/site.mjs`. Guna slug, `status` daripada kamus `statuses`, `date` dalam YYYY-MM-DD dan `note: { ms, en }` berdasarkan dokumen pengesahan. |
| Kajian | `content/research.mjs`. Kekalkan ID sumber, jenis bukti, tarikh, tajuk, URL asal dan penerangan dwibahasa. `limited` menunjukkan semakan separa dan menyembunyikan pautan langsung. |
| Foto dan kapsyen | `photos` dalam `content/site.mjs` dan [PHOTO_GUIDE.md](PHOTO_GUIDE.md). |
| Warna dan fon | Pemboleh ubah CSS di bahagian atas `public/assets/style.css`. |
| GitHub Pages dan URL | `.github/workflows/pages.yml` dan `content/site.mjs`. Map laluan dalam `scripts/build.mjs`. |

Contoh perubahan status selepas ada keputusan yang boleh disahkan:

```js
export const initiativeStatus = {
  'rezeki-subuh': {
    status: 'review',
    date: '2027-02-02',
    note: {
      ms: 'Usul diterima untuk semakan oleh unit yang dilantik.',
      en: 'The assigned department received the proposal for review.',
    },
  },
};
```

Contoh tarikh di atas ialah rekaan untuk menunjukkan format.

## Muat naik dan semak

Pages pada repositori ini menggunakan **Settings → Pages → GitHub Actions**. Push ke `main` menjalankan semakan, binaan, muat naik artifak dan penerbitan. Pull request hanya menjalankan semakan dan binaan.

Bagi pemulihan melalui salinan sumber apabila repositori kosong, cipta atau klon repositori milik Haziq, salin kandungan sumber termasuk folder tersembunyi `.github`, sahkan `git remote -v`, jalankan semakan, dan push dengan pengesahan GitHub rasmi. Gunakan `main` sebagai cawangan lalai. Jika Pages belum ditetapkan, pilih GitHub Actions kemudian jalankan workflow melalui **Actions → GitHub Pages → Run workflow**.

Bagi domain tersuai yang telah diluluskan dan dikonfigurasi, tetapkan pemboleh ubah Actions `IHSAN_SITE_URL` pada URL sebenar termasuk sublaluan jika ada. Semak kanonik, sitemap, pautan bahasa dan pautan pada halaman 404 selepas penerbitan. Tanpa pemboleh ubah itu, konfigurasi membina URL daripada pemilik dan nama repositori.

Semak URL Pages, kedua-dua halaman utama, satu pautan mendalam, suis bahasa dan kalkulator selepas setiap keluaran. Untuk undur perubahan, gunakan `git revert` pada commit berkaitan dan biarkan Actions menerbitkan binaan semula. Simpan salinan sumber, hash commit dan rekod kelulusan di tempat berasingan.

Hentikan atau arkibkan penerbitan mengikut arahan HEP apabila tempoh kempen berakhir. Jika laman perlu diturunkan, gunakan pilihan Unpublish pada Pages dan pastikan kandungan lama tidak lagi dipaparkan. Fail peribadi, foto asal, data pelajar serta rekod kelulusan terperingkat patut kekal dalam simpanan persendirian.
