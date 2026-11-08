# PANDUAN INSTALASI & PENGGUNAAN VITALTRACK DI WINDOWS 11

Panduan langkah demi langkah untuk menjalankan aplikasi **VitalTrack** di komputer Windows 11 Anda.

## 1. Ekstrak File Project
1. Unduh file **`VitalTrack.zip`**.
2. Klik kanan pada `VitalTrack.zip` lalu pilih **Extract All...** ke folder pilihan Anda, misalnya `C:\Projects\VitalTrack`.

## 2. Persiapan Environment Python
Buka **PowerShell** atau **Command Prompt (CMD)** di dalam folder `VitalTrack`:

```powershell
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
```

## 3. Konfigurasi File `.env` (SMTP & Gemini API)
Salin file `.env.example` menjadi `.env`:
```powershell
copy .env.example .env
```
Buka file `.env` menggunakan Notepad atau VS Code:
- **Untuk Pengiriman Email OTP Nyata (Gmail SMTP):**
  Isi `EMAIL_HOST_USER` dengan alamat Gmail Anda dan `EMAIL_HOST_PASSWORD` dengan 16 digit **Google App Password**.
- **Untuk AI Fitness Assistant:**
  Isi `GEMINI_API_KEY` dengan kunci Google Gemini API Anda.

## 4. Inisialisasi Database SQLite & Jalankan Server
```powershell
python manage.py makemigrations
python manage.py migrate
python manage.py runserver
```

Buka browser (Chrome / Edge) dan akses: **`http://127.0.0.1:8000`**
