import { ThemeProps } from "@/app/data/constants";
import { SectionHeader } from "@/app/components/shared/SectionHeader";
import { FoodScannerWidget } from "@/app/components/shared/FoodScannerWidget";

export function FoodDetectionSection({ theme }: { theme: ThemeProps }) {
  return (
    <section id="food-detection" className="max-w-screen-xl mx-auto px-4 sm:px-6 pb-16 sm:pb-24">
      <SectionHeader
        badge="🔍 MBG Computer Vision"
        title="Live Scanner Makanan MBG"
        subtitle="AI secara otomatis mengidentifikasi dan melokalisasi setiap komponen makanan secara real-time. Dilengkapi filter deteksi wajah untuk memastikan akurasi scan makanan."
        dark={theme.dark}
      />

      <div className="mt-8">
        <FoodScannerWidget theme={theme} />
      </div>
    </section>
  );
}
