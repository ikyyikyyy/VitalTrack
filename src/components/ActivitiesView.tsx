import React, { useState, useMemo } from 'react';
import { 
  Plus, 
  Search, 
  Filter, 
  Dumbbell, 
  Trash2, 
  Edit3, 
  Eye, 
  Navigation, 
  Calendar, 
  Timer, 
  Zap, 
  MapPin, 
  RotateCcw,
  Sparkles
} from 'lucide-react';
import { Activity, ActivityType, UserProfile } from '../types/index.ts';
import { calculateMETCalories, calculatePace, MET_VALUES } from '../utils/fitnessLogic.ts';

interface ActivitiesViewProps {
  activities: Activity[];
  currentUser: UserProfile;
  onSaveActivity: (act: Omit<Activity, 'id' | 'createdAt'> & { id?: string }) => void;
  onDeleteActivity: (id: string) => void;
  onStartGps: () => void;
  selectedActivityDetail?: Activity | null;
  onCloseDetail: () => void;
  onOpenDetail: (act: Activity) => void;
}

export const ActivitiesView: React.FC<ActivitiesViewProps> = ({
  activities,
  currentUser,
  onSaveActivity,
  onDeleteActivity,
  onStartGps,
  selectedActivityDetail,
  onCloseDetail,
  onOpenDetail,
}) => {
  // Filter states
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  // Form modal state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingActivity, setEditingActivity] = useState<Activity | null>(null);

  // Form input states
  const [formName, setFormName] = useState('');
  const [formType, setFormType] = useState<ActivityType>('running');
  const [formDate, setFormDate] = useState(new Date().toISOString().split('T')[0]);
  const [formDuration, setFormDuration] = useState<number>(30);
  const [formDistance, setFormDistance] = useState<number>(5.0);
  const [formSteps, setFormSteps] = useState<number>(6000);
  const [formCalories, setFormCalories] = useState<number>(350);
  const [formSpeed, setFormSpeed] = useState<number>(10.0);
  const [formNotes, setFormNotes] = useState('');

  // Auto-calculate MET estimate
  const handleAutoEstimateCalories = () => {
    // Choose appropriate MET
    let met = 7.0;
    if (formType === 'running') met = 9.8;
    else if (formType === 'cycling') met = 6.8;
    else if (formType === 'walking') met = 4.3;
    else if (formType === 'swimming') met = 8.0;
    else if (formType === 'hiking') met = 7.3;
    else if (formType === 'gym') met = 5.0;
    else if (formType === 'workout') met = 6.5;

    const est = calculateMETCalories(met, currentUser.currentWeightKg || 70, formDuration);
    setFormCalories(Math.round(est));

    // Also auto speed if distance > 0
    if (formDistance > 0 && formDuration > 0) {
      const spd = (formDistance / (formDuration / 60));
      setFormSpeed(Math.round(spd * 10) / 10);
    }
  };

  const openAddModal = () => {
    setEditingActivity(null);
    setFormName('Lari Pagi Santai');
    setFormType('running');
    setFormDate(new Date().toISOString().split('T')[0]);
    setFormDuration(30);
    setFormDistance(5.0);
    setFormSteps(6000);
    setFormCalories(350);
    setFormSpeed(10.0);
    setFormNotes('');
    setIsFormOpen(true);
  };

  const openEditModal = (act: Activity) => {
    setEditingActivity(act);
    setFormName(act.name);
    setFormType(act.activityType);
    setFormDate(act.date);
    setFormDuration(act.durationMinutes);
    setFormDistance(act.distanceKm);
    setFormSteps(act.steps);
    setFormCalories(act.caloriesBurned);
    setFormSpeed(act.averageSpeedKmh);
    setFormNotes(act.notes);
    setIsFormOpen(true);
  };

  const handleSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveActivity({
      id: editingActivity?.id,
      userId: currentUser.id,
      name: formName || 'Sesi Olahraga',
      activityType: formType,
      date: formDate,
      durationMinutes: Number(formDuration),
      distanceKm: Number(formDistance) || 0,
      steps: Number(formSteps) || 0,
      caloriesBurned: Number(formCalories) || 0,
      averageSpeedKmh: Number(formSpeed) || 0,
      notes: formNotes,
      hasGps: editingActivity?.hasGps || false,
      coordinates: editingActivity?.coordinates,
    });
    setIsFormOpen(false);
  };

  // Filtered activities
  const filteredActivities = useMemo(() => {
    return activities.filter((act) => {
      const matchesSearch = act.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                            act.notes.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesType = typeFilter === 'all' || act.activityType === typeFilter;
      const matchesDateFrom = !dateFrom || act.date >= dateFrom;
      const matchesDateTo = !dateTo || act.date <= dateTo;
      return matchesSearch && matchesType && matchesDateFrom && matchesDateTo;
    }).sort((a, b) => b.date.localeCompare(a.date));
  }, [activities, searchTerm, typeFilter, dateFrom, dateTo]);

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Riwayat & Pelacakan Aktivitas</h1>
          <p className="text-sm text-[#94A3B8]">
            Catat semua latihan fisik, rute GPS, dan pencapaian jarak Anda.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={onStartGps}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#38BDF8]/15 text-[#38BDF8] border border-[#38BDF8]/30 hover:bg-[#38BDF8]/25 transition-all"
          >
            <Navigation className="w-4 h-4" />
            <span>Rekam Live GPS</span>
          </button>
          <button
            onClick={openAddModal}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-[#22C55E] text-[#0B0F14] hover:bg-[#16A34A] transition-all shadow-md"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Aktivitas</span>
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-[#18212B] p-4 rounded-2xl border border-[#232E3C] space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Keyword Search */}
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-3 text-[#94A3B8]" />
            <input
              type="text"
              placeholder="Cari aktivitas..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-[#121922] border border-[#232E3C] text-white text-xs rounded-xl pl-9 pr-3 py-2.5 focus:border-[#22C55E] focus:outline-none"
            />
          </div>

          {/* Activity Type Dropdown */}
          <div>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="w-full bg-[#121922] border border-[#232E3C] text-white text-xs rounded-xl px-3 py-2.5 focus:border-[#22C55E] focus:outline-none capitalize"
            >
              <option value="all">Semua Kategori</option>
              <option value="running">Running / Lari</option>
              <option value="walking">Walking / Jalan</option>
              <option value="cycling">Cycling / Sepeda</option>
              <option value="swimming">Swimming / Renang</option>
              <option value="hiking">Hiking / Mendaki</option>
              <option value="gym">Gym / Angkat Beban</option>
              <option value="workout">Workout / Latihan</option>
              <option value="other">Other / Lainnya</option>
            </select>
          </div>

          {/* Date Range From */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-[#94A3B8] shrink-0">Dari:</span>
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="w-full bg-[#121922] border border-[#232E3C] text-white text-xs rounded-xl px-2.5 py-2 focus:border-[#22C55E] focus:outline-none"
            />
          </div>

          {/* Date Range To & Reset */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-[#94A3B8] shrink-0">Sampai:</span>
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="w-full bg-[#121922] border border-[#232E3C] text-white text-xs rounded-xl px-2.5 py-2 focus:border-[#22C55E] focus:outline-none"
            />
            {(searchTerm || typeFilter !== 'all' || dateFrom || dateTo) && (
              <button
                onClick={() => {
                  setSearchTerm('');
                  setTypeFilter('all');
                  setDateFrom('');
                  setDateTo('');
                }}
                className="p-2 text-[#94A3B8] hover:text-white rounded-lg hover:bg-[#121922]"
                title="Reset filter"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Activities List Cards / Table */}
      <div className="bg-[#18212B] rounded-2xl border border-[#232E3C] overflow-hidden">
        {filteredActivities.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#121922] text-[11px] uppercase tracking-wider text-[#94A3B8] border-b border-[#232E3C]">
                <tr>
                  <th className="py-3 px-4">Nama Aktivitas</th>
                  <th className="py-3 px-4">Tanggal</th>
                  <th className="py-3 px-4">Durasi</th>
                  <th className="py-3 px-4">Jarak</th>
                  <th className="py-3 px-4">Langkah</th>
                  <th className="py-3 px-4">Kalori</th>
                  <th className="py-3 px-4">Pace / Speed</th>
                  <th className="py-3 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#232E3C]">
                {filteredActivities.map((act) => {
                  const pace = calculatePace(act.durationMinutes * 60, act.distanceKm);
                  return (
                    <tr key={act.id} className="hover:bg-[#121922]/60 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-[#0B0F14] border border-[#232E3C] flex items-center justify-center text-[#22C55E] shrink-0">
                            <Dumbbell className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="font-semibold text-white">{act.name}</div>
                            <div className="text-xs text-[#94A3B8] flex items-center gap-1.5 capitalize">
                              <span>{act.activityType}</span>
                              {act.hasGps && (
                                <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-sky-500/20 text-sky-400 border border-sky-500/30">
                                  GPS Track
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#94A3B8]">
                        <div className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-[#94A3B8]" />
                          <span>{act.date}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-white font-medium">
                        <div className="flex items-center gap-1.5">
                          <Timer className="w-3.5 h-3.5 text-amber-400" />
                          <span>{act.durationMinutes} mnt</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-xs font-semibold text-[#38BDF8]">
                        {act.distanceKm > 0 ? `${act.distanceKm} km` : '-'}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#94A3B8]">
                        {act.steps > 0 ? act.steps.toLocaleString('id-ID') : '-'}
                      </td>
                      <td className="py-3.5 px-4 text-xs font-bold text-[#22C55E]">
                        {act.caloriesBurned} kcal
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#94A3B8]">
                        {act.distanceKm > 0 ? (
                          <div>
                            <span className="text-white font-medium">{pace}</span>
                            <span className="text-[10px] text-[#94A3B8] block">{act.averageSpeedKmh} km/h</span>
                          </div>
                        ) : '-'}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => onOpenDetail(act)}
                            className="p-1.5 rounded-lg bg-[#121922] text-[#94A3B8] hover:text-white border border-[#232E3C]"
                            title="Lihat Rincian & Peta"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => openEditModal(act)}
                            className="p-1.5 rounded-lg bg-[#121922] text-[#94A3B8] hover:text-[#38BDF8] border border-[#232E3C]"
                            title="Edit Aktivitas"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => {
                              if (confirm(`Hapus aktivitas "${act.name}"?`)) {
                                onDeleteActivity(act.id);
                              }
                            }}
                            className="p-1.5 rounded-lg bg-[#121922] text-[#94A3B8] hover:text-red-400 border border-[#232E3C]"
                            title="Hapus"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-12 px-4">
            <Dumbbell className="w-12 h-12 text-[#94A3B8] mx-auto mb-3 opacity-30" />
            <h3 className="text-base font-bold text-white">Tidak Ada Aktivitas Sesuai Kriteria</h3>
            <p className="text-xs text-[#94A3B8] max-w-sm mx-auto mt-1 mb-4">
              Coba sesuaikan kata kunci pencarian atau bersihkan filter tanggal di atas.
            </p>
            <button
              onClick={openAddModal}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-[#22C55E] text-[#0B0F14]"
            >
              Catat Sesi Baru Sekarang
            </button>
          </div>
        )}
      </div>

      {/* Modal Form: Add or Edit Activity */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs">
          <div className="bg-[#18212B] border border-[#232E3C] rounded-2xl w-full max-w-lg p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#232E3C] pb-3">
              <h3 className="text-lg font-bold text-white">
                {editingActivity ? 'Edit Sesi Aktivitas' : 'Catat Aktivitas Baru'}
              </h3>
              <button
                onClick={() => setIsFormOpen(false)}
                className="text-[#94A3B8] hover:text-white text-lg font-bold"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleSubmitForm} className="space-y-4">
              <div>
                <label className="text-xs font-medium text-[#94A3B8] block mb-1">Nama Sesi</label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="Contoh: Lari Sore 5K Gelora"
                  className="w-full bg-[#121922] border border-[#232E3C] text-white text-xs rounded-xl px-3 py-2.5 focus:border-[#22C55E] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-[#94A3B8] block mb-1">Kategori Olahraga</label>
                  <select
                    value={formType}
                    onChange={(e) => setFormType(e.target.value as ActivityType)}
                    className="w-full bg-[#121922] border border-[#232E3C] text-white text-xs rounded-xl px-3 py-2.5 focus:border-[#22C55E] focus:outline-none capitalize"
                  >
                    <option value="running">Running / Lari</option>
                    <option value="walking">Walking / Jalan</option>
                    <option value="cycling">Cycling / Sepeda</option>
                    <option value="swimming">Swimming / Renang</option>
                    <option value="hiking">Hiking / Mendaki</option>
                    <option value="gym">Gym / Angkat Beban</option>
                    <option value="workout">Workout / Kalistenik</option>
                    <option value="other">Other / Lainnya</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-[#94A3B8] block mb-1">Tanggal</label>
                  <input
                    type="date"
                    required
                    value={formDate}
                    onChange={(e) => setFormDate(e.target.value)}
                    className="w-full bg-[#121922] border border-[#232E3C] text-white text-xs rounded-xl px-3 py-2 focus:border-[#22C55E] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-medium text-[#94A3B8] block mb-1">Durasi (Menit)</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={formDuration}
                    onChange={(e) => setFormDuration(Number(e.target.value))}
                    className="w-full bg-[#121922] border border-[#232E3C] text-white text-xs rounded-xl px-3 py-2 focus:border-[#22C55E] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-[#94A3B8] block mb-1">Jarak (KM)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={formDistance}
                    onChange={(e) => setFormDistance(Number(e.target.value))}
                    className="w-full bg-[#121922] border border-[#232E3C] text-white text-xs rounded-xl px-3 py-2 focus:border-[#22C55E] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-[#94A3B8] block mb-1">Langkah</label>
                  <input
                    type="number"
                    min="0"
                    value={formSteps}
                    onChange={(e) => setFormSteps(Number(e.target.value))}
                    className="w-full bg-[#121922] border border-[#232E3C] text-white text-xs rounded-xl px-3 py-2 focus:border-[#22C55E] focus:outline-none"
                  />
                </div>
              </div>

              <div className="p-3 rounded-xl bg-[#121922] border border-[#232E3C] space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-medium text-white">Kalori Terbakar (kcal)</label>
                  <button
                    type="button"
                    onClick={handleAutoEstimateCalories}
                    className="text-[11px] text-[#22C55E] hover:underline flex items-center gap-1 font-semibold"
                  >
                    <Sparkles className="w-3 h-3" />
                    <span>Auto-Hitung MET ({currentUser.currentWeightKg} kg)</span>
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="number"
                    min="0"
                    required
                    value={formCalories}
                    onChange={(e) => setFormCalories(Number(e.target.value))}
                    className="w-full bg-[#0B0F14] border border-[#232E3C] text-[#22C55E] font-bold text-sm rounded-xl px-3 py-2 focus:border-[#22C55E] focus:outline-none"
                  />
                  <div>
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      placeholder="Kecepatan km/h"
                      value={formSpeed}
                      onChange={(e) => setFormSpeed(Number(e.target.value))}
                      className="w-full bg-[#0B0F14] border border-[#232E3C] text-white text-xs rounded-xl px-3 py-2 focus:border-[#22C55E] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="text-xs font-medium text-[#94A3B8] block mb-1">Catatan Tambahan</label>
                <textarea
                  rows={2}
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  placeholder="Kondisi cuaca, rute, atau detak jantung rata-rata..."
                  className="w-full bg-[#121922] border border-[#232E3C] text-white text-xs rounded-xl px-3 py-2 focus:border-[#22C55E] focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-[#232E3C]">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-[#94A3B8] hover:text-white bg-[#121922]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-[#22C55E] text-[#0B0F14] hover:bg-[#16A34A]"
                >
                  Simpan Aktivitas
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Activity Detail Modal */}
      {selectedActivityDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs">
          <div className="bg-[#18212B] border border-[#232E3C] rounded-2xl w-full max-w-xl p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#232E3C] pb-3">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#22C55E]">
                  Rincian Aktivitas
                </span>
                <h3 className="text-lg font-bold text-white">{selectedActivityDetail.name}</h3>
                <p className="text-xs text-[#94A3B8]">{selectedActivityDetail.date}</p>
              </div>
              <button
                onClick={onCloseDetail}
                className="text-[#94A3B8] hover:text-white text-xl font-bold"
              >
                &times;
              </button>
            </div>

            {/* Stats Row */}
            <div className="grid grid-cols-4 gap-2 text-center">
              <div className="bg-[#121922] p-2.5 rounded-xl border border-[#232E3C]">
                <div className="text-[10px] text-[#94A3B8]">Durasi</div>
                <div className="text-sm font-bold text-white">{selectedActivityDetail.durationMinutes} mnt</div>
              </div>
              <div className="bg-[#121922] p-2.5 rounded-xl border border-[#232E3C]">
                <div className="text-[10px] text-[#94A3B8]">Jarak</div>
                <div className="text-sm font-bold text-[#38BDF8]">{selectedActivityDetail.distanceKm} km</div>
              </div>
              <div className="bg-[#121922] p-2.5 rounded-xl border border-[#232E3C]">
                <div className="text-[10px] text-[#94A3B8]">Kalori</div>
                <div className="text-sm font-bold text-[#22C55E]">{selectedActivityDetail.caloriesBurned} kcal</div>
              </div>
              <div className="bg-[#121922] p-2.5 rounded-xl border border-[#232E3C]">
                <div className="text-[10px] text-[#94A3B8]">Pace</div>
                <div className="text-sm font-bold text-amber-400">
                  {calculatePace(selectedActivityDetail.durationMinutes * 60, selectedActivityDetail.distanceKm)}
                </div>
              </div>
            </div>

            {/* Route Canvas if GPS points */}
            {selectedActivityDetail.hasGps && selectedActivityDetail.coordinates && selectedActivityDetail.coordinates.length > 1 && (
              <div className="bg-[#0B0F14] p-3 rounded-xl border border-[#232E3C]">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-xs font-semibold text-white flex items-center gap-1.5">
                    <Navigation className="w-3.5 h-3.5 text-[#38BDF8]" />
                    <span>Lintasan Satelit GPS</span>
                  </span>
                  <span className="text-[10px] text-[#94A3B8]">
                    {selectedActivityDetail.coordinates.length} titik koordinat
                  </span>
                </div>
                <div className="w-full h-44 bg-[#121922] rounded-lg overflow-hidden flex items-center justify-center relative">
                  <RouteCanvas coordinates={selectedActivityDetail.coordinates} />
                </div>
              </div>
            )}

            {/* Notes */}
            {selectedActivityDetail.notes && (
              <div className="bg-[#121922] p-3 rounded-xl border border-[#232E3C]">
                <span className="text-xs font-medium text-[#94A3B8] block mb-1">Catatan Sesi:</span>
                <p className="text-xs text-white leading-relaxed">{selectedActivityDetail.notes}</p>
              </div>
            )}

            <div className="flex justify-end pt-2">
              <button
                onClick={onCloseDetail}
                className="px-5 py-2 rounded-xl text-xs font-bold bg-[#121922] text-white border border-[#232E3C] hover:border-[#22C55E]"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Simple Canvas visualizer for GPS Route
const RouteCanvas: React.FC<{ coordinates: { lat: number; lng: number }[] }> = ({ coordinates }) => {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || coordinates.length < 2) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const lats = coordinates.map((c) => c.lat);
    const lngs = coordinates.map((c) => c.lng);
    const minLat = Math.min(...lats);
    const maxLat = Math.max(...lats);
    const minLng = Math.min(...lngs);
    const maxLng = Math.max(...lngs);

    const pad = 24;
    const w = canvas.width - pad * 2;
    const h = canvas.height - pad * 2;
    const latRange = maxLat - minLat || 0.0001;
    const lngRange = maxLng - minLng || 0.0001;

    const getX = (lng: number) => pad + ((lng - minLng) / lngRange) * w;
    const getY = (lat: number) => canvas.height - (pad + ((lat - minLat) / latRange) * h);

    // Grid lines
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      ctx.beginPath();
      ctx.moveTo(pad + (w / 4) * i, pad);
      ctx.lineTo(pad + (w / 4) * i, canvas.height - pad);
      ctx.stroke();
    }

    // Path
    ctx.strokeStyle = '#22C55E';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(getX(coordinates[0].lng), getY(coordinates[0].lat));

    for (let i = 1; i < coordinates.length; i++) {
      ctx.lineTo(getX(coordinates[i].lng), getY(coordinates[i].lat));
    }
    ctx.stroke();

    // Start point
    ctx.fillStyle = '#38BDF8';
    ctx.beginPath();
    ctx.arc(getX(coordinates[0].lng), getY(coordinates[0].lat), 5, 0, Math.PI * 2);
    ctx.fill();

    // Finish point
    ctx.fillStyle = '#EF4444';
    ctx.beginPath();
    ctx.arc(getX(coordinates[coordinates.length - 1].lng), getY(coordinates[coordinates.length - 1].lat), 6, 0, Math.PI * 2);
    ctx.fill();
  }, [coordinates]);

  return <canvas ref={canvasRef} width={500} height={176} className="w-full h-full" />;
};
