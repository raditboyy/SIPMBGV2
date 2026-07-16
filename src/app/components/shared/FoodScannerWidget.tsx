import { useState, useEffect, useRef, useCallback } from "react";
import { Camera, X, Zap, Loader2, CheckCircle, AlertTriangle, XCircle, RotateCcw } from "lucide-react";
import { BLUE, GREEN, AMBER, RED, PURPLE, ThemeProps } from "@/app/data/constants";
import { useAuth } from "@/app/context/AuthContext";
import api from "@/lib/api";
import { toast } from "sonner";
import * as tf from "@tensorflow/tfjs";
import * as cocoSsd from "@tensorflow-models/coco-ssd";

const IMG_BASE = "http://localhost:3000";
const AUTO_SCAN_INTERVAL_MS = 4000;

interface AnalysisResult {
  id: number;
  image: string;
  food_name: string;
  confidence: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  vitamins: string;
  minerals: string;
  status: string;
  recommendation: string;
  created_at: string;
}

const STATUS_CONFIG: Record<string, { color: string; bg: string; icon: typeof CheckCircle; label: string }> = {
  "Sangat Sehat": { color: GREEN, bg: `${GREEN}15`, icon: CheckCircle, label: "Sangat Sehat" },
  "Sehat": { color: BLUE, bg: `${BLUE}15`, icon: CheckCircle, label: "Sehat" },
  "Kurang Sehat": { color: AMBER, bg: `${AMBER}15`, icon: AlertTriangle, label: "Kurang Sehat" },
  "Tidak Sehat": { color: RED, bg: `${RED}15`, icon: XCircle, label: "Tidak Sehat" },
};

function statusCfg(status: string) {
  return STATUS_CONFIG[status] || STATUS_CONFIG["Sehat"];
}

function NutriBadge({ label, value, unit, color, theme }: { label: string; value: number; unit: string; color: string; theme: ThemeProps }) {
  return (
    <div className="flex flex-col items-center p-3 rounded-xl text-center" style={{ background: `${color}12` }}>
      <span className="text-lg font-black" style={{ color }}>{value}<span className="text-xs font-semibold">{unit}</span></span>
      <span className="text-xs font-medium mt-0.5" style={{ color: theme.textMuted }}>{label}</span>
    </div>
  );
}

