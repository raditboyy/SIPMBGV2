import { useEffect, useState, useRef } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import MarkerClusterGroup from "react-leaflet-cluster";
import "leaflet/dist/leaflet.css";

import { ThemeProps, BLUE, GREEN, RED, AMBER, SLATE } from "@/app/data/constants";
import { DUMMY_SPPG_LIST, DUMMY_VEHICLES, DummyVehicle } from "@/app/data/dummyTrackingData";
import { Navigation, MapPin, Package, Clock, Truck } from "lucide-react";
import { renderToString } from "react-dom/server";

// Fix default leaflet icons
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

// Custom Icons
const createSppgIcon = (isActive: boolean) => L.divIcon({
  className: "custom-marker",
  html: `
    <div style="width: 24px; height: 24px; border-radius: 50%; background: ${BLUE}; border: 3px solid white; box-shadow: 0 2px 4px rgba(0,0,0,0.3); position: relative;">
      ${isActive ? `<div style="position: absolute; inset: -4px; border-radius: 50%; border: 2px solid ${BLUE}; animation: pulse 1.5s infinite;"></div>` : ''}
    </div>
  `,
  iconSize: [24, 24],
  iconAnchor: [12, 12]
});

const getVehicleColor = (status: string) => {
  if (status === "Tiba di SPPG") return GREEN;
  if (status === "Delay") return RED;
  return AMBER; // Dalam Perjalanan
};

const createVehicleIcon = (status: string) => L.divIcon({
  className: "vehicle-marker",
  html: renderToString(
    <div style={{
      width: '28px', height: '28px', borderRadius: '50%',
      background: 'white', border: `2px solid ${getVehicleColor(status)}`,
      boxShadow: '0 2px 4px rgba(0,0,0,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center'
    }}>
      <Truck size={14} color={getVehicleColor(status)} />
    </div>
  ),
  iconSize: [28, 28],
  iconAnchor: [14, 14]
});

// Component to handle FlyTo when selecting SPPG from Sidebar
function MapController({ center }: { center: [number, number] | null }) {
  const map = useMap();
  useEffect(() => {
    if (center) {
      map.flyTo(center, 13, { duration: 1.5 });
    }
  }, [center, map]);
  return null;
}

interface TrackingMapProps {
  theme: ThemeProps;
  selectedCoord: [number, number] | null;
  activeFilter: string;
}

