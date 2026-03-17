import { useState } from "react";
import { Copy, Check } from "lucide-react";
import { useGetOrders, useGetSettings } from "@workspace/api-client-react";
import { getCurrentWeekMonday, formatPrice, getWeekRange, formatWeekShort } from "@/lib/utils";
import { IosCard, IosPageTransition, IosButton } from "@/components/ui/ios";

function buildMessage(template: string, vars: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (_, key) => vars[key] ?? `{${key}}`);
}

export default function Billing() {
  const currentWeek = getCurrentWeekMonday();
  const [week, setWeek] = useState(currentWeek);
  const { data: orders } = useGetOrders({ week });
  const { data: settings } = useGetSettings();

  const [copiedId, setCopiedId] = useState<string | null>(null);

  const weeks = getWeekRange(3, 1);

  const handleCopy = (order: any) => {
    const template = settings?.billingMessage ||
      "Hi {name}! 🎉\n\nHere's your {businessName} order:\n{items}\n\nTotal: {total}\n\nPlease send payment to {payment} 🙏\n\nHave a beautiful Shabbos! 🕯️";

    const itemsText = order.items
      .map((i: any) => `• ${i.itemName} ×${i.qty} — ${formatPrice(i.price * i.qty)}`)
      .join("\n");

    const payment = settings?.zelle || settings?.paypal || "us";

    const message = buildMessage(template, {
      name: order.customerName.split(" ")[0],
      businessName: settings?.businessName || "Sweet Shabbos Bakery",
      items: itemsText,
      total: formatPrice(order.total),
      payment,
    });

    navigator.clipboard.writeText(message);
    setCopiedId(order.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <IosPageTransition>
      {/* Header */}
      <div className="bg-white pt-12 pb-3 border-b border-black/5 sticky top-0 z-10">
        <div className="px-4 mb-3">
          <h1 className="text-[28px] font-bold tracking-tight">Billing</h1>
          <p className="text-[#86868B] text-[14px]">Tap copy to send a customer their bill</p>
        </div>

        {/* Week Pill Strip */}
        <div
          className="flex gap-2 overflow-x-auto px-4 pb-1 scrollbar-none snap-x snap-mandatory"
          style={{ scrollbarWidth: "none" }}
        >
          {weeks.map((w) => (
            <button
              key={w}
              onClick={() => setWeek(w)}
              className={`shrink-0 snap-center px-4 py-1.5 rounded-full text-[14px] font-semibold transition-all whitespace-nowrap active:scale-95 ${
                w === week
                  ? "bg-[#0071E3] text-white shadow-sm"
                  : "bg-[#F2F2F7] text-[#3C3C43]"
              }`}
            >
              {formatWeekShort(w)}
            </button>
          ))}
        </div>
      </div>

      <div className="px-4 py-5 space-y-4 pb-24">
        {orders?.length === 0 && (
          <div className="text-center py-16 text-[#86868B]">
            <p className="text-4xl mb-3">📋</p>
            <p className="font-semibold text-[16px] text-[#1D1D1F]">No orders to bill</p>
            <p className="text-[14px] mt-1">No orders for this week yet.</p>
          </div>
        )}

        {orders?.map(order => (
          <IosCard key={order.id} className="flex justify-between items-center gap-3">
            <div className="flex-1 min-w-0">
              <h3 className="font-bold text-[17px] truncate">{order.customerName}</h3>
              <p className="text-[13px] text-[#86868B] mt-0.5 truncate">
                {order.items.map((i: any) => `${i.itemName} (${i.qty})`).join(", ")}
              </p>
              <p className="font-bold text-[#0071E3] mt-1 text-[16px]">{formatPrice(order.total)}</p>
            </div>

            <button
              onClick={() => handleCopy(order)}
              className={`shrink-0 w-12 h-12 rounded-full flex items-center justify-center transition-all active:scale-95 ${
                copiedId === order.id
                  ? "bg-[#34C759] text-white"
                  : "bg-[#F2F2F7] text-[#1D1D1F]"
              }`}
            >
              {copiedId === order.id ? (
                <Check className="w-5 h-5" />
              ) : (
                <Copy className="w-5 h-5" />
              )}
            </button>
          </IosCard>
        ))}
      </div>
    </IosPageTransition>
  );
}
