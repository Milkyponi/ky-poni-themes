# KY-Poni Official Game Themes Repository

Official curated theme catalog for **KY-Poni - Livestream Chat Overlay Studio**.

KY-Poni dan [Milky Brain Apps](https://apps.milkybrain.my.id/ky-poni/) membaca `catalog.json` dari cabang `main`. Tiga tema bawaan dikirim bersama aplikasi. Enam tema lainnya tersedia melalui `downloadUrl` di katalog.

## Memperbarui pratinjau

1. Simpan PNG di `previews/<id>.png` sesuai ID tema. Untuk mengganti gambar, timpa PNG yang sama.
2. Untuk tema baru, isi `previewImage` dengan `https://raw.githubusercontent.com/Milkyponi/ky-poni-themes/main/previews/<id>.png`. Sesuaikan versi dan tanggal katalog.
3. Jalankan `node --test test-previews.mjs`, lalu push katalog dan gambar bersama ke `main`. Portal mengikuti perubahan setelah cache diperbarui tanpa deploy ulang.

## 🎨 Katalog Tema Resmi (Official Theme Catalog)

| ID | Nama Tema | Gaya Game | Default Font | Default Warna |
| :--- | :--- | :--- | :--- | :--- |
| `persona5` | Persona 5 Phantom | Bawaan | `OptimaNova` | `#D03D3D` |
| `persona3reload` | Persona 3 Reload | Bawaan | `Agane` | `#00D2FF` |
| `classic` | Clean Modern Minimal | Bawaan | `Inter` | `#2563EB` |
| `undertale` | Undertale Retro Box | 8-Bit Pixel RPG | `VT323` | `#FFFFFF` |
| `cyberpunk2077` | Cyberpunk 2077 Night City HUD | Neon Sci-Fi HUD | `Chakra Petch` | `#FFE600` |
| `aceattorney` | Ace Attorney Courtroom | Visual Novel Courtroom | `P052` | `#298ABD` |
| `amongus` | Among Us Meeting Chat | Meeting Chat | `Liberation Sans` | `#F57D0D` |
| `persona4golden` | Persona 4 Golden | JRPG | `Noto Serif` | `#FBB016` |
| `hades` | Hades Underworld | Underworld | `Alegreya Sans` | `#C87A52` |

---

## 📦 Theme Structure Standard (`THEME_SPEC.md`)
Tema unduhan dikemas dalam arsip `.zip` dengan struktur berikut.
```text
<theme-id>.zip
├── theme.json        # Metadata, presets, and tags
├── style.css         # Styling, layout, and animations
├── renderer.js       # window.KYPoniTheme DOM constructor
└── assets/           # Local fonts, sprites, icons
```
