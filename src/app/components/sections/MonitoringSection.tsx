import { useState, useMemo } from "react";
import { Search, Filter, Download, Clock, AlertTriangle, Check } from "lucide-react";
import { BLUE, GREEN, AMBER, RED, ThemeProps, tableData } from "@/app/data/constants";

export function MonitoringSection({ theme }: { theme: ThemeProps }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  // Filter data based on search
  const filteredData = useMemo(() => {
    return tableData.filter(item => 
      item.sekolah.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.menu.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [searchQuery]);

  // Paginate filtered data
  const totalPages = Math.ceil(filteredData.length / itemsPerPage) || 1;
  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredData.slice(start, start + itemsPerPage);
  }, [filteredData, currentPage]);

  return (
    <section id="monitoring" className="py-16 sm:py-24 border-y border-slate-200 dark:border-slate-800" style={{ background: theme.dark ? "#0B1120" : "#F8FAFC" }}>
      <div className="max-w-screen-xl mx-auto px-4 sm:px-6">
        
        {/* Header & Controls */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between mb-8 sm:mb-10 gap-6">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold mb-4 tracking-wide uppercase"
              style={{ background: theme.dark ? "rgba(37,99,235,0.15)" : "#EFF6FF", color: BLUE }}>
              📊 Monitoring Real-time
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-3" style={{ color: theme.textMain }}>
              Dashboard Monitoring Nasional
            </h2>
            <p className="text-sm sm:text-base leading-relaxed" style={{ color: theme.textMuted }}>
              Pantau status distribusi, kualitas menu, dan hasil analisis AI per sekolah. Data diperbarui otomatis secara real-time.
            </p>
          </div>
          
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto">
            {/* Search Input */}
            <div className="relative flex-1 sm:w-64">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search size={16} style={{ color: theme.textMuted }} aria-hidden="true" />
              </div>
              <input
                type="text"
                id="search-school"
                placeholder="Cari sekolah atau menu..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1); // Reset page on search
                }}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500"
                style={{ 
                  background: theme.cardBg, 
                  borderColor: theme.borderColor, 
                  color: theme.textMain,
                }}
                aria-label="Cari sekolah"
              />
            </div>
            
            <div className="flex gap-3">
              <button className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-semibold transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500"
                style={{ background: theme.cardBg, borderColor: theme.borderColor, color: theme.textMain }}>
                <Filter size={16} />
                <span>Filter</span>
              </button>
              <button className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white transition-colors hover:opacity-90 shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500"
                style={{ background: BLUE }}>
                <Download size={16} />
                <span className="hidden sm:inline">Export</span>
              </button>
            </div>
          </div>
        </div>

        {/* Table Container */}
        <div className="rounded-2xl border overflow-hidden shadow-sm" style={{ background: theme.cardBg, borderColor: theme.borderColor }}>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left whitespace-nowrap min-w-[800px]">
              <caption className="sr-only">Data status distribusi makanan per sekolah</caption>
              <thead>
                <tr style={{ background: theme.dark ? "#0F172A" : "#F8FAFC", borderBottom: `1px solid ${theme.borderColor}` }}>
                  {["Sekolah", "Menu Hari Ini", "Skor Gizi AI", "Distribusi", "Status", "Validasi AI", "Waktu"].map((h, i) => (
                    <th key={h} scope="col" className={`px-5 py-4 text-xs font-bold uppercase tracking-wider ${i === 0 ? 'rounded-tl-2xl' : ''}`}
                      style={{ color: theme.textMuted }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {paginatedData.length > 0 ? (
                  paginatedData.map((row, i) => (
                    <tr key={i} className="border-b transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/30"
                      style={{ borderColor: theme.borderColor }}>
                      <td className="px-5 py-4 font-bold" style={{ color: theme.textMain }}>{row.sekolah}</td>
                      <td className="px-5 py-4 text-sm" style={{ color: theme.textMuted }}>
                        <div className="truncate max-w-[180px]" title={row.menu}>{row.menu}</div>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="h-2 w-20 rounded-full overflow-hidden shadow-inner" style={{ background: theme.dark ? "#0F172A" : "#F1F5F9" }}>
                            <div className="h-full rounded-full transition-all duration-1000" style={{ width: `${row.skor}%`, background: row.skor >= 90 ? GREEN : AMBER }}></div>
                          </div>
                          <span className="font-bold text-xs w-6" style={{ color: row.skor >= 90 ? GREEN : AMBER }}>{row.skor}</span>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-sm font-semibold" style={{ color: theme.textMain }}>{row.distribusi}</td>
                      <td className="px-5 py-4">
                        <span className="px-2.5 py-1 rounded-md text-[11px] font-bold uppercase tracking-wider"
                          style={{
                            background: row.status === "Selesai" ? (theme.dark ? "rgba(22,163,74,0.15)" : "#DCFCE7") : 
                                        row.status === "Dalam Proses" ? (theme.dark ? "rgba(37,99,235,0.15)" : "#DBEAFE") : 
                                        (theme.dark ? "rgba(220,38,38,0.15)" : "#FEE2E2"),
                            color: row.status === "Selesai" ? GREEN : row.status === "Dalam Proses" ? BLUE : RED,
                            border: `1px solid ${row.status === "Selesai" ? GREEN : row.status === "Dalam Proses" ? BLUE : RED}40`
                          }}>
                          {row.status}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-1.5">
                          {row.ai.includes("⚠") ? <AlertTriangle size={14} style={{ color: AMBER }} /> : <Check size={14} style={{ color: GREEN }} />}
                          <span className="text-xs font-bold" style={{ color: row.ai.includes("⚠") ? AMBER : GREEN }}>{row.ai.replace(/⚠|✓/g, '').trim()}</span>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-1.5 text-xs font-medium" style={{ color: theme.textMuted }}>
                          <Clock size={12} />
                          {row.waktu}
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={7} className="px-5 py-12 text-center text-sm" style={{ color: theme.textMuted }}>
                      Tidak ada data yang cocok dengan pencarian "{searchQuery}"
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          
          {/* Pagination Footer */}
          <div className="px-5 py-4 flex flex-col sm:flex-row items-center justify-between gap-4 border-t" style={{ borderColor: theme.borderColor, background: theme.dark ? "#0F172A" : "#F8FAFC" }}>
            <span className="text-xs font-medium" style={{ color: theme.textMuted }}>
              Menampilkan {paginatedData.length > 0 ? (currentPage - 1) * itemsPerPage + 1 : 0} - {Math.min(currentPage * itemsPerPage, filteredData.length)} dari {filteredData.length} sekolah
            </span>
            <div className="flex items-center gap-1.5">
              <button 
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold disabled:opacity-50 transition-colors"
                style={{ color: theme.textMain, border: `1px solid ${theme.borderColor}`, background: theme.cardBg }}>
                Prev
              </button>
              
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button 
                  key={p} 
                  onClick={() => setCurrentPage(p)}
                  aria-label={`Ke halaman ${p}`}
                  aria-current={currentPage === p ? "page" : undefined}
                  className="w-8 h-8 rounded-lg text-xs font-bold transition-colors"
                  style={{
                    background: currentPage === p ? BLUE : "transparent",
                    color: currentPage === p ? "white" : theme.textMuted,
                    border: `1px solid ${currentPage === p ? BLUE : 'transparent'}`
                  }}>
                  {p}
                </button>
              ))}
              
              <button 
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold disabled:opacity-50 transition-colors"
                style={{ color: theme.textMain, border: `1px solid ${theme.borderColor}`, background: theme.cardBg }}>
                Next
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
