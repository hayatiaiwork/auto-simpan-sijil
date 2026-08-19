# Auto Simpan Sijil — Gmail ke Google Drive

Script Google Apps Script yang automatik cari email dalam Gmail yang mengandungi sijil/e-Sijil/certificate (attachment PDF), dan simpan terus ke folder Google Drive tersusun — tanpa perlu download & upload manual satu-satu.

## Ciri-ciri

- 🔍 Auto-scan Gmail cari email dengan kata kunci sijil (`sijil`, `e-cert`, `certificate`, `CNE`, `webinar`, dll)
- 📁 Simpan PDF terus ke folder Google Drive (`Sijil Auto-Simpan` secara default)
- 🏷️ Label email yang dah diproses (`Sijil-Diproses`) supaya tak download berulang
- 🔁 Elak duplicate — check nama fail sebelum simpan
- ⏰ Boleh dijadualkan auto-run setiap hari (trigger harian)

## Cara Setup

1. Pergi ke [script.google.com](https://script.google.com) — log masuk dengan akaun Gmail yang nak di-scan.
2. Klik **New project**.
3. Padam kod default, paste seluruh kandungan fail [`auto_simpan_sijil.gs`](./auto_simpan_sijil.gs).
4. Simpan projek (contoh nama: "Auto Simpan Sijil").
5. *(Optional)* Tukar nilai `FOLDER_NAME` atau `KEYWORDS` di bahagian atas kod ikut keperluan.
6. Pilih fungsi `scanForCertificates` dari dropdown, klik **Run**.
   - Kali pertama run, Google akan minta kebenaran (authorize) untuk akses Gmail & Drive — klik **Allow**.
7. Selepas selesai, semak folder Google Drive — sijil yang dijumpai akan berada di situ.

## Auto-Run Setiap Hari (Pilihan)

Untuk scan automatik setiap hari tanpa perlu run manual:

1. Pilih fungsi `createDailyTrigger` dari dropdown.
2. Klik **Run** (sekali sahaja).
3. Script akan run automatik setiap malam jam 9pm (boleh tukar dalam kod, cari `atHour(21)`).

## Nota Penting

- Script ini menggunakan API rasmi Google (`GmailApp`, `DriveApp`) — **bukan** automation/scraping pihak ketiga, jadi selamat digunakan mengikut terma Google.
- Hanya PDF melebihi 10KB diproses (elak logo/signature kecil yang bukan sijil sebenar).
- Kata kunci carian boleh disesuaikan dalam pembolehubah `KEYWORDS` di bahagian atas kod.
- Setiap akaun Gmail memerlukan setup berasingan (script ini beroperasi dalam skop satu akaun sahaja).

## Disclaimer

Digunakan atas risiko sendiri. Tiada jaminan berterusan berfungsi — perubahan pada struktur Gmail/Drive API oleh Google (jarang berlaku, tetapi mungkin) boleh menjejaskan fungsi script.

---

Dibina untuk memudahkan pengurusan rekod sijil peribadi/profesional.
