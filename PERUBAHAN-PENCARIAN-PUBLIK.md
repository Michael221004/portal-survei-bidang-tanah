# Perubahan Pencarian Publik SIMPATI

1. Hasil pencarian publik hanya memuat bidang dengan KW 4, KW 5, atau KW 6.
2. Daftar bidang tidak dimuat hanya karena pengunjung memilih kelurahan. Pengunjung harus mengetik minimal dua karakter nama pemilik.
3. Pilihan kelurahan tetap berfungsi untuk mempersempit pencarian.
4. Tombol Unduh Tabel tetap aktif berdasarkan kelurahan yang dipilih dan mengunduh seluruh data bidang pada kelurahan tersebut (semua KW), tanpa bergantung pada kata kunci pencarian.
5. Bagian UI admin "Hubungkan Google Sheets bidang tanah" dan kontrol sinkronisasi manual di halaman tersebut dihilangkan. Data konfigurasi Google Sheets yang sudah tersimpan di database tidak dihapus. Endpoint/backend sinkronisasi otomatis tidak dihapus.

Catatan: filter KW 4-6 diterapkan pada query pencarian publik, bukan pada ekspor per kelurahan.
