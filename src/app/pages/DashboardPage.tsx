import { useState, useEffect } from "react";
import { getTheme, NAV_LINKS } from "@/app/data/constants";

// Sections
import { HeroSection } from "@/app/components/sections/HeroSection";
import { StatsSection } from "@/app/components/sections/StatsSection";
import { AIAnalyzerSection } from "@/app/components/sections/AIAnalyzerSection";
import { FoodDetectionSection } from "@/app/components/sections/FoodDetectionSection";
import { MapSection } from "@/app/components/sections/MapSection";
import { BudgetSection } from "@/app/components/sections/BudgetSection";
import { MonitoringSection } from "@/app/components/sections/MonitoringSection";
import { FeedbackSection } from "@/app/components/sections/FeedbackSection";
import { AnalyticsSection } from "@/app/components/sections/AnalyticsSection";
import { NotificationSection } from "@/app/components/sections/NotificationSection";
import { BenefitsSection } from "@/app/components/sections/BenefitsSection";

export function DashboardPage({ theme }: { theme: any }) {
  useEffect(() => {
    // Scroll to top on mount
    window.scrollTo(0, 0);
  }, []);

  return (
    <main id="main-content" className="animate-in fade-in duration-500">
      <HeroSection theme={theme} />
      <StatsSection theme={theme} />
      <AIAnalyzerSection theme={theme} />
      <FoodDetectionSection theme={theme} />
      <MapSection theme={theme} />
      <BudgetSection theme={theme} />
      <MonitoringSection theme={theme} />
      <FeedbackSection theme={theme} />
      <AnalyticsSection theme={theme} />
      <NotificationSection theme={theme} />
      <BenefitsSection theme={theme} />
    </main>
  );
}
