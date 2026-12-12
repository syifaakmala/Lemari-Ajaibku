# Lemari Ajaibku

Game belajar bahasa Arab kelas III SD dan MI. Bantu Lulu mengembalikan label enam pakaian, lalu buat komik bersama Zaid dan Zahra. Permainan memakai sepuluh ilustrasi asli dan bekerja langsung di peramban.

![Beranda Lemari Ajaibku](art/1.png)

## Unggah ke GitHub dan tayangkan melalui Vercel

1. Ekstrak ZIP. Buka folder sampai terlihat `index.html`, `vercel.json`, `art`, `audio`, dan `fonts`.
2. Buat repositori baru di [GitHub](https://github.com/new). Gunakan fitur **Upload files**. Seret seluruh isi folder hasil ekstraksi, termasuk ketiga subfolder, sekaligus. Pilih **Commit changes**. Pastikan GitHub menampilkan `index.html` pada halaman utama repositori.
3. Buka [Vercel](https://vercel.com/new), pilih repositori tadi, lalu klik **Import**. Gunakan pengaturan berikut.

| Pengaturan | Nilai |
| --- | --- |
| Framework Preset | Other |
| Root Directory | Biarkan pada akar repositori jika `index.html` langsung terlihat di sana |
| Build Command | Aktifkan Override dan kosongkan |
| Output Directory | Biarkan bawaan untuk proyek statis ini |
| Install Command | Biarkan bawaan |
| Environment Variables | Kosong |

4. Klik **Deploy**. Buka alamat HTTPS hasil deployment. Tekan **Mulai** untuk mengaktifkan audio.
5. Coba satu soal dan buka ulang halaman. Tekan **Mulai** lalu pilih **Lanjut** untuk kembali ke permainan.

Jika halaman menampilkan 404, periksa Root Directory. Pilih folder yang langsung memuat `index.html`, lalu deploy ulang. Jika ada gambar yang hilang, pastikan jalur `art/1.png` sampai `art/10.png` memakai huruf kecil dan struktur folder asli. Periksa [panduan Vercel untuk proyek statis](https://vercel.com/docs/builds/configure-a-build#skip-build-step).

## Mencoba dari komputer

Jalankan perintah berikut dari folder yang memuat `index.html` apabila tersedia Python 3.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Pada Windows, perintah alternatifnya `py -m http.server 8000 --bind 127.0.0.1`. Buka [localhost](http://localhost:8000/). Gunakan HTTPS atau localhost agar mikrofon, unduhan gambar, dan mode offline dapat bekerja dengan baik. Membuka langsung dengan klik ganda pada HTML dapat membatasi fitur tersebut.

## Memainkan game

Pilih **Pemain** di beranda untuk menambah nama panggilan. Pada HP, gunakan posisi mendatar untuk memperbesar gambar. Ketuk atau klik pakaian. Pada misi label dan busana, pemain juga bisa menyeret objek. Baris menu di luar ilustrasi memberi akses ke kamus, permainan tambahan, paspor, ruang guru, dan pengaturan.

| Misi | Tugas siswa |
| --- | --- |
| Negeri Label | Pasangkan enam kata dengan pakaian. Ulangi kata yang tertukar. |
| Lembah Suara Ajaib | Dengarkan pesan dua kali dengan jeda lima detik. Pilih gambar dan tirukan gerakannya. |
| Istana Tiga Pintu | Baca dua kalimat Zaid. Pilih pintu yang tepat lalu bantu Zahra. |
| Kota Busana Ajaib | Siapkan busana untuk madrasah, lapangan, dan masjid. Ketuk sepatu lagi untuk melepasnya di masjid. Ucapkan jawaban sesuai peran. |
| Bengkel Label dan Studio Komik | Tebalkan tiga kata dari kanan ke kiri, salin sendiri, susun huruf, lalu buat komik dua panel. Ketuk balon jawaban, tulis sendiri atau gunakan kartu kata. Tekan **Pakai kalimat**, lalu **Simpan Komik**. |

Pilih **Belajar** untuk melihat paspor, koleksi lencana, koin, hiasan kamar, dan latihan mandiri. Pilih **Bermain** untuk Roda Ajaib, Pasangan Kartu, Bingo Pakaian, Keranjang Lulu, Desainer Cilik, serta Pesanan Rahasia untuk dua pemain. Sertifikat dan komik memakai format PNG. Perayaan menandai selesainya lima misi.

## Pendampingan guru

Gunakan satu profil per siswa. **Belajar → Latihan mandiri** berisi empat bagian. **Guru → Uji kosakata** menampilkan enam gambar dalam urutan acak. Pada bagian **Nilai**, guru memeriksa kemampuan berbicara dan menulis. Sistem menghitung menyimak dan membaca dari pilihan siswa. Lima aspek memiliki skor 0–2 sesuai rubrik halaman 24. Setelah semua skor lengkap, permainan menghitung jumlah skor × 10. Guru dapat mengekspor CSV dari perangkat itu.

Paspor, gambar tulisan, dan hasil penilaian menggunakan penyimpanan lokal per profil, alamat situs, dan peramban. Jika siswa memakai perangkat berbeda, guru perlu mengumpulkan ekspor dari setiap perangkat. Gunakan nama panggilan. Ruang Guru tidak memakai kata sandi. Guru sebaiknya mendampingi penilaian dan menyimpan salinan CSV sebelum menghapus data peramban atau mengganti alamat situs.

Mikrofon bersifat opsional. Anak dapat langsung berbicara kepada guru. Ketika anak memilih rekaman, peramban meminta izin mikrofon. Permainan memutar rekaman di perangkat tersebut dan melepasnya ketika latihan ditutup. Permainan tidak mengirim rekaman atau nama siswa ke server. Semua berkas permainan tersedia di dalam proyek.

## Audio dan mode offline

Dialog memakai 66 klip sintetis yang berasal dari sintesis suara Google Translate dalam bahasa Indonesia dan Arab. Pemrosesan audio membedakan nada, irama, dan tempo karakter. Guru sebaiknya menyimak contoh kata dan kalimat melalui Kamus untuk memeriksa pelafalan akhir sebelum pemakaian kelas. Materi suara tidak memerlukan kunci API ketika dimainkan. Pengaturan menyediakan sakelar musik, efek suara, dan dialog, pengaturan volume musik, serta tempo bahasa Arab. Latihan menyimak mengaktifkan kembali dialog jika perlu.

Saat pertama dibuka melalui HTTPS, tunggu sampai **Pengaturan** menampilkan kesiapan offline. Muat ulang sekali dengan alamat yang sama sebelum memutus internet. Peramban dapat menghapus cache ketika penyimpanan perangkat hampir penuh. Untuk pembaruan kode atau gambar, ganti nilai `VERSION` di `sw.js` dan perbarui daftar berkas apabila ada penambahan.

## Panduan pengembang

| Berkas | Fungsi |
| --- | --- |
| index.html, main.css, start.js | Tampilan, ukuran responsif, dan penanganan masukan |
| main.js, magic.js | Navigasi, data pemain, efek Phaser, hadiah dan dekorasi |
| missions.js | Cerita dan empat misi pertama, busana, dan mikrofon |
| studio.js | Latihan menulis, komik, dan sertifikat |
| guru.js, extra.js | Rubrik, ekspor, pengaturan, kamus dan permainan tambahan |
| sound.js, audio | Musik, efek Web Audio, rekaman sintetis, teks dialog dan indeks waktu |
| art | Sepuluh PNG asli dengan tombol dan lapisan dinamis di atasnya |
| sw.js, app.webmanifest, vercel.json | Cache offline dan konfigurasi hosting |

Dialog tersusun dalam satu berkas audio. Setiap entri di `audio/dialog.js` memuat waktu awal, durasi dalam detik, teks, dan kode peran. Jika mengganti suara, cocokkan penanda waktunya. Antarmuka memakai bidang kerja 1672 × 941 dengan penyesuaian proporsional. Tempatkan objek baru sesuai koordinat ini. Permainan mempertahankan ilustrasi asli sebagai latar. Animasi berbentuk efek, gerak ornamen, respons tombol, dan pergantian keadaan. Tokoh pada latar tidak memiliki animasi rangka atau sinkronisasi bibir penuh.

Sumber materi ialah modul Lemari Ajaibku untuk kelas III MI yang menyertai proyek. Proyek menyertakan Phaser 3.90.0 beserta lisensi MIT, Nunito, dan Noto Naskh Arabic beserta lisensi font di folder fonts.
