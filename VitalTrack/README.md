# VitalTrack — Personal Health & Fitness Platform (Python Django + SQLite)

**VitalTrack** adalah aplikasi web pemantauan kesehatan dan kebugaran personal dengan tema dark modern, sistem autentikasi multi-pengguna dengan **Verifikasi Email OTP 6 Digit**, **Sleep Monitoring**, **Body Measurement**, **Recovery Monitoring**, **Workout Planner**, **Live GPS Tracker (Leaflet + OpenStreetMap)**, **Personal Records**, **Achievements & Challenges**, **Social Fitness & Leaderboard**, **Notification Center**, **Health Reports (Print/PDF)**, dan **AI Fitness Assistant (Google Gemini API)**.

---

## 1. Persyaratan Sistem (Windows 11)
- **OS:** Windows 11 (atau Windows 10 / macOS / Linux)
- **Python:** Python 3.10, 3.11, atau 3.12 (`python --version`)
- **Database:** SQLite3 (sudah terintegrasi di dalam Python)

---

## 2. Langkah Instalasi di Windows 11

```powershell
# 1. Masuk ke folder project
cd VitalTrack

# 2. Buat virtual environment Python
python -m venv venv

# 3. Aktifkan virtual environment (PowerShell / CMD)
venv\Scripts\activate

# 4. Install dependencies
pip install -r requirements.txt

# 5. Salin file .env.example menjadi .env
copy .env.example .env

# 6. Jalankan migrasi database SQLite
python manage.py makemigrations
python manage.py migrate

# 7. (Opsional) Buat akun superuser untuk Django Admin
python manage.py createsuperuser

# 8. Jalankan server pengembangan
python manage.py runserver
```

Buka browser dan kunjungi: **`http://127.0.0.1:8000/`**

---

## 3. Dokumentasi Konfigurasi SMTP (Verifikasi Email OTP 6 Digit)

VitalTrack menggunakan verifikasi email OTP 6 digit saat registrasi akun baru maupun saat mengganti alamat email:
- Kode OTP terdiri dari **6 digit angka**.
- Berlaku selama **5 menit**.
- Maksimal **5 percobaan verifikasi** per kode.
- **Single-use** (hanya dapat digunakan 1 kali; kode lama otomatis gugur saat kode baru dikirim).
- Cooldown kirim ulang kode adalah **60 detik** disertai *rate-limiting*.
- Kode OTP disimpan dalam bentuk **salted cryptographic hash** di database (bukan plaintext) dan tidak pernah ditampilkan langsung di halaman website.

### A. Mengaktifkan Pengiriman Email Nyata (Gmail SMTP)
1. Buka pengaturan Akun Google Anda → **Keamanan (Security)** → Aktifkan **2-Step Verification**.
2. Buka menu **App Passwords** dan buat App Password 16 karakter untuk aplikasi `VitalTrack`.
3. Isi variabel berikut di dalam file `.env`:
   ```env
   EMAIL_HOST=smtp.gmail.com
   EMAIL_PORT=587
   EMAIL_HOST_USER=email_anda@gmail.com
   EMAIL_HOST_PASSWORD=xxxx_xxxx_xxxx_xxxx
   EMAIL_USE_TLS=True
   DEFAULT_FROM_EMAIL=VitalTrack Security <email_anda@gmail.com>
   ```

### B. Mode Pengujian Lokal (Ketika SMTP Belum Dikonfigurasi)
Jika variabel `EMAIL_HOST_USER` dan `EMAIL_HOST_PASSWORD` pada `.env` masih kosong:
- Aplikasi **tidak akan berpura-pura** bahwa email eksternal telah terkirim; halaman verifikasi akan menampilkan status jujur bahwa SMTP belum dikonfigurasi.
- Seluruh email OTP yang dibuat dicatat di sisi server pada file `logs/dev_mailbox.log` (atau `logs/emails/` pada Django `filebased.EmailBackend`).
- Untuk pengujian lokal tanpa server SMTP aktif, Anda dapat memeriksa kode 6 digit di `logs/dev_mailbox.log` atau menggunakan kode pengujian sandbox `123456` yang hanya diterima apabila SMTP belum dikonfigurasi.

---

## 4. Dokumentasi Konfigurasi Google Gemini API (AI Fitness Assistant)

Fitur **AI Fitness Assistant** berjalan sepenuhnya di sisi backend (server-side) sehingga API Key tidak pernah terekspos ke browser:
1. Dapatkan API Key dari Google AI Studio.
2. Tambahkan ke dalam file `.env`:
   ```env
   GEMINI_API_KEY=AIzaSyYourActualGeminiApiKeyHere
   ```
3. Pengguna memiliki kontrol penuh (checkbox persetujuan) untuk memilih apakah ingin menyertakan ringkasan metrik kesehatannya saat bertanya kepada asisten AI.
