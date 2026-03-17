import { useState } from "react";
import { Link, useLocation } from "wouter";
import { ShoppingBag, Loader2 } from "lucide-react";
import { useGetMenu, useGetSettings } from "@workspace/api-client-react";
import { useCart } from "@/store/use-store";
import { getCurrentWeekMonday, formatPrice, formatWeekLabel } from "@/lib/utils";
import { IosCard, Stepper, IosPageTransition } from "@/components/ui/ios";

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

  const getQty = (id: string) => {
    return items.find((i) => i.id === id)?.qty || 0;
  };

  const total = getTotal();
  const itemCount = getItemCount();

  return (
    <IosPageTransition className="pb-32 relative min-h-screen flex flex-col">
      {/* Header */}
      <div className="pt-12 px-6 pb-6 text-center max-w-3xl mx-auto w-full">
        <h1 className="text-[28px] font-semibold tracking-tight text-primary">
          {settings?.businessName || "Sweet Shabbos"}
        </h1>
        <p className="italic text-text-secondary mt-1 font-serif">Homemade with love</p>
        
        <div className="mt-4 inline-flex items-center justify-center bg-black/5 rounded-full px-4 py-1.5">
          <span className="text-[13px] font-medium text-text-primary">
            Menu for week of {formatWeekLabel(currentWeek)}
          </span>
        </div>
      </div>

      {/* Menu List */}
      <div className="flex-1 px-4 space-y-4 max-w-3xl mx-auto w-full">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 text-text-tertiary">
            <Loader2 className="w-8 h-8 animate-spin mb-4 text-[#0071E3]" />
            <p>Loading menu...</p>
          </div>
        ) : menuItems?.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-text-tertiary">
            <span className="text-4xl mb-4">👩‍🍳</span>
            <p>We're preparing this week's menu.</p>
            <p className="text-sm">Check back soon!</p>
          </div>
        ) : (
          menuItems?.map((item) => (
            <IosCard key={item.id} className="flex items-center gap-4">
              <div className="w-[52px] h-[52px] bg-[#F2F2F7] rounded-[10px] flex items-center justify-center text-[32px] shrink-0">
                {item.emoji}
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-[17px]">{item.name}</h3>
                {item.description && (
                  <p className="text-[14px] text-text-secondary leading-snug mt-0.5 line-clamp-2">
                    {item.description}
                  </p>
                )}
                <p className="text-[17px] text-[#0071E3] font-medium mt-1">
                  {formatPrice(item.price)}
                </p>
              </div>
              <div className="shrink-0 pl-2">
                <Stepper 
                  value={getQty(item.id)} 
                  onChange={(val) => handleQtyChange(item, val)} 
                />
              </div>
            </IosCard>
          ))
        )}
      </div>

      {/* Footer link */}
      <div className="mt-12 mb-safe text-center max-w-3xl mx-auto w-full">
        <Link href="/admin/login" className="text-xs text-text-tertiary hover:text-text-secondary transition-colors">
          Admin Login
        </Link>
      </div>

      {/* Sticky Bottom Bar */}
      {total > 0 && (
        <div className="fixed bottom-0 left-0 right-0 w-full bg-white/80 backdrop-blur-xl border-t-[0.5px] border-black/10 px-6 py-4 flex items-center justify-center gap-8 z-50">
          <div>
            <p className="text-[13px] text-text-secondary font-medium uppercase tracking-wider">TOTAL</p>
            <p className="text-[22px] font-bold text-text-primary">{formatPrice(total)}</p>
          </div>
          <button
            onClick={() => setLocation('/checkout')}
            className="flex items-center gap-2 bg-[#0071E3] text-white font-semibold rounded-[22px] px-6 py-3 active:scale-[0.97] transition-all shadow-lg shadow-blue-500/20"
          >
            <ShoppingBag className="w-5 h-5" />
            <span>Checkout</span>
          </button>
        </div>
      )}
    </IosPageTransition>
  );
}
