import { useState, useEffect } from "react";
import { Routes, Route } from "react-router";
import { getTheme, NAV_LINKS } from "./data/constants";

// Layout & Shared
import { Navbar } from "./components/layout/Navbar";
import { Footer } from "./components/layout/Footer";
import { ScrollToTop } from "./components/shared/ScrollToTop";

// Pages
import { DashboardPage } from "./pages/DashboardPage";
import { AccountPage } from "./pages/AccountPage";
import { FeedbackPage } from "./pages/FeedbackPage";
import { TrackingPage } from "./pages/TrackingPage";

export default function App() {
  const [dark, setDark] = useState(false);
  const [activeNav, setActiveNav] = useState(NAV_LINKS[0].label);

  const theme = getTheme(dark);

  // Sync dark mode class on document element for tailwind
  useEffect(() => {
    if (dark) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [dark]);

  return (
    <div 
      className={`min-h-screen transition-colors duration-300 antialiased flex flex-col ${dark ? 'dark' : ''}`}
      style={{ background: theme.bg, color: theme.textMain, fontFamily: "'Inter', sans-serif" }}
    >
      <Navbar 
        theme={theme} 
        activeNav={activeNav} 
        setActiveNav={setActiveNav} 
        dark={dark} 
        setDark={setDark} 
      />
      
      <div className="flex-1">
        <Routes>
          <Route path="/" element={<DashboardPage theme={theme} />} />
          <Route path="/account" element={<AccountPage theme={theme} />} />
          <Route path="/feedback" element={<FeedbackPage theme={theme} />} />
          <Route path="/lacak" element={<TrackingPage theme={theme} />} />
        </Routes>
      </div>

      <Footer theme={theme} />
      
      <ScrollToTop />
    </div>
  );
}
