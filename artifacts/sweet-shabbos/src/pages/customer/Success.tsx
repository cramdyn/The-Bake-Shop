import { Link } from "wouter";
import { CheckCircle2 } from "lucide-react";
import { IosPageTransition, IosCard } from "@/components/ui/ios";
import { useGetSettings } from "@workspace/api-client-react";

export default function Success() {
  const { data: settings } = useGetSettings();

  return (
    <IosPageTransition className="flex flex-col items-center justify-center min-h-screen px-6 py-12 text-center bg-[#F2F2F7]">
      <div className="mb-6">
        <CheckCircle2 className="w-24 h-24 text-[#34C759]" strokeWidth={1.5} />
      </div>
      
      <h1 className="text-[28px] font-bold text-text-primary mb-2">Order Confirmed!</h1>
      <p className="text-[17px] text-text-secondary mb-8">
        Thank you for your order! We've received it and will start preparing your sweet shabbos treats.
      </p>

      <IosCard className="w-full text-left bg-white mb-8">
        <h3 className="font-semibold text-[15px] text-text-secondary uppercase tracking-wider mb-2">
          Delivery Info
        </h3>
        <p className="text-[16px] text-text-primary leading-relaxed">
          {settings?.deliveryWindow || "Delivery will be on Friday morning between 9 AM and 1 PM."}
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
