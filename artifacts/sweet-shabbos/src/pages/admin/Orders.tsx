import { useState, useEffect, useRef } from "react";
import { Trash2 } from "lucide-react";
import { useGetOrders, useUpdateOrderStatus, useDeleteOrder, getGetOrdersQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { getCurrentWeekMonday, getWeekRange, formatWeekShort, formatWeekLabel, formatPrice } from "@/lib/utils";
import { IosCard, IosPageTransition, IosBadge, IosButton } from "@/components/ui/ios";

export default function Orders() {
  const currentWeek = getCurrentWeekMonday();
  const [week, setWeek] = useState(currentWeek);
  const { data: orders, isLoading } = useGetOrders({ week });
  const { mutate: updateStatus } = useUpdateOrderStatus();
  const { mutate: deleteOrder } = useDeleteOrder();
  const queryClient = useQueryClient();
  const scrollRef = useRef<HTMLDivElement>(null);

  const weeks = getWeekRange(5, 1);

  // Scroll selected week into view
  useEffect(() => {
    const el = scrollRef.current?.querySelector(`[data-active="true"]`);
    el?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  }, [week]);

  const totalRevenue = orders?.reduce((sum, o) => sum + o.total, 0) || 0;
  const totalOrders = orders?.length || 0;
  const pendingOrders = orders?.filter(o => o.status === "pending").length || 0;

  const invalidate = () => queryClient.invalidateQueries({ queryKey: getGetOrdersQueryKey({ week }) });

  const handleStatusUpdate = (id: string, newStatus: "pending" | "delivered") => {
    updateStatus({ id, data: { status: newStatus } }, { onSuccess: invalidate });
  };

  const handleDelete = (id: string, name: string) => {
    if (!window.confirm(`Delete order for ${name}? This cannot be undone.`)) return;
    deleteOrder({ id }, { onSuccess: invalidate });
  };

  return (
    <IosPageTransition>
      {/* Header */}
      <div className="bg-white pt-12 pb-3 border-b border-black/5 sticky top-0 z-10">
        <h1 className="text-[28px] font-bold tracking-tight px-4 mb-3">Orders</h1>

        {/* Week Pill Strip */}
        <div
          ref={scrollRef}
          className="flex gap-2 overflow-x-auto px-4 pb-1 scrollbar-none snap-x snap-mandatory"
          style={{ scrollbarWidth: "none" }}
        >
          {weeks.map((w) => {
            const isSelected = w === week;
            const isToday = w === currentWeek;
            return (
              <button
                key={w}
                data-active={isSelected}
                onClick={() => setWeek(w)}
                className={`shrink-0 snap-center px-4 py-1.5 rounded-full text-[14px] font-semibold transition-all whitespace-nowrap active:scale-95 ${
                  isSelected
                    ? "bg-[#0071E3] text-white shadow-sm"
                    : "bg-[#F2F2F7] text-[#3C3C43]"
                }`}
              >
                {formatWeekShort(w)}
                {isToday && !isSelected && (
                  <span className="ml-1 text-[10px] font-bold text-[#0071E3]">●</span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Stats row */}
      <div className="px-4 py-4 flex gap-3 overflow-x-auto snap-x" style={{ scrollbarWidth: "none" }}>
        <div className="bg-white px-4 py-3 rounded-[14px] border-[0.5px] border-black/5 min-w-[110px] snap-start shrink-0">
          <p className="text-[11px] font-bold text-[#86868B] uppercase tracking-wider mb-1">Revenue</p>
          <p className="text-[20px] font-bold">{formatPrice(totalRevenue)}</p>
        </div>
        <div className="bg-white px-4 py-3 rounded-[14px] border-[0.5px] border-black/5 min-w-[90px] snap-start shrink-0">
          <p className="text-[11px] font-bold text-[#86868B] uppercase tracking-wider mb-1">Orders</p>
          <p className="text-[20px] font-bold">{totalOrders}</p>
        </div>
        <div className="bg-white px-4 py-3 rounded-[14px] border-[0.5px] border-black/5 min-w-[90px] snap-start shrink-0">
          <p className="text-[11px] font-bold text-[#FF9500] uppercase tracking-wider mb-1">Pending</p>
          <p className="text-[20px] font-bold">{pendingOrders}</p>
        </div>
      </div>

      {/* Orders List */}
      <div className="px-4 pb-8 space-y-4">
        {isLoading && (
          <p className="text-center py-10 text-[#86868B]">Loading orders…</p>
        )}

        {!isLoading && orders?.length === 0 && (
          <div className="text-center py-16 bg-white rounded-[16px] border border-black/5">
            <p className="text-4xl mb-3">📭</p>
            <p className="text-[#86868B] font-medium text-[16px]">No orders for {formatWeekLabel(week)}</p>
          </div>
        )}

        {orders?.map(order => (
          <IosCard key={order.id} className="space-y-3">
            <div className="flex justify-between items-start gap-2">
              <div className="flex-1 min-w-0">
                <h3 className="font-bold text-[17px] truncate">{order.customerName}</h3>
                <p className="text-[13px] text-[#86868B] leading-snug mt-0.5 truncate">{order.address}</p>
                <p className="text-[13px] text-[#86868B] mt-0.5">{order.phone}</p>
              </div>
              <IosBadge status={order.status}>{order.status}</IosBadge>
            </div>

            <div className="flex flex-wrap gap-2 pt-2 border-t border-black/5">
              {order.items.map(item => (
                <span key={item.id} className="bg-[#F2F2F7] px-2.5 py-1 rounded-[6px] text-[13px] font-medium">
                  {item.itemName} × {item.qty}
                </span>
              ))}
            </div>

            {order.giftNote && (
              <div className="flex gap-2 items-start bg-[#FFF9F0] border border-[#FFDDB0] rounded-[10px] px-3 py-2.5 mt-1">
                <span className="text-[16px] shrink-0">🎁</span>
                <p className="text-[13px] text-[#3C3C43] leading-snug italic">"{order.giftNote}"</p>
              </div>
            )}

            <div className="flex justify-between items-center pt-1 gap-2">
              <span className="font-bold text-[#0071E3] text-[18px]">{formatPrice(order.total)}</span>
              <div className="flex items-center gap-2">
                {order.status === "pending" ? (
                  <IosButton
                    variant="outline"
                    className="py-1.5 px-3 h-auto text-[14px]"
                    onClick={() => handleStatusUpdate(order.id, "delivered")}
                  >
                    Mark Delivered
                  </IosButton>
                ) : (
                  <button
                    onClick={() => handleStatusUpdate(order.id, "pending")}
                    className="text-[13px] font-semibold text-[#34C759] bg-[#34C759]/10 px-3 py-1.5 rounded-full active:opacity-60 transition-opacity"
                  >
                    ✓ Delivered
                  </button>
                )}
                <button
                  onClick={() => handleDelete(order.id, order.customerName)}
                  className="w-8 h-8 flex items-center justify-center text-[#FF3B30] bg-[#FF3B30]/10 rounded-full active:opacity-60 transition-opacity shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </IosCard>
        ))}
      </div>
    </IosPageTransition>
  );
}