export function FoodScannerWidget({ theme }: { theme: ThemeProps }) {
  const { user } = useAuth();
  
  // Camera & Model State
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState("");
  const [model, setModel] = useState<cocoSsd.ObjectDetection | null>(null);
  const [modelLoading, setModelLoading] = useState(false);
  const [faceDetected, setFaceDetected] = useState(false);
  
  // Auto-scan State
  const [autoScanEnabled, setAutoScanEnabled] = useState(false);
  const [scanCountdownMs, setScanCountdownMs] = useState<number | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const detectFrameRef = useRef<number | null>(null);
  const countdownIntervalRef = useRef<number | null>(null);
  const scanTimeoutRef = useRef<number | null>(null);

  // Load COCO-SSD Model
  useEffect(() => {
    let isMounted = true;
    const loadModel = async () => {
      setModelLoading(true);
      try {
        await tf.ready();
        const loadedModel = await cocoSsd.load({ base: "lite_mobilenet_v2" });
        if (isMounted) {
          setModel(loadedModel);
          setModelLoading(false);
        }
      } catch (err) {
        console.error("Failed to load COCO-SSD model", err);
        if (isMounted) setModelLoading(false);
      }
    };
    loadModel();
    return () => { isMounted = false; };
  }, []);

  const clearTimers = useCallback(() => {
    if (scanTimeoutRef.current !== null) window.clearTimeout(scanTimeoutRef.current);
    if (countdownIntervalRef.current !== null) window.clearInterval(countdownIntervalRef.current);
    if (detectFrameRef.current !== null) cancelAnimationFrame(detectFrameRef.current);
    scanTimeoutRef.current = null;
    countdownIntervalRef.current = null;
    detectFrameRef.current = null;
    setScanCountdownMs(null);
  }, []);

  const stopCamera = useCallback(() => {
    clearTimers();
    streamRef.current?.getTracks().forEach(t => t.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setCameraActive(false);
    setAutoScanEnabled(false);
    setFaceDetected(false);
  }, [clearTimers]);

  useEffect(() => {
    return () => stopCamera();
  }, [stopCamera]);

  const startCamera = async () => {
    clearTimers();
    setCameraError("");
    setResult(null);
    setFaceDetected(false);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false });
      streamRef.current = stream;
      setCameraActive(true);
      setAutoScanEnabled(true);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play();
          detectObjectsLoop();
        }
      }, 100);
    } catch {
      setCameraError("Tidak dapat mengakses kamera.");
      toast.error("Akses kamera ditolak.");
    }
  };

  const detectObjectsLoop = async () => {
    if (!videoRef.current || !model || !cameraActive) return;
    
    try {
      if (videoRef.current.readyState === 4) {
        const predictions = await model.detect(videoRef.current);
        const hasPerson = predictions.some(p => p.class === "person");
        
        setFaceDetected(hasPerson);

        // Draw bounding boxes
        if (canvasRef.current) {
          const ctx = canvasRef.current.getContext("2d");
          if (ctx) {
            canvasRef.current.width = videoRef.current.videoWidth;
            canvasRef.current.height = videoRef.current.videoHeight;
            ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);

            predictions.forEach(p => {
              const [x, y, width, height] = p.bbox;
              const isPerson = p.class === "person";
              ctx.strokeStyle = isPerson ? RED : GREEN;
              ctx.lineWidth = 4;
              ctx.strokeRect(x, y, width, height);
              
              ctx.fillStyle = isPerson ? RED : GREEN;
              ctx.font = "18px Arial";
              ctx.fillText(`${p.class} (${Math.round(p.score * 100)}%)`, x, y > 20 ? y - 5 : y + 20);
            });
          }
        }
      }
    } catch (err) {
      console.error(err);
    }

    detectFrameRef.current = requestAnimationFrame(detectObjectsLoop);
  };

  const captureFrameToFile = useCallback(() => {
    return new Promise<File | null>((resolve) => {
      const video = videoRef.current;
      if (!video || video.videoWidth === 0) return resolve(null);
      
      const canvas = document.createElement("canvas");
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext("2d");
      if (!ctx) return resolve(null);
      
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      canvas.toBlob(blob => {
        if (!blob) return resolve(null);
        resolve(new File([blob], `scan-${Date.now()}.jpg`, { type: "image/jpeg" }));
      }, "image/jpeg", 0.9);
    });
  }, []);

  const triggerAutoScan = useCallback(async () => {
    if (faceDetected) {
      toast.error("Wajah terdeteksi! Sistem menolak scan wajah. Arahkan ke makanan MBG.");
      setAutoScanEnabled(false);
      return;
    }

    const file = await captureFrameToFile();
    if (!file) {
      setAutoScanEnabled(false);
      return;
    }

    setIsAnalyzing(true);
    try {
      const formData = new FormData();
      formData.append("image", file);
      if (user?.id) formData.append("user_id", String(user.id));

      const res = await api.post("/ai/predict", formData, { headers: { "Content-Type": "multipart/form-data" } });
      setResult(res.data);
      toast.success("Berhasil mendeteksi paket MBG! 🎉");
      stopCamera();
    } catch (err: any) {
      const msg = err?.response?.data?.error || "Gagal menganalisis frame.";
      toast.error(msg);
      setAutoScanEnabled(false);
    } finally {
      setIsAnalyzing(false);
    }
  }, [captureFrameToFile, faceDetected, stopCamera, user?.id]);

  useEffect(() => {
    if (!cameraActive || !autoScanEnabled || isAnalyzing || result) {
      if (scanTimeoutRef.current !== null) clearTimeout(scanTimeoutRef.current);
      if (countdownIntervalRef.current !== null) clearInterval(countdownIntervalRef.current);
      return;
    }

    // Don't count down if face is detected
    if (faceDetected) {
      setScanCountdownMs(null);
      if (scanTimeoutRef.current !== null) clearTimeout(scanTimeoutRef.current);
      if (countdownIntervalRef.current !== null) clearInterval(countdownIntervalRef.current);
      return;
    }

    const startedAt = Date.now();
    setScanCountdownMs(AUTO_SCAN_INTERVAL_MS);

    countdownIntervalRef.current = window.setInterval(() => {
      const remaining = Math.max(0, AUTO_SCAN_INTERVAL_MS - (Date.now() - startedAt));
      setScanCountdownMs(remaining);
      if (remaining <= 0 && countdownIntervalRef.current !== null) clearInterval(countdownIntervalRef.current);
    }, 100);

    scanTimeoutRef.current = window.setTimeout(() => {
      triggerAutoScan();
    }, AUTO_SCAN_INTERVAL_MS);

    return () => {
      if (scanTimeoutRef.current !== null) clearTimeout(scanTimeoutRef.current);
      if (countdownIntervalRef.current !== null) clearInterval(countdownIntervalRef.current);
    };
  }, [autoScanEnabled, cameraActive, isAnalyzing, result, triggerAutoScan, faceDetected]);

  const scanCountdownLabel = scanCountdownMs !== null ? (scanCountdownMs / 1000).toFixed(1) : "0.0";

  return (
    <div className="w-full max-w-2xl mx-auto space-y-4">
      {/* State Awal: Tombol Buka Kamera */}
      {!cameraActive && !result && (
        <div className="rounded-2xl border p-6 text-center" style={{ background: theme.cardBg, borderColor: theme.borderColor }}>
          <div className="w-16 h-16 rounded-2xl mx-auto mb-4 flex items-center justify-center shadow-xl"
            style={{ background: `linear-gradient(135deg, ${BLUE}, ${PURPLE})` }}>
            <Zap size={32} className="text-white" />
          </div>
          <h3 className="text-xl font-black mb-2" style={{ color: theme.textMain }}>Deteksi MBG Multi-Makanan</h3>
          <p className="text-sm mb-6 max-w-md mx-auto" style={{ color: theme.textMuted }}>
            Arahkan kamera ke paket makanan MBG. AI akan mendeteksi Nasi, Lauk, Sayur, dan Susu secara bersamaan. Dilengkapi filter cerdas penolak wajah (anti-scan muka).
          </p>
          <button
            onClick={startCamera}
            disabled={modelLoading}
            className="w-full sm:w-auto px-8 py-3 rounded-xl font-bold text-white shadow-lg transition-all hover:opacity-90 disabled:opacity-60 flex items-center justify-center gap-2 mx-auto"
            style={{ background: `linear-gradient(135deg, ${BLUE}, ${PURPLE})` }}
          >
            {modelLoading ? <><Loader2 size={18} className="animate-spin" /> Memuat Model AI...</> : <><Camera size={18} /> Mulai Scan Real-time</>}
          </button>
        </div>
      )}

      {/* State Kamera Aktif */}
      {cameraActive && (
        <div className="rounded-2xl overflow-hidden border relative" style={{ borderColor: theme.borderColor }}>
          <video ref={videoRef} autoPlay playsInline muted className="w-full max-h-[500px] object-cover bg-black" />
          <canvas ref={canvasRef} className="absolute top-0 left-0 w-full h-full pointer-events-none" />
          
          <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-3 z-10">
            <div className="px-3 py-1.5 rounded-full text-xs font-bold text-white bg-black/45 backdrop-blur-sm border border-white/15">
              Live AI Scanner
            </div>
            <div className="px-3 py-1.5 rounded-full text-xs font-bold text-white bg-black/45 backdrop-blur-sm border border-white/15">
              {faceDetected ? "Scan Terblokir" : autoScanEnabled ? "Otomatis Aktif" : "Scan Dijeda"}
            </div>
          </div>

          <div className="absolute bottom-4 left-4 right-4 flex flex-col sm:flex-row sm:items-end gap-3 z-10">
            <div className="flex-1 rounded-2xl px-4 py-3 text-white bg-black/60 backdrop-blur-md border" style={{ borderColor: faceDetected ? RED : "rgba(255,255,255,0.1)" }}>
              <p className="text-sm font-bold" style={{ color: faceDetected ? "#FDA4AF" : "white" }}>
                {isAnalyzing ? "AI menganalisis paket MBG..." : 
                 faceDetected ? "⚠️ WAJAH TERDETEKSI! Arahkan ke Makanan." :
                 autoScanEnabled ? `Scan otomatis dalam ${scanCountdownLabel} detik` : "Posisikan makanan lalu Lanjutkan."}
              </p>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => setAutoScanEnabled(prev => !prev)}
                disabled={isAnalyzing || faceDetected}
                className="px-4 py-3 rounded-xl text-sm font-bold text-white backdrop-blur-sm border border-white/15 transition-opacity disabled:opacity-60"
                style={{ background: autoScanEnabled ? "rgba(15,23,42,0.7)" : `${BLUE}CC` }}
              >
                {autoScanEnabled ? "Jeda" : "Lanjutkan"}
              </button>
              <button onClick={stopCamera} className="px-4 py-3 rounded-xl text-sm font-bold text-white bg-black/55 backdrop-blur-sm border border-white/15">
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* State Hasil Analisis */}
      {result && !isAnalyzing && (
        <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="rounded-2xl border overflow-hidden" style={{ background: theme.cardBg, borderColor: theme.borderColor }}>
            <div className="flex items-start gap-4 p-5 border-b" style={{ borderColor: theme.borderColor }}>
              <img src={`${IMG_BASE}${result.image}`} alt="Scanned Food" className="w-24 h-24 rounded-xl object-cover shadow-sm" />
              <div className="flex-1">
                <div className="flex justify-between items-start gap-2">
                  <h2 className="text-lg font-black leading-tight" style={{ color: theme.textMain }}>{result.food_name}</h2>
                  <span className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold" style={{ background: statusCfg(result.status).bg, color: statusCfg(result.status).color }}>
                    {result.status}
                  </span>
                </div>
                <p className="text-xs font-bold mt-2" style={{ color: theme.textMuted }}>Kandungan Gizi Total:</p>
              </div>
            </div>

            <div className="p-5 border-b" style={{ borderColor: theme.borderColor }}>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <NutriBadge label="Kalori Total" value={result.calories} unit=" kcal" color={RED} theme={theme} />
                <NutriBadge label="Protein" value={result.protein} unit="g" color={BLUE} theme={theme} />
                <NutriBadge label="Karbohidrat" value={result.carbs} unit="g" color={AMBER} theme={theme} />
                <NutriBadge label="Lemak" value={result.fat} unit="g" color={PURPLE} theme={theme} />
              </div>
            </div>

            <div className="p-5">
              <div className="p-4 rounded-xl" style={{ background: theme.dark ? "#0F172A" : "#F8FAFC", borderLeft: `3px solid ${statusCfg(result.status).color}` }}>
                <p className="text-xs font-bold mb-1.5" style={{ color: statusCfg(result.status).color }}>💡 Rekomendasi MBG</p>
                <p className="text-sm leading-relaxed" style={{ color: theme.textMain }}>{result.recommendation}</p>
              </div>
            </div>
          </div>

          <button onClick={() => setResult(null)} className="w-full flex items-center justify-center gap-2 py-3 rounded-xl font-bold text-sm border transition-colors hover:opacity-80" style={{ borderColor: theme.borderColor, color: theme.textMuted }}>
            <RotateCcw size={15} /> Scan Paket Lain
          </button>
        </div>
      )}
    </div>
  );
}
