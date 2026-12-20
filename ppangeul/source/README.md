# Ppangeul · source

`index.html` di folder atas dibangun dari file di sini. Jangan edit `index.html` langsung.

- `screens/*.dc.html` : enam layar versi desktop (Main, Arrive, Inside, Lesson, Quiz, Reward). Logika (script) diambil dari sini
- `screens-mobile/*.dc.html` : enam layar versi HP (lebar 390). Dipakai otomatis kalau layar di bawah 760 px; yang diambil hanya tampilannya
- `runtime.js` : mesin kecil yang merender layar. Pengaturan `STARRY_LAB_URL` dan `QUEFORY_URL` ada di atasnya
- `build.py` : menggabungkan semuanya jadi satu file

Build ulang (dari folder `ppangeul/`):

    python3 source/build.py source/screens index.html --mobile source/screens-mobile

Tambah `--demo` untuk memunculkan tombol loncat-ke-hasil di kuis (khusus uji coba).
