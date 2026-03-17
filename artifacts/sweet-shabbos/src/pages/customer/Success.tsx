import { Link } from "wouter";
import { CheckCircle2 } from "lucide-react";
import { IosPageTransition, IosCard } from "@/components/ui/ios";
import { useGetSettings } from "@workspace/api-client-react";

export default function Success() {
  const { data: settings } = useGetSettings();

  const thankYouMessage =
    settings?.thankYouMessage ||
    "Thank you for your order! We've received it and will start preparing your sweet Shabbos treats.";

  return (
    <IosPageTransition className="flex flex-col items-center justify-center min-h-screen px-6 py-12 text-center bg-[#F2F2F7]">
      <div className="mb-6">
        <CheckCircle2 className="w-24 h-24 text-[#34C759] mx-auto" strokeWidth={1.5} />
      </div>

      <h1 className="text-[28px] font-bold text-[#1D1D1F] mb-3">Order Confirmed!</h1>
      <p className="text-[17px] text-[#3C3C43] mb-8 leading-relaxed max-w-sm">
        {thankYouMessage}
      </p>

      <IosCard className="w-full text-left bg-white mb-8">
        <h3 className="font-semibold text-[13px] text-[#86868B] uppercase tracking-wider mb-2">
          Delivery Info
        </h3>
        <p className="text-[16px] text-[#1D1D1F] leading-relaxed">
          {settings?.deliveryWindow || "Delivery will be arranged — we'll be in touch!"}
        </p>
      </IosCard>

      <Link
        href="/"
        className="text-[#0071E3] font-semibold text-[17px] active:opacity-50 transition-opacity"
      >
        ← Back to Menu
      </Link>
    </IosPageTransition>
  );
}
