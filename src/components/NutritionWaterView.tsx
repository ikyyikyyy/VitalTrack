import React, { useState } from 'react';
import { 
  Utensils, 
  Droplet, 
  Plus, 
  Trash2, 
  Calendar, 
  Coffee, 
  Sun, 
  Moon, 
  Apple, 
  CheckCircle2, 
  ChevronRight,
  Sparkles
} from 'lucide-react';
import { FoodLog, WaterLog, MealCategory, DailyGoal, UserProfile } from '../types/index.ts';

interface NutritionWaterViewProps {
  currentUser: UserProfile;
  goal: DailyGoal;
  foodLogs: FoodLog[];
  waterLogs: WaterLog[];
  onAddFood: (food: Omit<FoodLog, 'id'>) => void;
  onDeleteFood: (id: string) => void;
  onAddWater: (water: Omit<WaterLog, 'id' | 'timestamp'>) => void;
  onDeleteWater: (id: string) => void;
  onUpdateWaterGoal: (newGoalMl: number) => void;
}

export const NutritionWaterView: React.FC<NutritionWaterViewProps> = ({
  currentUser,
  goal,
  foodLogs,
  waterLogs,
  onAddFood,
  onDeleteFood,
  onAddWater,
  onDeleteWater,
  onUpdateWaterGoal,
}) => {
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);

  // Food Form state
  const [foodName, setFoodName] = useState('');
  const [mealCategory, setMealCategory] = useState<MealCategory>('lunch');
  const [calories, setCalories] = useState<number>(450);
  const [quantity, setQuantity] = useState('1 porsi (250g)');
  const [foodNotes, setFoodNotes] = useState('');

  // Water custom input state
  const [customWaterMl, setCustomWaterMl] = useState<number>(300);
  const [isEditingWaterGoal, setIsEditingWaterGoal] = useState(false);
  const [newWaterGoalInput, setNewWaterGoalInput] = useState<number>(goal.dailyWaterMl || 2500);

  // Filter logs for selected date
  const filteredFood = foodLogs.filter((f) => f.date === selectedDate);
  const filteredWater = waterLogs.filter((w) => w.date === selectedDate);

  const totalFoodCalories = Math.round(filteredFood.reduce((acc, curr) => acc + curr.calories, 0));
  const totalWaterMl = filteredWater.reduce((acc, curr) => acc + curr.amountMl, 0);
  const waterPct = goal.dailyWaterMl > 0 ? Math.min(100, Math.round((totalWaterMl / goal.dailyWaterMl) * 100)) : 0;

  // Breakdown by Meal Category
  const breakfastCals = filteredFood.filter((f) => f.mealCategory === 'breakfast').reduce((a, c) => a + c.calories, 0);
  const lunchCals = filteredFood.filter((f) => f.mealCategory === 'lunch').reduce((a, c) => a + c.calories, 0);
  const dinnerCals = filteredFood.filter((f) => f.mealCategory === 'dinner').reduce((a, c) => a + c.calories, 0);
  const snackCals = filteredFood.filter((f) => f.mealCategory === 'snack').reduce((a, c) => a + c.calories, 0);

  const handleAddFoodSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddFood({
      userId: currentUser.id,
      foodName: foodName || 'Makanan Sehat',
      mealCategory,
      calories: Number(calories) || 0,
      quantity: quantity || '1 porsi',
      date: selectedDate,
      notes: foodNotes,
    });
    setFoodName('');
    setCalories(350);
    setFoodNotes('');
  };

  const handleQuickAddWater = (ml: number) => {
    onAddWater({
      userId: currentUser.id,
      date: selectedDate,
      amountMl: ml,
    });
  };

  const handleSaveWaterGoal = () => {
    onUpdateWaterGoal(newWaterGoalInput);
    setIsEditingWaterGoal(false);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header & Date Selector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <Utensils className="w-6 h-6 text-[#22C55E]" />
            <span>Pencatatan Nutrisi & Pemantauan Hidrasi</span>
          </h1>
          <p className="text-sm text-[#94A3B8] mt-1">
            Kelola asupan makanan harian dan pastikan tubuh terhidrasi dengan target cairan terukur.
          </p>
        </div>

        {/* Date Selector */}
        <div className="flex items-center gap-2 bg-[#18212B] p-2 rounded-xl border border-[#232E3C] self-start sm:self-auto">
          <Calendar className="w-4 h-4 text-[#22C55E]" />
          <span className="text-xs text-[#94A3B8]">Tanggal:</span>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="bg-[#121922] border border-[#232E3C] text-white text-xs rounded-lg px-2.5 py-1 focus:border-[#22C55E] focus:outline-none"
          />
        </div>
      </div>

      {/* Top 4 Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Calories Consumed */}
        <div className="bg-[#18212B] p-4 rounded-2xl border border-[#232E3C]">
          <span className="text-xs text-[#94A3B8]">Total Kalori Masuk</span>
          <div className="text-3xl font-extrabold text-white mt-1">
            {totalFoodCalories} <span className="text-xs text-[#94A3B8] font-normal">kcal</span>
          </div>
          <div className="text-xs text-[#94A3B8] mt-2">
            {filteredFood.length} jenis makanan dicatat
          </div>
        </div>

        {/* Total Water Consumed */}
        <div className="bg-[#18212B] p-4 rounded-2xl border border-[#232E3C]">
          <div className="flex justify-between items-center mb-1">
            <span className="text-xs text-[#94A3B8]">Konsumsi Air Minum</span>
            <span className="text-xs font-bold text-[#38BDF8]">{waterPct}%</span>
          </div>
          <div className="text-2xl font-extrabold text-[#38BDF8]">
            {totalWaterMl} <span className="text-xs text-[#94A3B8] font-normal">/ {goal.dailyWaterMl} ml</span>
          </div>
          <div className="w-full bg-[#121922] rounded-full h-2 mt-2 overflow-hidden">
            <div 
              className="bg-[#38BDF8] h-full rounded-full transition-all duration-500" 
              style={{ width: `${waterPct}%` }}
            />
          </div>
        </div>

        {/* Breakfast & Lunch */}
        <div className="bg-[#18212B] p-4 rounded-2xl border border-[#232E3C]">
          <span className="text-xs text-[#94A3B8]">Sarapan & Siang</span>
          <div className="text-2xl font-bold text-white mt-1">
            {breakfastCals} / {lunchCals} <span className="text-xs text-[#94A3B8] font-normal">kcal</span>
          </div>
          <div className="text-xs text-[#94A3B8] mt-2">
            Pagi: {breakfastCals} kcal • Siang: {lunchCals} kcal
          </div>
        </div>

        {/* Dinner & Snacks */}
        <div className="bg-[#18212B] p-4 rounded-2xl border border-[#232E3C]">
          <span className="text-xs text-[#94A3B8]">Malam & Camilan</span>
          <div className="text-2xl font-bold text-white mt-1">
            {dinnerCals} / {snackCals} <span className="text-xs text-[#94A3B8] font-normal">kcal</span>
          </div>
          <div className="text-xs text-[#94A3B8] mt-2">
            Malam: {dinnerCals} kcal • Camilan: {snackCals} kcal
          </div>
        </div>
      </div>

      {/* Water Hydration Section */}
      <div className="bg-[#18212B] p-6 rounded-2xl border border-[#232E3C] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Droplet className="w-5 h-5 text-[#38BDF8]" />
              <span>Monitoring Air Minum (Hydration Tracker)</span>
            </h2>
            <p className="text-xs text-[#94A3B8]">
              Target harian: <strong className="text-white">{goal.dailyWaterMl} ml</strong> ({totalWaterMl} ml tercapai)
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsEditingWaterGoal(!isEditingWaterGoal)}
              className="text-xs text-[#38BDF8] hover:underline"
            >
              Ubah Target
            </button>
          </div>
        </div>

        {/* Target Editor */}
        {isEditingWaterGoal && (
          <div className="p-3 rounded-xl bg-[#121922] border border-[#38BDF8]/30 flex items-center gap-3">
            <span className="text-xs text-white">Target Air Harian (ml):</span>
            <input
              type="number"
              step="100"
              value={newWaterGoalInput}
              onChange={(e) => setNewWaterGoalInput(Number(e.target.value))}
              className="w-28 bg-[#0B0F14] border border-[#232E3C] text-white text-xs rounded-lg px-2.5 py-1"
            />
            <button
              onClick={handleSaveWaterGoal}
              className="px-3 py-1 rounded-lg text-xs font-bold bg-[#38BDF8] text-[#0B0F14]"
            >
              Simpan
            </button>
          </div>
        )}

        {/* Quick Add Water Buttons */}
        <div className="flex flex-wrap items-center gap-2.5 pt-1">
          <button
            type="button"
            onClick={() => handleQuickAddWater(250)}
            className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#121922] text-[#38BDF8] border border-[#232E3C] hover:border-[#38BDF8] flex items-center gap-1.5 transition-all"
          >
            <Droplet className="w-3.5 h-3.5" />
            <span>+250 ml (Gelas)</span>
          </button>
          <button
            type="button"
            onClick={() => handleQuickAddWater(500)}
            className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#121922] text-[#38BDF8] border border-[#232E3C] hover:border-[#38BDF8] flex items-center gap-1.5 transition-all"
          >
            <Droplet className="w-3.5 h-3.5" />
            <span>+500 ml (Botol)</span>
          </button>
          <button
            type="button"
            onClick={() => handleQuickAddWater(750)}
            className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#121922] text-[#38BDF8] border border-[#232E3C] hover:border-[#38BDF8] flex items-center gap-1.5 transition-all"
          >
            <Droplet className="w-3.5 h-3.5" />
            <span>+750 ml (Termos)</span>
          </button>

          {/* Custom ml input */}
          <div className="flex items-center gap-1.5 bg-[#121922] px-2 py-1 rounded-xl border border-[#232E3C]">
            <input
              type="number"
              step="50"
              min="50"
              max="2000"
              value={customWaterMl}
              onChange={(e) => setCustomWaterMl(Number(e.target.value))}
              className="w-16 bg-transparent text-white text-xs focus:outline-none"
            />
            <span className="text-[10px] text-[#94A3B8]">ml</span>
            <button
              onClick={() => handleQuickAddWater(customWaterMl)}
              className="px-2 py-1 rounded-lg text-[10px] font-bold bg-[#38BDF8] text-[#0B0F14]"
            >
              + Tambah
            </button>
          </div>
        </div>

        {/* Water Log Entries */}
        {filteredWater.length > 0 && (
          <div className="flex flex-wrap gap-2 pt-3 border-t border-[#232E3C]">
            {filteredWater.map((w) => (
              <div 
                key={w.id} 
                className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#121922] border border-[#232E3C] text-xs text-[#38BDF8]"
              >
                <Droplet className="w-3.5 h-3.5 fill-current" />
                <span>{w.amountMl} ml</span>
                <span className="text-[10px] text-[#94A3B8]">({w.timestamp.split('T')[1]?.slice(0, 5)})</span>
                <button
                  onClick={() => onDeleteWater(w.id)}
                  className="text-[#94A3B8] hover:text-red-400 text-sm font-bold ml-1"
                  title="Hapus entri"
                >
                  &times;
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Food Logging & History Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Add Food Form */}
        <div className="bg-[#18212B] p-6 rounded-2xl border border-[#232E3C]">
          <h2 className="text-base font-bold text-white mb-1">Catat Makanan Baru</h2>
          <p className="text-xs text-[#94A3B8] mb-4">Input data asupan kalori secara manual</p>

          <form onSubmit={handleAddFoodSubmit} className="space-y-3.5">
            <div>
              <label className="text-xs font-medium text-[#94A3B8] block mb-1">Nama Makanan / Minuman</label>
              <input
                type="text"
                required
                value={foodName}
                onChange={(e) => setFoodName(e.target.value)}
                placeholder="Contoh: Dada Ayam Panggang & Nasi"
                className="w-full bg-[#121922] border border-[#232E3C] text-white text-xs rounded-xl px-3 py-2.5 focus:border-[#22C55E] focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-[#94A3B8] block mb-1">Kategori Waktu Makan</label>
              <select
                value={mealCategory}
                onChange={(e) => setMealCategory(e.target.value as MealCategory)}
                className="w-full bg-[#121922] border border-[#232E3C] text-white text-xs rounded-xl px-3 py-2.5 focus:border-[#22C55E] focus:outline-none"
              >
                <option value="breakfast">Sarapan Pagi (Breakfast)</option>
                <option value="lunch">Makan Siang (Lunch)</option>
                <option value="dinner">Makan Malam (Dinner)</option>
                <option value="snack">Camilan Sehat (Snack)</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-[#94A3B8] block mb-1">Kalori (kcal)</label>
                <input
                  type="number"
                  min="0"
                  required
                  value={calories}
                  onChange={(e) => setCalories(Number(e.target.value))}
                  className="w-full bg-[#121922] border border-[#232E3C] text-white text-xs rounded-xl px-3 py-2.5 focus:border-[#22C55E] focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-[#94A3B8] block mb-1">Takaran / Porsi</label>
                <input
                  type="text"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  placeholder="e.g. 1 porsi / 200g"
                  className="w-full bg-[#121922] border border-[#232E3C] text-white text-xs rounded-xl px-3 py-2.5 focus:border-[#22C55E] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-[#94A3B8] block mb-1">Catatan Nutrisi (Opsional)</label>
              <input
                type="text"
                value={foodNotes}
                onChange={(e) => setFoodNotes(e.target.value)}
                placeholder="Tinggi protein, rendah garam..."
                className="w-full bg-[#121922] border border-[#232E3C] text-white text-xs rounded-xl px-3 py-2 focus:border-[#22C55E] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl text-xs font-bold bg-[#22C55E] text-[#0B0F14] hover:bg-[#16A34A] transition-all mt-2"
            >
              Simpan Catatan Makanan
            </button>
          </form>
        </div>

        {/* Food Log List for Selected Date */}
        <div className="lg:col-span-2 bg-[#18212B] p-6 rounded-2xl border border-[#232E3C]">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-white">Daftar Menu ({selectedDate})</h2>
              <p className="text-xs text-[#94A3B8]">Total asupan: {totalFoodCalories} kcal</p>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-[#121922] text-[#22C55E] border border-[#232E3C]">
              {filteredFood.length} Menu
            </span>
          </div>

          {filteredFood.length > 0 ? (
            <div className="space-y-3">
              {filteredFood.map((food) => {
                const getCategoryIcon = () => {
                  if (food.mealCategory === 'breakfast') return <Sun className="w-4 h-4 text-amber-400" />;
                  if (food.mealCategory === 'lunch') return <Sun className="w-4 h-4 text-orange-400" />;
                  if (food.mealCategory === 'dinner') return <Moon className="w-4 h-4 text-indigo-400" />;
                  return <Apple className="w-4 h-4 text-emerald-400" />;
                };

                return (
                  <div
                    key={food.id}
                    className="p-3.5 rounded-xl bg-[#121922] border border-[#232E3C] flex items-center justify-between gap-3 hover:border-[#38BDF8]/40 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-[#0B0F14] border border-[#232E3C] flex items-center justify-center shrink-0">
                        {getCategoryIcon()}
                      </div>
                      <div>
                        <div className="text-sm font-semibold text-white">{food.foodName}</div>
                        <div className="text-xs text-[#94A3B8] flex items-center gap-2">
                          <span className="capitalize">{food.mealCategory}</span>
                          <span>•</span>
                          <span>{food.quantity}</span>
                          {food.notes && (
                            <>
                              <span>•</span>
                              <span className="text-gray-400 italic">{food.notes}</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="text-sm font-bold text-[#22C55E]">{food.calories} kcal</span>
                      <button
                        onClick={() => onDeleteFood(food.id)}
                        className="p-1.5 text-[#94A3B8] hover:text-red-400 rounded-lg hover:bg-[#0B0F14]"
                        title="Hapus catatan"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-10 px-4">
              <Utensils className="w-10 h-10 text-[#94A3B8] mx-auto mb-2 opacity-30" />
              <h3 className="text-sm font-bold text-white">Belum Ada Menu Dicatat Tanggal Ini</h3>
              <p className="text-xs text-[#94A3B8] max-w-sm mx-auto mt-1">
                Gunakan formulir di samping untuk mulai mencatat sarapan, makan siang, atau camilan Anda.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
