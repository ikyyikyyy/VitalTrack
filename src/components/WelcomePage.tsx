import React from 'react';
import {
  Activity as ActivityIcon,
  Flame,
  Navigation,
  HeartPulse,
  Calculator,
  Droplet,
  ShieldCheck,
  ArrowRight,
  LogIn,
  CheckCircle2,
  Timer,
  Footprints,
} from 'lucide-react';

interface WelcomePageProps {
  onStartRegister: () => void;
  onStartLogin: () => void;
}

export const WelcomePage: React.FC<WelcomePageProps> = ({
  onStartRegister,
  onStartLogin,
}) => {
  return (
    <div className="min-h-screen bg-[#0B0F14] text-[#F8FAFC] flex flex-col justify-between selection:bg-[#22C55E]/30 selection:text-[#22C55E]">
      {/* Top Navbar */}
      <header className="border-b border-[#232E3C] bg-[#121922]/85 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#18212B] border border-[#232E3C] flex items-center justify-center text-[#22C55E] shadow-sm">
              <ActivityIcon className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xl font-extrabold tracking-tight text-white">
                Vital<span className="text-[#22C55E]">Track</span>
              </span>
              <span className="hidden sm:inline-block ml-2 text-[10px] font-semibold uppercase tracking-widest px-2 py-0.5 rounded bg-[#18212B] text-[#94A3B8] border border-[#232E3C]">
                Health & Fitness OS
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onStartLogin}
              className="px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-[#F8FAFC] bg-[#18212B] border border-[#232E3C] hover:border-[#38BDF8] hover:text-[#38BDF8] transition-all flex items-center gap-2"
            >
              <LogIn className="w-4 h-4" />
              <span>Login</span>
            </button>
            <button
              type="button"
              onClick={onStartRegister}
              className="px-4 py-2 rounded-xl text-xs sm:text-sm font-bold text-[#0B0F14] bg-[#22C55E] hover:bg-[#16A34A] transition-all flex items-center gap-1.5 shadow-lg shadow-[#22C55E]/20"
            >
              <span>Mulai Sekarang</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Hero & Visual Section */}
      <main className="flex-1 flex items-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Left Column: Copy & CTA */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#18212B] border border-[#232E3C] text-xs text-[#22C55E] font-semibold">
              <ShieldCheck className="w-4 h-4" />
              <span>Multi-User Fitness & Health Monitoring Platform</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight leading-tight">
              Pantau Aktivitas Fisik,{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#22C55E] to-[#38BDF8]">
                Kalori MET & BMI
              </span>{' '}
              Secara Presisi.
            </h1>

            <p className="text-sm sm:text-base text-[#94A3B8] max-w-2xl leading-relaxed">
              VitalTrack membantu Anda mencatat sesi olahraga, melacak rute lari dengan Live GPS, menghitung estimasi kalori metode ilmiah MET, memantau perkembangan berat badan & BMI standar WHO, serta mengelola asupan nutrisi dan hidrasi harian dalam satu dashboard pribadi yang terisolasi.
            </p>

            {/* Primary CTA Buttons */}
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={onStartRegister}
                className="px-6 py-3.5 rounded-2xl text-sm font-extrabold bg-[#22C55E] text-[#0B0F14] hover:bg-[#16A34A] transition-all flex items-center gap-2 shadow-xl shadow-[#22C55E]/20"
              >
                <span>Mulai Sekarang</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onStartLogin}
                className="px-6 py-3.5 rounded-2xl text-sm font-bold bg-[#18212B] text-white border border-[#232E3C] hover:border-[#38BDF8] hover:text-[#38BDF8] transition-all flex items-center gap-2"
              >
                <LogIn className="w-4 h-4" />
                <span>Login ke Akun</span>
              </button>
            </div>

            {/* Feature Highlights */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-4 border-t border-[#232E3C]">
              <div className="flex items-center gap-2 text-xs text-[#94A3B8]">
                <CheckCircle2 className="w-4 h-4 text-[#22C55E] shrink-0" />
                <span>Data Akun Terisolasi</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-[#94A3B8]">
                <CheckCircle2 className="w-4 h-4 text-[#22C55E] shrink-0" />
                <span>Kalkulator MET Ilmiah</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-[#94A3B8]">
                <CheckCircle2 className="w-4 h-4 text-[#22C55E] shrink-0" />
                <span>Live GPS Geolocation</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-[#94A3B8]">
                <CheckCircle2 className="w-4 h-4 text-[#38BDF8] shrink-0" />
                <span>Evaluasi BMI Standar WHO</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-[#94A3B8]">
                <CheckCircle2 className="w-4 h-4 text-[#38BDF8] shrink-0" />
                <span>Jurnal Nutrisi & Air (ml)</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-[#94A3B8]">
                <CheckCircle2 className="w-4 h-4 text-[#38BDF8] shrink-0" />
                <span>Target Harian Dinamis</span>
              </div>
            </div>
          </div>

          {/* Right Column: Interactive Fitness Visual Illustration */}
          <div className="lg:col-span-5">
            <div className="bg-[#121922] border border-[#232E3C] rounded-3xl p-5 shadow-2xl space-y-4 relative overflow-hidden">
              {/* Top Header inside Visual Card */}
              <div className="flex items-center justify-between border-b border-[#232E3C] pb-3">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-[#22C55E] animate-pulse" />
                  <span className="text-xs font-bold text-white uppercase tracking-wider">
                    VitalTrack Telemetry Preview
                  </span>
                </div>
                <span className="text-[11px] font-mono text-[#38BDF8] bg-[#18212B] px-2 py-0.5 rounded border border-[#232E3C]">
                  REAL-TIME ENGINE
                </span>
              </div>

              {/* Simulated GPS Route Vector Visual */}
              <div className="bg-[#0B0F14] rounded-2xl p-4 border border-[#232E3C]">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-white flex items-center gap-1.5">
                    <Navigation className="w-3.5 h-3.5 text-[#38BDF8]" />
                    <span>Pelacakan Rute Olahraga & Pace</span>
                  </span>
                  <span className="text-[10px] font-bold text-[#22C55E]">ACTIVE GPS</span>
                </div>
                <svg
                  viewBox="0 0 360 110"
                  className="w-full h-28 rounded-xl bg-[#121922] border border-[#1E293B]"
                >
                  <defs>
                    <linearGradient id="routeGrad" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#22C55E" />
                      <stop offset="100%" stopColor="#38BDF8" />
                    </linearGradient>
                  </defs>
                  {/* Grid lines */}
                  <line x1="0" y1="28" x2="360" y2="28" stroke="#1E293B" strokeDasharray="4 4" />
                  <line x1="0" y1="56" x2="360" y2="56" stroke="#1E293B" strokeDasharray="4 4" />
                  <line x1="0" y1="84" x2="360" y2="84" stroke="#1E293B" strokeDasharray="4 4" />
                  {/* Glowing Path */}
                  <path
                    d="M 25 85 Q 75 20, 130 65 T 235 35 T 330 50"
                    fill="none"
                    stroke="url(#routeGrad)"
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                  <circle cx="25" cy="85" r="5" fill="#22C55E" />
                  <circle cx="330" cy="50" r="6" fill="#38BDF8" stroke="#0B0F14" strokeWidth="2" />
                </svg>
              </div>

              {/* 2x2 Mini Stat Visuals */}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-[#18212B] p-3.5 rounded-2xl border border-[#232E3C]">
                  <div className="flex items-center justify-between text-xs text-[#94A3B8] mb-1">
                    <span>Kalori MET</span>
                    <Flame className="w-4 h-4 text-[#22C55E]" />
                  </div>
                  <div className="text-xl font-extrabold text-white">540 kcal</div>
                  <div className="w-full bg-[#121922] h-1.5 rounded-full mt-2 overflow-hidden">
                    <div className="bg-[#22C55E] h-full w-4/5 rounded-full" />
                  </div>
                </div>

                <div className="bg-[#18212B] p-3.5 rounded-2xl border border-[#232E3C]">
                  <div className="flex items-center justify-between text-xs text-[#94A3B8] mb-1">
                    <span>Langkah Harian</span>
                    <Footprints className="w-4 h-4 text-[#38BDF8]" />
                  </div>
                  <div className="text-xl font-extrabold text-white">8.420</div>
                  <div className="w-full bg-[#121922] h-1.5 rounded-full mt-2 overflow-hidden">
                    <div className="bg-[#38BDF8] h-full w-5/6 rounded-full" />
                  </div>
                </div>

                <div className="bg-[#18212B] p-3.5 rounded-2xl border border-[#232E3C]">
                  <div className="flex items-center justify-between text-xs text-[#94A3B8] mb-1">
                    <span>Indeks BMI WHO</span>
                    <HeartPulse className="w-4 h-4 text-emerald-400" />
                  </div>
                  <div className="text-xl font-extrabold text-white">
                    22.0 <span className="text-[10px] font-semibold text-[#22C55E]">Normal</span>
                  </div>
                </div>

                <div className="bg-[#18212B] p-3.5 rounded-2xl border border-[#232E3C]">
                  <div className="flex items-center justify-between text-xs text-[#94A3B8] mb-1">
                    <span>Target Hidrasi</span>
                    <Droplet className="w-4 h-4 text-cyan-400" />
                  </div>
                  <div className="text-xl font-extrabold text-white">2.500 ml</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#232E3C] bg-[#121922] py-5 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#94A3B8]">
          <div className="flex items-center gap-2">
            <ActivityIcon className="w-4 h-4 text-[#22C55E]" />
            <span className="font-bold text-white">VitalTrack</span>
            <span>— Health & Fitness Monitoring Web Application</span>
          </div>
          <div>
            Autentikasi Multi-Pengguna Terenkripsi • Data Pribadi Terisolasi
          </div>
        </div>
      </footer>
    </div>
  );
};
