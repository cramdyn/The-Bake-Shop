import { useState, useEffect } from "react";
import { Check, Loader2 } from "lucide-react";
import { useGetMenu, useSaveMenu, useListProducts, getGetMenuQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { getCurrentWeekMonday, formatWeekLabel, formatPrice } from "@/lib/utils";
import { IosPageTransition } from "@/components/ui/ios";

export default function AdminMenu() {
  const currentWeek = getCurrentWeekMonday();
  const { data: products, isLoading: loadingProducts } = useListProducts();
  const { data: savedMenu, isLoading: loadingMenu } = useGetMenu({ week: currentWeek });
  const { mutate: saveMenu, isPending } = useSaveMenu();
  const queryClient = useQueryClient();

  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [toast, setToast] = useState("");

  useEffect(() => {
    if (savedMenu) {
      setSelectedIds(new Set(savedMenu.map((m) => m.productId)));
    }
  }, [savedMenu]);

  const toggle = (productId: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(productId)) {
        next.delete(productId);
      } else {
        next.add(productId);
      }
      return next;
    });
  };

  const handleSave = () => {
    saveMenu(
      {
        data: {
          week: currentWeek,
          productIds: Array.from(selectedIds),
        },
      },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetMenuQueryKey({ week: currentWeek }) });
          setToast("Menu saved ✓");
          setTimeout(() => setToast(""), 3000);
        },
      }
    );
  };

  const isLoading = loadingProducts || loadingMenu;

  return (
    <IosPageTransition>
      {/* Header */}
      <div className="bg-white px-4 pt-12 pb-4 border-b border-black/5 sticky top-0 z-10 flex justify-between items-end">
        <div>
          <h1 className="text-[28px] font-bold tracking-tight">This Week's Menu</h1>
          <p className="text-[#86868B] text-[14px]">{formatWeekLabel(currentWeek)} · {selectedIds.size} selected</p>
        </div>
        <button
          onClick={handleSave}
          disabled={isPending}
          className="flex items-center gap-1.5 bg-[#0071E3] text-white text-[15px] font-semibold px-4 py-2 rounded-full active:scale-95 transition-all disabled:opacity-60"
        >
          {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
          {isPending ? "Saving…" : "Save Menu"}
        </button>
      </div>

      <div className="px-4 py-6 pb-24">
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-[#0071E3]" />
          </div>
        ) : !products || products.length === 0 ? (
          <div className="text-center py-16 text-[#86868B]">
            <span className="text-5xl block mb-4">📦</span>
            <p className="font-semibold text-[17px] text-[#1D1D1F]">No products in catalog yet</p>
            <p className="text-[14px] mt-1">Add products in the Products tab first, then select them here.</p>
          </div>
        ) : (
          <>
            <p className="text-[14px] text-[#86868B] mb-5">
              Tap a product to add it to this week's menu. Active items will be visible to customers.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {products.map((p) => {
                const isSelected = selectedIds.has(p.id);
                return (
                  <button
                    key={p.id}
                    onClick={() => toggle(p.id)}
                    className={`relative text-left rounded-[18px] overflow-hidden border-2 transition-all active:scale-[0.98] ${
                      isSelected
                        ? "border-[#0071E3] shadow-md shadow-blue-500/10"
                        : "border-transparent opacity-50 grayscale-[30%]"
                    }`}
                  >
                    {/* Image area */}
                    <div className="h-36 bg-gradient-to-br from-[#FFF9F0] to-[#FFECD2] flex items-center justify-center overflow-hidden relative">
                      {p.imageUrl ? (
                        <img
                          src={`/api/storage${p.imageUrl}`}
                          alt={p.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="text-6xl">{p.emoji}</span>
                      )}
                      {/* Checkmark overlay */}
                      {isSelected && (
                        <div className="absolute top-2.5 right-2.5 w-7 h-7 bg-[#0071E3] rounded-full flex items-center justify-center shadow-md">
                          <Check className="w-4 h-4 text-white" strokeWidth={3} />
                        </div>
                      )}
                    </div>

                    {/* Info */}
                    <div className={`px-4 py-3 ${isSelected ? "bg-white" : "bg-[#F2F2F7]"}`}>
                      <p className="font-semibold text-[16px] text-[#1D1D1F]">{p.name}</p>
                      {p.description && (
                        <p className="text-[13px] text-[#86868B] mt-0.5 line-clamp-1">{p.description}</p>
                      )}
                      <p className="text-[15px] font-semibold text-[#0071E3] mt-1">{formatPrice(p.price)}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* Toast */}
      <div className={`fixed bottom-24 left-1/2 -translate-x-1/2 bg-[#1D1D1F] text-white px-6 py-3 rounded-full text-[14px] font-medium shadow-lg transition-all duration-300 z-50 whitespace-nowrap ${toast ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4 pointer-events-none"}`}>
        {toast}
      </div>
    </IosPageTransition>
  );
}
