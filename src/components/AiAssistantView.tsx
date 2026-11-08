import React, { useState, useEffect } from 'react';
import {
  Bot,
  Send,
  AlertCircle,
  ShieldCheck,
  Sparkles,
  Server,
} from 'lucide-react';
import {
  UserProfile,
  Activity,
  SleepRecord,
  RecoveryRecord,
} from '../types/index.ts';

interface AiAssistantViewProps {
  currentUser: UserProfile;
  activities: Activity[];
  sleepRecords: SleepRecord[];
  recoveryRecords: RecoveryRecord[];
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export const AiAssistantView: React.FC<AiAssistantViewProps> = ({
  currentUser,
  activities,
  sleepRecords,
  recoveryRecords,
}) => {
  const [geminiConfigured, setGeminiConfigured] = useState<boolean | null>(null);
  const [shareHealthData, setShareHealthData] = useState<boolean>(true);
  const [promptInput, setPromptInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome_msg',
      role: 'assistant',
      content: `Halo ${currentUser.fullName}! Saya adalah VitalTrack AI Fitness Assistant (ditenagai oleh Google Gemini API di sisi server). Anda dapat bertanya tentang jadwal latihan, perhitungan kalori MET, tren aktivitas, maupun tips pemulihan dan tidur.`,
      timestamp: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
    },
  ]);

  useEffect(() => {
    fetch('/api/config-status')
      .then((r) => r.json())
      .then((d) => setGeminiConfigured(Boolean(d.geminiConfigured)))
      .catch(() => setGeminiConfigured(false));
  }, []);

  const totalDistanceKm =
    Math.round(activities.reduce((s, a) => s + a.distanceKm, 0) * 10) / 10;
  const totalCaloriesBurned = Math.round(
    activities.reduce((s, a) => s + a.caloriesBurned, 0)
  );
  const avgSleepHours =
    sleepRecords.length > 0
      ? (
          sleepRecords.reduce((s, r) => s + r.durationMinutes, 0) /
          sleepRecords.length /
          60
        ).toFixed(1)
      : 'Belum ada data';
  const latestRec = recoveryRecords[0];

  const sendQuestion = async (questionText: string) => {
    const clean = questionText.trim();
    if (!clean || isLoading) return;

    setErrorMsg(null);
    const userMsg: ChatMessage = {
      id: `u_${Date.now()}`,
      role: 'user',
      content: clean,
      timestamp: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
    };
    setMessages((prev) => [...prev, userMsg]);
    setPromptInput('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/ai/fitness-assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: clean,
          shareHealthData,
          userContext: shareHealthData
            ? {
                fullName: currentUser.fullName,
                weightKg: currentUser.currentWeightKg,
                heightCm: currentUser.heightCm,
                targetWeightKg: currentUser.targetWeightKg,
                totalWorkouts: activities.length,
                totalDistanceKm,
                totalCaloriesBurned,
                avgSleepHours,
                latestRecoveryScore: latestRec?.recoveryScore,
                latestRecoveryStatus: latestRec?.statusLabel,
              }
            : null,
        }),
      });
      const data = await response.json();

      if (!response.ok || !data.ok) {
        setGeminiConfigured(Boolean(data.geminiConfigured));
        setErrorMsg(
          data.error ||
            'Gagal memproses pertanyaan ke Gemini API. Pastikan GEMINI_API_KEY aktif.'
        );
        return;
      }

      setGeminiConfigured(true);
      setMessages((prev) => [
        ...prev,
        {
          id: `a_${Date.now()}`,
          role: 'assistant',
          content: data.reply,
          timestamp: new Date().toLocaleTimeString('id-ID', {
            hour: '2-digit',
            minute: '2-digit',
          }),
        },
      ]);
    } catch {
      setErrorMsg('Gagal menghubungi endpoint backend /api/ai/fitness-assistant.');
    } finally {
      setIsLoading(false);
    }
  };

  const quickQuestions = [
    'Jelaskan cara kerja rumus kalori MET pada olahraga lari saya.',
    'Berikan saran target olahraga mingguan berdasarkan data aktivitas saya.',
    'Bagaimana cara meningkatkan kualitas tidur dan pemulihan setelah latihan beban?',
    'Analisis progres aktivitas dan berat badan saya sejauh ini.',
  ];

  return (
    <div className="space-y-5 max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <Bot className="w-6 h-6 text-[#22C55E]" />
            <span>AI Fitness Assistant (Google Gemini API)</span>
          </h1>
          <p className="text-xs text-[#94A3B8] mt-1">
            Konsultasikan target kebugaran, penjelasan grafik aktivitas, dan estimasi kalori melalui koneksi aman ke Gemini API.
          </p>
        </div>

        <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#18212B] border border-[#232E3C] text-xs">
          <Server className="w-4 h-4 text-[#22C55E]" />
          <span>
            Status Gemini API:{' '}
            <strong className={geminiConfigured ? 'text-[#22C55E]' : 'text-amber-400'}>
              {geminiConfigured === null
                ? 'Memeriksa...'
                : geminiConfigured
                ? 'Aktif (Server-Side)'
                : 'GEMINI_API_KEY Belum Diatur'}
            </strong>
          </span>
        </div>
      </div>

      {/* Medical & Privacy Disclaimer Banner */}
      <div className="bg-[#18212B] p-4 rounded-2xl border border-[#232E3C] flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
        <div className="flex items-start gap-2.5 text-[#94A3B8]">
          <AlertCircle className="w-4 h-4 text-[#38BDF8] shrink-0 mt-0.5" />
          <span>
            <strong className="text-white">Disclaimer Non-Medis:</strong> AI Fitness Assistant bukan pengganti dokter dan tidak memberikan diagnosis medis. API Key disimpan aman di backend (<code className="text-[#22C55E]">.env</code>).
          </span>
        </div>

        <label className="flex items-center gap-2 cursor-pointer text-white font-semibold shrink-0 bg-[#121922] px-3 py-2 rounded-xl border border-[#232E3C]">
          <input
            type="checkbox"
            checked={shareHealthData}
            onChange={(e) => setShareHealthData(e.target.checked)}
            className="rounded accent-[#22C55E]"
          />
          <span>Sertakan Ringkasan Metrik Saya</span>
        </label>
      </div>

      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-red-500/15 border border-red-500/40 text-xs text-red-300 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Quick Prompt Suggestions */}
      <div className="flex flex-wrap gap-2">
        {quickQuestions.map((q, i) => (
          <button
            key={i}
            type="button"
            onClick={() => sendQuestion(q)}
            disabled={isLoading}
            className="px-3 py-1.5 rounded-xl bg-[#18212B] hover:bg-[#121922] border border-[#232E3C] hover:border-[#22C55E] text-xs text-[#94A3B8] hover:text-white transition-all flex items-center gap-1.5"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#22C55E]" />
            <span>{q}</span>
          </button>
        ))}
      </div>

      {/* Chat Conversation Window */}
      <div className="bg-[#18212B] border border-[#232E3C] rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="h-80 overflow-y-auto space-y-3 pr-1">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-2xl rounded-2xl px-4 py-3 text-xs leading-relaxed whitespace-pre-wrap ${
                  m.role === 'user'
                    ? 'bg-[#22C55E] text-[#0B0F14] font-semibold'
                    : 'bg-[#121922] text-[#F8FAFC] border border-[#232E3C]'
                }`}
              >
                <div>{m.content}</div>
                <div
                  className={`text-[10px] mt-1.5 ${
                    m.role === 'user' ? 'text-[#0B0F14]/70' : 'text-[#94A3B8]'
                  }`}
                >
                  {m.timestamp}
                </div>
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="text-xs text-[#38BDF8] animate-pulse px-2">
              VitalTrack AI sedang menganalisis dan menyusun jawaban...
            </div>
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendQuestion(promptInput);
          }}
          className="flex items-center gap-2 pt-3 border-t border-[#232E3C]"
        >
          <input
            type="text"
            value={promptInput}
            onChange={(e) => setPromptInput(e.target.value)}
            placeholder="Tanyakan seputar latihan, kalori MET, tidur, atau target kebugaran Anda..."
            className="flex-1 bg-[#121922] border border-[#232E3C] text-white text-xs rounded-xl px-4 py-3 focus:border-[#22C55E] focus:outline-none"
          />
          <button
            type="submit"
            disabled={isLoading || !promptInput.trim()}
            className="px-5 py-3 rounded-xl bg-[#22C55E] text-[#0B0F14] font-extrabold text-xs hover:bg-[#16A34A] disabled:opacity-50 flex items-center gap-1.5"
          >
            <Send className="w-4 h-4" />
            <span>Kirim</span>
          </button>
        </form>
      </div>

      <div className="text-[11px] text-[#94A3B8] flex items-center gap-1.5">
        <ShieldCheck className="w-3.5 h-3.5 text-[#22C55E]" />
        <span>
          Keamanan API: Seluruh permintaan dikirim melalui proxy backend Express/Django tanpa mengekspos GEMINI_API_KEY di browser.
        </span>
      </div>
    </div>
  );
};
