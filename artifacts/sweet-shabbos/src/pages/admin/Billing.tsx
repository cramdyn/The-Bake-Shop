import { useState } from "react";
import { Copy, Check } from "lucide-react";
import { useGetOrders, useGetSettings } from "@workspace/api-client-react";
import { getCurrentWeekMonday, formatPrice, getWeekRange, formatWeekShort } from "@/lib/utils";
import { IosCard, IosPageTransition } from "@/components/ui/ios";

function buildMessage(template: string, vars: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (_, key) => vars[key] ?? `{${key}}`);
}

function cleanPhone(raw: string): string {
  return raw.replace(/\D/g, "");
}

const WhatsAppIcon = () => (
  <svg viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
  </svg>
);

export default function Billing() {
  const currentWeek = getCurrentWeekMonday();
  const [week, setWeek] = useState(currentWeek);
  const { data: orders } = useGetOrders({ week });
  const { data: settings } = useGetSettings();

  const [copiedId, setCopiedId] = useState<string | null>(null);

  const weeks = getWeekRange(3, 1);

  const getMessage = (order: any): string => {
    const template = settings?.billingMessage ||
      "Hi {name}! 🎉\n\nHere's your {businessName} order:\n{items}\n\nTotal: {total}\n\nPlease send payment to {payment} 🙏\n\nHave a beautiful Shabbos! 🕯️";

    const itemsText = order.items
      .map((i: any) => `• ${i.itemName} ×${i.qty} — ${formatPrice(i.price * i.qty)}`)
      .join("\n");

    const payment = settings?.zelle || settings?.paypal || "us";

    return buildMessage(template, {
      name: order.customerName.split(" ")[0],
      businessName: settings?.businessName || "The Bake Shop",
      items: itemsText,
      total: formatPrice(order.total),
      payment,
    });
  };

  const handleCopy = (order: any) => {
    navigator.clipboard.writeText(getMessage(order));
    setCopiedId(order.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleWhatsApp = (order: any) => {
    const phone = cleanPhone(order.phone);
    const text = encodeURIComponent(getMessage(order));
    const url = phone
      ? `https://wa.me/${phone}?text=${text}`
      : `https://wa.me/?text=${text}`;
    window.open(url, "_blank");
  };

  return (
    <IosPageTransition>
      {/* Header */}
      <div className="bg-white pt-12 pb-3 border-b border-black/5 sticky top-0 z-10">
        <div className="px-4 mb-3">
          <h1 className="text-[28px] font-bold tracking-tight">Billing</h1>
          <p className="text-[#86868B] text-[14px]">Copy or send via WhatsApp</p>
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

            <div className="flex items-center gap-2 shrink-0">
              {/* WhatsApp */}
              {(() => {
                const hasPhone = cleanPhone(order.phone).length > 0;
                return (
                  <button
                    onClick={hasPhone ? () => handleWhatsApp(order) : undefined}
                    disabled={!hasPhone}
                    className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${
                      hasPhone
                        ? "bg-[#25D366] text-white active:scale-95 shadow-sm"
                        : "bg-[#E5E5EA] text-[#AEAEB2] cursor-not-allowed"
                    }`}
                  >
                    <WhatsAppIcon />
                  </button>
                );
              })()}

              {/* Copy */}
              <button
                onClick={() => handleCopy(order)}
                className={`w-12 h-12 rounded-full flex items-center justify-center transition-all active:scale-95 ${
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
            </div>
          </IosCard>
        ))}
      </div>
    </IosPageTransition>
  );
}
