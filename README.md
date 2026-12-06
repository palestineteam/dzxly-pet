# Dzxly Pet API

Image API untuk fitur pet **Dzxly AI**. Setiap perintah pet di bot memanggil API ini
dan mengirim gambar pet sesuai kondisi terkininya (lapar, sedih, ngantuk, tahap evolusi,
siang/malam, dst). Semua gambar digambar prosedural (SVG -> PNG), jadi tanpa aset gambar.

## Endpoint

| Endpoint | Fungsi |
|---|---|
| `/api/pet`    | Kartu status pet (sprite + bar kenyang/senang/energi/XP) |
| `/api/battle` | Kartu hasil battle dua pet |

Tambahkan `&svg=1` untuk melihat versi SVG di browser (berguna untuk debug).

Contoh:

```
/api/pet?sp=api&st=2&n=Momo&lvl=12&full=80&joy=70&en=50&xpin=40&w=3&l=1&mood=happy&t=14:05:00
/api/pet?sp=daun&st=3&n=Rimba&lvl=27&full=90&joy=80&en=60&xpin=10&mood=happy&fx=evo
/api/battle?asp=api&ast=2&an=Momo&alvl=14&ahp=55&ao=Dzxly&bsp=daun&bst=2&bn=Rimba&blvl=12&bhp=0&bo=Budi&win=a
```

Parameter `pet`: `sp` (api|air|daun), `st` (1-3), `n` nama, `lvl`, `full`, `joy`, `en` (0-100),
`xpin` (0-99), `w`/`l` menang/kalah, `mood` (happy|hungry|sleepy|sad), `t` jam `HH:MM:SS`
(menentukan pagi/siang/sore/malam), `fx=evo` (efek berkilau).

## Deploy lewat GitHub + Vercel

1. Buat repo GitHub baru, lalu upload isi folder ini (atau `git init && git push`).
2. Buka https://vercel.com/new, pilih **Import Git Repository**, pilih repo tadi, klik **Deploy**.
3. Catat domainnya, misalnya `https://dzxly-pet.vercel.app`.
4. Di file bot JSON, ganti semua `https://dzxly-pet.vercel.app` dengan domain kamu.
5. Tiap kali kamu `git push`, Vercel otomatis deploy ulang. Mau tambah spesies baru atau ubah
   tampilan? Edit `lib/art.js` / `lib/scene.js`, push, selesai.

## Tambah spesies baru

1. `lib/art.js`: tambah warna di `PAL`, nama 3 tahap di `NAMES`, dan bentuk khas di `crest()`.
2. Bot JSON: tambahkan spesies ke regex `^(api|air|daun)$`, `PNAME`, dan aturan tipe di battle.
