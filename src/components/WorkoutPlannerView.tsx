import React, { useState } from 'react';
import {
  CalendarCheck,
  Plus,
  Trash2,
  Edit3,
  CheckCircle2,
  Dumbbell,
  Clock,
  Flame,
} from 'lucide-react';
import {
  WorkoutPlan,
  WorkoutExercise,
  WorkoutCategory,
} from '../types/index.ts';

interface WorkoutPlannerViewProps {
  userId: string;
  workoutPlans: WorkoutPlan[];
  onSavePlan: (plan: Omit<WorkoutPlan, 'id' | 'createdAt'> & { id?: string }) => void;
  onDeletePlan: (id: string) => void;
  onCompletePlan: (id: string) => void;
}

const DAYS_ID = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

export const WorkoutPlannerView: React.FC<WorkoutPlannerViewProps> = ({
  userId,
  workoutPlans,
  onSavePlan,
  onDeletePlan,
  onCompletePlan,
}) => {
  const todayStr = new Date().toISOString().split('T')[0];

  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<WorkoutCategory>('Strength');
  const [scheduledDate, setScheduledDate] = useState(todayStr);
  const [estimatedDurationMinutes, setEstimatedDurationMinutes] = useState(45);
  const [estimatedCalories, setEstimatedCalories] = useState(320);
  const [notes, setNotes] = useState('');
  const [exercises, setExercises] = useState<WorkoutExercise[]>([
    {
      id: 'ex_1',
      name: 'Push Up / Bench Press',
      sets: 3,
      reps: 12,
      durationMinutes: 10,
      restSeconds: 60,
    },
  ]);

  // New exercise inputs
  const [exName, setExName] = useState('');
  const [exSets, setExSets] = useState(3);
  const [exReps, setExReps] = useState(10);
  const [exDuration, setExDuration] = useState(10);
  const [exRest, setExRest] = useState(60);

  const handleAddExercise = () => {
    if (!exName.trim()) return;
    setExercises((prev) => [
      ...prev,
      {
        id: `ex_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
        name: exName.trim(),
        sets: Number(exSets) || 1,
        reps: Number(exReps) || 1,
        durationMinutes: Number(exDuration) || 5,
        restSeconds: Number(exRest) || 60,
      },
    ]);
    setExName('');
  };

  const handleRemoveExercise = (id: string) => {
    setExercises((prev) => prev.filter((x) => x.id !== id));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const d = new Date(`${scheduledDate}T00:00:00`);
    const dayOfWeek = !isNaN(d.getTime()) ? DAYS_ID[d.getDay()] : 'Senin';

    onSavePlan({
      id: editingId || undefined,
      userId,
      title: title.trim(),
      category,
      scheduledDate,
      dayOfWeek,
      estimatedDurationMinutes: Number(estimatedDurationMinutes) || 30,
      estimatedCalories: Number(estimatedCalories) || 250,
      exercises,
      notes: notes.trim(),
      completed: false,
    });

    setEditingId(null);
    setTitle('');
    setNotes('');
  };

  const handleEdit = (p: WorkoutPlan) => {
    setEditingId(p.id);
    setTitle(p.title);
    setCategory(p.category);
    setScheduledDate(p.scheduledDate);
    setEstimatedDurationMinutes(p.estimatedDurationMinutes);
    setEstimatedCalories(p.estimatedCalories);
    setExercises(p.exercises || []);
    setNotes(p.notes || '');
  };

  const completedCount = workoutPlans.filter((p) => p.completed).length;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <CalendarCheck className="w-6 h-6 text-[#22C55E]" />
            <span>Workout Planner (Perencana Latihan)</span>
          </h1>
          <p className="text-xs text-[#94A3B8] mt-1">
            Susun jadwal latihan mingguan beserta daftar gerakan, set, repetisi, waktu istirahat, dan tandai selesai untuk mencatat otomatis ke riwayat aktivitas.
          </p>
        </div>

        <div className="flex items-center gap-3 bg-[#18212B] px-4 py-2.5 rounded-xl border border-[#232E3C] text-xs">
          <span className="text-[#94A3B8]">Total Rencana:</span>
          <strong className="text-white">{workoutPlans.length}</strong>
          <span className="text-[#232E3C]">|</span>
          <span className="text-[#22C55E] font-bold">{completedCount} Selesai</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Form Create / Edit Workout Plan */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 bg-[#18212B] p-5 rounded-2xl border border-[#232E3C] space-y-4"
        >
          <div className="flex items-center justify-between border-b border-[#232E3C] pb-2.5">
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <Plus className="w-4 h-4 text-[#22C55E]" />
              <span>{editingId ? 'Edit Rencana Latihan' : 'Buat Rencana Latihan Baru'}</span>
            </h2>
            {editingId && (
              <button
                type="button"
                onClick={() => setEditingId(null)}
                className="text-xs text-[#94A3B8] hover:text-white"
              >
                Batal
              </button>
            )}
          </div>

          <div>
            <label className="text-xs text-[#94A3B8] block mb-1">Nama Jadwal Latihan</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Upper Body Strength & Core"
              className="w-full bg-[#121922] border border-[#232E3C] text-white text-xs rounded-xl px-3.5 py-2.5"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-[#94A3B8] block mb-1">Kategori</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as WorkoutCategory)}
                className="w-full bg-[#121922] border border-[#232E3C] text-white text-xs rounded-xl px-3 py-2.5"
              >
                <option value="Strength">Strength</option>
                <option value="Cardio">Cardio</option>
                <option value="Running">Running</option>
                <option value="Cycling">Cycling</option>
                <option value="Flexibility">Flexibility</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-[#94A3B8] block mb-1">Tanggal Jadwal</label>
              <input
                type="date"
                required
                value={scheduledDate}
                onChange={(e) => setScheduledDate(e.target.value)}
                className="w-full bg-[#121922] border border-[#232E3C] text-white text-xs rounded-xl px-3 py-2.5"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-[#94A3B8] block mb-1">Target Durasi (menit)</label>
              <input
                type="number"
                min={5}
                value={estimatedDurationMinutes}
                onChange={(e) => setEstimatedDurationMinutes(Number(e.target.value))}
                className="w-full bg-[#121922] border border-[#232E3C] text-white text-xs rounded-xl px-3 py-2"
              />
            </div>
            <div>
              <label className="text-xs text-[#94A3B8] block mb-1">Target Kalori (kcal)</label>
              <input
                type="number"
                min={20}
                value={estimatedCalories}
                onChange={(e) => setEstimatedCalories(Number(e.target.value))}
                className="w-full bg-[#121922] border border-[#232E3C] text-white text-xs rounded-xl px-3 py-2"
              />
            </div>
          </div>

          {/* Exercise Builder */}
          <div className="p-3.5 rounded-xl bg-[#121922] border border-[#232E3C] space-y-3">
            <div className="text-xs font-bold text-white flex items-center justify-between">
              <span>Daftar Gerakan (Exercises)</span>
              <span className="text-[#22C55E]">{exercises.length} gerakan</span>
            </div>

            <div className="grid grid-cols-12 gap-2">
              <input
                type="text"
                value={exName}
                onChange={(e) => setExName(e.target.value)}
                placeholder="Nama gerakan (mis. Squat)"
                className="col-span-12 bg-[#0B0F14] border border-[#232E3C] text-white text-xs rounded-lg px-2.5 py-1.5"
              />
              <div className="col-span-3">
                <label className="text-[10px] text-[#94A3B8]">Set</label>
                <input
                  type="number"
                  min={1}
                  value={exSets}
                  onChange={(e) => setExSets(Number(e.target.value))}
                  className="w-full bg-[#0B0F14] border border-[#232E3C] text-white text-xs rounded-lg px-2 py-1"
                />
              </div>
              <div className="col-span-3">
                <label className="text-[10px] text-[#94A3B8]">Rep</label>
                <input
                  type="number"
                  min={1}
                  value={exReps}
                  onChange={(e) => setExReps(Number(e.target.value))}
                  className="w-full bg-[#0B0F14] border border-[#232E3C] text-white text-xs rounded-lg px-2 py-1"
                />
              </div>
              <div className="col-span-3">
                <label className="text-[10px] text-[#94A3B8]">Istirahat(d)</label>
                <input
                  type="number"
                  min={0}
                  value={exRest}
                  onChange={(e) => setExRest(Number(e.target.value))}
                  className="w-full bg-[#0B0F14] border border-[#232E3C] text-white text-xs rounded-lg px-2 py-1"
                />
              </div>
              <div className="col-span-3 flex items-end">
                <button
                  type="button"
                  onClick={handleAddExercise}
                  className="w-full py-1.5 rounded-lg bg-[#38BDF8]/20 text-[#38BDF8] border border-[#38BDF8]/40 text-xs font-bold"
                >
                  + Gerakan
                </button>
              </div>
            </div>

            <div className="space-y-1.5 max-h-36 overflow-y-auto">
              {exercises.map((ex, idx) => (
                <div
                  key={ex.id}
                  className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-[#0B0F14] border border-[#232E3C] text-xs"
                >
                  <div>
                    <span className="font-semibold text-white">
                      {idx + 1}. {ex.name}
                    </span>
                    <span className="text-[11px] text-[#94A3B8] ml-2">
                      ({ex.sets} set × {ex.reps} rep • rest {ex.restSeconds}d)
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveExercise(ex.id)}
                    className="text-red-400 hover:text-red-300"
                  >
                    &times;
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs text-[#94A3B8] block mb-1">Catatan Tambahan</label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Contoh: Pemanasan 5 menit sebelum mulai"
              className="w-full bg-[#121922] border border-[#232E3C] text-white text-xs rounded-xl px-3 py-2"
            />
          </div>

          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-[#22C55E] text-[#0B0F14] font-bold text-xs hover:bg-[#16A34A] flex items-center justify-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{editingId ? 'Simpan Perubahan Rencana' : 'Simpan ke Jadwal Latihan'}</span>
          </button>
        </form>

        {/* Weekly Schedule & Workout Plan Cards */}
        <div className="lg:col-span-7 space-y-4">
          {workoutPlans.length === 0 ? (
            <div className="bg-[#18212B] p-8 rounded-2xl border border-[#232E3C] text-center space-y-2">
              <Dumbbell className="w-8 h-8 text-[#94A3B8] mx-auto" />
              <div className="text-sm font-bold text-white">Belum Ada Jadwal Workout</div>
              <p className="text-xs text-[#94A3B8]">
                Buat jadwal latihan di sebelah kiri untuk merencanakan gerakan olahraga mingguan Anda.
              </p>
            </div>
          ) : (
            workoutPlans.map((plan) => (
              <div
                key={plan.id}
                className={`p-5 rounded-2xl border transition-all space-y-3 ${
                  plan.completed
                    ? 'bg-[#18212B]/70 border-[#22C55E]/40'
                    : 'bg-[#18212B] border-[#232E3C]'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-[#38BDF8]/15 text-[#38BDF8]">
                        {plan.category}
                      </span>
                      <span className="text-xs text-[#94A3B8]">
                        {plan.dayOfWeek}, {plan.scheduledDate}
                      </span>
                      {plan.completed && (
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-[#22C55E]/20 text-[#22C55E]">
                          Selesai & Tercatat di Aktivitas
                        </span>
                      )}
                    </div>
                    <h3 className="text-base font-bold text-white mt-1">{plan.title}</h3>
                  </div>

                  <div className="flex items-center gap-2">
                    {!plan.completed && (
                      <button
                        type="button"
                        onClick={() => onCompletePlan(plan.id)}
                        className="px-3 py-1.5 rounded-xl bg-[#22C55E] text-[#0B0F14] text-xs font-bold hover:bg-[#16A34A] flex items-center gap-1.5"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Tandai Selesai</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleEdit(plan)}
                      className="p-2 rounded-xl bg-[#121922] text-[#38BDF8] border border-[#232E3C]"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeletePlan(plan.id)}
                      className="p-2 rounded-xl bg-[#121922] text-red-400 border border-[#232E3C]"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-4 text-xs text-[#94A3B8]">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-[#38BDF8]" />
                    {plan.estimatedDurationMinutes} menit
                  </span>
                  <span className="flex items-center gap-1">
                    <Flame className="w-3.5 h-3.5 text-[#22C55E]" />
                    ~{plan.estimatedCalories} kcal
                  </span>
                </div>

                {plan.exercises && plan.exercises.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                    {plan.exercises.map((ex, i) => (
                      <div
                        key={ex.id}
                        className="p-2.5 rounded-xl bg-[#121922] border border-[#232E3C] text-xs flex items-center justify-between"
                      >
                        <span className="font-semibold text-white">
                          {i + 1}. {ex.name}
                        </span>
                        <span className="text-[11px] text-[#94A3B8]">
                          {ex.sets}×{ex.reps} • {ex.restSeconds}d
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {plan.notes && (
                  <p className="text-xs text-[#94A3B8] italic">Catatan: {plan.notes}</p>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
