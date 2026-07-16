import { Search, MapPin, CheckCircle, Navigation, Clock } from "lucide-react";
import { BLUE, GREEN, SLATE, AMBER, ThemeProps } from "@/app/data/constants";
import { DUMMY_SPPG_LIST } from "@/app/data/dummyTrackingData";
import { useState } from "react";

interface TrackingSidebarProps {
  theme: ThemeProps;
  onSelectSppg: (lat: number, lng: number) => void;
  activeFilter: string;
  setActiveFilter: (filter: string) => void;
}

export function TrackingSidebar({ theme, onSelectSppg, activeFilter, setActiveFilter }: TrackingSidebarProps) {
  const [search, setSearch] = useState("");

  const filteredSppg = DUMMY_SPPG_LIST.filter(s => 
    s.name.toLowerCase().includes(search.toLowerCase()) || 
    s.city.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="w-full lg:w-80 flex flex-col h-full border-r transition-colors duration-300" style={{ background: theme.cardBg, borderColor: theme.borderColor }}>
      {/* Header & Search */}
      <div className="p-4 border-b" style={{ borderColor: theme.borderColor }}>
        <h2 className="font-bold text-lg mb-4" style={{ color: theme.textMain }}>Pelacakan Distribusi</h2>
        <div className="relative">
          <input 
            type="text" 
            placeholder="Cari SPPG atau Kota..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-sm rounded-lg border outline-none transition-colors"
            style={{ 
              background: theme.dark ? "rgba(255,255,255,0.05)" : "#F8FAFC",
              borderColor: theme.borderColor,
              color: theme.textMain
            }}
          />
          <Search size={16} className="absolute left-3 top-2.5" style={{ color: theme.textMuted }} />
        </div>
      </div>

      {/* Filters */}
      <div className="p-4 border-b flex gap-2 overflow-x-auto no-scrollbar" style={{ borderColor: theme.borderColor }}>
        {["Semua", "Sedang Jalan", "Tiba", "Delay"].map(filter => {
          const isActive = activeFilter === filter;
          return (
            <button
              key={filter}
              onClick={() => setActiveFilter(filter)}
              className="px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors"
              style={{
                background: isActive ? BLUE : (theme.dark ? "rgba(255,255,255,0.05)" : "#F1F5F9"),
                color: isActive ? "white" : theme.textMuted
              }}
            >
              {filter}
            </button>
          )
        })}
      </div>

      {/* SPPG List */}
      <div className="flex-1 overflow-y-auto">
        <div className="p-2 space-y-1">
          {filteredSppg.length > 0 ? (
            filteredSppg.map((sppg) => (
              <div 
                key={sppg.id}
                onClick={() => onSelectSppg(sppg.lat, sppg.lng)}
                className="p-3 rounded-xl cursor-pointer transition-colors group"
                style={{ hover: { background: theme.dark ? "rgba(37,99,235,0.1)" : "#EFF6FF" } } as any}
                // Tailwind hover for simplicity in React inline style:
                onMouseEnter={(e) => e.currentTarget.style.background = theme.dark ? "rgba(37,99,235,0.1)" : "#EFF6FF"}
                onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}
              >
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: theme.dark ? "rgba(255,255,255,0.05)" : "#F1F5F9" }}>
                    <MapPin size={14} style={{ color: sppg.status === "Beroperasi" ? GREEN : SLATE }} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm group-hover:text-blue-500 transition-colors" style={{ color: theme.textMain }}>{sppg.name}</h3>
                    <p className="text-xs mt-0.5" style={{ color: theme.textMuted }}>{sppg.city}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <span className="text-[10px] px-1.5 py-0.5 rounded font-medium" 
                        style={{ 
                          background: sppg.status === "Beroperasi" ? "rgba(22, 163, 74, 0.1)" : "rgba(100, 116, 139, 0.1)",
                          color: sppg.status === "Beroperasi" ? GREEN : SLATE 
                        }}>
                        {sppg.status}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center p-6 text-sm" style={{ color: theme.textMuted }}>
              Tidak ada SPPG yang sesuai pencarian.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
