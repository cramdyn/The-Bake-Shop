import { useState } from "react";
import { Link, useLocation } from "wouter";
import { ShoppingBag, Loader2 } from "lucide-react";
import { useGetMenu, useGetSettings } from "@workspace/api-client-react";
import { useCart } from "@/store/use-store";
import { getCurrentWeekMonday, formatPrice, formatWeekLabel } from "@/lib/utils";
import { Stepper, IosPageTransition } from "@/components/ui/ios";

const BRAND = "#c7676f";

export default function Menu() {
  const currentWeek = getCurrentWeekMonday();
  const { data: menuItems, isLoading } = useGetMenu({ week: currentWeek });
  const { data: settings } = useGetSettings();
  const [, setLocation] = useLocation();

  const { items, updateQty, addItem, getTotal } = useCart();

  const ordersOpen = settings?.ordersOpen !== "false";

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
    <IosPageTransition className="pb-36 relative min-h-screen flex flex-col bg-[#F5F5F0]">

      {/* Brand Header */}
      <div
        className="w-full flex flex-col items-center pt-2 pb-2"
        style={{ background: BRAND }}
      >
        <img
          src="/logo-white.png"
          alt="Logo"
          className="w-[80px] h-[80px] object-contain"
        />
      </div>

      {/* Title section */}
      <div className="px-5 pt-5 pb-3 text-center">
        <h1 className="text-[30px] font-bold tracking-tight text-[#1D1D1F]">
          {settings?.businessName || "The Bake Shop"}
        </h1>
        <p
          className="text-[12px] font-bold tracking-widest uppercase mt-0.5"
          style={{ color: BRAND }}
        >
          Weekly Order Form
        </p>

        {/* Week + Status row */}
        <div className="flex items-center justify-center gap-2.5 mt-4 flex-wrap">
          <div className="inline-flex items-center bg-white shadow-sm rounded-full px-4 py-1.5 border border-black/5">
            <span className="text-[13px] font-medium text-[#3C3C43]/70">
              Week of {formatWeekLabel(currentWeek)}
            </span>
          </div>
          <div
            className={`inline-flex items-center rounded-full px-4 py-1.5 text-[13px] font-bold shadow-sm ${
              ordersOpen
                ? "bg-[#34C759] text-white"
                : "bg-[#FF3B30] text-white"
            }`}
          >
            {ordersOpen ? (
              <span className="relative flex w-2 h-2 mr-1.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75" />
                <span className="relative inline-flex rounded-full w-2 h-2 bg-white" />
              </span>
            ) : (
              <span className="w-1.5 h-1.5 rounded-full mr-1.5 bg-white/80" />
            )}
            {ordersOpen ? "We're Open!" : "Orders Closed"}
          </div>
        </div>
      </div>

      {/* Closed State */}
      {!ordersOpen && (
        <div className="flex-1 flex flex-col items-center justify-center text-center px-8 py-12">
          <div
            className="w-20 h-20 rounded-full flex items-center justify-center mb-5 text-4xl"
            style={{ backgroundColor: `${BRAND}15` }}
          >
            🕯️
          </div>
          <h2 className="text-[24px] font-bold text-[#1D1D1F] mb-2">
            Not Accepting Orders
          </h2>
          <p className="text-[16px] text-[#86868B] leading-relaxed max-w-xs">
            We're taking a break from orders this week. Stay tuned — we'll be back soon!
          </p>
          {settings?.deliveryWindow && (
            <p className="text-[14px] text-[#86868B] mt-4 bg-white rounded-[12px] px-5 py-3 border border-black/5">
              📦 Delivery: {settings.deliveryWindow}
            </p>
          )}
          <div className="mt-8">
            <p className="text-[13px] text-[#86868B]">
              Questions?{" "}
              <a
                href="https://wa.me/19736662494"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold underline underline-offset-2"
                style={{ color: BRAND }}
              >
                Text me
              </a>
            </p>
          </div>
        </div>
      )}

      {/* Menu Grid — only show when open */}
      {ordersOpen && (
        <div className="flex-1 px-3.5 max-w-4xl mx-auto w-full">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-24 text-[#86868B]">
              <Loader2 className="w-9 h-9 animate-spin mb-4" style={{ color: BRAND }} />
              <p className="text-[16px]">Loading this week's menu…</p>
            </div>
          ) : menuItems?.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 text-[#86868B]">
              <span className="text-5xl mb-5">👩‍🍳</span>
              <p className="text-[18px] font-semibold text-[#1D1D1F]">Menu coming soon</p>
              <p className="text-[15px] mt-1 text-center px-4">We're putting the finishing touches on this week's treats.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {menuItems?.map((item) => {
                const qty = getQty(item.id);
                return (
                  <div
                    key={item.id}
                    className="bg-white rounded-[16px] overflow-hidden shadow-sm border border-black/5 flex flex-col"
                  >
                    {/* Image / Emoji area */}
                    <div className="relative h-40 bg-gradient-to-br from-[#FFF9F0] to-[#FFECD2] flex items-center justify-center overflow-hidden">
                      {item.imageUrl ? (
                        <img
                          src={`/api/storage${item.imageUrl}`}
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-[#f5dfe0] to-[#f0cccf] flex items-center justify-center">
                          <span className="text-[#c7676f]/40 text-[13px] font-semibold uppercase tracking-widest">No photo</span>
                        </div>
                      )}
                      {qty > 0 && (
                        <div
                          className="absolute top-2.5 right-2.5 w-6 h-6 text-white text-[12px] font-bold rounded-full flex items-center justify-center shadow-md"
                          style={{ backgroundColor: BRAND }}
                        >
                          {qty}
                        </div>
                      )}
                    </div>

                    {/* Content */}
                    <div className="px-3.5 py-3 flex flex-col gap-2.5 flex-1">
                      <div className="flex-1">
                        <h3 className="font-semibold text-[16px] text-[#1D1D1F] leading-tight">{item.name}</h3>
                        {item.description && (
                          <p className="text-[13px] text-[#86868B] mt-0.5 leading-snug line-clamp-2">
                            {item.description}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-[19px] font-bold text-[#0071E3]">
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

          {/* Footer */}
          <div className="mt-8 mb-4 text-center">
            <p className="text-[13px] text-[#86868B]">
              Questions?{" "}
              <a
                href="https://wa.me/19736662494"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold underline underline-offset-2"
                style={{ color: BRAND }}
              >
                Text me
              </a>
            </p>
          </div>
        </div>
      )}

      {/* Checkout Bar */}
      {ordersOpen && total > 0 && (
        <div className="fixed bottom-0 left-0 right-0 w-full bg-white backdrop-blur-xl border-t-2 border-black/10 px-6 py-4 flex items-center justify-center gap-8 z-50 shadow-[0_-6px_20px_rgba(0,0,0,0.10)]">
          <div>
            <p className="text-[12px] font-semibold text-[#86868B] uppercase tracking-widest">Total</p>
            <p className="text-[24px] font-bold text-[#1D1D1F]">{formatPrice(total)}</p>
          </div>
          <button
            onClick={() => setLocation("/checkout")}
            className="flex items-center gap-2 text-white font-semibold rounded-[22px] px-7 py-3.5 active:scale-[0.97] transition-all shadow-lg text-[16px]"
            style={{ backgroundColor: BRAND, boxShadow: `0 8px 24px ${BRAND}40` }}
          >
            <ShoppingBag className="w-5 h-5" />
            <span>Checkout</span>
          </button>
        </div>
      )}
    </IosPageTransition>
  );
}
