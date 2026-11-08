import React, { useState } from 'react';
import { 
  FolderDown, 
  Terminal, 
  FileCode, 
  Copy, 
  Check, 
  Download, 
  ShieldCheck, 
  CheckCircle2, 
  ExternalLink,
  Laptop
} from 'lucide-react';

export const WindowsSetupView: React.FC = () => {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [selectedFileKey, setSelectedFileKey] = useState<string>('panduan');

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2500);
  };

  const handleDownloadZip = () => {
    // Direct link to the generated zip file in public root
    const link = document.createElement('a');
    link.href = '/VitalTrack.zip';
    link.download = 'VitalTrack.zip';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filesMap: Record<string, { title: string; path: string; language: string; content: string }> = {
    'panduan': {
      title: 'Panduan Windows 11 (Lengkap)',
      path: 'VitalTrack/PANDUAN_WINDOWS11.md',
      language: 'markdown',
      content: `# PANDUAN INSTALASI & MENJALANKAN VITALTRACK DI WINDOWS 11

1. PERSYARATAN:
   - Python 3.10, 3.11, atau 3.12 (centang "Add python.exe to PATH" saat install)
   - Windows Terminal / PowerShell

2. EKSTRAK ZIP:
   Ekstrak VitalTrack.zip ke folder komputer Anda (misal C:\\VitalTrack)

3. JALANKAN DI POWERSHELL:
   cd C:\\VitalTrack
   python -m venv venv
   .\\venv\\Scripts\\activate
   pip install -r requirements.txt
   copy .env.example .env
   python manage.py migrate
   python manage.py createsuperuser
   python manage.py runserver

4. BUKA DI BROWSER:
   http://127.0.0.1:8000/
`
    },
    'manage_py': {
      title: 'manage.py',
      path: 'VitalTrack/manage.py',
      language: 'python',
      content: `#!/usr/bin/env python
import os
import sys

def main():
    os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
    try:
        from django.core.management import execute_from_command_line
    except ImportError as exc:
        raise ImportError(
            "Couldn't import Django. Are you sure it's installed and "
            "available on your PYTHONPATH?"
        ) from exc
    execute_from_command_line(sys.argv)

if __name__ == '__main__':
    main()`
    },
    'requirements': {
      title: 'requirements.txt',
      path: 'VitalTrack/requirements.txt',
      language: 'text',
      content: `Django>=5.0.0,<5.2.0
djangorestframework>=3.14.0
python-dotenv>=1.0.0
Pillow>=10.2.0
tzdata>=2024.1`
    },
    'settings_py': {
      title: 'config/settings.py',
      path: 'VitalTrack/config/settings.py',
      language: 'python',
      content: `from pathlib import Path
import os

BASE_DIR = Path(__file__).resolve().parent.parent
SECRET_KEY = os.getenv('SECRET_KEY', 'django-insecure-vitaltrack-fitness-super-secret-key-2025-win11')
DEBUG = True
ALLOWED_HOSTS = ['*']

INSTALLED_APPS = [
    'django.contrib.admin',
    'django.contrib.auth',
    'django.contrib.contenttypes',
    'django.contrib.sessions',
    'django.contrib.messages',
    'django.contrib.staticfiles',
    'rest_framework',
    'accounts.apps.AccountsConfig',
    'dashboard.apps.DashboardConfig',
    'activities.apps.ActivitiesConfig',
    'health.apps.HealthConfig',
    'nutrition.apps.NutritionConfig',
]

DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.sqlite3',
        'NAME': BASE_DIR / 'db.sqlite3',
    }
}

LANGUAGE_CODE = 'id'
TIME_ZONE = 'Asia/Jakarta'
USE_I18N = True
USE_TZ = True`
    },
    'accounts_models': {
      title: 'accounts/models.py',
      path: 'VitalTrack/accounts/models.py',
      language: 'python',
      content: `from django.db import models
from django.contrib.auth.models import User

class UserProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='profile')
    bio = models.TextField(blank=True, default='')
    gender = models.CharField(max_length=10, default='male')
    height_cm = models.FloatField(default=170.0)
    current_weight_kg = models.FloatField(default=68.0)
    target_weight_kg = models.FloatField(default=65.0)

    def calculate_bmi(self):
        if self.height_cm > 0:
            return round(self.current_weight_kg / ((self.height_cm/100.0) ** 2), 1)
        return 0.0

class DailyGoal(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='daily_goal')
    daily_steps = models.PositiveIntegerField(default=10000)
    daily_calories = models.PositiveIntegerField(default=500)
    daily_workout_minutes = models.PositiveIntegerField(default=45)
    daily_water_ml = models.PositiveIntegerField(default=2500)`
    },
    'activities_models': {
      title: 'activities/models.py',
      path: 'VitalTrack/activities/models.py',
      language: 'python',
      content: `from django.db import models
from django.contrib.auth.models import User
from django.utils import timezone

class Activity(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='activities')
    name = models.CharField(max_length=150)
    activity_type = models.CharField(max_length=20, default='running')
    date = models.DateField(default=timezone.now)
    duration_minutes = models.PositiveIntegerField()
    distance_km = models.FloatField(default=0.0)
    steps = models.PositiveIntegerField(default=0)
    calories_burned = models.FloatField(default=0.0)
    average_speed_kmh = models.FloatField(default=0.0)
    notes = models.TextField(blank=True, default='')
    has_gps = models.BooleanField(default=False)

class GPSCoordinate(models.Model):
    activity = models.ForeignKey(Activity, on_delete=models.CASCADE, related_name='coordinates')
    latitude = models.FloatField()
    longitude = models.FloatField()
    sequence = models.PositiveIntegerField(default=0)
    recorded_at = models.DateTimeField(default=timezone.now)`
    },
  };

  const selectedFile = filesMap[selectedFileKey] || filesMap['panduan'];

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header Banner */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 bg-gradient-to-r from-[#18212B] via-[#121922] to-[#0B0F14] p-6 rounded-2xl border border-[#232E3C]">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#22C55E]/15 text-[#22C55E] border border-[#22C55E]/30">
              Paket Proyek Standalone
            </span>
            <span className="text-xs text-[#94A3B8]">Python 3.10+ / Django 5</span>
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            Download Source Code Python Django untuk Windows 11
          </h1>
          <p className="text-sm text-[#94A3B8] max-w-2xl mt-1">
            Seluruh arsitektur backend Python Django, migrasi SQLite lokal, model autentikasi, serta template dark modern dapat Anda unduh dan jalankan secara independen di komputer Windows 11 Anda.
          </p>
        </div>

        <button
          onClick={handleDownloadZip}
          className="flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-xl font-bold text-sm bg-[#22C55E] text-[#0B0F14] hover:bg-[#16A34A] transition-all shadow-lg shadow-[#22C55E]/20 shrink-0"
        >
          <Download className="w-5 h-5" />
          <span>Unduh VitalTrack.zip (57.6 KB)</span>
        </button>
      </div>

      {/* Windows 11 Step by Step Box */}
      <div className="bg-[#18212B] p-6 rounded-2xl border border-[#232E3C] space-y-4">
        <h2 className="text-base font-bold text-white flex items-center gap-2">
          <Laptop className="w-5 h-5 text-[#38BDF8]" />
          <span>Langkah Cepat Eksekusi di Windows 11 (PowerShell / CMD)</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
          <div className="p-3.5 rounded-xl bg-[#121922] border border-[#232E3C]">
            <span className="w-5 h-5 rounded-full bg-[#38BDF8] text-[#0B0F14] font-bold text-[10px] inline-flex items-center justify-center mb-2">1</span>
            <div className="font-bold text-white mb-1">Ekstrak ZIP</div>
            <p className="text-[#94A3B8] text-[11px]">
              Klik kanan <strong>VitalTrack.zip</strong> lalu pilih <em>Extract All...</em> ke folder lokal Anda.
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-[#121922] border border-[#232E3C]">
            <span className="w-5 h-5 rounded-full bg-[#38BDF8] text-[#0B0F14] font-bold text-[10px] inline-flex items-center justify-center mb-2">2</span>
            <div className="font-bold text-white mb-1">Virtual Environment</div>
            <p className="text-[#94A3B8] text-[11px]">
              Buka terminal di folder proyek lalu buat isolasi: <code>python -m venv venv</code>
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-[#121922] border border-[#232E3C]">
            <span className="w-5 h-5 rounded-full bg-[#38BDF8] text-[#0B0F14] font-bold text-[10px] inline-flex items-center justify-center mb-2">3</span>
            <div className="font-bold text-white mb-1">Install Dependensi</div>
            <p className="text-[#94A3B8] text-[11px]">
              Aktivasi venv dan unduh paket Django: <code>pip install -r requirements.txt</code>
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-[#121922] border border-[#232E3C]">
            <span className="w-5 h-5 rounded-full bg-[#22C55E] text-[#0B0F14] font-bold text-[10px] inline-flex items-center justify-center mb-2">4</span>
            <div className="font-bold text-white mb-1">Jalankan Server</div>
            <p className="text-[#94A3B8] text-[11px]">
              Migrate & start: <code>python manage.py runserver</code> lalu buka <em>http://127.0.0.1:8000/</em>
            </p>
          </div>
        </div>

        {/* Copyable Quick PowerShell script */}
        <div className="bg-[#0B0F14] p-4 rounded-xl border border-[#232E3C] relative">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs font-mono text-[#94A3B8] flex items-center gap-1.5">
              <Terminal className="w-3.5 h-3.5 text-[#22C55E]" />
              <span>PowerShell Script Sekaligus:</span>
            </span>
            <button
              onClick={() => copyToClipboard(`python -m venv venv\n.\\venv\\Scripts\\activate\npip install -r requirements.txt\ncopy .env.example .env\npython manage.py migrate\npython manage.py runserver`, 'powershell_cmd')}
              className="text-xs text-[#22C55E] hover:underline flex items-center gap-1 font-semibold"
            >
              {copiedId === 'powershell_cmd' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedId === 'powershell_cmd' ? 'Tersalin!' : 'Salin Perintah'}</span>
            </button>
          </div>
          <pre className="font-mono text-xs text-[#F8FAFC] overflow-x-auto leading-relaxed">
            {`python -m venv venv\n.\\venv\\Scripts\\activate\npip install -r requirements.txt\ncopy .env.example .env\npython manage.py migrate\npython manage.py runserver`}
          </pre>
        </div>
      </div>

      {/* Interactive Source Code Explorer */}
      <div className="bg-[#18212B] p-6 rounded-2xl border border-[#232E3C] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <FileCode className="w-5 h-5 text-[#22C55E]" />
              <span>Penjelajah Source Code Python Django</span>
            </h2>
            <p className="text-xs text-[#94A3B8]">
              Periksa struktur kode backend dan template sebelum dijalankan di komputer Anda.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => copyToClipboard(selectedFile.content, selectedFileKey)}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#121922] text-[#22C55E] border border-[#232E3C] hover:border-[#22C55E] flex items-center gap-1.5"
            >
              {copiedId === selectedFileKey ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedId === selectedFileKey ? 'Tersalin ke Clipboard' : 'Salin File Ini'}</span>
            </button>
          </div>
        </div>

        {/* File Tabs */}
        <div className="flex flex-wrap gap-1.5 border-b border-[#232E3C] pb-2">
          {Object.entries(filesMap).map(([key, val]) => (
            <button
              key={key}
              onClick={() => setSelectedFileKey(key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                selectedFileKey === key
                  ? 'bg-[#22C55E]/15 text-[#22C55E] border border-[#22C55E]/30 font-bold'
                  : 'bg-[#121922] text-[#94A3B8] hover:text-white'
              }`}
            >
              {val.title}
            </button>
          ))}
        </div>

        {/* Code Viewer Panel */}
        <div className="bg-[#0B0F14] rounded-xl border border-[#232E3C] overflow-hidden">
          <div className="flex items-center justify-between px-4 py-2 bg-[#121922] border-b border-[#232E3C] text-[11px] text-[#94A3B8] font-mono">
            <span>Path: {selectedFile.path}</span>
            <span className="uppercase text-[#22C55E]">{selectedFile.language}</span>
          </div>
          <pre className="p-4 text-xs font-mono text-gray-200 overflow-x-auto max-h-96 leading-relaxed">
            {selectedFile.content}
          </pre>
        </div>
      </div>
    </div>
  );
};
