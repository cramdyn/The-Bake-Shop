import { useState } from "react";
import { Copy, Check } from "lucide-react";
import { useGetOrders, useGetSettings } from "@workspace/api-client-react";
import { getCurrentWeekMonday, formatPrice } from "@/lib/utils";
import { IosCard, IosPageTransition, IosButton } from "@/components/ui/ios";

export default function Billing() {
  const currentWeek = getCurrentWeekMonday();
  const { data: orders } = useGetOrders({ week: currentWeek });
  const { data: settings } = useGetSettings();
  
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = (order: any) => {
    const businessName = settings?.businessName || "Sweet Shabbos Bakery";
    const payment = settings?.zelle || settings?.paypal || "us";
    
    let itemsText = order.items.map((i: any) => `• ${i.itemName} ×${i.qty} = ${formatPrice(i.price * i.qty)}`).join("\n");
    
    const message = `Hi ${order.customerName.split(' ')[0]}! 🎉\n\nHere's your ${businessName} order:\n${itemsText}\n\nTotal: ${formatPrice(order.total)}\n\nPlease send to ${payment} 🙏\n\nHave a beautiful Shabbos! 🕯️`;
    
    navigator.clipboard.writeText(message);
    setCopiedId(order.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <IosPageTransition>
      <div className="bg-white px-4 pt-12 pb-4 border-b border-black/5 sticky top-0 z-10">
        <h1 className="text-[28px] font-bold tracking-tight mb-1">Billing</h1>
        <p className="text-text-secondary text-[15px]">Copy and send to customers</p>
      </div>

      <div className="px-4 py-6 space-y-4">
        {orders?.length === 0 && (
          <p className="text-center text-text-tertiary pt-10">No orders to bill this week.</p>
        )}

        {orders?.map(order => (
          <IosCard key={order.id} className="flex justify-between items-center gap-4">
            <div className="flex-1 min-w-0">
              <h3 className="font-bold text-[17px] truncate">{order.customerName}</h3>
              <p className="text-[14px] text-text-secondary mt-0.5 truncate">
                {order.items.map(i => `${i.itemName} (${i.qty})`).join(', ')}
              </p>
              <p className="font-bold text-[#0071E3] mt-1 text-[16px]">{formatPrice(order.total)}</p>
            </div>
            
            <IosButton 
              variant={copiedId === order.id ? "standard" : "outline"} 
              className={`shrink-0 flex items-center justify-center w-12 h-12 p-0 rounded-full transition-colors ${copiedId === order.id ? 'bg-[#34C759] border-none' : ''}`}
              onClick={() => handleCopy(order)}
            >
              {copiedId === order.id ? <Check className="w-5 h-5 text-white" /> : <Copy className="w-5 h-5" />}
            </IosButton>
          </IosCard>
        ))}
      </div>
    </IosPageTransition>
  );
}
