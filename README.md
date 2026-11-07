# Portofolio Dedy Dwi Putra

Situs CV/portofolio interaktif statis (HTML + CSS + JS murni, tanpa build, tanpa server). Dihosting gratis di GitHub Pages.

## Isi folder

| Berkas | Fungsi |
|---|---|
| `index.html` | Seluruh konten halaman |
| `assets/css/style.css` | Tampilan (tema terang/gelap, responsif) |
| `assets/js/main.js` | Interaksi: diagram platform, tab pengalaman, filter skill, chatbot demo |
| `assets/img/dedy.jpg` | Foto profil |
| `.nojekyll` | Mencegah GitHub memproses situs dengan Jekyll |

## Deploy ke GitHub Pages (sekali saja)

1. Login GitHub → **New repository**.
   - Nama `<username>.github.io` → alamat situs `https://<username>.github.io/` (disarankan).
   - Nama lain, mis. `portfolio` → alamat `https://<username>.github.io/portfolio/`.
   - Visibility: **Public** (Pages gratis hanya untuk repo publik).
2. Unggah **isi** folder ini (bukan foldernya) ke root repo:
   - Lewat web: *Add file → Upload files* → seret semua berkas & folder `assets` → *Commit*.
   - Atau lewat git:
     ```bash
     git init
     git add .
     git commit -m "Initial portfolio"
     git branch -M main
     git remote add origin https://github.com/<username>/<repo>.git
     git push -u origin main
     ```
3. Repo → **Settings → Pages** → Source: *Deploy from a branch* → Branch `main`, folder `/ (root)` → **Save**.
4. Tunggu 1–2 menit, buka alamat yang ditampilkan.

## Mengubah konten

- Teks: edit `index.html` langsung di GitHub (ikon pensil) → Commit. Situs ter-update otomatis ±1 menit.
- Jawaban chatbot demo: array `KB` di `assets/js/main.js`.
- CV PDF sengaja **tidak** diunggah (PDF lama memuat nomor telepon; diabaikan lewat `.gitignore`). Untuk menampilkannya lagi: siapkan PDF tanpa nomor telepon, hapus baris PDF di `.gitignore`, lalu kembalikan tombol unduh di navigasi (`href="assets/Dedy-Dwi-Putra-CV.pdf" download`).
- Foto: timpa `assets/img/dedy.jpg` (disarankan persegi, minimal 600×600 px).

## Catatan

- Chatbot di situs adalah **demo berbasis aturan** yang berjalan di browser — tidak memanggil API AI, jadi tetap gratis dan tidak ada data pengunjung yang dikirim ke mana pun.
- Nomor telepon sengaja tidak dicantumkan karena situs publik dapat dirayapi bot spam. Tambahkan di bagian Contact bila memang diinginkan.
- Font dimuat dari Google Fonts (gratis).
