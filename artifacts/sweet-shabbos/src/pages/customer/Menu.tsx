import { useState } from "react";
import { Link, useLocation } from "wouter";
import { ShoppingBag, Loader2 } from "lucide-react";
import { useGetMenu, useGetSettings } from "@workspace/api-client-react";
import { useCart } from "@/store/use-store";
import { getCurrentWeekMonday, formatPrice, formatWeekLabel } from "@/lib/utils";
import { Stepper, IosPageTransition } from "@/components/ui/ios";

export default function Menu() {
  const currentWeek = getCurrentWeekMonday();
  const { data: menuItems, isLoading } = useGetMenu({ week: currentWeek });
  const { data: settings } = useGetSettings();
  const [, setLocation] = useLocation();

  const { items, updateQty, addItem, getTotal, getItemCount } = useCart();

  const handleQtyChange = (menuItem: any, newQty: number) => {
    const existing = items.find((i) => i.id === menuItem.id);
    if (existing) {
      updateQty(menuItem.id, newQty);
    } else if (newQty > 0) {
      addItem({
        id: menuItem.id,
        name: menuItem.name,
        price: menuItem.price,
        qty: newQty,
        emoji: menuItem.emoji,
      });
    }
  };

  const getQty = (id: string) => items.find((i) => i.id === id)?.qty || 0;

  const total = getTotal();

  return (
    <IosPageTransition className="pb-36 relative min-h-screen flex flex-col bg-[#F2F2F7]">
      {/* Header */}
      <div className="pt-14 pb-6 text-center">
        <h1 className="text-[32px] font-bold tracking-tight text-[#1D1D1F]">
          {settings?.businessName || "Sweet Shabbos"}
        </h1>
        <p className="italic text-[#86868B] mt-1 text-[17px] font-serif">Homemade with love</p>
        <div className="mt-4 inline-flex items-center justify-center bg-white shadow-sm rounded-full px-5 py-2">
          <span className="text-[13px] font-medium text-[#3C3C43]/60">
            Week of {formatWeekLabel(currentWeek)}
          </span>
        </div>
      </div>

      {/* Menu Grid */}
      <div className="flex-1 px-4 max-w-4xl mx-auto w-full">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-24 text-[#86868B]">
            <Loader2 className="w-9 h-9 animate-spin mb-4 text-[#0071E3]" />
            <p className="text-[16px]">Loading this week's menu…</p>
          </div>
        ) : menuItems?.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-[#86868B]">
            <span className="text-5xl mb-5">👩‍🍳</span>
            <p className="text-[18px] font-semibold text-[#1D1D1F]">Menu coming soon</p>
            <p className="text-[15px] mt-1">We're putting the finishing touches on this week's treats.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {menuItems?.map((item) => {
              const qty = getQty(item.id);
              return (
                <div
                  key={item.id}
                  className="bg-white rounded-[20px] overflow-hidden shadow-sm border border-black/5 flex flex-col"
                >
                  {/* Image / Emoji area */}
                  <div className="relative h-48 bg-gradient-to-br from-[#FFF9F0] to-[#FFECD2] flex items-center justify-center overflow-hidden">
                    {item.imageUrl ? (
                      <img
                        src={`/api/storage${item.imageUrl}`}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-7xl select-none">{item.emoji}</span>
                    )}
                    {/* Qty badge */}
                    {qty > 0 && (
                      <div className="absolute top-3 right-3 w-7 h-7 bg-[#0071E3] text-white text-[13px] font-bold rounded-full flex items-center justify-center shadow-md">
                        {qty}
                      </div>
                    )}
                  </div>

                  {/* Content */}
                  <div className="p-4 flex flex-col gap-3 flex-1">
                    <div className="flex-1">
                      <h3 className="font-semibold text-[18px] text-[#1D1D1F] leading-tight">{item.name}</h3>
                      {item.description && (
                        <p className="text-[14px] text-[#86868B] mt-1 leading-snug line-clamp-2">
                          {item.description}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[20px] font-bold text-[#0071E3]">
                        {formatPrice(item.price)}
                      </span>
                      <Stepper
                        value={qty}
                        onChange={(val) => handleQtyChange(item, val)}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Footer admin link */}
      <div className="mt-10 mb-4 text-center">
        <Link href="/admin/login" className="text-xs text-[#C7C7CC] hover:text-[#86868B] transition-colors">
          Admin Login
        </Link>
      </div>

      {/* Checkout Bar */}
      {total > 0 && (
        <div className="fixed bottom-0 left-0 right-0 w-full bg-white/90 backdrop-blur-xl border-t border-black/8 px-6 py-4 flex items-center justify-center gap-8 z-50 shadow-2xl shadow-black/5">
          <div>
            <p className="text-[12px] font-semibold text-[#86868B] uppercase tracking-widest">Total</p>
            <p className="text-[24px] font-bold text-[#1D1D1F]">{formatPrice(total)}</p>
          </div>
          <button
            onClick={() => setLocation("/checkout")}
            className="flex items-center gap-2 bg-[#0071E3] text-white font-semibold rounded-[22px] px-7 py-3.5 active:scale-[0.97] transition-all shadow-lg shadow-blue-500/25 text-[16px]"
          >
            <ShoppingBag className="w-5 h-5" />
            <span>Checkout</span>
          </button>
        </div>
      )}
    </IosPageTransition>
  );
}
