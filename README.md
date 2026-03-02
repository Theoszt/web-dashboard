# Dashboard Monitoring Data Industri - Disperinaker Surabaya

Proyek ini adalah *Web Dashboard* yang dikembangkan untuk kebutuhan Dinas Perindustrian dan Tenaga Kerja (Disperinaker) Surabaya. Dashboard ini dirancang untuk mempermudah visualisasi dan pengelolaan data industri dengan mengintegrasikan database PostgreSQL, API backend menggunakan FastAPI, dan antarmuka pengguna berbasis React.

## 🎥 Video Demo
Lihat demonstrasi penggunaan dashboard di sini: [Klik untuk Menonton Demo](https://youtu.be/3H5Eorv7BG0)

## 🚀 Fitur Utama
* **Visualisasi Data Industri:** Menampilkan data investasi, skala perusahaan, KBLI, dan data Tenaga Kerja (TKI) secara interaktif.
* **Autentikasi Aman:** Sistem login yang terintegrasi untuk akses admin.
* **Antarmuka Responsif:** Dibangun dengan Tailwind CSS untuk tampilan yang bersih dan kompatibel di berbagai perangkat.
* **API Terintegrasi:** Backend yang terstruktur dengan FastAPI untuk menangani permintaan data dari database PostgreSQL.

## 🛠️ Teknologi yang Digunakan

### Frontend
* **React.js**: Framework utama untuk membangun antarmuka.
* **Tailwind CSS**: Framework CSS untuk styling yang modern dan cepat.
* **Vite**: Build tool untuk kecepatan pengembangan.
* **React Router**: Navigasi halaman dashboard yang dinamis.

### Backend
* **Python (FastAPI)**: Framework backend untuk membangun API yang cepat dan efisien.
* **PostgreSQL**: Database utama untuk menyimpan data industri.

## 📂 Struktur Proyek

```text
web-dashboard/
├── backend/            # API dan logika backend
│   ├── app/
│   │   ├── api/        # Endpoint API (auth, industry, etc.)
│   │   ├── core/       # Konfigurasi database & config
│   │   └── crud/       # Operasi database
│   └── ...
├── frontend/           # Antarmuka dashboard
│   ├── src/
│   │   ├── components/ # Komponen UI (Sidebar, Hamburger, dll)
│   │   ├── pages/      # Halaman utama dashboard (Investasi, KBLI, TKI, dll)
│   │   └── app/        # Routing dan konfigurasi
│   └── ...
└── ...
