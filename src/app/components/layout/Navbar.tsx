import { Bell, Sun, Moon, Menu, X as CloseX } from "lucide-react";
import { NAV_LINKS, notifications, BLUE, RED, AMBER, GREEN, PURPLE, SLATE, ThemeProps } from "@/app/data/constants";
import { useClickOutside } from "@/app/hooks/useClickOutside";
import { useState } from "react";
import { useNavigate, useLocation } from "react-router";

interface NavbarProps {
  theme: ThemeProps;
  activeNav: string;
  setActiveNav: (nav: string) => void;
  dark: boolean;
  setDark: (d: boolean) => void;
}

export function Navbar({ theme, activeNav, setActiveNav, dark, setDark }: NavbarProps) {
  const [notifOpen, setNotifOpen] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  // Close dropdowns when clicking outside
  const notifRef = useClickOutside<HTMLDivElement>(() => setNotifOpen(false), notifOpen);
  const mobileMenuRef = useClickOutside<HTMLDivElement>(() => setMobileMenu(false), mobileMenu);

  const handleNavClick = (link: any) => {
    setActiveNav(link.label);
    setMobileMenu(false);
    
    // Pindah Halaman
    if (link.path) {
      navigate(link.path);
      return;
    }
    
    // Scroll Section
    if (location.pathname !== "/") {
      navigate("/");
      // Need a slight delay for the DOM to render the dashboard before scrolling
      setTimeout(() => {
        const section = document.getElementById(link.sectionId);
        if (section) {
          const yOffset = -80;
          const y = section.getBoundingClientRect().top + window.scrollY + yOffset;
          window.scrollTo({ top: y, behavior: 'smooth' });
        }
      }, 100);
      return;
    }

    // Smooth scroll if already on dashboard
    const section = document.getElementById(link.sectionId);
    if (section) {
      const yOffset = -80; // Account for sticky navbar
      const y = section.getBoundingClientRect().top + window.scrollY + yOffset;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  };

  const handleLogoClick = () => {
    if (location.pathname !== "/") {
      navigate("/");
    }
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const handleAccountClick = () => {
    navigate("/account");
    setMobileMenu(false);
  };

  return (
    <div className="fixed top-0 left-0 right-0 z-50 pt-4 px-4 sm:px-6 w-full max-w-screen-xl mx-auto pointer-events-none transition-all duration-300">
      <nav 
        className="pointer-events-auto rounded-2xl border shadow-lg transition-colors duration-300" 
        role="navigation"
        aria-label="Menu utama"
        style={{
          background: dark ? "rgba(15,23,42,0.85)" : "rgba(255,255,255,0.85)",
          borderColor: theme.borderColor,
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)"
        }}
      >
        <div className="px-5 sm:px-6 flex items-center justify-between h-16 gap-4 sm:gap-8">
        {/* Logo */}
        <div className="flex items-center gap-2.5 flex-shrink-0 cursor-pointer hover:opacity-80 transition-opacity" onClick={handleLogoClick}>
          <div className="w-9 h-9 rounded-xl flex items-center justify-center font-black text-white text-sm shadow-md"
            style={{ background: `linear-gradient(135deg, ${BLUE} 0%, #1D4ED8 100%)` }}>
            S
          </div>
          <div>
            <div className="font-bold text-sm leading-tight cursor-pointer" style={{ color: theme.textMain }}>SIPMBG</div>
            <div className="text-xs leading-tight cursor-pointer" style={{ color: theme.textMuted }}>MBG Platform</div>
          </div>
        </div>

        {/* Desktop Nav */}
        <div className="hidden lg:flex items-center gap-1">
          {NAV_LINKS.map(link => {
            const isActive = (activeNav === link.label) || (link.path && location.pathname === link.path);
            
            return (
            <button 
              key={link.label} 
              onClick={() => handleNavClick(link)}
              aria-label={`Ke bagian ${link.label}`}
              className="cursor-pointer px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all focus-visible:outline-2 focus-visible:outline-offset-2 hover:opacity-80"
              style={{
                background: isActive ? (dark ? "rgba(37,99,235,0.2)" : "#EFF6FF") : "transparent",
                color: isActive ? BLUE : theme.textMuted,
                fontWeight: isActive ? 600 : 400,
                outlineColor: BLUE
              }}>
              {link.label}
            </button>
            )
          })}
        </div>

        {/* Right controls */}
        <div className="flex items-center gap-2 relative">
          {/* Notification */}
          <div className="relative" ref={notifRef}>
            <button 
              onClick={() => setNotifOpen(!notifOpen)}
              aria-label="Buka notifikasi"
              aria-expanded={notifOpen}
              className="cursor-pointer relative w-9 h-9 rounded-xl flex items-center justify-center transition-all focus-visible:outline-2 focus-visible:outline-offset-2 hover:opacity-80"
              style={{ background: dark ? "rgba(255,255,255,0.06)" : "#F1F5F9", outlineColor: BLUE }}>
              <Bell size={16} style={{ color: theme.textMuted }} />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full border-2" 
                style={{ background: RED, borderColor: dark ? "rgba(15,23,42,1)" : "rgba(255,255,255,1)" }}></span>
            </button>
            {notifOpen && (
              <div 
                className="absolute right-0 top-12 rounded-2xl shadow-2xl border p-4 w-80 z-50 origin-top-right animate-in fade-in zoom-in-95 duration-200"
                style={{ background: theme.cardBg, borderColor: theme.borderColor }}>
                <div className="font-semibold mb-3 flex items-center justify-between" style={{ color: theme.textMain }}>
                  <span>Notifikasi Terbaru</span>
                  <span className="text-xs font-normal cursor-pointer hover:underline" style={{ color: BLUE }}>Tandai sudah dibaca</span>
                </div>
                <div className="max-h-80 overflow-y-auto pr-1 space-y-1">
                  {notifications.slice(0, 4).map((n, i) => (
                    <div key={i} className="flex gap-3 py-2.5 border-b last:border-0 hover:bg-slate-50 dark:hover:bg-slate-800/50 p-2 -mx-2 rounded-lg cursor-pointer transition-colors" 
                      style={{ borderColor: theme.borderColor }}>
                      <div className="w-2 h-2 rounded-full mt-1.5 flex-shrink-0"
                        style={{ background: n.tipe === "critical" ? RED : n.tipe === "warning" ? AMBER : GREEN }}></div>
                      <div>
                        <div className="text-xs leading-relaxed" style={{ color: theme.textMain }}>{n.pesan}</div>
                        <div className="text-xs mt-1" style={{ color: theme.textMuted }}>{n.waktu}</div>
                      </div>
                    </div>
                  ))}
                </div>
                <button className="cursor-pointer w-full text-center text-xs mt-2 pt-2 border-t font-semibold hover:underline"
                  style={{ color: BLUE, borderColor: theme.borderColor }}>
                  Lihat Semua Notifikasi
                </button>
              </div>
            )}
          </div>

          {/* Dark mode */}
          <button 
            onClick={() => setDark(!dark)}
            aria-label={dark ? "Ganti ke mode terang" : "Ganti ke mode gelap"}
            className="cursor-pointer w-9 h-9 rounded-xl flex items-center justify-center transition-all focus-visible:outline-2 focus-visible:outline-offset-2 hover:opacity-80"
            style={{ background: dark ? "rgba(255,255,255,0.06)" : "#F1F5F9", outlineColor: BLUE }}>
            {dark ? <Sun size={16} style={{ color: "#FCD34D" }} /> : <Moon size={16} style={{ color: theme.textMuted }} />}
          </button>

          {/* Profile */}
          <div onClick={handleAccountClick} className="hidden sm:flex items-center gap-2.5 pl-2 ml-1 border-l cursor-pointer hover:opacity-80 transition-opacity group" style={{ borderColor: theme.borderColor }}>
            <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold shadow-sm transition-transform group-hover:scale-105"
              style={{ background: `linear-gradient(135deg, ${BLUE} 0%, ${PURPLE} 100%)` }}>
              A
            </div>
            <div className="hidden md:block">
              <div className="text-sm font-semibold leading-tight cursor-pointer" style={{ color: theme.textMain }}>Admin MBG</div>
              <div className="text-xs leading-tight cursor-pointer" style={{ color: theme.textMuted }}>Kemendikbud RI</div>
            </div>
          </div>

          {/* Mobile menu toggle */}
          <div ref={mobileMenuRef} className="lg:hidden">
            <button 
              className="cursor-pointer w-9 h-9 rounded-xl flex items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2 hover:opacity-80"
              aria-label="Toggle menu"
              aria-expanded={mobileMenu}
              style={{ background: dark ? "rgba(255,255,255,0.06)" : "#F1F5F9", outlineColor: BLUE }}
              onClick={() => setMobileMenu(!mobileMenu)}>
              {mobileMenu ? <CloseX size={16} style={{ color: theme.textMuted }} /> : <Menu size={16} style={{ color: theme.textMuted }} />}
            </button>
            
            {/* Mobile nav drawer */}
            {mobileMenu && (
              <div 
                className="absolute top-12 right-0 w-48 mt-2 rounded-xl border shadow-xl overflow-hidden animate-in fade-in slide-in-from-top-2 z-50" 
                style={{ borderColor: theme.borderColor, background: theme.cardBg }}>
                <div className="flex flex-col">
                  {NAV_LINKS.map(link => {
                    const isActive = (activeNav === link.label) || (link.path && location.pathname === link.path);
                    return (
                      <button 
                        key={link.label} 
                        onClick={() => handleNavClick(link)}
                        className="cursor-pointer text-left px-4 py-3 text-sm font-medium transition-colors hover:opacity-80"
                        style={{ 
                          color: isActive ? BLUE : theme.textMuted, 
                          background: isActive ? (dark ? "rgba(37,99,235,0.1)" : "#EFF6FF") : "transparent" 
                        }}>
                        {link.label}
                      </button>
                    )
                  })}
                  
                  {/* Mobile Profile Area */}
                  <div onClick={handleAccountClick} className="cursor-pointer sm:hidden border-t px-4 py-3 flex items-center gap-3 mt-1 hover:bg-slate-50 dark:hover:bg-slate-800" style={{ borderColor: theme.borderColor }}>
                    <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold"
                      style={{ background: `linear-gradient(135deg, ${BLUE} 0%, ${PURPLE} 100%)` }}>
                      A
                    </div>
                    <div>
                      <div className="text-sm font-semibold leading-tight cursor-pointer" style={{ color: theme.textMain }}>Admin MBG</div>
                      <div className="text-xs leading-tight cursor-pointer" style={{ color: theme.textMuted }}>Pengaturan Akun</div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  </div>
  );
}
