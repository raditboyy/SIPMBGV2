import { useState, useEffect } from "react";
import { ThemeProps } from "@/app/data/constants";
import { TrackingSidebar } from "@/app/components/tracking/TrackingSidebar";
import { TrackingMap } from "@/app/components/tracking/TrackingMap";

export function TrackingPage({ theme }: { theme: ThemeProps }) {
  const [selectedCoord, setSelectedCoord] = useState<[number, number] | null>(null);
  const [activeFilter, setActiveFilter] = useState("Semua");

  useEffect(() => {
    // Scroll to top on mount
    window.scrollTo(0, 0);
  }, []);

  return (
    <main className="w-full h-[calc(100vh-64px)] pt-16 animate-in fade-in duration-500 flex flex-col lg:flex-row overflow-hidden" style={{ background: theme.bg }}>
      {/* Sidebar for Desktop, Stacked for Mobile */}
      <div className="w-full lg:w-80 h-1/2 lg:h-full flex-shrink-0 z-10 shadow-lg">
        <TrackingSidebar 
          theme={theme} 
          onSelectSppg={(lat, lng) => setSelectedCoord([lat, lng])}
          activeFilter={activeFilter}
          setActiveFilter={setActiveFilter}
        />
      </div>

      {/* Main Map Area */}
      <div className="flex-1 h-1/2 lg:h-full relative z-0">
        <TrackingMap 
          theme={theme} 
          selectedCoord={selectedCoord} 
          activeFilter={activeFilter}
        />
      </div>
    </main>
  );
}
