import React, { useState, useEffect, useRef } from 'react';
import L from 'leaflet';
import {
  Play,
  Pause,
  Square,
  Navigation,
  AlertCircle,
  Radio,
  Lock,
  Globe,
  Wifi,
} from 'lucide-react';
import { Activity, ActivityType, GPSPoint, UserProfile } from '../types/index.ts';
import {
  calculateHaversineDistanceKm,
  calculateMETCalories,
  calculatePace,
} from '../utils/fitnessLogic.ts';

interface LiveGpsTrackerModalProps {
  currentUser: UserProfile;
  isOpen: boolean;
  onClose: () => void;
  onFinishSession: (activity: Omit<Activity, 'id' | 'createdAt'>) => void;
}

export const LiveGpsTrackerModal: React.FC<LiveGpsTrackerModalProps> = ({
  currentUser,
  isOpen,
  onClose,
  onFinishSession,
}) => {
  const [activityType, setActivityType] = useState<ActivityType>('running');
  const [status, setStatus] = useState<'idle' | 'recording' | 'paused' | 'finished'>('idle');
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [totalDistanceKm, setTotalDistanceKm] = useState(0.0);
  const [coordinates, setCoordinates] = useState<GPSPoint[]>([]);
  const [permissionError, setPermissionError] = useState<string | null>(null);
  const [gpsStatusLabel, setGpsStatusLabel] = useState<string>('Siap (Menunggu Mulai)');
  const [isSimulated, setIsSimulated] = useState<boolean>(false);

  // Privacy controls for GPS Route & Activity sharing
  const [visibility, setVisibility] = useState<'public' | 'private'>('public');
  const [hideGpsRoute, setHideGpsRoute] = useState<boolean>(false);

  const watchIdRef = useRef<number | null>(null);
  const timerIntervalRef = useRef<any>(null);
  const simIntervalRef = useRef<any>(null);

  // Leaflet map refs
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const leafletMapRef = useRef<L.Map | null>(null);
  const polylineRef = useRef<L.Polyline | null>(null);
  const markerRef = useRef<L.CircleMarker | null>(null);

  useEffect(() => {
    return () => {
      if (watchIdRef.current !== null) navigator.geolocation.clearWatch(watchIdRef.current);
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
      if (simIntervalRef.current) clearInterval(simIntervalRef.current);
      if (leafletMapRef.current) {
        leafletMapRef.current.remove();
        leafletMapRef.current = null;
      }
    };
  }, []);

  // Initialize Leaflet + OpenStreetMap when modal opens
  useEffect(() => {
    if (!isOpen) {
      if (leafletMapRef.current) {
        leafletMapRef.current.remove();
        leafletMapRef.current = null;
        polylineRef.current = null;
        markerRef.current = null;
      }
      return;
    }

    const timer = setTimeout(() => {
      if (mapContainerRef.current && !leafletMapRef.current) {
        const defaultCenter: [number, number] = [-6.2088, 106.8456];
        const map = L.map(mapContainerRef.current, {
          center: defaultCenter,
          zoom: 16,
          zoomControl: true,
        });

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '&copy; OpenStreetMap contributors',
          maxZoom: 19,
        }).addTo(map);

        polylineRef.current = L.polyline([], {
          color: '#22C55E',
          weight: 5,
          opacity: 0.95,
        }).addTo(map);

        markerRef.current = L.circleMarker(defaultCenter, {
          radius: 7,
          fillColor: '#38BDF8',
          color: '#ffffff',
          weight: 2,
          fillOpacity: 1,
        }).addTo(map);

        leafletMapRef.current = map;
      }
    }, 100);

    return () => clearTimeout(timer);
  }, [isOpen]);

  // Update Leaflet polyline and marker when coordinates change
  useEffect(() => {
    if (!leafletMapRef.current || coordinates.length === 0) return;
    const latLngs: [number, number][] = coordinates.map((c) => [c.lat, c.lng]);
    const latest = latLngs[latLngs.length - 1];

    if (polylineRef.current) {
      polylineRef.current.setLatLngs(latLngs);
    }
    if (markerRef.current && latest) {
      markerRef.current.setLatLng(latest);
    }
    if (latest) {
      leafletMapRef.current.panTo(latest, { animate: true });
    }
  }, [coordinates]);

  // Timer runner
  useEffect(() => {
    if (status === 'recording') {
      timerIntervalRef.current = setInterval(() => {
        setElapsedSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    }
    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    };
  }, [status]);

  const handleStart = () => {
    setPermissionError(null);

    if (isSimulated) {
      setStatus('recording');
      setGpsStatusLabel('Simulasi GPS Aktif (20m/2d)');
      let currentLat = -6.2088;
      let currentLng = 106.8456;
      setCoordinates([{ lat: currentLat, lng: currentLng, time: new Date().toISOString() }]);

      simIntervalRef.current = setInterval(() => {
        currentLat += (Math.random() - 0.42) * 0.00022;
        currentLng += (Math.random() - 0.42) * 0.00022;
        setCoordinates((prev) => {
          const next = [
            ...prev,
            { lat: currentLat, lng: currentLng, time: new Date().toISOString() },
          ];
          const prevPt = prev[prev.length - 1];
          const dist = calculateHaversineDistanceKm(
            prevPt.lat,
            prevPt.lng,
            currentLat,
            currentLng
          );
          setTotalDistanceKm((d) => Math.round((d + dist) * 100) / 100);
          return next;
        });
      }, 2000);
      return;
    }

    if (!navigator.geolocation) {
      setPermissionError('Browser Anda tidak mendukung Geolocation API.');
      setGpsStatusLabel('Geolocation Tidak Didukung');
      return;
    }

    setGpsStatusLabel('Mencari Sinyal Satelit GPS...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setStatus('recording');
        setGpsStatusLabel(
          `Sinyal GPS Terkunci (±${Math.round(pos.coords.accuracy || 10)}m)`
        );
        const startPoint: GPSPoint = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          time: new Date().toISOString(),
          altitude: pos.coords.altitude || undefined,
        };
        setCoordinates([startPoint]);

        watchIdRef.current = navigator.geolocation.watchPosition(
          (update) => {
            setGpsStatusLabel(
              `Sinyal GPS Aktif (±${Math.round(update.coords.accuracy || 10)}m)`
            );
            const newPt: GPSPoint = {
              lat: update.coords.latitude,
              lng: update.coords.longitude,
              time: new Date().toISOString(),
              altitude: update.coords.altitude || undefined,
            };

            setCoordinates((prev) => {
              if (prev.length > 0) {
                const last = prev[prev.length - 1];
                const d = calculateHaversineDistanceKm(
                  last.lat,
                  last.lng,
                  newPt.lat,
                  newPt.lng
                );
                if (d > 0.002) {
                  setTotalDistanceKm((curr) => Math.round((curr + d) * 100) / 100);
                  return [...prev, newPt];
                }
                return prev;
              }
              return [newPt];
            });
          },
          (err) => {
            setGpsStatusLabel(`Gangguan Sinyal GPS (${err.message})`);
          },
          { enableHighAccuracy: true, timeout: 10000, maximumAge: 1000 }
        );
      },
      () => {
        setGpsStatusLabel('Izin Lokasi Ditolak');
        setPermissionError(
          'Izin lokasi ditolak oleh browser. Izinkan akses lokasi atau aktifkan "Mode Simulasi GPS" untuk pengujian.'
        );
      },
      { enableHighAccuracy: true }
    );
  };

  const handlePause = () => {
    setStatus('paused');
    setGpsStatusLabel('Dijeda (Paused)');
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    if (simIntervalRef.current) {
      clearInterval(simIntervalRef.current);
      simIntervalRef.current = null;
    }
  };

  const handleResume = () => {
    setStatus('recording');
    if (isSimulated) {
      setGpsStatusLabel('Simulasi GPS Aktif');
      let currentLat = coordinates[coordinates.length - 1]?.lat || -6.2088;
      let currentLng = coordinates[coordinates.length - 1]?.lng || 106.8456;
      simIntervalRef.current = setInterval(() => {
        currentLat += (Math.random() - 0.42) * 0.00022;
        currentLng += (Math.random() - 0.42) * 0.00022;
        setCoordinates((prev) => {
          const next = [
            ...prev,
            { lat: currentLat, lng: currentLng, time: new Date().toISOString() },
          ];
          const prevPt = prev[prev.length - 1];
          const dist = calculateHaversineDistanceKm(
            prevPt.lat,
            prevPt.lng,
            currentLat,
            currentLng
          );
          setTotalDistanceKm((d) => Math.round((d + dist) * 100) / 100);
          return next;
        });
      }, 2000);
    } else {
      setGpsStatusLabel('Melanjutkan Sinyal GPS...');
      watchIdRef.current = navigator.geolocation.watchPosition(
        (update) => {
          setGpsStatusLabel(
            `Sinyal GPS Aktif (±${Math.round(update.coords.accuracy || 10)}m)`
          );
          const newPt: GPSPoint = {
            lat: update.coords.latitude,
            lng: update.coords.longitude,
            time: new Date().toISOString(),
          };
          setCoordinates((prev) => {
            if (prev.length > 0) {
              const last = prev[prev.length - 1];
              const d = calculateHaversineDistanceKm(
                last.lat,
                last.lng,
                newPt.lat,
                newPt.lng
              );
              if (d > 0.002) {
                setTotalDistanceKm((curr) => Math.round((curr + d) * 100) / 100);
                return [...prev, newPt];
              }
              return prev;
            }
            return [newPt];
          });
        },
        (err) => setGpsStatusLabel(`Gangguan Sinyal (${err.message})`),
        { enableHighAccuracy: true }
      );
    }
  };

  const handleFinish = () => {
    if (watchIdRef.current !== null) navigator.geolocation.clearWatch(watchIdRef.current);
    if (simIntervalRef.current) clearInterval(simIntervalRef.current);
    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);

    const durationMin = Math.max(1, Math.round(elapsedSeconds / 60));
    const met = activityType === 'cycling' ? 6.8 : activityType === 'walking' ? 4.3 : 9.8;
    const calories = Math.round(
      calculateMETCalories(met, currentUser.currentWeightKg || 70, durationMin)
    );
    const speed =
      elapsedSeconds > 0
        ? Math.round((totalDistanceKm / (elapsedSeconds / 3600)) * 10) / 10
        : 0;
    const steps =
      activityType === 'running'
        ? Math.round(totalDistanceKm * 1250)
        : activityType === 'walking'
        ? Math.round(totalDistanceKm * 1400)
        : 0;

    const activityData: Omit<Activity, 'id' | 'createdAt'> = {
      userId: currentUser.id,
      name: `Sesi Live GPS ${activityType.toUpperCase()}`,
      activityType,
      date: new Date().toISOString().split('T')[0],
      durationMinutes: durationMin,
      distanceKm: totalDistanceKm,
      steps,
      caloriesBurned: calories,
      averageSpeedKmh: speed,
      notes: `Direkam via VitalTrack Live GPS + OpenStreetMap (${coordinates.length} titik koordinat). Total waktu: ${formatTimer(elapsedSeconds)}`,
      hasGps: true,
      coordinates,
      visibility,
      hideGpsRoute,
    };

    onFinishSession(activityData);
    onClose();
  };

  const formatTimer = (totalSeconds: number) => {
    const hrs = Math.floor(totalSeconds / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;
    return `${hrs.toString().padStart(2, '0')}:${mins
      .toString()
      .padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const paceStr = calculatePace(elapsedSeconds, totalDistanceKm);
  const avgSpeedKmh =
    elapsedSeconds > 0
      ? Math.round((totalDistanceKm / (elapsedSeconds / 3600)) * 10) / 10
      : 0;
  const durationMin = elapsedSeconds / 60;
  const metValue = activityType === 'cycling' ? 6.8 : activityType === 'walking' ? 4.3 : 9.8;
  const currentCalories = Math.round(
    calculateMETCalories(metValue, currentUser.currentWeightKg || 70, durationMin)
  );
  const latestPt = coordinates[coordinates.length - 1];

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-xs overflow-y-auto">
      <div className="bg-[#18212B] border border-[#232E3C] rounded-2xl w-full max-w-2xl p-5 sm:p-6 shadow-2xl space-y-4 my-4">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#232E3C] pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#38BDF8]/20 text-[#38BDF8] flex items-center justify-center">
              <Navigation className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-white tracking-tight">
                Advanced Live GPS Workout Tracker
              </h3>
              <p className="text-[11px] text-[#94A3B8] flex items-center gap-1.5">
                <Wifi className="w-3 h-3 text-[#22C55E]" />
                <span>{gpsStatusLabel} • Leaflet + OpenStreetMap</span>
              </p>
            </div>
          </div>
          {status === 'idle' && (
            <button
              onClick={onClose}
              className="text-[#94A3B8] hover:text-white text-xl font-bold px-2"
            >
              &times;
            </button>
          )}
        </div>

        {/* Permission Error Banner */}
        {permissionError && (
          <div className="p-3 rounded-xl bg-red-500/15 border border-red-500/30 text-xs text-red-300 space-y-2">
            <div className="flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <p>{permissionError}</p>
            </div>
            <button
              type="button"
              onClick={() => {
                setIsSimulated(true);
                setPermissionError(null);
              }}
              className="px-3 py-1 rounded-lg bg-red-500/20 text-white font-semibold hover:bg-red-500/30 text-[11px]"
            >
              Aktifkan Mode Simulasi GPS Virtual (Desktop/Indoor Test)
            </button>
          </div>
        )}

        {/* Mode Selector, Privacy & Simulation Toggle */}
        {status === 'idle' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 rounded-xl bg-[#121922] border border-[#232E3C] text-xs">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label className="text-[#94A3B8]">Jenis Olahraga:</label>
                <select
                  value={activityType}
                  onChange={(e) => setActivityType(e.target.value as ActivityType)}
                  className="bg-[#0B0F14] border border-[#232E3C] text-white text-xs rounded-lg px-2.5 py-1.5 focus:border-[#22C55E] focus:outline-none"
                >
                  <option value="running">Lari (Running)</option>
                  <option value="cycling">Bersepeda (Cycling)</option>
                  <option value="walking">Jalan Kaki (Walking)</option>
                  <option value="hiking">Hiking (Mendaki)</option>
                </select>
              </div>

              <label className="flex items-center gap-2 text-[#94A3B8] cursor-pointer">
                <input
                  type="checkbox"
                  checked={isSimulated}
                  onChange={(e) => setIsSimulated(e.target.checked)}
                  className="rounded accent-[#22C55E]"
                />
                <span>Mode Simulasi GPS (Uji Indoor)</span>
              </label>
            </div>

            <div className="space-y-2 sm:border-l sm:border-[#232E3C] sm:pl-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#94A3B8] flex items-center gap-1">
                  {visibility === 'public' ? (
                    <Globe className="w-3.5 h-3.5 text-[#38BDF8]" />
                  ) : (
                    <Lock className="w-3.5 h-3.5 text-amber-400" />
                  )}
                  Visibilitas:
                </span>
                <select
                  value={visibility}
                  onChange={(e) => setVisibility(e.target.value as 'public' | 'private')}
                  className="bg-[#0B0F14] border border-[#232E3C] text-white text-xs rounded-lg px-2.5 py-1.5"
                >
                  <option value="public">Public (Komunitas)</option>
                  <option value="private">Private (Hanya Saya)</option>
                </select>
              </div>

              <label className="flex items-center gap-2 text-[#94A3B8] cursor-pointer">
                <input
                  type="checkbox"
                  checked={hideGpsRoute}
                  onChange={(e) => setHideGpsRoute(e.target.checked)}
                  className="rounded accent-[#22C55E]"
                />
                <span>Sembunyikan Peta Rute dari Publik</span>
              </label>
            </div>
          </div>
        )}

        {/* HUD Display */}
        <div className="text-center py-3.5 bg-[#0B0F14] rounded-2xl border border-[#232E3C]">
          <div className="text-[11px] font-bold tracking-wider uppercase text-[#22C55E] flex items-center justify-center gap-1.5">
            <Radio className={`w-3.5 h-3.5 ${status === 'recording' ? 'animate-ping' : ''}`} />
            <span>
              {status === 'recording'
                ? 'SEDANG MEREKAM RUTE'
                : status === 'paused'
                ? 'DIJEDA (PAUSED)'
                : 'SIAP MEMULAI'}
            </span>
          </div>

          <div className="text-4xl sm:text-5xl font-extrabold text-white font-mono tracking-tight my-1.5">
            {formatTimer(elapsedSeconds)}
          </div>

          <div className="grid grid-cols-4 gap-2 px-3 pt-2.5 border-t border-[#1E293B] mt-2">
            <div>
              <div className="text-[10px] text-[#94A3B8] uppercase">Jarak</div>
              <div className="text-lg sm:text-xl font-bold text-[#38BDF8]">
                {totalDistanceKm} <span className="text-[10px]">km</span>
              </div>
            </div>
            <div>
              <div className="text-[10px] text-[#94A3B8] uppercase">Pace</div>
              <div className="text-lg sm:text-xl font-bold text-amber-400">{paceStr}</div>
            </div>
            <div>
              <div className="text-[10px] text-[#94A3B8] uppercase">Kecepatan</div>
              <div className="text-lg sm:text-xl font-bold text-white">
                {avgSpeedKmh} <span className="text-[10px]">km/j</span>
              </div>
            </div>
            <div>
              <div className="text-[10px] text-[#94A3B8] uppercase">Kalori</div>
              <div className="text-lg sm:text-xl font-bold text-[#22C55E]">
                {currentCalories} <span className="text-[10px]">kcal</span>
              </div>
            </div>
          </div>
        </div>

        {/* Interactive Leaflet + OpenStreetMap Container */}
        <div className="w-full h-56 bg-[#0B0F14] rounded-xl border border-[#232E3C] relative overflow-hidden">
          <div ref={mapContainerRef} className="w-full h-full z-10" />
          <div className="absolute bottom-2 left-2 z-20 text-[10px] text-white bg-[#0B0F14]/90 px-2.5 py-1 rounded-lg border border-[#232E3C] font-mono">
            {latestPt
              ? `Koordinat: ${latestPt.lat.toFixed(5)}, ${latestPt.lng.toFixed(5)} (${coordinates.length} titik)`
              : 'Menunggu titik koordinat GPS pertama...'}
          </div>
        </div>

        {/* Action Controls */}
        <div className="pt-1">
          {status === 'idle' && (
            <button
              onClick={handleStart}
              className="w-full py-3 rounded-xl font-bold text-sm bg-[#22C55E] text-[#0B0F14] hover:bg-[#16A34A] flex items-center justify-center gap-2 shadow-lg shadow-[#22C55E]/15"
            >
              <Play className="w-5 h-5 fill-current" />
              <span>Mulai Rekam Sesi GPS</span>
            </button>
          )}

          {status === 'recording' && (
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={handlePause}
                className="py-3 rounded-xl font-bold text-sm bg-amber-500 text-black hover:bg-amber-600 flex items-center justify-center gap-2"
              >
                <Pause className="w-4 h-4 fill-current" />
                <span>Jeda (Pause)</span>
              </button>
              <button
                onClick={handleFinish}
                className="py-3 rounded-xl font-bold text-sm bg-red-600 text-white hover:bg-red-700 flex items-center justify-center gap-2"
              >
                <Square className="w-4 h-4 fill-current" />
                <span>Selesai & Simpan</span>
              </button>
            </div>
          )}

          {status === 'paused' && (
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={handleResume}
                className="py-3 rounded-xl font-bold text-sm bg-[#22C55E] text-[#0B0F14] hover:bg-[#16A34A] flex items-center justify-center gap-2"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Lanjutkan (Resume)</span>
              </button>
              <button
                onClick={handleFinish}
                className="py-3 rounded-xl font-bold text-sm bg-red-600 text-white hover:bg-red-700 flex items-center justify-center gap-2"
              >
                <Square className="w-4 h-4 fill-current" />
                <span>Selesai & Simpan</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
