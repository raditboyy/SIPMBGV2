import { useState, useEffect } from "react";
import { History, Zap, RotateCcw, FlaskConical, Eye, Trash2, X, CheckCircle, AlertTriangle, XCircle } from "lucide-react";
import { BLUE, GREEN, AMBER, RED, PURPLE, ThemeProps } from "@/app/data/constants";
import { FoodScannerWidget } from "@/app/components/shared/FoodScannerWidget";
import api from "@/lib/api";
import { toast } from "sonner";

// ─── Types ────────────────────────────────────────────────────────────────────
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

const IMG_BASE = "http://localhost:3000";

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

/** Kartu riwayat */
function HistoryCard({ record, theme, onDelete, onDetail }: {
  record: AnalysisResult; theme: ThemeProps;
  onDelete: (id: number) => void; onDetail: (r: AnalysisResult) => void;
}) {
  const cfg = statusCfg(record.status);
  const StatusIcon = cfg.icon;

  return (
    <div className="rounded-2xl border overflow-hidden hover:shadow-md transition-shadow" style={{ background: theme.cardBg, borderColor: theme.borderColor }}>
      <div className="relative">
        <img
          src={`${IMG_BASE}${record.image}`}
          alt={record.food_name}
          className="w-full h-36 object-cover"
          onError={(e) => { (e.target as HTMLImageElement).src = "https://via.placeholder.com/300x144?text=🍽️"; }}
        />
        <span
          className="absolute top-2 right-2 flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold"
          style={{ background: cfg.bg, color: cfg.color, backdropFilter: "blur(8px)" }}
        >
          <StatusIcon size={11} /> {record.status}
        </span>
      </div>
      <div className="p-4">
        <h3 className="font-bold text-sm mb-0.5 truncate" style={{ color: theme.textMain }}>{record.food_name}</h3>
        <p className="text-xs mb-3" style={{ color: theme.textMuted }}>
          {new Date(record.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
          {" · "}{record.confidence}% confidence
        </p>
        <div className="grid grid-cols-3 gap-1.5 text-center text-xs mb-3">
          <div className="p-1.5 rounded-lg" style={{ background: `${RED}12` }}>
            <div className="font-black text-sm" style={{ color: RED }}>{record.calories}</div>
            <div style={{ color: theme.textMuted }}>kkal</div>
          </div>
          <div className="p-1.5 rounded-lg" style={{ background: `${BLUE}12` }}>
            <div className="font-black text-sm" style={{ color: BLUE }}>{record.protein}g</div>
            <div style={{ color: theme.textMuted }}>protein</div>
          </div>
          <div className="p-1.5 rounded-lg" style={{ background: `${AMBER}12` }}>
            <div className="font-black text-sm" style={{ color: AMBER }}>{record.carbs}g</div>
            <div style={{ color: theme.textMuted }}>karbo</div>
          </div>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => onDetail(record)}
            className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold transition-colors hover:opacity-80"
            style={{ background: `${BLUE}15`, color: BLUE }}
          >
            <Eye size={13} /> Detail
          </button>
          <button
            onClick={() => onDelete(record.id)}
            className="flex items-center justify-center w-9 rounded-xl transition-colors hover:opacity-80"
            style={{ background: `${RED}12`, color: RED }}
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}

/** Modal detail */
function DetailModal({ record, theme, onClose, onDelete }: {
  record: AnalysisResult; theme: ThemeProps;
  onClose: () => void; onDelete: (id: number) => void;
}) {
  const cfg = statusCfg(record.status);
  const StatusIcon = cfg.icon;
  const vitamins = record.vitamins?.split(",").map(s => s.trim()).filter(Boolean) || [];
  const minerals = record.minerals?.split(",").map(s => s.trim()).filter(Boolean) || [];

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div
        className="w-full max-w-lg rounded-2xl sm:rounded-2xl border shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
        style={{ background: theme.cardBg, borderColor: theme.borderColor }}
      >
        <div className="flex items-center justify-between p-4 border-b flex-shrink-0" style={{ borderColor: theme.borderColor }}>
          <h3 className="font-bold" style={{ color: theme.textMain }}>Detail Analisis</h3>
          <button onClick={onClose} className="p-1.5 rounded-full hover:bg-black/10 transition-colors">
            <X size={16} style={{ color: theme.textMuted }} />
          </button>
        </div>

        <div className="overflow-y-auto flex-1">
          <img
            src={`${IMG_BASE}${record.image}`}
            alt={record.food_name}
            className="w-full h-52 object-cover"
            onError={(e) => { (e.target as HTMLImageElement).src = "https://via.placeholder.com/600x208?text=🍽️"; }}
          />

          <div className="p-5 space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-xl font-black" style={{ color: theme.textMain }}>{record.food_name}</h2>
                <p className="text-sm" style={{ color: theme.textMuted }}>Confidence: {record.confidence}%</p>
              </div>
              <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold flex-shrink-0"
                style={{ background: cfg.bg, color: cfg.color }}>
                <StatusIcon size={12} /> {record.status}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <NutriBadge label="Kalori" value={record.calories} unit=" kkal" color={RED} theme={theme} />
              <NutriBadge label="Protein" value={record.protein} unit="g" color={BLUE} theme={theme} />
              <NutriBadge label="Karbohidrat" value={record.carbs} unit="g" color={AMBER} theme={theme} />
              <NutriBadge label="Lemak" value={record.fat} unit="g" color={PURPLE} theme={theme} />
            </div>

            {vitamins.length > 0 && (
              <div>
                <p className="text-xs font-bold mb-2" style={{ color: theme.textMain }}>Vitamin</p>
                <div className="flex flex-wrap gap-1.5">
                  {vitamins.map((v, i) => (
                    <span key={i} className="text-xs px-2.5 py-1 rounded-full" style={{ background: `${GREEN}15`, color: GREEN }}>{v}</span>
                  ))}
                </div>
              </div>
            )}

            {minerals.length > 0 && (
              <div>
                <p className="text-xs font-bold mb-2" style={{ color: theme.textMain }}>Mineral</p>
                <div className="flex flex-wrap gap-1.5">
                  {minerals.map((m, i) => (
                    <span key={i} className="text-xs px-2.5 py-1 rounded-full" style={{ background: `${AMBER}15`, color: AMBER }}>{m}</span>
                  ))}
                </div>
              </div>
            )}

            <div className="p-4 rounded-xl" style={{ background: theme.dark ? "#0F172A" : "#F8FAFC", borderLeft: `3px solid ${cfg.color}` }}>
              <p className="text-xs font-bold mb-1.5" style={{ color: cfg.color }}>💡 Rekomendasi</p>
              <p className="text-sm leading-relaxed" style={{ color: theme.textMain }}>{record.recommendation}</p>
            </div>

            <p className="text-xs text-center" style={{ color: theme.textMuted }}>
              Dianalisis pada {new Date(record.created_at).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
            </p>
          </div>
        </div>

        <div className="p-4 border-t flex gap-3 flex-shrink-0" style={{ borderColor: theme.borderColor }}>
          <button
            onClick={() => { onDelete(record.id); onClose(); }}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-colors hover:opacity-80"
            style={{ background: `${RED}15`, color: RED }}
          >
            <Trash2 size={14} /> Hapus
          </button>
          <button onClick={onClose} className="flex-1 py-2.5 rounded-xl text-sm font-bold transition-colors hover:opacity-80" style={{ background: BLUE, color: "#fff" }}>
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Main Page ─────────────────────────────────────────────────────────────────
export function AIPage({ theme }: { theme: ThemeProps }) {
  const [activeTab, setActiveTab] = useState<"analyze" | "history">("analyze");

  // History state
  const [history, setHistory] = useState<AnalysisResult[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [detailRecord, setDetailRecord] = useState<AnalysisResult | null>(null);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    if (activeTab === "history") fetchHistory();
  }, [activeTab]);

  const fetchHistory = async () => {
    setHistoryLoading(true);
    try {
      const res = await api.get("/ai/history");
      setHistory(res.data.records || []);
    } catch {
      toast.error("Gagal memuat riwayat.");
    } finally {
      setHistoryLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Hapus riwayat analisis ini?")) return;
    try {
      await api.delete(`/ai/${id}`);
      toast.success("Riwayat dihapus.");
      setHistory(prev => prev.filter(r => r.id !== id));
    } catch {
      toast.error("Gagal menghapus.");
    }
  };

  return (
    <main className="min-h-screen pt-24 pb-16 animate-in fade-in" style={{ background: theme.bg }}>
      <div className="max-w-2xl mx-auto px-4 sm:px-6">

        {/* Tabs */}
        <div className="flex rounded-xl overflow-hidden border mb-6 flex-shrink-0" style={{ borderColor: theme.borderColor }}>
          {[
            { key: "analyze", label: "Scan Baru", icon: Zap },
            { key: "history", label: "Riwayat Scan", icon: History },
          ].map(tab => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as any)}
              className="flex-1 flex items-center justify-center gap-2 py-3 text-sm font-semibold transition-colors"
              style={{
                background: activeTab === tab.key ? BLUE : "transparent",
                color: activeTab === tab.key ? "#fff" : theme.textMuted,
              }}
            >
              <tab.icon size={15} />
              {tab.label}
            </button>
          ))}
        </div>

        {/* ─── TAB ANALISIS ────────────────────────────────────────────────── */}
        {activeTab === "analyze" && (
          <div className="space-y-4">
            <FoodScannerWidget theme={theme} />
          </div>
        )}

        {/* ─── TAB RIWAYAT ─────────────────────────────────────────────────── */}
        {activeTab === "history" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold" style={{ color: theme.textMuted }}>
                {history.length} paket MBG tersimpan
              </p>
              <button
                onClick={fetchHistory}
                className="flex items-center gap-1.5 text-xs font-semibold hover:opacity-70 transition-opacity"
                style={{ color: BLUE }}
              >
                <RotateCcw size={13} /> Muat Ulang
              </button>
            </div>

            {historyLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[1, 2, 3, 4].map(i => (
                  <div key={i} className="rounded-2xl border animate-pulse overflow-hidden" style={{ background: theme.cardBg, borderColor: theme.borderColor }}>
                    <div className="h-36" style={{ background: theme.dark ? "#334155" : "#E2E8F0" }} />
                    <div className="p-4 space-y-2">
                      <div className="h-4 w-3/4 rounded" style={{ background: theme.dark ? "#1E293B" : "#F1F5F9" }} />
                      <div className="h-3 w-1/2 rounded" style={{ background: theme.dark ? "#1E293B" : "#F1F5F9" }} />
                    </div>
                  </div>
                ))}
              </div>
            ) : history.length === 0 ? (
              <div className="text-center py-16 rounded-2xl border" style={{ background: theme.cardBg, borderColor: theme.borderColor }}>
                <FlaskConical size={48} style={{ color: theme.textMuted }} className="mx-auto mb-3 opacity-40" />
                <p className="font-bold text-lg mb-1" style={{ color: theme.textMain }}>Belum Ada Riwayat</p>
                <p className="text-sm mb-4" style={{ color: theme.textMuted }}>Mulai scan paket makanan untuk melihat riwayatnya di sini.</p>
                <button
                  onClick={() => setActiveTab("analyze")}
                  className="px-6 py-2.5 rounded-xl font-bold text-white text-sm hover:opacity-90 transition-opacity"
                  style={{ background: BLUE }}
                >
                  Scan Sekarang
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {history.map(record => (
                  <HistoryCard
                    key={record.id}
                    record={record}
                    theme={theme}
                    onDelete={handleDelete}
                    onDetail={setDetailRecord}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Detail Modal */}
      {detailRecord && (
        <DetailModal
          record={detailRecord}
          theme={theme}
          onClose={() => setDetailRecord(null)}
          onDelete={(id) => { handleDelete(id); fetchHistory(); }}
        />
      )}
    </main>
  );
}