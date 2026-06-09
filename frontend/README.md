# PD Sentra Atap - Prototype Website Katalog Genteng

Prototype ini berisi:

- `index.html` halaman publik full-width untuk katalog genteng.
- `admin.html` halaman admin demo untuk input produk, atur WhatsApp, alamat, dan map.
- `style.css` desain profesional responsive.
- `app.js` data demo memakai localStorage browser.

Catatan:

- Ini adalah prototype static HTML. Untuk produksi, admin perlu dibuat dengan login, database, upload gambar, dan backend API.
- Nomor WhatsApp dan Google Maps embed bisa diubah dari halaman admin demo.
- Produk yang diinput di admin tersimpan di browser localStorage, bukan server.

Rekomendasi produksi:

- Backend: Laravel atau FastAPI.
- Database: PostgreSQL / MySQL.
- Admin: CRUD Merk, Kategori, Produk, Gambar, Setting Website, Map, WhatsApp.
- Public: Katalog, filter merk/kategori, detail produk, tombol WhatsApp per produk.
