# City Bomber 🛩️

Game arcade retro berbasis HTML5 Canvas, terinspirasi game klasik *Blitz* (VIC-20). Pesawatmu terus turun setiap kali melintasi layar — ratakan semua gedung kota fiktif sebelum pesawat menabraknya, lalu mendarat dengan selamat.

## Cara Main

| Kontrol | Aksi |
|---|---|
| `Spasi` / klik / tap | Jatuhkan bom (satu bom di udara sekaligus) |

- Setiap blok gedung yang hancur = **10 poin**
- Mendarat dengan selamat = **100 × level** poin bonus
- Tiap level: pesawat makin cepat, gedung makin tinggi
- Skor tertinggi tersimpan di browser (localStorage)

## Menjalankan

Tidak perlu install apa pun. Buka `index.html` di browser.

## Deploy ke GitHub Pages

```bash
git remote add origin https://github.com/<username>/city-bomber.git
git push -u origin main
```

Lalu di GitHub: **Settings → Pages → Source: `main` / root**. Game akan tersedia di `https://<username>.github.io/city-bomber/`.

## Struktur

```
city-bomber/
├── index.html   # halaman & HUD
├── style.css    # tampilan
├── game.js      # logika game
└── README.md
```

## Lisensi

MIT