export function TrackingMap({ theme, selectedCoord, activeFilter }: TrackingMapProps) {
  // State for simulated vehicles
  const [vehicles, setVehicles] = useState<DummyVehicle[]>(DUMMY_VEHICLES);

  // Simulate vehicle movement
  useEffect(() => {
    const interval = setInterval(() => {
      setVehicles(prev => prev.map(v => {
        if (v.status === "Tiba di SPPG") return v;
        
        // Simulasikan pergerakan lambat mendekati SPPG
        let newProgress = v.progress + 0.005;
        let newStatus = v.status;
        
        if (newProgress >= 1) {
          newProgress = 1;
          newStatus = "Tiba di SPPG";
        }

        // Hitung interpolasi posisi (sederhana)
        const currentLat = v.baseLat + (v.headingLat - v.baseLat) * newProgress;
        const currentLng = v.baseLng + (v.headingLng - v.baseLng) * newProgress;

        return {
          ...v,
          lat: currentLat,
          lng: currentLng,
          progress: newProgress,
          status: newStatus
        };
      }));
    }, 2000); // Update setiap 2 detik

    return () => clearInterval(interval);
  }, []);

  const mapTileUrl = theme.dark 
    ? "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
    : "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png";

  const filteredVehicles = vehicles.filter(v => {
    if (activeFilter === "Semua") return true;
    if (activeFilter === "Sedang Jalan") return v.status === "Dalam Perjalanan";
    return v.status === activeFilter;
  });

  return (
    <div className="relative w-full h-full">
      <MapContainer 
        center={[-2.5489, 118.0149]} 
        zoom={5} 
        style={{ width: "100%", height: "100%", background: theme.dark ? "#0f172a" : "#e2e8f0" }}
        zoomControl={false}
      >
        <TileLayer url={mapTileUrl} />
        
        <MapController center={selectedCoord} />

        {/* SPPG Clusters */}
        <MarkerClusterGroup chunkedLoading maxClusterRadius={40}>
          {DUMMY_SPPG_LIST.map((sppg) => (
            <Marker 
              key={sppg.id} 
              position={[sppg.lat, sppg.lng]}
              icon={createSppgIcon(sppg.status === "Beroperasi")}
            >
              <Popup className="custom-popup" closeButton={false}>
                <div className="p-1 min-w-[200px]" style={{ color: theme.textMain }}>
                  <h3 className="font-bold text-sm mb-1">{sppg.name}</h3>
                  <p className="text-xs text-slate-500 mb-3">{sppg.address}</p>
                  
                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between items-center pb-2 border-b">
                      <span className="text-slate-500">Status</span>
                      <span className="font-semibold" style={{ color: sppg.status === "Beroperasi" ? GREEN : SLATE }}>
                        {sppg.status}
                      </span>
                    </div>
                    <div className="flex justify-between items-center pb-2 border-b">
                      <span className="text-slate-500">Kapasitas</span>
                      <span className="font-semibold">{sppg.packages.toLocaleString()} paket</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-500">Kendaraan Aktif</span>
                      <span className="font-semibold text-blue-600">
                        {vehicles.filter(v => v.targetSppgId === sppg.id).length} Unit
                      </span>
                    </div>
                  </div>
                </div>
              </Popup>
            </Marker>
          ))}
        </MarkerClusterGroup>

        {/* Vehicle Markers */}
        {filteredVehicles.map(v => (
          <Marker
            key={v.id}
            position={[v.lat, v.lng]}
            icon={createVehicleIcon(v.status)}
            zIndexOffset={1000} // Kendaraan di atas SPPG
          >
            <Popup className="custom-popup" closeButton={false}>
              <div className="p-1 min-w-[200px]" style={{ color: theme.textMain }}>
                <div className="flex items-center gap-2 mb-2">
                  <Truck size={16} color={getVehicleColor(v.status)} />
                  <h3 className="font-bold text-sm">{v.plate}</h3>
                </div>
                
                <div className="space-y-2 text-xs">
                  <div className="flex items-center gap-2 text-slate-500">
                    <div className="w-2 h-2 rounded-full" style={{ background: getVehicleColor(v.status) }}></div>
                    <span className="font-medium" style={{ color: getVehicleColor(v.status) }}>{v.status}</span>
                  </div>
                  
                  <div className="flex items-center gap-2 pt-2 border-t">
                    <MapPin size={12} className="text-slate-400" />
                    <span>Tujuan: <span className="font-medium">{DUMMY_SPPG_LIST.find(s => s.id === v.targetSppgId)?.name}</span></span>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Clock size={12} className="text-slate-400" />
                    <span>ETA: <span className="font-medium">{v.eta}</span></span>
                  </div>
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      {/* Floating Info Panel */}
      <div 
        className="absolute bottom-6 right-6 z-[400] rounded-xl shadow-xl border p-4 backdrop-blur-md"
        style={{ background: theme.dark ? "rgba(30,41,59,0.85)" : "rgba(255,255,255,0.9)", borderColor: theme.borderColor }}
      >
        <h3 className="text-xs font-bold uppercase tracking-wider mb-3" style={{ color: theme.textMuted }}>Ringkasan Operasional</h3>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <div className="text-slate-500 text-xs">Total SPPG</div>
            <div className="font-bold text-lg" style={{ color: theme.textMain }}>{DUMMY_SPPG_LIST.length}</div>
          </div>
          <div>
            <div className="text-slate-500 text-xs">Aktif</div>
            <div className="font-bold text-lg" style={{ color: BLUE }}>{DUMMY_SPPG_LIST.filter(s => s.status === "Beroperasi").length}</div>
          </div>
          <div>
            <div className="text-slate-500 text-xs">Sedang Jalan</div>
            <div className="font-bold text-lg" style={{ color: AMBER }}>{vehicles.filter(v => v.status === "Dalam Perjalanan").length}</div>
          </div>
          <div>
            <div className="text-slate-500 text-xs">Tiba di Lokasi</div>
            <div className="font-bold text-lg" style={{ color: GREEN }}>{vehicles.filter(v => v.status === "Tiba di SPPG").length}</div>
          </div>
        </div>
      </div>

      <style dangerouslySetInnerHTML={{__html: `
        .leaflet-popup-content-wrapper {
          background: ${theme.cardBg} !important;
          color: ${theme.textMain} !important;
          border: 1px solid ${theme.borderColor} !important;
          box-shadow: 0 10px 25px -5px rgba(0,0,0,0.2) !important;
          border-radius: 12px !important;
        }
        .leaflet-popup-tip {
          background: ${theme.cardBg} !important;
          border: 1px solid ${theme.borderColor} !important;
        }
        @keyframes pulse {
          0% { transform: scale(1); opacity: 0.8; }
          50% { transform: scale(1.5); opacity: 0; }
          100% { transform: scale(1); opacity: 0; }
        }
      `}} />
    </div>
  );
}
